const express = require('express');
const router = express.Router();
const itineraryController = require('../controllers/itineraryController');
const { protect } = require('../middleware/auth');
const { canOpen } = require('../middleware/access');

router.use(protect, canOpen('/custom-trip'));

router.post('/',      itineraryController.createItinerary);
router.put('/:id',    itineraryController.updateItinerary);
router.delete('/:id', itineraryController.deleteItinerary);

module.exports = router;
