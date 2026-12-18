const Interface = require('./Interface');

module.exports = {
  // Anything that wants to hear about bookings.
  Observer: new Interface('Observer', 'update'),
  // Anything that can price a booking.
  Priced: new Interface('Priced', 'perPerson', 'total'),
};
