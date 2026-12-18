const { test, describe, afterEach, mock } = require('node:test');
const assert = require('node:assert/strict');
const Notification = require('../models/Notification');
const mailer = require('../utils/mailer');
const BookingSubject = require('../domain/events/BookingSubject');
const BookingObserver = require('../domain/events/BookingObserver');
const { DashboardObserver, EmailObserver } = require('../domain/events/observers');

const booking = { _id: 'b1', userId: 'u1', userEmail: 'a@b.c', packageName: 'Luxor', bookingNumber: 'EG-1' };

describe('Booking observers', () => {
  afterEach(() => mock.restoreAll());

  test('every attached observer is told', async () => {
    const seen = [];
    const spy = (name) => ({ update: (event) => seen.push(name + ':' + event) });
    await new BookingSubject().attach(spy('a')).attach(spy('b')).notify('confirmed', booking);
    assert.deepEqual(seen, ['a:confirmed', 'b:confirmed']);
  });

  test('a detached observer is not told', async () => {
    const observer = { update: mock.fn() };
    await new BookingSubject().attach(observer).detach(observer).notify('confirmed', booking);
    assert.equal(observer.update.mock.callCount(), 0);
  });

  test('one failing observer does not stop the others', async () => {
    mock.method(console, 'error', () => {});
    const good = { update: mock.fn() };
    await new BookingSubject().attach({ update() { throw new Error('broken'); } }).attach(good).notify('cancelled', booking);
    assert.equal(good.update.mock.callCount(), 1);
  });

  test('the dashboard observer saves a message for the owner', async () => {
    const create = mock.method(Notification, 'create', async () => {});
    await new DashboardObserver().update('cancelled', booking);
    assert.deepEqual(create.mock.calls[0].arguments[0], { userId: 'u1', bookingId: 'b1', message: 'Luxor was cancelled.' });
  });

  test('unknown events save nothing', async () => {
    const create = mock.method(Notification, 'create', async () => {});
    await new DashboardObserver().update('something else', booking);
    assert.equal(create.mock.callCount(), 0);
  });

  test('no e-mail is sent without SMTP settings', async () => {
    mock.method(mailer, 'isConfigured', () => false);
    const send = mock.method(mailer, 'send', async () => {});
    await new EmailObserver().update('confirmed', booking);
    assert.equal(send.mock.callCount(), 0);
  });

  test('an e-mail goes to the owner once SMTP is set up', async () => {
    mock.method(mailer, 'isConfigured', () => true);
    const send = mock.method(mailer, 'send', async () => {});
    await new EmailObserver().update('confirmed', booking);
    assert.equal(send.mock.calls[0].arguments[0], 'a@b.c');
  });

  test('the base class cannot be used directly', async () => {
    assert.throws(() => new BookingObserver(), /abstract/);
  });

  test('an observer must follow the Observer interface', () => {
    assert.throws(() => new BookingSubject().attach({}), /Observer needs update/);
  });
});
