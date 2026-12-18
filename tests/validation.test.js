const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const rules = require('../middleware/validate');
const { cleanTravellers } = require('../domain/orders/travellers');
const Review = require('../models/review');

// The error message of a form, or undefined when it is accepted.
const check = async (steps, body) => {
  const req = { body: { ...body } };
  let error;
  for (const step of steps) await new Promise((done) => { step(req, {}, (err) => { error = err; done(); }); });
  return error && error.message;
};

describe('Profile rules', () => {
  const profile = (changes) => check(rules.validateProfile, { name: 'Mona Ali', phone: '+20 1001234567', nationality: 'Egypt', dob: '1999-05-01', ...changes });

  test('accept valid details', async () => assert.equal(await profile(), undefined));
  test('accept Arabic names', async () => assert.equal(await profile({ name: 'منى علي' }), undefined));
  test('accept empty optional details', async () => assert.equal(await profile({ phone: '', nationality: '', dob: '' }), undefined));
  test('refuse a missing or bad name', async () => {
    assert.match(await profile({ name: undefined }), /Name/);
    assert.match(await profile({ name: 'R2D2' }), /letters/);
  });
  test('refuse a bad phone number', async () => {
    assert.match(await profile({ phone: '123' }), /7 to 15/);
    assert.match(await profile({ phone: 'call me 12345678' }), /digits/);
  });
  test('refuse a bad age', async () => {
    assert.match(await profile({ dob: '1900-01-01' }), /100/);
    assert.match(await profile({ dob: new Date().toISOString().slice(0, 10) }), /18/);
  });
});

describe('Package rules', () => {
  const pkg = (changes) => check(rules.validatePackage, { name: 'Cairo Tour', type: 'day', city: 'Cairo', description: 'A day in Cairo', price: 1000, discountedPrice: 800, ...changes });

  test('accept a valid package', async () => assert.equal(await pkg(), undefined));
  test('accept a package without a Standard price', async () => assert.equal(await pkg({ discountedPrice: null }), undefined));
  test('refuse a price of zero', async () => assert.match(await pkg({ price: 0 }), /positive/));
  test('refuse a Standard price above the Deluxe price', async () => assert.match(await pkg({ discountedPrice: 1200 }), /lower/));
  test('refuse an unknown type or status', async () => {
    assert.match(await pkg({ type: 'month' }), /type/);
    assert.match(await pkg({ status: 'secret' }), /Status/);
  });
  test('refuse a largest group below the smallest', async () => assert.match(await pkg({ minGroup: 5, maxGroup: 2 }), /largest group/));
});

describe('Review rules', () => {
  const id = String(new mongoose.Types.ObjectId());
  const review = (changes) => check(rules.validateReview, { rating: 5, title: 'Great', text: 'We loved this place', ...changes });

  test('accept a tour, a hotel or an activity', async () => {
    assert.equal(await review({ packageId: id }), undefined);
    assert.equal(await review({ serviceId: id }), undefined);
  });
  test('refuse none or both', async () => {
    assert.match(await review(), /Choose one/);
    assert.match(await review({ packageId: id, serviceId: id }), /Choose one/);
  });
  test('are about a package unless told otherwise', () => assert.equal(new Review({}).itemModel, 'Package'));
});

test('a new password follows the same rules as the first one', async () => {
  assert.match(await check(rules.validatePasswordUpdate, { currentPassword: 'x', newPassword: 'abcdef1' }), /special/);
  assert.equal(await check(rules.validatePasswordUpdate, { currentPassword: 'x', newPassword: 'abcde1!' }), undefined);
});

test('traveller photos must come from our own uploads', () => {
  const [good, bad] = cleanTravellers([{ idPhoto: 'https://res.cloudinary.com/x.png' }, { idPhoto: 'javascript:alert(1)' }]);
  assert.ok(good.idPhoto);
  assert.equal(bad.idPhoto, '');
});
