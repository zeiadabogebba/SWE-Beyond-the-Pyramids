const express = require('express');
const router = express.Router();
const destinationController = require('../controllers/destinationController');
const { protect, authorize } = require('../middleware/auth');
const { uploadPackageImage } = require('../middleware/upload');

router.use(protect, authorize('Admin'));

router.post('/',          destinationController.create);
router.put('/:id',        destinationController.update);
router.delete('/:id',     destinationController.remove);
router.post('/:id/image', uploadPackageImage, destinationController.uploadImage);

module.exports = router;
