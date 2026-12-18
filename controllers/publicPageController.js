const Package = require('../models/Package');
const Review = require('../models/review');
const Destination = require('../models/Destination');
const { essentials } = require('../data/guides');
const { safeRedirect } = require('../utils/redirect');
const { AppError } = require('../utils/AppError');
const { catchAsync } = require('../utils/catchAsync');

// What the guide shelves need. The full text is only sent to logged-in readers.
const guideCards = async () => (await Destination.withGuides()).map((d) => d.guideCard());

const getLandingPage = catchAsync(async (req, res) => {
  const [dayPackages, weekPackages, singlePackages, recentReviews, destinations, guides] = await Promise.all([
    Package.find({ status: 'active', type: 'day' }).limit(3).sort('-rating'),
    Package.find({ status: 'active', type: 'week' }).limit(3).sort('-rating'),
    Package.find({ status: 'active', type: 'single' }).limit(4).sort('-rating'),
    Review.find({ hidden: { $ne: true } }).populate('userId', 'name image').sort('-date').limit(6),
    Destination.find({ status: 'active' }).select('name slug image').sort('createdAt').limit(4),
    guideCards(),
  ]);

  res.render('index', { user: req.user || null, dayPackages, weekPackages, singlePackages, recentReviews, destinations, guides });
});

// The three package lists only differ in type and view.
const packageListPage = (type, view) => catchAsync(async (req, res) => {
  const packages = await Package.find({ status: 'active', type }).sort('-rating');
  res.render(view, { user: req.user || null, packages });
});

const getDayPackages = packageListPage('day', 'dayPackages');
const getWeekPackages = packageListPage('week', 'weekPackages');
const getSinglePackages = packageListPage('single', 'singlePackages');

const getPackageDetails = catchAsync(async (req, res, next) => {
  const pkg = await Package.findById(req.params.id);
  if (!pkg || pkg.status === 'inactive') return next(new AppError('Package not found.', 404));

  const reviews = await Review.find({ packageId: pkg._id, hidden: { $ne: true } })
    .populate('userId', 'name image')
    .sort('-date')
    .limit(10);

  res.render('packageDetails', { user: req.user || null, package: pkg, reviews });
});

// Logged-in users have nothing to do on the login and register pages.
const guestPage = (view) => (req, res) => {
  if (req.user) return res.redirect(safeRedirect(req.query.redirect) || (req.user.role === 'Admin' ? '/admin' : '/dashboard'));
  res.render(view, { user: null, error: null });
};

const getLoginPage = guestPage('login');
const getRegisterPage = guestPage('register');

const getGuidePage = catchAsync(async (req, res, next) => {
  const destination = await Destination.withGuides().findOne({ slug: req.params.slug });
  if (!destination) return next(new AppError('We could not find that travel guide.', 404));

  const user = req.user || null;
  const card = destination.guideCard();
  const [packages, cards] = await Promise.all([
    user ? Package.find({ status: 'active', city: destination.name }).sort('-rating') : [],
    guideCards(),
  ]);

  res.render('cityGuide', {
    user,
    guide: user
      ? { ...destination.guide.toObject(), ...card, facts: destination.guide.facts.map((f) => [f.label, f.value]) }
      : { slug: card.slug, name: card.name },
    pageCount: card.pageCount,
    essentials: user ? essentials : null,
    others: cards.filter((g) => g.slug !== card.slug),
    packages,
  });
});

const staticPage = (view) => (req, res) => res.render(view, { user: req.user || null });

const getContactPage = staticPage('contact');
const getAboutPage = staticPage('about');
const getFaqPage = staticPage('faq');
const getTermsPage = staticPage('terms');

module.exports = {
  getLandingPage,
  getDayPackages,
  getWeekPackages,
  getSinglePackages,
  getPackageDetails,
  getLoginPage,
  getRegisterPage,
  getGuidePage,
  getContactPage,
  getAboutPage,
  getFaqPage,
  getTermsPage,
};
