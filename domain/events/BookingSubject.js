const { Observer } = require('../interfaces');

// Observer pattern: tells every attached observer when a booking changes.
class BookingSubject {
  #observers = new Set();

  attach(observer) {
    this.#observers.add(Observer.require(observer));
    return this;
  }

  detach(observer) {
    this.#observers.delete(observer);
    return this;
  }

  // A failing observer is logged. It must not undo the booking or stop the other observers.
  async notify(event, booking) {
    const results = await Promise.allSettled([...this.#observers].map(async (o) => o.update(event, booking)));
    results.filter((r) => r.status === 'rejected').forEach((r) => console.error('Booking observer failed:', r.reason.message));
  }
}

module.exports = BookingSubject;
