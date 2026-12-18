const Favourite = require('../models/Favourite');
const Package = require('../models/Package');
const { AppError } = require('../utils/AppError');
const { catchAsync } = require('../utils/catchAsync');

const getFavourites = catchAsync(async (req, res) => {
  const packages = await Favourite.packagesOf(req.user._id);
  res.status(200).json({ status: 'success', results: packages.length, data: { packages } });
});

const addFavourite = catchAsync(async (req, res, next) => {
  const pkg = await Package.findById(req.params.packageId);
  if (!pkg || pkg.status === 'inactive') return next(new AppError('Package not found.', 404));

  const key = { userId: req.user._id, packageId: pkg._id };
  await Favourite.updateOne(key, { $setOnInsert: key }, { upsert: true });

  res.status(200).json({ status: 'success', data: { packageId: pkg._id, favourite: true } });
});

const removeFavourite = catchAsync(async (req, res) => {
  await Favourite.deleteOne({ userId: req.user._id, packageId: req.params.packageId });
  res.status(200).json({ status: 'success', data: { packageId: req.params.packageId, favourite: false } });
});

module.exports = { getFavourites, addFavourite, removeFavourite };
