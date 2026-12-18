const User = require('../models/User');
const Package = require('../models/Package');
const Booking = require('../models/Booking');
const Review = require('../models/review');
const Contact = require('../models/contact');

// The numbers at the top of the admin dashboard.
const dashboardStats = async () => {
  const [totalUsers, totalBookings, totalRevenue, activePackages, totalReviews, openTickets, cancelledBookings] = await Promise.all([
    User.countDocuments({ role: 'Tourist' }),
    Booking.countDocuments({ status: { $nin: ['cancelled', 'draft'] } }),
    Booking.totalRevenue(),
    Package.countDocuments({ status: 'active' }),
    Review.countDocuments(),
    Contact.countDocuments({ status: 'open' }),
    Booking.countDocuments({ status: 'cancelled' }),
  ]);
  return { totalUsers, totalBookings, totalRevenue, activePackages, totalReviews, openTickets, cancelledBookings };
};

module.exports = { dashboardStats };
