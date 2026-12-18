const BookingSubject = require('./BookingSubject');
const { DashboardObserver, EmailObserver } = require('./observers');

module.exports = new BookingSubject()
  .attach(new DashboardObserver())
  .attach(new EmailObserver());
