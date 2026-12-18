const express = require('express');
const router = express.Router();
const serviceController = require('../controllers/serviceController');
const { protect, authorize } = require('../middleware/auth');
const { uploadPackageImage } = require('../middleware/upload');

router.use(protect, authorize('Admin'));

router.post('/',          serviceController.create);
router.put('/:id',        serviceController.update);
router.delete('/:id',     serviceController.remove);
router.post('/:id/image', uploadPackageImage, serviceController.uploadImage);

module.exports = router;
