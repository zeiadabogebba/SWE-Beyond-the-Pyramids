const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const draftController = require('../controllers/draftController');
const { protect } = require('../middleware/auth');
const { canOpen } = require('../middleware/access');
const { uploadIdPhoto, uploadPaymentScreenshot } = require('../middleware/upload');

router.post('/draft',            protect, canOpen('/booking'), draftController.createDraft);
router.get('/draft/:id',         protect, draftController.getDraft);
router.put('/draft/:id',         protect, draftController.loadOwnDraft, draftController.updateDraft);
router.put('/draft/:id/confirm', protect, draftController.loadOwnDraft, draftController.confirmBooking);
router.put('/draft/:id/promo',   protect, draftController.loadOwnDraft, draftController.applyPromo);
router.post('/draft/:id/traveller-photo',    protect, draftController.loadOwnDraft, uploadIdPhoto, draftController.uploadTravellerPhoto);
router.post('/draft/:id/payment-screenshot', protect, draftController.loadOwnDraft, uploadPaymentScreenshot, draftController.uploadScreenshot);
router.post('/:id/payment-2-screenshot',     protect, bookingController.loadAwaitingBalance, uploadPaymentScreenshot, bookingController.uploadBalanceScreenshot);
router.get('/',           protect, bookingController.getMyBookings);
router.get('/:id',        protect, bookingController.getBooking);
router.put('/:id/cancel', protect, bookingController.cancelBooking);

module.exports = router;
