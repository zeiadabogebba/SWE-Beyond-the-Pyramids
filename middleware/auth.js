const User = require('../models/User');
const LoginSession = require('../domain/auth/LoginSession');
const { AppError } = require('../utils/AppError');

// Finds the logged-in user of a request, or throws.
const authenticate = async (req, res) => {
  const bearer = (req.headers.authorization || '').match(/^Bearer (.+)$/);
  const token = bearer ? bearer[1] : req.cookies && req.cookies.jwt;
  if (!token) throw new AppError('You are not logged in. Please log in to access this page.', 401);

  const session = LoginSession.fromToken(token);
  const user = await User.findById(session.userId);
  if (!user) throw new AppError('The user belonging to this token no longer exists.', 401);
  if (user.status === 'suspended') throw new AppError('Your account has been suspended. Please contact support.', 403);
  if (user.changedPasswordAfter(session.lastActive)) throw new AppError('User recently changed password. Please log in again.', 401);

  if (!bearer && session.needsRenewal) session.saveTo(res);
  req.user = user;
  res.locals.user = user;
};

// Only logged-in users may continue.
const protect = (req, res, next) => {
  if (req.user) return next();
  authenticate(req, res).then(() => next(), next);
};

// Visitors may continue too.
const optionalAuth = (req, res, next) => {
  authenticate(req, res).then(() => next(), () => next());
};

const authorize = (...roles) => (req, res, next) => {
  if (!req.user) return next(new AppError('You are not logged in.', 401));
  if (!roles.includes(req.user.role)) return next(new AppError('You do not have permission to perform this action.', 403));
  next();
};

module.exports = { protect, optionalAuth, authorize };
