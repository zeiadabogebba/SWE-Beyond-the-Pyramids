const Booking = require('../models/Booking');
const { creatorFor } = require('../domain/orders');
const bookingEvents = require('../domain/events');
const { cleanTravellers } = require('../domain/orders/travellers');
const { AppError } = require('../utils/AppError');
const { catchAsync } = require('../utils/catchAsync');
const { settings, paymentMethods, promoCodes } = require('../config/payment');

const createDraft = catchAsync(async (req, res) => {
  const order = await creatorFor(req.body, req.user).createOrder();
  const draft = await Booking.create(order.toDraft(req.user));

  res.status(201).json({
    status: 'success',
    data: { booking: draft, draftId: draft._id },
  });
});

const getDraft = catchAsync(async (req, res, next) => {
  const draft = await Booking.findById(req.params.id).populate('packageId', 'name type city image');
  if (!draft) return next(new AppError('Draft booking not found.', 404));

  if (!draft.isOwnedBy(req.user)) {
    return next(new AppError('You do not have permission to access this booking.', 403));
  }

  res.status(200).json({ status: 'success', data: { booking: draft } });
});

// Loads the logged-in user's own draft into req.booking. Runs before uploads, so nobody else can store files.
const loadOwnDraft = catchAsync(async (req, res, next) => {
  const draft = await Booking.findById(req.params.id);
  if (!draft) return next(new AppError('Draft booking not found.', 404));
  if (!draft.isOwnedBy(req.user)) {
    return next(new AppError('You do not have permission to update this booking.', 403));
  }
  if (draft.status !== 'draft') {
    return next(new AppError('This booking is already confirmed or cancelled.', 400));
  }
  req.booking = draft;
  next();
});

const updateDraft = catchAsync(async (req, res, next) => {
  const { travellerDetails, paymentMethod, paymentPlan, specialRequests } = req.body;
  const draft = req.booking;

  if (travellerDetails) {
    const cleaned = cleanTravellers(travellerDetails);
    const required = ['name', 'phone', 'gender', 'idNumber', 'idPhoto', 'emergencyName', 'emergencyPhone'];
    if (cleaned.length !== draft.travelers || cleaned.some((t) => required.some((k) => !t[k]))) {
      return next(new AppError('Please complete every traveller\'s details, including an ID/passport photo.', 400));
    }
    draft.travellerDetails = cleaned;
  }

  if (paymentMethod !== undefined) {
    if (!paymentMethods().some((m) => m.id === paymentMethod)) {
      return next(new AppError('That payment method is not available right now. Please choose another.', 400));
    }
    draft.paymentMethod = paymentMethod;
  }

  if (paymentPlan !== undefined) {
    if (!['deposit', 'full'].includes(paymentPlan)) return next(new AppError('Please choose how much to pay now.', 400));
    if (paymentPlan === 'deposit' && !settings.depositEnabled) {
      return next(new AppError('This booking must be paid in full.', 400));
    }
    draft.paymentPlan = paymentPlan;
    draft.depositPercent = paymentPlan === 'deposit' ? settings.depositPercent : null;
  }

  if (specialRequests !== undefined) draft.specialRequests = String(specialRequests).slice(0, 1000);
  await draft.save();

  res.status(200).json({ status: 'success', data: { booking: draft } });
});

const applyPromo = catchAsync(async (req, res, next) => {
  const draft = req.booking;
  const code = String(req.body.code || '').trim().toUpperCase();
  const promo = promoCodes.find((p) => p.code === code);
  if (code && !promo) return next(new AppError('That promo code is not valid.', 400));

  if (!draft.basePrice) draft.basePrice = Math.round(draft.totalPrice / draft.travelers);
  const fullPrice = draft.basePrice * draft.travelers;
  draft.promoCode = promo ? promo.code : '';
  draft.promoDiscount = promo ? promo.discount : null;
  draft.totalPrice = promo ? Math.round(fullPrice * (1 - promo.discount / 100)) : fullPrice;
  await draft.save();

  res.status(200).json({ status: 'success', data: { booking: draft } });
});

const uploadTravellerPhoto = (req, res, next) => {
  if (!req.file) return next(new AppError('Please upload an image file.', 400));
  res.status(200).json({ status: 'success', data: { url: req.file.path } });
};

const uploadScreenshot = catchAsync(async (req, res, next) => {
  if (!req.file) return next(new AppError('Please upload an image file.', 400));
  req.booking.paymentScreenshot = req.file.path;
  await req.booking.save();
  res.status(200).json({ status: 'success', data: { url: req.file.path } });
});

const confirmBooking = catchAsync(async (req, res, next) => {
  const draft = req.booking;
  if (draft.travellerDetails.length !== draft.travelers || !draft.paymentMethod || !draft.paymentPlan) {
    return next(new AppError('Please complete the traveller and payment details first.', 400));
  }
  if (!draft.paymentScreenshot) {
    return next(new AppError('Please upload your payment screenshot before confirming.', 400));
  }

  draft.status = 'confirmed';
  draft.paymentStatus = 'verifying';
  await draft.save();
  await bookingEvents.notify('confirmed', draft);
  await draft.populate('packageId', 'name type city image');

  res.status(200).json({ status: 'success', data: { booking: draft } });
});

module.exports = {
  createDraft,
  getDraft,
  loadOwnDraft,
  updateDraft,
  applyPromo,
  uploadTravellerPhoto,
  uploadScreenshot,
  confirmBooking,
};
