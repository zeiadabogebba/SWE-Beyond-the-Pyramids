const Package = require('../models/Package');
const Booking = require('../models/Booking');
const Review = require('../models/review');
const Favourite = require('../models/Favourite');
const Itinerary = require('../models/Itinerary');

const TYPE_LABEL = { day: 'day packages', week: 'week packages', single: 'single locations' };

// Packages picked for one user: places and package types they saved, planned, booked or rated highly count most.
// People with no history simply get the best rated packages.
const recommendFor = async (userId, limit = 4) => {
  const [packages, bookings, favourites, reviews, plans] = await Promise.all([
    Package.find({ status: 'active' }),
    Booking.find({ userId, status: { $nin: ['draft', 'cancelled'] } }).populate('packageId', 'city type'),
    Favourite.packagesOf(userId),
    Review.find({ userId, rating: { $gte: 4 } }).populate('packageId', 'city type'),
    Itinerary.find({ userId }).populate('destinations', 'name'),
  ]);

  const cities = {};
  const types = {};
  const like = (pkg, weight) => {
    if (!pkg) return;
    cities[pkg.city] = (cities[pkg.city] || 0) + weight;
    types[pkg.type] = (types[pkg.type] || 0) + 1;
  };
  favourites.forEach((p) => like(p, 2));
  reviews.forEach((r) => like(r.packageId, 3));
  bookings.forEach((b) => {
    if (b.packageId) like(b.packageId, 3);
    else String(b.location).split(', ').filter(Boolean).forEach((c) => { cities[c] = (cities[c] || 0) + 3; });
  });
  plans.forEach((plan) => plan.destinations.forEach((d) => { cities[d.name] = (cities[d.name] || 0) + 2; }));

  // Skip what they already booked or saved.
  const known = new Set([
    ...bookings.filter((b) => b.packageId).map((b) => String(b.packageId._id)),
    ...favourites.map((p) => String(p._id)),
  ]);

  return packages
    .filter((p) => !known.has(String(p._id)))
    .map((p) => {
      const city = cities[p.city] || 0;
      const type = types[p.type] || 0;
      const reason = city ? `Because you like ${p.city}` : type ? `Because you like ${TYPE_LABEL[p.type]}` : 'Top rated';
      return { package: p, reason, score: city * 2 + type + p.rating / 5 };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ package: pkg, reason }) => ({ package: pkg, reason }));
};

module.exports = { recommendFor };
