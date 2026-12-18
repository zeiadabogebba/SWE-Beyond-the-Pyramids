// Strategy pattern: every kind of booking has its own way to work out the price of one traveller.
class PricingStrategy {
  constructor() {
    if (new.target === PricingStrategy) throw new TypeError('PricingStrategy is abstract.');
  }

  perPerson() {
    throw new Error(`${this.constructor.name} must implement perPerson().`);
  }

  total(travelers) {
    return this.perPerson() * travelers;
  }
}

module.exports = PricingStrategy;
