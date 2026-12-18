const Itinerary = require('../../models/Itinerary');
const { AppError } = require('../../utils/AppError');
const { CustomTripPricing } = require('../pricing/strategies');
const TripPlanner = require('../trip/TripPlanner');
const BookingOrder = require('./BookingOrder');
const OrderCreator = require('./OrderCreator');

// A trip saved in the Custom Trip wizard.
class TripOrderCreator extends OrderCreator {
  async createOrder() {
    const plan = await Itinerary.findOne({ _id: this.request.itineraryId, userId: this.user._id });
    if (!plan) throw new AppError('Saved plan not found.', 404);

    const planner = await TripPlanner.load();
    const problem = planner.problemWith(plan);
    if (problem) throw new AppError(problem, 400);

    const details = {
      itineraryId: plan._id,
      packageName: plan.title,
      packageType: 'custom',
      isCustom: true,
      tier: 'Architect Custom',
      location: planner.placesIn(plan).join(', '),
      date: `${plan.startDate} to ${plan.endDate}`,
      specialRequests: plan.specialRequests,
      tripPlan: planner.quote(plan).schedule,
    };
    return new BookingOrder(details, new CustomTripPricing(planner, plan), plan.travelers);
  }
}

module.exports = TripOrderCreator;
