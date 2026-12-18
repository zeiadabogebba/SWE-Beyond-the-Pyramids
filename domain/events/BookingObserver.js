const MESSAGES = {
  confirmed:     'is booked. We are checking your payment.',
  verifying:     'is waiting for your payment to be checked again.',
  'half paid':   'has its deposit confirmed. You can now pay the rest.',
  'fully paid':  'is fully paid. See you soon!',
  'checked-in':  'has started. Enjoy your trip!',
  'checked-out': 'is complete. We would love to read your review.',
  cancelled:     'was cancelled.',
};

// Abstract: each kind of observer has its own update().
class BookingObserver {
  constructor() {
    if (new.target === BookingObserver) throw new TypeError('BookingObserver is abstract.');
  }

  async update() {
    throw new Error(`${this.constructor.name} must implement update().`);
  }

  // What to tell the traveller, or null when the event is not worth a message.
  messageFor(event, booking) {
    return MESSAGES[event] ? `${booking.packageName} ${MESSAGES[event]}` : null;
  }
}

module.exports = BookingObserver;
