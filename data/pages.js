// Pages whose visitors an admin can choose on the Menus page. Each entry also covers the pages below its path.
// "choices" are the kinds of visitor who could open it; everything else is fixed by the routes (admin pages are for admins only).
const everyone = ['Guest', 'Tourist', 'Admin'];
const members = ['Tourist', 'Admin'];

module.exports = [
  { path: '/destinations', name: 'Destinations', choices: everyone },
  { path: '/guides', name: 'Travel Guides', choices: everyone },
  { path: '/packages/day', name: 'Day Packages', choices: everyone },
  { path: '/packages/week', name: 'Week Packages', choices: everyone },
  { path: '/packages/single', name: 'Single Locations', choices: everyone },
  { path: '/packages', name: 'Package Details', choices: everyone },
  { path: '/services', name: 'Hotel and Activity Details', choices: everyone },
  { path: '/search', name: 'Search', choices: everyone },
  { path: '/compare', name: 'Compare', choices: everyone },
  { path: '/about', name: 'About', choices: everyone },
  { path: '/faq', name: 'Help & FAQ', choices: everyone },
  { path: '/contact', name: 'Contact Us', choices: everyone },
  { path: '/dashboard', name: 'Dashboard', choices: ['Tourist'] },
  { path: '/profile', name: 'Profile Settings', choices: members },
  { path: '/my-bookings', name: 'My Journeys', choices: members },
  { path: '/booking', name: 'Booking and Payment', choices: members },
  { path: '/reviews/write', name: 'Write Reviews', choices: members },
  { path: '/custom-trip', name: 'Custom Trip', choices: members },
];
