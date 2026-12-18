const Service = require('../../models/Service');
const TripOption = require('../../models/TripOption');
const { AppError } = require('../../utils/AppError');
const { isIsoDay, nightsBetween, isPast } = require('../../utils/dates');
const { ActivityPricing, HotelPricing } = require('../pricing/strategies');
const BookingOrder = require('./BookingOrder');
const OrderCreator = require('./OrderCreator');

// A hotel or an activity booked on its own.
class ServiceOrderCreator extends OrderCreator {
  async createOrder() {
    const service = await Service.findById(this.request.serviceId);
    if (!service || service.status === 'inactive') throw new AppError('This hotel or activity is not available.', 404);
    if (!isIsoDay(this.request.date) || isPast(this.request.date)) throw new AppError('Please choose a date.', 400);

    const details = { serviceId: service._id, packageName: service.name, packageType: service.type, location: service.city, tier: '' };
    return service.type === 'hotel' ? this.#hotelOrder(service, details) : this.#activityOrder(service, details);
  }

  #activityOrder(activity, details) {
    const { date, travelers } = this.request;
    return new BookingOrder({ ...details, date }, new ActivityPricing(activity), travelers);
  }

  async #hotelOrder(hotel, details) {
    const { date, endDate, room, travelers } = this.request;
    const nights = isIsoDay(endDate) ? nightsBetween(date, endDate) : 0;
    if (nights < 1 || nights > 30) throw new AppError('Please choose a check-out date, 1 to 30 nights after check-in.', 400);

    const roomType = await TripOption.findOne({ type: 'room', optId: String(room) });
    const packageName = hotel.name + (roomType ? ` (${roomType.name})` : '');
    return new BookingOrder({ ...details, packageName, date: `${date} to ${endDate}` }, new HotelPricing(hotel, roomType, nights), travelers);
  }
}

module.exports = ServiceOrderCreator;
