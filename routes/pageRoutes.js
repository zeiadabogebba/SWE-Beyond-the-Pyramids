const express = require('express');
const router = express.Router();
const publicPages = require('../controllers/publicPageController');
const accountPages = require('../controllers/accountPageController');
const adminPages = require('../controllers/adminPageController');
const exploreController = require('../controllers/exploreController');
const menuController = require('../controllers/menuController');
const { loadMenu } = require('../middleware/menu');
const { canOpen } = require('../middleware/access');
const { protect, optionalAuth, authorize } = require('../middleware/auth');

router.use(optionalAuth, loadMenu, canOpen());

router.get('/',               publicPages.getLandingPage);
router.get('/login',          publicPages.getLoginPage);
router.get('/register',       publicPages.getRegisterPage);
router.get('/packages/day',   publicPages.getDayPackages);
router.get('/packages/week',  publicPages.getWeekPackages);
router.get('/packages/single',publicPages.getSinglePackages);
router.get('/packages/:id',   publicPages.getPackageDetails);
router.get('/destinations',       exploreController.getDestinationsPage);
router.get('/destinations/:slug', exploreController.getDestinationPage);
router.get('/services/:id',       exploreController.getServicePage);
router.get('/search',             exploreController.getSearchPage);
router.get('/compare',            exploreController.getComparePage);
router.get('/guides/:slug',   publicPages.getGuidePage);
router.get('/contact',        publicPages.getContactPage);
router.get('/about',          publicPages.getAboutPage);
router.get('/faq',            publicPages.getFaqPage);
router.get('/terms',          publicPages.getTermsPage);

router.get('/dashboard',          protect, accountPages.getDashboard);
router.get('/profile',            protect, accountPages.getProfilePage);
router.get('/my-bookings',        protect, accountPages.getMyBookingsPage);
router.get('/booking/summary',    protect, accountPages.getBookingSummaryPage);
router.get('/booking/travellers', protect, accountPages.getTravellersPage);
router.get('/booking/:id',        protect, accountPages.getBookingDetailsPage);
router.get('/reviews/write',      protect, accountPages.getWriteReviewPage);
router.get('/custom-trip',        protect, accountPages.getCustomTripPage);

const adminOnly = [protect, authorize('Admin')];

router.get('/admin',          adminOnly, adminPages.getAdminDashboard);
router.get('/admin/bookings', adminOnly, adminPages.getAdminBookingsPage);
router.get('/admin/packages', adminOnly, adminPages.getAdminPackagesPage);
router.get('/admin/contact',  adminOnly, adminPages.getAdminContactPage);
router.get('/admin/destinations', adminOnly, adminPages.getAdminDestinationsPage);
router.get('/admin/services',     adminOnly, adminPages.getAdminServicesPage);
router.get('/admin/reviews',  adminOnly, adminPages.getAdminReviewsPage);
router.get('/admin/users',    adminOnly, adminPages.getAdminUsersPage);
router.get('/admin/menu',     adminOnly, menuController.getAdminPage);
router.get('/admin/reports',  adminOnly, adminPages.getAdminReportsPage);

module.exports = router;
