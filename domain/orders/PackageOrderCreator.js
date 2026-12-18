const Package = require('../../models/Package');
const { AppError } = require('../../utils/AppError');
const { isPast } = require('../../utils/dates');
const { StandardPackagePricing, DeluxePackagePricing } = require('../pricing/strategies');
const BookingOrder = require('./BookingOrder');
const OrderCreator = require('./OrderCreator');

class PackageOrderCreator extends OrderCreator {
  async createOrder() {
    const { packageId, date, tier, travelers } = this.request;
    const pkg = await Package.findById(packageId);
    if (!pkg || pkg.status === 'inactive') throw new AppError('Package not found.', 404);
    if (typeof date !== 'string' || isNaN(new Date(date)) || isPast(date)) throw new AppError('Please choose a travel date.', 400);

    const deluxe = tier === 'deluxe';
    const details = {
      packageId: pkg._id,
      packageName: pkg.name,
      packageType: pkg.type,
      location: pkg.city,
      date,
      tier: deluxe ? 'deluxe' : 'standard',
    };
    return new BookingOrder(details, deluxe ? new DeluxePackagePricing(pkg) : new StandardPackagePricing(pkg), travelers);
  }
}

module.exports = PackageOrderCreator;
