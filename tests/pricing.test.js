const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const PricingStrategy = require('../domain/pricing/PricingStrategy');
const { StandardPackagePricing, DeluxePackagePricing, ActivityPricing, HotelPricing, CustomTripPricing } = require('../domain/pricing/strategies');

describe('Pricing strategies', () => {
  test('a standard package uses the discounted price', () => {
    assert.equal(new StandardPackagePricing({ price: 1000, discountedPrice: 800 }).perPerson(), 800);
  });

  test('a standard package without a discount uses the full price', () => {
    assert.equal(new StandardPackagePricing({ price: 1000 }).perPerson(), 1000);
  });

  test('a deluxe package ignores the discount', () => {
    assert.equal(new DeluxePackagePricing({ price: 1000, discountedPrice: 800 }).perPerson(), 1000);
  });

  test('an activity costs its price once', () => {
    assert.equal(new ActivityPricing({ price: 450 }).perPerson(), 450);
  });

  test('a hotel costs price x room x nights', () => {
    assert.equal(new HotelPricing({ price: 1000 }, { mult: 1.4 }, 3).perPerson(), 4200);
  });

  test('a hotel without a room type uses its plain price', () => {
    assert.equal(new HotelPricing({ price: 1000 }, null, 2).perPerson(), 2000);
  });

  test('a custom trip asks the planner', () => {
    assert.equal(new CustomTripPricing({ quote: () => ({ perPerson: 9000 }) }, {}).perPerson(), 9000);
  });

  test('every strategy multiplies by the number of travellers', () => {
    assert.equal(new ActivityPricing({ price: 450 }).total(3), 1350);
  });

  test('the base class cannot be used directly', () => {
    assert.throws(() => new PricingStrategy(), /abstract/);
  });
});
