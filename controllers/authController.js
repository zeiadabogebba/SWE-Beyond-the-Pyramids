const crypto = require('crypto');
const User = require('../models/User');
const LoginSession = require('../domain/auth/LoginSession');
const mailer = require('../utils/mailer');
const { AppError } = require('../utils/AppError');
const { catchAsync } = require('../utils/catchAsync');

const OTP_TTL_MS = 10 * 60 * 1000;

// Saves a new one-time code and e-mails it. Returns the code only when it has to be shown on screen (development).
const issueOtp = async (user) => {
  const onScreen = mailer.showsCodeOnScreen();
  if (!onScreen && !mailer.isConfigured()) throw new AppError('E-mail is not set up on the server yet.', 503);

  const code = String(crypto.randomInt(100000, 1000000));
  user.otpCode = code;
  user.otpExpires = new Date(Date.now() + OTP_TTL_MS);
  await user.save({ validateModifiedOnly: true });

  if (onScreen) return code;
  try {
    await mailer.sendOtp(user.email, code);
  } catch (err) {
    console.error('Verification e-mail failed:', err.message);
    throw new AppError('We could not send the verification e-mail. Please try again later.', 502);
  }
  return undefined;
};

const getDashboard = (role) => {
  const dashboards = {
    Admin: '/admin',
    Tourist: '/dashboard',
  };
  return dashboards[role] || '/dashboard';
};

const sendTokenResponse = (user, statusCode, res) => {
  const token = LoginSession.start(user).saveTo(res);

  res.status(statusCode).json({
    status: 'success',
    token,
    data: {
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        image: user.image,
        loginTime: new Date().toISOString(),
        dashboard: getDashboard(user.role),
      },
    },
  });
};

const register = catchAsync(async (req, res, next) => {
  const { name, email, password, phone, nationality, dob } = req.body;

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    return next(new AppError('An account with this email already exists.', 400));
  }

  const newUser = await User.create({
    name,
    email,
    password,
    phone: phone || '',
    nationality: nationality || '',
    dob: dob || null,
    image: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=c8a96e&color=fff`,
    role: 'Tourist',
    emailVerified: false,
  });

  const demoOtp = await issueOtp(newUser);
  res.status(201).json({ status: 'success', needsVerification: true, data: { email: newUser.email }, demoOtp });
});

const login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user) {
    return next(new AppError('Invalid email or password.', 401));
  }

  const isMatch = await user.correctPassword(password, user.password);
  if (!isMatch) {
    return next(new AppError('Invalid email or password.', 401));
  }

  if (user.status === 'suspended') {
    return next(new AppError('Your account has been suspended. Please contact support.', 403));
  }

  if (user.emailVerified === false) {
    const demoOtp = await issueOtp(user);
    return res.status(403).json({
      status: 'fail',
      needsVerification: true,
      message: 'Please verify your email first - we just sent you a new code.',
      data: { email: user.email },
      demoOtp,
    });
  }

  sendTokenResponse(user, 200, res);
});

const findByEmail = (email) => User.findOne({ email: String(email).trim().toLowerCase() });

const verifyOtp = catchAsync(async (req, res, next) => {
  const { email, otp } = req.body;
  if (!email || !otp) return next(new AppError('Please provide the email and the code.', 400));

  const user = await findByEmail(email).select('+otpCode +otpExpires');
  if (!user) return next(new AppError('No account found for that email.', 404));
  if (user.status === 'suspended') return next(new AppError('Your account has been suspended. Please contact support.', 403));
  // Verified accounts have to log in with their password.
  if (user.emailVerified !== false) return next(new AppError('This account is already verified. Please log in.', 400));
  if (!user.otpCode || !user.otpExpires || user.otpExpires < new Date()) {
    return next(new AppError('This code has expired. Please request a new one.', 400));
  }
  if (user.otpCode !== String(otp).trim()) return next(new AppError('That code is incorrect.', 400));

  user.emailVerified = true;
  user.otpCode = undefined;
  user.otpExpires = undefined;
  await user.save({ validateModifiedOnly: true });

  sendTokenResponse(user, 200, res);
});

const resendOtp = catchAsync(async (req, res, next) => {
  if (!req.body.email) return next(new AppError('Please provide an email.', 400));

  const user = await findByEmail(req.body.email);
  if (!user) return next(new AppError('No account found for that email.', 404));
  if (user.emailVerified !== false) return next(new AppError('This account is already verified.', 400));

  const demoOtp = await issueOtp(user);
  res.status(200).json({ status: 'success', message: 'A new code has been sent.', demoOtp });
});

const logout = (req, res) => {
  res.cookie('jwt', 'loggedout', { httpOnly: true, maxAge: 10 * 1000 });
  res.status(200).json({ status: 'success', message: 'Logged out successfully' });
};

const getMe = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id);
  res.status(200).json({ status: 'success', data: { user } });
});

const updatePassword = catchAsync(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');

  const isMatch = await user.correctPassword(currentPassword, user.password);
  if (!isMatch) {
    return next(new AppError('Current password is incorrect.', 401));
  }

  user.password = newPassword;
  await user.save();

  sendTokenResponse(user, 200, res);
});

module.exports = { register, login, verifyOtp, resendOtp, logout, getMe, updatePassword };
