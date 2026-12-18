const Package = require('../models/Package');
const Booking = require('../models/Booking');
const Review = require('../models/review');
const User = require('../models/User');
const Contact = require('../models/contact');
const Destination = require('../models/Destination');
const Service = require('../models/Service');
const { dashboardStats } = require('../utils/dashboardStats');
const { catchAsync } = require('../utils/catchAsync');

const getAdminDashboard = catchAsync(async (req, res) => {
  const [stats, recentBookings] = await Promise.all([
    dashboardStats(),
    Booking.find({ status: { $ne: 'draft' } }).populate('userId', 'name email').sort('-createdAt').limit(5),
  ]);
  res.render('adminDashboard', { user: req.user, stats, recentBookings });
});

const getAdminBookingsPage = catchAsync(async (req, res) => {
  const filter = { status: { $ne: 'draft' } };
  if (req.query.status) filter.status = req.query.status;

  const bookings = await Booking.find(filter)
    .populate('userId', 'name email image')
    .populate('packageId', 'name type')
    .sort('-createdAt')
    .limit(50);

  const stats = {
    total:     await Booking.countDocuments({ status: { $ne: 'draft' } }),
    confirmed: await Booking.countDocuments({ status: 'confirmed' }),
    cancelled: await Booking.countDocuments({ status: 'cancelled' }),
    revenue:   await Booking.totalRevenue(),
  };

  res.render('adminBookings', { user: req.user, bookings, stats });
});

const getAdminPackagesPage = catchAsync(async (req, res) => {
  const [packages, destinations] = await Promise.all([Package.find().sort('-createdAt'), Destination.find().select('name').sort('name')]);
  res.render('adminPackages', { user: req.user, packages, destinations });
});

const getAdminContactPage = catchAsync(async (req, res) => {
  await Contact.updateMany({ status: 'in-progress' }, { status: 'open' });
  const tickets = await Contact.find().sort('-createdAt');
  res.render('adminContact', { user: req.user, tickets });
});

const getAdminReviewsPage = catchAsync(async (req, res) => {
  const [reviews, packages, services] = await Promise.all([
    Review.find().populate('userId', 'name image').populate('packageId', 'name type city').sort('-createdAt'),
    Package.find().select('name'),
    Service.find().select('name'),
  ]);
  const total = reviews.length;
  const stats = {
    total,
    average: total ? Math.round(reviews.reduce((sum, r) => sum + r.rating, 0) / total * 10) / 10 : 0,
    lowRated: reviews.filter((r) => r.rating <= 2).length,
    unanswered: reviews.filter((r) => !r.adminReply).length,
  };
  res.render('adminReviews', { user: req.user, reviews, items: [...packages, ...services], stats });
});

const getAdminUsersPage = catchAsync(async (req, res) => {
  const users = await User.find().sort('-createdAt');
  res.render('adminUsers', { user: req.user, users });
});

const getAdminReportsPage = catchAsync(async (req, res) => {
  const [allUsers, allBookings, totalRevenue, allReviews, openTickets] = await Promise.all([
    User.find().select('name email role status createdAt nationality phone').sort('-createdAt'),
    Booking.find({ status: { $ne: 'draft' } }).populate('packageId', 'name type').sort('-createdAt'),
    Booking.totalRevenue(),
    Review.find().populate('userId', 'name').sort('-createdAt').limit(20),
    Contact.countDocuments({ status: 'open' }),
  ]);

  res.render('adminReports', {
    user: req.user,
    allUsers: allUsers.map(u => ({
      id: String(u._id),
      name: u.name || '',
      email: u.email || '',
      role: u.role === 'Tourist' ? 'user' : 'admin',
      fullRole: u.role,
      status: u.status || 'active',
      nationality: u.nationality || '',
      joinDate: u.createdAt ? u.createdAt.toISOString().split('T')[0] : '',
    })),
    allBookings: allBookings.map(b => ({
      id: String(b._id),
      bookingNumber: b.bookingNumber,
      customer: b.userEmail,
      type: b.packageType,
      travelers: b.travelers,
      paymentStatus: b.paymentStatus,
      received: b.collectedAmount,
      packageName: b.packageName || (b.packageId && b.packageId.name) || 'Unknown',
      status: b.status,
      totalPrice: b.totalPrice || 0,
      date: b.date || '',
      createdAt: b.createdAt ? b.createdAt.toISOString().split('T')[0] : '',
    })),
    allReviews: allReviews.map(r => ({
      id: String(r._id),
      user: r.userId ? r.userId.name : 'Verified Traveler',
      rating: r.rating || 5,
      review: r.text || r.title || '',
      date: r.createdAt ? r.createdAt.toISOString().split('T')[0] : '',
      photos: r.photos || [],
    })),
    totalRevenue,
    openTickets,
  });
});

const getAdminDestinationsPage = catchAsync(async (req, res) => {
  const [destinations, packages, services] = await Promise.all([
    Destination.find().sort('createdAt'), Package.find().select('city'), Service.find().select('city'),
  ]);
  const uses = {};
  [...packages, ...services].forEach((x) => { uses[x.city] = (uses[x.city] || 0) + 1; });
  res.render('adminDestinations', { user: req.user, destinations, uses });
});

const getAdminServicesPage = catchAsync(async (req, res) => {
  const [services, destinations] = await Promise.all([
    Service.find().sort('city type name'), Destination.find().select('name image').sort('name'),
  ]);
  res.render('adminServices', { user: req.user, services, destinations });
});

module.exports = {
  getAdminDashboard,
  getAdminBookingsPage,
  getAdminPackagesPage,
  getAdminContactPage,
  getAdminReviewsPage,
  getAdminUsersPage,
  getAdminReportsPage,
  getAdminDestinationsPage,
  getAdminServicesPage,
};
