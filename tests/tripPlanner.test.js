const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const TripPlanner = require('../domain/trip/TripPlanner');

const planner = new TripPlanner({
  destinationById: new Map([['lux', { name: 'Luxor', tripPrice: 4000 }], ['asw', { name: 'Aswan', tripPrice: 3000 }]]),
  serviceById: new Map([
    ['hotel', { name: 'Winter Palace', type: 'hotel', city: 'Luxor', price: 1000 }],
    ['balloon', { name: 'Balloon', type: 'activity', city: 'Luxor', price: 500 }],
  ]),
  roomById: new Map([['double', { name: 'Double', mult: 1.5 }]]),
});

const plan = (changes) => ({
  destinations: ['lux', 'asw'],
  startDate: '2099-05-01',
  endDate: '2099-05-03',
  days: [
    { destinationId: 'lux', activities: ['balloon'] },
    { destinationId: 'lux', activities: [] },
    { destinationId: 'asw', activities: [] },
  ],
  stays: [{ destinationId: 'lux', hotelId: 'hotel', room: 'double' }],
  travelers: 2,
  ...changes,
});

describe('Trip planner', () => {
  test('adds up destinations, nights and activities', () => {
    // 4000 + 3000 + 2 nights x 1000 x 1.5 + 500
    assert.equal(planner.quote(plan()).perPerson, 10500);
  });

  test('does not charge a hotel for the last day', () => {
    const { schedule } = planner.quote(plan({ days: [1, 2, 3].map(() => ({ destinationId: 'lux', activities: [] })) }));
    assert.deepEqual(schedule.map((d) => !!d.hotel), [true, true, false]);
  });

  test('gives each day its date', () => {
    assert.deepEqual(planner.quote(plan()).schedule.map((d) => d.date), ['2099-05-01', '2099-05-02', '2099-05-03']);
  });

  test('drops choices that do not exist or are in another city', () => {
    const clean = planner.clean(plan({
      destinations: ['lux', 'nowhere'],
      days: [{ destinationId: 'lux', activities: ['balloon', 'hotel', 'x'] }],
      stays: [{ destinationId: 'asw', hotelId: 'hotel' }],
    }));
    assert.deepEqual(clean.destinations, ['lux']);
    assert.deepEqual(clean.days[0].activities, ['balloon']);
    assert.deepEqual(clean.stays, []);
  });

  test('keeps travellers between 1 and 15', () => {
    assert.equal(planner.clean(plan({ travelers: 99 })).travelers, 15);
    assert.equal(planner.clean(plan({ travelers: -4 })).travelers, 1);
  });

  test('rejects trips longer than 14 days', () => {
    assert.equal(planner.clean(plan({ endDate: '2099-06-30' })).endDate, '');
  });

  test('accepts a complete plan', () => {
    assert.equal(planner.problemWith(plan()), null);
  });

  test('explains what is missing', () => {
    assert.match(planner.problemWith(plan({ destinations: [] })), /destination/);
    assert.match(planner.problemWith(plan({ startDate: '' })), /dates/);
    assert.match(planner.problemWith(plan({ startDate: '2000-05-01', endDate: '2000-05-03' })), /passed/);
    assert.match(planner.problemWith(plan({ days: [] })), /every day/);
    assert.match(planner.problemWith(plan({ stays: [{ hotelId: 'gone' }] })), /no longer available/);
  });
});
