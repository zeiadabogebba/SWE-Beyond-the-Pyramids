const Notification = require('../../models/Notification');
const mailer = require('../../utils/mailer');
const BookingObserver = require('./BookingObserver');

// Adds a line to "Booking Updates" on the traveller's dashboard.
class DashboardObserver extends BookingObserver {
  async update(event, booking) {
    const message = this.messageFor(event, booking);
    if (message) await Notification.create({ userId: booking.userId, bookingId: booking._id, message });
  }
}

// E-mails the traveller, once the server has SMTP settings.
class EmailObserver extends BookingObserver {
  async update(event, booking) {
    const message = this.messageFor(event, booking);
    if (message && mailer.isConfigured()) await mailer.send(booking.userEmail, `Your booking ${booking.bookingNumber}`, message);
  }
}

module.exports = { DashboardObserver, EmailObserver };
