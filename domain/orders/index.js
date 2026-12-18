const PackageOrderCreator = require('./PackageOrderCreator');
const ServiceOrderCreator = require('./ServiceOrderCreator');
const TripOrderCreator = require('./TripOrderCreator');

// Picks the creator that fits what the visitor asked to book.
const creatorFor = (request, user) => {
  const Creator = request.itineraryId ? TripOrderCreator
    : request.serviceId ? ServiceOrderCreator
    : PackageOrderCreator;
  return new Creator(request, user);
};

module.exports = { creatorFor };
