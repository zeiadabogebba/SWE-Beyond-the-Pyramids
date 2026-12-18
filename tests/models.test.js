const { test, describe, afterEach, mock } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const User = require('../models/User');
const Database = require('../config/Database');

const id = () => new mongoose.Types.ObjectId();
const booking = (fields) => new Booking({ totalPrice: 1000, depositPercent: 30, status: 'confirmed', ...fields });

describe('Booking', () => {
  test('counts only the money that arrived', () => {
    assert.equal(booking({ paymentStatus: 'verifying' }).collectedAmount, 0);
    assert.equal(booking({ paymentStatus: 'half paid' }).collectedAmount, 300);
    assert.equal(booking({ paymentStatus: 'fully paid' }).collectedAmount, 1000);
    assert.equal(booking({ paymentStatus: 'fully paid', status: 'cancelled' }).collectedAmount, 0);
  });

  test('only its owner and admins can see it', () => {
    const owner = { _id: id(), role: 'Tourist' };
    const b = booking({ userId: owner._id });
    assert.equal(b.canBeSeenBy(owner), true);
    assert.equal(b.canBeSeenBy({ _id: id(), role: 'Tourist' }), false);
    assert.equal(b.canBeSeenBy({ _id: id(), role: 'Admin' }), true);
    assert.equal(b.isOwnedBy({ _id: id(), role: 'Admin' }), false);
  });

  test('its status follows the day of travel', () => {
    const inDays = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
    assert.equal(booking({ date: inDays(5) }).computedStatus, 'confirmed');
    assert.equal(booking({ date: inDays(-5) }).computedStatus, 'checked-out');
    assert.equal(booking({ date: inDays(-5), status: 'cancelled' }).computedStatus, 'cancelled');
  });

  test('takes 1 to 15 travellers', () => {
    assert.ok(booking({ travelers: 0 }).validateSync('travelers'));
    assert.ok(booking({ travelers: 16 }).validateSync('travelers'));
    assert.equal(booking({ travelers: 15 }).validateSync('travelers'), undefined);
  });
});

describe('User', () => {
  test('needs a name, an e-mail and a password', () => {
    assert.deepEqual(Object.keys(new User({}).validateSync().errors).sort(), ['email', 'name', 'password']);
  });

  test('is a tourist unless told otherwise', () => {
    assert.equal(new User({}).role, 'Tourist');
  });

  test('never shows its password in JSON', () => {
    assert.equal('password' in new User({ name: 'Mona', password: 'secret1!' }).toJSON(), false);
  });
});

describe('Database', () => {
  afterEach(() => mock.restoreAll());

  test('is a singleton', () => {
    assert.equal(Database.getInstance(), Database.getInstance());
    assert.throws(() => new Database(), /getInstance/);
  });

  test('connects only once', async () => {
    const connect = mock.method(mongoose, 'connect', async () => mongoose);
    await Database.getInstance().connect('mongodb://test');
    await Database.getInstance().connect('mongodb://test');
    assert.equal(connect.mock.callCount(), 1);
  });
});
