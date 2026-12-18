const { Priced } = require('../interfaces');

// What a visitor is booking. The price always comes from its pricing strategy, never from the browser.
class BookingOrder {
  #details;
  #pricing;
  #travelers;

  constructor(details, pricing, travelers) {
    this.#details = details;
    this.#pricing = Priced.require(pricing);
    this.#travelers = parseInt(travelers, 10) || 1;
  }

  get travelers() {
    return this.#travelers;
  }

  // The fields of a draft booking owned by this user.
  toDraft(user) {
    return {
      ...this.#details,
      travelers: this.#travelers,
      basePrice: this.#pricing.perPerson(),
      totalPrice: this.#pricing.total(this.#travelers),
      userId: user._id,
      userEmail: user.email,
      status: 'draft',
    };
  }
}

module.exports = BookingOrder;
