const PricingStrategy = require('./PricingStrategy');

class StandardPackagePricing extends PricingStrategy {
  #pkg;

  constructor(pkg) {
    super();
    this.#pkg = pkg;
  }

  perPerson() {
    return this.#pkg.discountedPrice || this.#pkg.price;
  }
}

class DeluxePackagePricing extends PricingStrategy {
  #pkg;

  constructor(pkg) {
    super();
    this.#pkg = pkg;
  }

  perPerson() {
    return this.#pkg.price;
  }
}

class ActivityPricing extends PricingStrategy {
  #activity;

  constructor(activity) {
    super();
    this.#activity = activity;
  }

  perPerson() {
    return this.#activity.price;
  }
}

class HotelPricing extends PricingStrategy {
  #hotel;
  #room;
  #nights;

  constructor(hotel, room, nights) {
    super();
    this.#hotel = hotel;
    this.#room = room;
    this.#nights = nights;
  }

  perPerson() {
    const multiplier = this.#room ? this.#room.mult : 1;
    return Math.round(this.#hotel.price * multiplier * this.#nights);
  }
}

class CustomTripPricing extends PricingStrategy {
  #planner;
  #plan;

  constructor(planner, plan) {
    super();
    this.#planner = planner;
    this.#plan = plan;
  }

  perPerson() {
    return this.#planner.quote(this.#plan).perPerson;
  }
}

module.exports = { StandardPackagePricing, DeluxePackagePricing, ActivityPricing, HotelPricing, CustomTripPricing };
