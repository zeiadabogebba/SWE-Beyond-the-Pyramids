const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/auth');
const { canOpen } = require('../middleware/access');

const { validateReview } = require('../middleware/validate');
const { uploadReviewPhotos } = require('../middleware/upload');

router.post('/', protect, canOpen('/reviews/write'), validateReview, reviewController.createReview);
router.post('/:id/photos', protect, reviewController.loadOwnReview, uploadReviewPhotos, reviewController.uploadReviewPhotos);
router.get('/mine', protect, reviewController.getMyReviews);
router.get('/package/:packageId', reviewController.getPackageReviews);
router.get('/', protect, authorize('Admin'), reviewController.getAllReviews);
router.post('/:id/reply', protect, authorize('Admin'), reviewController.replyToReview);
router.patch('/:id/hidden', protect, authorize('Admin'), reviewController.setReviewHidden);
router.delete('/:id', protect, reviewController.deleteReview);

module.exports = router;
