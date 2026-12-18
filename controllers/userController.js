const User = require('../models/User');
const Favourite = require('../models/Favourite');
const Itinerary = require('../models/Itinerary');
const { AppError } = require('../utils/AppError');
const { catchAsync } = require('../utils/catchAsync');
const cloudinary = require('cloudinary').v2;

const getProfile = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id);
  res.status(200).json({ status: 'success', data: { user } });
});

const updateProfile = catchAsync(async (req, res) => {
  const { name, phone, nationality, dob } = req.body;
  const updatedUser = await User.findByIdAndUpdate(
    req.user._id,
    { name, phone, nationality, dob },
    { new: true, runValidators: true }
  );
  res.status(200).json({ status: 'success', data: { user: updatedUser } });
});

const uploadAvatar = catchAsync(async (req, res, next) => {
  if (!req.file) return next(new AppError('Please upload an image file.', 400));

  const imageUrl = req.file.path;
  const updatedUser = await User.findByIdAndUpdate(
    req.user._id,
    { image: imageUrl },
    { new: true }
  );

  res.status(200).json({ status: 'success', data: { user: updatedUser, imageUrl } });
});

const removeAvatar = catchAsync(async (req, res) => {
  const updatedUser = await User.findByIdAndUpdate(
    req.user._id,
    { image: null },
    { new: true }
  );
  res.status(200).json({ status: 'success', data: { user: updatedUser } });
});

const deleteAccount = catchAsync(async (req, res) => {
  await User.findByIdAndDelete(req.user._id);
  await Favourite.deleteMany({ userId: req.user._id });
  await Itinerary.deleteMany({ userId: req.user._id });
  res.cookie('jwt', 'loggedout', { httpOnly: true, maxAge: 10 * 1000 });
  res.status(204).json({ status: 'success', data: null });
});

const getAllUsers = catchAsync(async (req, res) => {
  const filter = {};
  if (req.query.role)   filter.role   = req.query.role;
  if (req.query.status) filter.status = req.query.status;

  const users = await User.find(filter).sort('-createdAt');
  const total = await User.countDocuments(filter);

  res.status(200).json({
    status: 'success',
    results: users.length,
    total,
    data: { users },
  });
});

const updateUserStatus = catchAsync(async (req, res, next) => {
  const { status } = req.body;
  if (!['active', 'suspended'].includes(status)) {
    return next(new AppError('Status must be active or suspended.', 400));
  }

  const user = await User.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!user) return next(new AppError('User not found.', 404));

  res.status(200).json({ status: 'success', data: { user } });
});

const deleteUser = catchAsync(async (req, res, next) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return next(new AppError('User not found.', 404));
  await Favourite.deleteMany({ userId: user._id });
  await Itinerary.deleteMany({ userId: user._id });

  res.status(204).json({ status: 'success', data: null });
});

const updateUserRole = catchAsync(async (req, res, next) => {
  const { role } = req.body;
  if (!['Tourist', 'Admin'].includes(role)) {
    return next(new AppError('Invalid role.', 400));
  }

  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
  if (!user) return next(new AppError('User not found.', 404));

  res.status(200).json({ status: 'success', data: { user } });
});

const adminUpdateUserProfile = catchAsync(async (req, res, next) => {
  const { name, phone, nationality, image, removeImage } = req.body;
  const update = {};
  if (name)        update.name        = name;
  if (phone)       update.phone       = phone;
  if (nationality) update.nationality = nationality;

  if (removeImage) {
    update.image = null;
  } else if (image) {
    const result = await cloudinary.uploader.upload(image, {
      folder: 'beyond-pyramids/avatars',
      transformation: [{ width: 400, height: 400, crop: 'fill', quality: 'auto' }],
    });
    update.image = result.secure_url;
  }

  const user = await User.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
  if (!user) return next(new AppError('User not found.', 404));

  res.status(200).json({ status: 'success', data: { user } });
});

module.exports = {
  getProfile,
  updateProfile,
  uploadAvatar,
  removeAvatar,
  deleteAccount,
  getAllUsers,
  updateUserStatus,
  deleteUser,
  updateUserRole,
  adminUpdateUserProfile,
};
