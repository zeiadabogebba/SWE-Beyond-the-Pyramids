const User = require('../models/User');
const Booking = require('../models/Booking');
const { dashboardStats } = require('../utils/dashboardStats');
const { catchAsync } = require('../utils/catchAsync');

const getStats = catchAsync(async (req, res) => {
  res.status(200).json({ status: 'success', data: await dashboardStats() });
});

const getRecentActivity = catchAsync(async (req, res) => {
  const recentBookings = await Booking.find({ status: { $ne: 'draft' } })
    .populate('userId', 'name email image')
    .populate('packageId', 'name type')
    .sort('-createdAt')
    .limit(10);

  res.status(200).json({
    status: 'success',
    data: { recentBookings },
  });
});

const getAdminUsers = catchAsync(async (req, res) => {
  const filter = {};
  if (req.query.role)   filter.role   = req.query.role;
  if (req.query.status) filter.status = req.query.status;

  const users = await User.find(filter).sort('-joinDate');
  const total = await User.countDocuments(filter);

  res.status(200).json({
    status: 'success',
    results: users.length,
    total,
    data: { users },
  });
});

module.exports = { getStats, getRecentActivity, getAdminUsers };
