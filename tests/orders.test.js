const { test, describe, afterEach, mock } = require('node:test');
const assert = require('node:assert/strict');
const Package = require('../models/Package');
const Service = require('../models/Service');
const TripOption = require('../models/TripOption');
const Itinerary = require('../models/Itinerary');
const { creatorFor } = require('../domain/orders');
const PackageOrderCreator = require('../domain/orders/PackageOrderCreator');
const ServiceOrderCreator = require('../domain/orders/ServiceOrderCreator');
const TripOrderCreator = require('../domain/orders/TripOrderCreator');

const user = { _id: 'u1', email: 'a@b.c' };
const order = (request) => creatorFor(request, user).createOrder();
const DATE = '2099-05-01';

describe('Order factory', () => {
  afterEach(() => mock.restoreAll());

  test('picks the creator from the request', () => {
    assert.ok(creatorFor({ itineraryId: '1' }, user) instanceof TripOrderCreator);
    assert.ok(creatorFor({ serviceId: '1' }, user) instanceof ServiceOrderCreator);
    assert.ok(creatorFor({ packageId: '1' }, user) instanceof PackageOrderCreator);
  });

  test('prices a package from the database, not from the browser', async () => {
    mock.method(Package, 'findById', async () => ({ _id: 'p1', name: 'Giza', type: 'day', city: 'Giza', price: 1000, status: 'active' }));
    const draft = (await order({ packageId: 'p1', date: DATE, travelers: '2', totalPrice: 1, basePrice: 1 })).toDraft(user);
    assert.equal(draft.basePrice, 1000);
    assert.equal(draft.totalPrice, 2000);
    assert.equal(draft.status, 'draft');
    assert.equal(draft.userId, 'u1');
  });

  test('refuses an inactive package', async () => {
    mock.method(Package, 'findById', async () => ({ status: 'inactive' }));
    await assert.rejects(order({ packageId: 'p1', date: DATE }), { statusCode: 404 });
  });

  test('refuses a date in the past', async () => {
    mock.method(Package, 'findById', async () => ({ status: 'active' }));
    await assert.rejects(order({ packageId: 'p1', date: '2000-01-01' }), { statusCode: 400 });
  });

  test('prices a hotel by room and nights', async () => {
    mock.method(Service, 'findById', async () => ({ _id: 's1', name: 'Cecil', type: 'hotel', city: 'Alexandria', price: 2000 }));
    mock.method(TripOption, 'findOne', async () => ({ name: 'Suite', mult: 2 }));
    const draft = (await order({ serviceId: 's1', date: DATE, endDate: '2099-05-03', room: 'suite', travelers: 2 })).toDraft(user);
    assert.equal(draft.totalPrice, 16000);
    assert.equal(draft.packageName, 'Cecil (Suite)');
  });

  test('refuses a hotel stay without nights', async () => {
    mock.method(Service, 'findById', async () => ({ type: 'hotel', price: 1 }));
    await assert.rejects(order({ serviceId: 's1', date: DATE, endDate: DATE }), { statusCode: 400 });
  });

  test('only finds trips of the same user', async () => {
    const find = mock.method(Itinerary, 'findOne', async () => null);
    await assert.rejects(order({ itineraryId: 'i1' }), { statusCode: 404 });
    assert.deepEqual(find.mock.calls[0].arguments[0], { _id: 'i1', userId: 'u1' });
  });
});
