const Destination = require('../models/Destination');
const Service = require('../models/Service');
const Review = require('../models/review');
const TripOption = require('../models/TripOption');
const { loadItems, loadServiceItem } = require('../utils/catalogue');
const { AppError } = require('../utils/AppError');
const { catchAsync } = require('../utils/catchAsync');

const str = (value) => (typeof value === 'string' ? value.trim() : '');

const getDestinationsPage = catchAsync(async (req, res) => {
  const [destinations, items] = await Promise.all([Destination.find({ status: 'active' }).sort('createdAt'), loadItems()]);
  const cards = destinations.map((d) => {
    const here = items.filter((i) => i.city === d.name);
    return {
      slug: d.slug, name: d.name, image: d.image, description: d.description,
      hasGuide: d.guide.pages.length > 0,
      tours: here.filter((i) => i.packageId).length,
      services: here.filter((i) => !i.packageId).length,
    };
  });
  res.render('destinations', { user: req.user || null, cards });
});

const getDestinationPage = catchAsync(async (req, res, next) => {
  const destination = await Destination.findOne({ slug: req.params.slug, status: 'active' });
  if (!destination) return next(new AppError('Destination not found.', 404));
  const items = await loadItems({ city: destination.name });
  res.render('destination', {
    user: req.user || null,
    destination,
    tours: items.filter((i) => i.packageId),
    hotels: items.filter((i) => i.type === 'hotel'),
    activities: items.filter((i) => i.type === 'activity'),
  });
});

const getServicePage = catchAsync(async (req, res, next) => {
  const service = await Service.findById(req.params.id);
  if (!service || service.status !== 'active') return next(new AppError('We could not find that hotel or activity.', 404));
  const [item, destination, rooms, reviews] = await Promise.all([
    loadServiceItem(service),
    Destination.findOne({ name: service.city, status: 'active' }).select('name slug'),
    service.type === 'hotel' ? TripOption.find({ type: 'room' }).sort('mult') : [],
    Review.find({ packageId: service._id, hidden: { $ne: true } }).populate('userId', 'name').sort('-date').limit(10),
  ]);
  res.render('service', { user: req.user || null, service, item, destination, rooms, reviews });
});

const getSearchPage = catchAsync(async (req, res) => {
  const query = {
    q: str(req.query.q), type: str(req.query.type), city: str(req.query.city),
    max: str(req.query.max), rating: str(req.query.rating), sort: str(req.query.sort),
  };
  const words = query.q.toLowerCase().split(/\s+/).filter(Boolean);
  const max = Number(query.max) || 0;
  const rating = Number(query.rating) || 0;

  const all = await loadItems();
  const items = all.filter((i) => {
    const haystack = [i.name, i.city, i.typeLabel, i.description, i.includes].join(' ').toLowerCase();
    return words.every((w) => haystack.includes(w))
      && (!query.type || i.type === query.type)
      && (!query.city || i.city === query.city)
      && (!max || i.price <= max)
      && (!rating || i.rating >= rating);
  });
  if (query.sort === 'price-low') items.sort((a, b) => a.price - b.price);
  if (query.sort === 'price-high') items.sort((a, b) => b.price - a.price);

  res.render('search', { user: req.user || null, query, items, cities: [...new Set(all.map((i) => i.city))].sort() });
});

const getComparePage = catchAsync(async (req, res) => {
  const keys = str(req.query.items).split(',');
  const all = await loadItems();
  const items = [...new Set(keys)].map((k) => all.find((i) => i.key === k)).filter(Boolean).slice(0, 3);
  res.render('compare', { user: req.user || null, items });
});

module.exports = {
  getDestinationsPage,
  getDestinationPage,
  getServicePage,
  getSearchPage,
  getComparePage,
};
