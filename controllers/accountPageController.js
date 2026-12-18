const Package = require('../models/Package');
const Booking = require('../models/Booking');
const Favourite = require('../models/Favourite');
const Itinerary = require('../models/Itinerary');
const Notification = require('../models/Notification');
const Service = require('../models/Service');
const TripPlanner = require('../domain/trip/TripPlanner');
const { recommendFor } = require('../utils/recommend');
const { AppError } = require('../utils/AppError');
const { catchAsync } = require('../utils/catchAsync');
const { settings, paymentMethods } = require('../config/payment');

const getDashboard = catchAsync(async (req, res) => {
  if (req.user.role === 'Admin') return res.redirect('/admin');
  const [recentBooking, totalBookings, recommended, favourites, updates] = await Promise.all([
    Booking.findOne({
      userId: req.user._id,
      status: { $nin: ['draft', 'cancelled'] },
    })
      .populate('packageId', 'name type city image')
      .sort('-createdAt'),
    Booking.countDocuments({
      userId: req.user._id,
      status: { $ne: 'draft' },
    }),
    recommendFor(req.user._id),
    Favourite.packagesOf(req.user._id),
    Notification.find({ userId: req.user._id }).sort('-createdAt').limit(5),
  ]);

  res.render('userDashboard', { user: req.user, recentBooking, totalBookings, recommended, favourites, updates });
});

const getProfilePage = catchAsync(async (req, res) => {
  const bookings = await Booking.find({ userId: req.user._id, status: { $ne: 'draft' } })
    .populate('packageId', 'name type city image')
    .sort('-createdAt');

  res.render('userProfile', { user: req.user, bookings });
});

const getMyBookingsPage = catchAsync(async (req, res) => {
  const bookings = await Booking.find({ userId: req.user._id, status: { $ne: 'draft' } })
    .populate('packageId', 'name type city image')
    .sort('-createdAt');

  res.render('myBookings', { user: req.user, bookings });
});

const getBookingSummaryPage = catchAsync(async (req, res, next) => {
  const draftId = req.query.draftId;
  if (!draftId) return res.redirect('/packages/day');

  const booking = await Booking.findById(draftId).populate('packageId', 'name type city image price discountedPrice');
  if (!booking || !booking.isOwnedBy(req.user)) {
    return next(new AppError('Booking not found.', 404));
  }

  if (booking.status !== 'draft') return res.redirect('/booking/' + booking._id);
  // The summary needs the traveller and payment choices from the previous step.
  if (!booking.paymentMethod || !booking.paymentPlan) return res.redirect('/booking/travellers?draftId=' + booking._id);

  res.render('bookingSummary', { user: req.user, booking, paymentMethods: paymentMethods() });
});

const getTravellersPage = catchAsync(async (req, res, next) => {
  const draftId = req.query.draftId;
  if (!draftId) return res.redirect('/packages/day');

  const booking = await Booking.findById(draftId).populate('packageId', 'name type city');
  if (!booking || !booking.isOwnedBy(req.user)) {
    return next(new AppError('Booking not found.', 404));
  }

  if (booking.status !== 'draft') return res.redirect('/booking/' + booking._id);

  res.render('travellers', { user: req.user, booking, paymentMethods: paymentMethods(), settings });
});

const getBookingDetailsPage = catchAsync(async (req, res, next) => {
  const booking = await Booking.findById(req.params.id)
    .populate('packageId', 'name type city image')
    .populate('userId', 'name email');

  if (!booking) return next(new AppError('Booking not found.', 404));

  if (!booking.canBeSeenBy(req.user)) return next(new AppError('Access denied.', 403));

  res.render('bookingDetails', { user: req.user, booking, paymentMethods: paymentMethods() });
});

const getWriteReviewPage = catchAsync(async (req, res) => {
  // Only what this user has booked and paid for.
  const _id = { $in: await Booking.canReview(req.user._id) };
  const [packages, services] = await Promise.all([
    Package.find({ _id }).select('name type city'),
    Service.find({ _id }).select('name type city'),
  ]);
  res.render('writeReview', { user: req.user, items: [...packages, ...services] });
});

const getCustomTripPage = catchAsync(async (req, res) => {
  const [planner, plans, booked] = await Promise.all([
    TripPlanner.load(),
    Itinerary.find({ userId: req.user._id }).populate('destinations', 'name').sort('-updatedAt'),
    Booking.distinct('itineraryId', { userId: req.user._id, status: { $nin: ['draft', 'cancelled'] } }),
  ]);
  const { catalogue } = planner;
  const bookedIds = booked.map(String);

  res.render('customTrip', {
    user: req.user,
    plans: plans.map((p) => ({
      id: String(p._id),
      title: p.title,
      places: p.destinations.map((d) => d.name).join(', '),
      dates: p.startDate && p.endDate ? `${p.startDate} to ${p.endDate}` : 'No dates yet',
      booked: bookedIds.includes(String(p._id)),
    })),
    plan: plans.find((p) => String(p._id) === req.query.plan) || null,
    trip: {
      destinations: catalogue.destinations,
      hotels: catalogue.services.filter((s) => s.type === 'hotel'),
      activities: catalogue.services.filter((s) => s.type === 'activity'),
      rooms: catalogue.rooms,
    },
  });
});

module.exports = {
  getDashboard,
  getProfilePage,
  getMyBookingsPage,
  getBookingSummaryPage,
  getTravellersPage,
  getBookingDetailsPage,
  getWriteReviewPage,
  getCustomTripPage,
};
