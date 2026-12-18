const express = require('express');
const router = express.Router();
const externalController = require('../controllers/externalController');

// Weather and exchange rates from other services.
router.get('/weather',  externalController.getWeather);
router.get('/currency', externalController.getCurrency);

module.exports = router;
