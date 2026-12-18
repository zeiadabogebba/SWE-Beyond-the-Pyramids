const Booking = require('../models/Booking');
const bookingEvents = require('../domain/events');
const { AppError } = require('../utils/AppError');
const { catchAsync } = require('../utils/catchAsync');

// Loads the user's own booking into req.booking, when its deposit is verified and the second payment is due.
const loadAwaitingBalance = catchAsync(async (req, res, next) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) return next(new AppError('Booking not found.', 404));
  if (!booking.isOwnedBy(req.user)) {
    return next(new AppError('You do not have permission to update this booking.', 403));
  }
  if (booking.status === 'cancelled' || booking.paymentStatus !== 'half paid') {
    return next(new AppError('This booking is not awaiting a second payment.', 400));
  }
  req.booking = booking;
  next();
});

const uploadBalanceScreenshot = catchAsync(async (req, res, next) => {
  if (!req.file) return next(new AppError('Please upload an image file.', 400));
  req.booking.paymentScreenshot2 = req.file.path;
  req.booking.paymentStatus = 'verifying payment 2';
  await req.booking.save();
  res.status(200).json({ status: 'success', data: { url: req.file.path, paymentStatus: req.booking.paymentStatus } });
});

const getMyBookings = catchAsync(async (req, res) => {
  const bookings = await Booking.find({
    userId: req.user._id,
    status: { $ne: 'draft' },
  })
    .populate('packageId', 'name type city image')
    .sort('-createdAt');

  res.status(200).json({
    status: 'success',
    results: bookings.length,
    data: { bookings },
  });
});

const getBooking = catchAsync(async (req, res, next) => {
  const booking = await Booking.findById(req.params.id).populate('packageId', 'name type city image');
  if (!booking) return next(new AppError('Booking not found.', 404));

  if (!booking.canBeSeenBy(req.user)) {
    return next(new AppError('You do not have permission to view this booking.', 403));
  }

  res.status(200).json({ status: 'success', data: { booking } });
});

const cancelBooking = catchAsync(async (req, res, next) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) return next(new AppError('Booking not found.', 404));

  if (!booking.canBeSeenBy(req.user)) {
    return next(new AppError('You do not have permission to cancel this booking.', 403));
  }

  if (booking.status === 'cancelled') {
    return next(new AppError('This booking is already cancelled.', 400));
  }

  booking.status = 'cancelled';
  booking.cancellationReason = String(req.body.reason || '').slice(0, 500);
  await booking.save();
  await bookingEvents.notify('cancelled', booking);

  res.status(200).json({ status: 'success', data: { booking } });
});

const getAllBookings = catchAsync(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.type)   filter.packageType = req.query.type;

  const page  = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 20;
  const skip  = (page - 1) * limit;

  const bookings = await Booking.find(filter)
    .populate('userId', 'name email image')
    .populate('packageId', 'name type city')
    .sort('-createdAt')
    .skip(skip)
    .limit(limit);

  const total = await Booking.countDocuments(filter);

  res.status(200).json({
    status: 'success',
    results: bookings.length,
    total,
    data: { bookings },
  });
});

const updateBookingStatus = catchAsync(async (req, res, next) => {
  const { status, reason } = req.body;
  const tripStatuses = ['confirmed', 'cancelled', 'checked-in', 'checked-out'];
  // Steps an admin sets after checking a transfer screenshot.
  const paymentSteps = ['verifying', 'half paid', 'fully paid'];
  if (![...tripStatuses, ...paymentSteps].includes(status)) {
    return next(new AppError('Invalid booking status.', 400));
  }

  const booking = await Booking.findById(req.params.id);
  if (!booking || booking.status === 'draft') return next(new AppError('Booking not found.', 404));

  const before = { status: booking.status, paymentStatus: booking.paymentStatus };
  if (paymentSteps.includes(status)) {
    if (booking.status === 'cancelled') return next(new AppError('This booking is cancelled.', 400));
    booking.paymentStatus = status;
  } else {
    booking.status = status;
    if (status === 'cancelled' && reason) booking.cancellationReason = reason;
  }
  const changed = booking.status !== before.status || booking.paymentStatus !== before.paymentStatus;
  await booking.save();
  if (changed) await bookingEvents.notify(status, booking);
  await booking.populate([
    { path: 'userId', select: 'name email image' },
    { path: 'packageId', select: 'name type' },
  ]);

  res.status(200).json({ status: 'success', data: { booking } });
});

module.exports = {
  loadAwaitingBalance,
  uploadBalanceScreenshot,
  getMyBookings,
  getBooking,
  cancelBooking,
  getAllBookings,
  updateBookingStatus,
};
