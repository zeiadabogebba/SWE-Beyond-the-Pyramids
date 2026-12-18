const express = require('express');
const router = express.Router();
const favouriteController = require('../controllers/favouriteController');
const { protect } = require('../middleware/auth');

router.get('/',              protect, favouriteController.getFavourites);
router.put('/:packageId',    protect, favouriteController.addFavourite);
router.delete('/:packageId', protect, favouriteController.removeFavourite);

module.exports = router;
