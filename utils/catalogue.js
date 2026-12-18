const Package = require('../models/Package');
const Service = require('../models/Service');
const Destination = require('../models/Destination');

const TYPE_LABEL = {
  day: 'Day Package', week: 'Week Package', single: 'Single Location', hotel: 'Hotel', activity: 'Activity',
};

const hours = (n) => (n ? `${n} hour${n === 1 ? '' : 's'}` : '');

// Packages, hotels and activities in one shape, so they can share cards, search results and the comparison table.
const packageItem = (p) => ({
  key: 'package-' + p._id,
  packageId: String(p._id),
  url: '/packages/' + p._id,
  type: p.type,
  typeLabel: TYPE_LABEL[p.type],
  name: p.name,
  city: p.city,
  image: p.image,
  description: p.description,
  price: p.discountedPrice || p.price,
  priceUnit: 'per person',
  rating: p.rating,
  duration: p.type === 'week' ? (p.durationDays ? `${p.durationDays} days` : '') : hours(p.duration || p.recommendedDuration),
  includes: p.includedServices,
  hotel: p.hotelName,
  openingHours: p.openingHours,
});

const serviceItem = (s, imageOf) => ({
  key: 'service-' + s._id,
  url: '/services/' + s._id,
  type: s.type,
  typeLabel: TYPE_LABEL[s.type],
  name: s.name,
  city: s.city,
  image: s.image || imageOf.get(s.city) || '/images/WebsiteBanner.png',
  description: s.description,
  price: s.price,
  priceUnit: s.type === 'hotel' ? 'per person, per night' : 'per person',
  rating: s.rating,
  duration: s.type === 'hotel' ? '' : hours(s.duration),
  hotel: s.type === 'hotel' && s.stars ? `${s.stars}-star` : '',
});

// Hotels and activities without a photo show the photo of their destination.
const destinationImages = async () => new Map((await Destination.find().select('name image')).map((d) => [d.name, d.image]));

// Every active package, hotel and activity, best rated first. `filter` is a Mongo filter such as { city }.
const loadItems = async (filter = {}) => {
  const [packages, services, images] = await Promise.all([
    Package.find({ ...filter, status: 'active' }).sort('-rating'),
    Service.find({ ...filter, status: 'active' }).sort('type price'),
    destinationImages(),
  ]);
  return [...packages.map(packageItem), ...services.map((s) => serviceItem(s, images))];
};

const loadServiceItem = async (service) => serviceItem(service, await destinationImages());

module.exports = { loadItems, loadServiceItem };
