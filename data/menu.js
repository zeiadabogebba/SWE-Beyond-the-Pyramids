// Starting menus, loaded by scripts/seedInitial.js. Admins edit the live ones on the site.
const everyone = ['Guest', 'Tourist', 'Admin'];
const item = (name, url, icon = '', roles = everyone, children = []) => ({ name, url, icon, roles, children });
const group = (name, roles, children) => item(name, '', '', roles, children);

module.exports = {
  top: [
    item('Home', '/'),
    item('Destinations', '/destinations'),
    group('Tours', everyone, [
      item('Day Packages', '/packages/day'),
      item('Week Packages', '/packages/week'),
      item('Single Locations', '/packages/single'),
      item('Search & Compare', '/search'),
    ]),
    item('Custom Trip', '/custom-trip', '', ['Guest', 'Tourist']),
    item('Dashboard', '/dashboard', '', ['Tourist']),
    item('Admin Panel', '/admin', '', ['Admin']),
  ],
  side: [
    group('Discovery', everyone, [
      item('Home Sanctuary', '/', 'fas fa-home'),
      item('Destinations', '/destinations', 'fas fa-map-location-dot'),
      item('Day Packages', '/packages/day', 'fas fa-sun'),
      item('Week Packages', '/packages/week', 'fas fa-calendar-week'),
      item('Single Locations', '/packages/single', 'fas fa-location-dot'),
      item('Trip Architect', '/custom-trip', 'fas fa-compass'),
      item('Search & Compare', '/search', 'fas fa-magnifying-glass'),
    ]),
    group('Personal Desk', ['Tourist', 'Admin'], [
      item('Dashboard', '/dashboard', 'fas fa-columns', ['Tourist']),
      item('My Journeys', '/my-bookings', 'fas fa-suitcase-rolling', ['Tourist']),
      item('Favourites', '/dashboard#favourites', 'fas fa-heart', ['Tourist']),
      item('Admin Panel', '/admin', 'fas fa-chart-line', ['Admin']),
      item('Profile Settings', '/profile', 'fas fa-user-circle', ['Tourist', 'Admin']),
    ]),
    group('Concierge', everyone, [
      item('Help & FAQ', '/faq', 'fas fa-question-circle'),
      item('Contact Us', '/contact', 'fas fa-envelope'),
      item('Reviews', '/reviews/write', 'fas fa-star'),
    ]),
  ],
  admin: [
    item('Overview', '/admin', 'fas fa-chart-line', ['Admin']),
    item('Booking Management', '/admin/bookings', 'fas fa-calendar-check', ['Admin']),
    item('Package Management', '/admin/packages', 'fas fa-boxes-packing', ['Admin']),
    item('Destinations & Guides', '/admin/destinations', 'fas fa-map-location-dot', ['Admin']),
    item('Hotels & Activities', '/admin/services', 'fas fa-hotel', ['Admin']),
    item('Support Tickets', '/admin/contact', 'fas fa-headset', ['Admin']),
    item('Reviews', '/admin/reviews', 'fas fa-star', ['Admin']),
    item('User Management', '/admin/users', 'fas fa-users-cog', ['Admin']),
    item('Menus', '/admin/menu', 'fas fa-bars', ['Admin']),
    item('Reports & Analytics', '/admin/reports', 'fas fa-file-invoice-dollar', ['Admin']),
  ],
};
