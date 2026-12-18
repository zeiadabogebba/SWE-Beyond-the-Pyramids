const express = require('express');
const router = express.Router();
const menuController = require('../controllers/menuController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('Admin'));

router.put('/access', menuController.saveAccess);
router.post('/',      menuController.create);
router.put('/:id',    menuController.update);
router.delete('/:id', menuController.remove);

module.exports = router;
