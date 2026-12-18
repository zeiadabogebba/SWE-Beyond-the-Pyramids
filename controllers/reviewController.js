const Review = require('../models/review');
const Package = require('../models/Package');
const Service = require('../models/Service');
const Booking = require('../models/Booking');
const { AppError } = require('../utils/AppError');
const { catchAsync } = require('../utils/catchAsync');

// Reviews a package (packageId), or a hotel or activity (serviceId).
const createReview = catchAsync(async (req, res) => {
  const { packageId, serviceId, rating, title, text } = req.body;
  const Model = serviceId ? Service : Package;
  const item = await Model.findById(serviceId || packageId);
  if (!item) throw new AppError('We could not find what you want to review.', 404);

  const allowed = await Booking.canReview(req.user._id);
  if (!allowed.includes(String(item._id))) throw new AppError('You can write a review after you book and we confirm your payment.', 403);

  const key = { packageId: item._id, userId: req.user._id };
  if (await Review.exists(key)) throw new AppError(`You have already reviewed this ${serviceId ? item.type : 'package'}.`, 400);

  const review = await Review.create({ ...key, itemModel: Model.modelName, email: req.user.email, rating, title, text });
  res.status(201).json({ status: 'success', data: { review } });
});

const getPackageReviews = catchAsync(async (req, res) => {
  const reviews = await Review.find({ packageId: req.params.packageId, hidden: { $ne: true } })
    .populate('userId', 'name image')
    .sort('-date');

  res.status(200).json({
    status: 'success',
    results: reviews.length,
    data: { reviews },
  });
});

const getAllReviews = catchAsync(async (req, res) => {
  const reviews = await Review.find()
    .populate('userId', 'name email image')
    .populate('packageId', 'name type')
    .sort('-date');

  res.status(200).json({
    status: 'success',
    results: reviews.length,
    data: { reviews },
  });
});

const getMyReviews = catchAsync(async (req, res) => {
  const reviews = await Review.find({ userId: req.user._id })
    .populate('packageId', 'name type')
    .sort('-date');
  res.status(200).json({ status: 'success', data: { reviews } });
});

const deleteReview = catchAsync(async (req, res, next) => {
  const review = await Review.findById(req.params.id);
  if (!review) return next(new AppError('Review not found.', 404));

  const isOwner = review.userId.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'Admin';

  if (!isOwner && !isAdmin) {
    return next(new AppError('You do not have permission to delete this review.', 403));
  }

  await Review.findOneAndDelete({ _id: req.params.id });

  res.status(204).json({ status: 'success', data: null });
});

// Public reply shown under a review. An empty reply removes it.
const replyToReview = catchAsync(async (req, res, next) => {
  const review = await Review.findById(req.params.id);
  if (!review) return next(new AppError('Review not found.', 404));

  const reply = String(req.body.reply || '').trim();
  if (reply.length > 1000) return next(new AppError('A reply can be at most 1000 characters.', 400));

  review.adminReply = reply;
  review.adminReplyAt = reply ? new Date() : null;
  await review.save();
  await review.populate([
    { path: 'userId', select: 'name image' },
    { path: 'packageId', select: 'name type city' },
  ]);

  res.status(200).json({ status: 'success', data: { review } });
});

// Hides a review from the site (and from the package rating) without deleting it, or shows it again.
const setReviewHidden = catchAsync(async (req, res, next) => {
  const review = await Review.findById(req.params.id);
  if (!review) return next(new AppError('Review not found.', 404));
  review.hidden = req.body.hidden === true;
  await review.save();
  await review.populate([
    { path: 'userId', select: 'name image' },
    { path: 'packageId', select: 'name type city' },
  ]);
  res.status(200).json({ status: 'success', data: { review } });
});

// Runs before an upload, so nobody can change the photos of someone else's review.
const loadOwnReview = catchAsync(async (req, res, next) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new AppError('Review not found.', 404);
  if (String(review.userId) !== String(req.user._id)) throw new AppError('This is not your review.', 403);
  req.review = review;
  next();
});

const uploadReviewPhotos = catchAsync(async (req, res) => {
  const photos = (req.files || []).map((f) => f.path);
  Object.assign(req.review, { photos, photosCount: photos.length });
  await req.review.save();
  res.status(200).json({ status: 'success', data: { review: req.review } });
});

module.exports = { createReview, getPackageReviews, getAllReviews, getMyReviews, deleteReview, replyToReview, setReviewHidden, loadOwnReview, uploadReviewPhotos };
