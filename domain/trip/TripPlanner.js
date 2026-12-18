const Destination = require('../../models/Destination');
const Service = require('../../models/Service');
const TripOption = require('../../models/TripOption');
const { isIsoDay, nightsBetween, addDays, isPast } = require('../../utils/dates');

const MAX_DESTINATIONS = 5;
const MAX_DAYS = 14;

const list = (value) => (Array.isArray(value) ? value : []);
const text = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

// Days in a plan, counting both the first and the last one.
const dayCount = (start, end) => (isIsoDay(start) && isIsoDay(end) ? nightsBetween(start, end) + 1 : 0);

// Checks and prices the plans made in the Custom Trip wizard.
class TripPlanner {
  #catalogue;

  constructor(catalogue) {
    this.#catalogue = catalogue;
  }

  // A planner with everything the wizard can offer right now.
  static async load() {
    const [destinations, services, rooms] = await Promise.all([
      Destination.find({ status: 'active', tripPrice: { $gt: 0 } }).select('name slug image tripPrice').sort('createdAt'),
      Service.find({ status: 'active' }).sort('price'),
      TripOption.find({ type: 'room' }).sort('mult'),
    ]);
    const byId = (list) => new Map(list.map((x) => [String(x._id), x]));
    return new TripPlanner({
      destinations,
      services,
      rooms,
      destinationById: byId(destinations),
      serviceById: byId(services),
      roomById: new Map(rooms.map((r) => [r.optId, r])),
    });
  }

  get catalogue() {
    return this.#catalogue;
  }

  placesIn(plan) {
    return plan.destinations.map((id) => this.#catalogue.destinationById.get(String(id)).name);
  }

  // Turns what the wizard sent into a valid plan. Choices that do not exist (any more) are dropped.
  clean(body) {
    const destinations = [...new Set(list(body.destinations).map(String))]
      .filter((id) => this.#catalogue.destinationById.has(id))
      .slice(0, MAX_DESTINATIONS);

    let startDate = isIsoDay(body.startDate) ? body.startDate : '';
    let endDate = isIsoDay(body.endDate) ? body.endDate : '';
    let count = dayCount(startDate, endDate);
    if (startDate && endDate && (count < 2 || count > MAX_DAYS)) { endDate = ''; count = 0; }

    const days = list(body.days).slice(0, count).map((d) => {
      const day = d || {};
      const destinationId = destinations.includes(String(day.destinationId)) ? String(day.destinationId) : destinations[0];
      return {
        destinationId,
        activities: [...new Set(list(day.activities).map(String))].filter((id) => destinationId && this.#serviceIn(id, 'activity', destinationId)),
        notes: text(day.notes, 300),
      };
    });

    const stays = [];
    list(body.stays).forEach((s) => {
      const stay = s || {};
      const destinationId = String(stay.destinationId);
      if (!destinations.includes(destinationId) || stays.some((x) => x.destinationId === destinationId)) return;
      if (!this.#serviceIn(stay.hotelId, 'hotel', destinationId)) return;
      stays.push({ destinationId, hotelId: String(stay.hotelId), room: this.#catalogue.roomById.has(stay.room) ? stay.room : '' });
    });

    const names = destinations.map((id) => this.#catalogue.destinationById.get(id).name);
    return {
      title: text(body.title, 80) || `${names.slice(0, 2).join(' & ')} trip`,
      destinations,
      startDate,
      endDate,
      travelers: Math.min(15, Math.max(1, parseInt(body.travelers, 10) || 1)),
      days,
      stays,
      specialRequests: text(body.specialRequests, 1000),
    };
  }

  // Why a saved plan cannot be booked yet, or null when it can.
  problemWith(plan) {
    const count = dayCount(plan.startDate, plan.endDate);
    if (!plan.destinations.length) return 'Please choose at least one destination.';
    if (!count) return 'Please choose the trip dates.';
    if (isPast(plan.startDate)) return 'The trip dates have passed. Please choose new ones.';
    if (plan.days.length !== count) return 'Please plan every day of the trip.';

    const gone = plan.destinations.some((id) => !this.#catalogue.destinationById.has(String(id)))
      || plan.days.some((d) => !this.#catalogue.destinationById.has(String(d.destinationId)) || d.activities.some((id) => !this.#catalogue.serviceById.has(String(id))))
      || plan.stays.some((s) => !this.#catalogue.serviceById.has(String(s.hotelId)));
    return gone ? 'Something in this plan is no longer available. Please open it, check your choices and save it again.' : null;
  }

  // Price per traveller and a readable day-by-day schedule. The same sums as public/js/customTrip.js.
  quote(plan) {
    let price = plan.destinations.reduce((sum, id) => sum + this.#catalogue.destinationById.get(String(id)).tripPrice, 0);

    const schedule = plan.days.map((day, i) => {
      const stay = plan.stays.find((s) => String(s.destinationId) === String(day.destinationId));
      const hotel = stay && this.#catalogue.serviceById.get(String(stay.hotelId));
      const room = stay && this.#catalogue.roomById.get(stay.room);
      const sleepsHere = hotel && i < plan.days.length - 1;
      const activities = day.activities.map((id) => this.#catalogue.serviceById.get(String(id)));

      if (sleepsHere) price += hotel.price * (room ? room.mult : 1);
      activities.forEach((a) => { price += a.price; });

      return {
        date: addDays(plan.startDate, i),
        place: this.#catalogue.destinationById.get(String(day.destinationId)).name,
        hotel: sleepsHere ? hotel.name + (room ? ` (${room.name})` : '') : '',
        activities: activities.map((a) => a.name),
        notes: day.notes || '',
      };
    });

    return { perPerson: Math.round(price), schedule };
  }

  #serviceIn(id, type, destinationId) {
    const s = this.#catalogue.serviceById.get(String(id));
    return s && s.type === type && s.city === this.#catalogue.destinationById.get(destinationId).name;
  }
}

module.exports = TripPlanner;
