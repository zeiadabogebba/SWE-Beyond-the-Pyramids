const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');
const { validateProfile, validateUserEdit } = require('../middleware/validate');
const { uploadAvatar } = require('../middleware/upload');

router.get('/profile',    protect, userController.getProfile);
router.put('/profile',    protect, validateProfile, userController.updateProfile);
router.put('/avatar',     protect, uploadAvatar, userController.uploadAvatar);
router.delete('/avatar',  protect, userController.removeAvatar);
router.delete('/account', protect, userController.deleteAccount);

router.get('/',                protect, authorize('Admin'), userController.getAllUsers);
router.patch('/:id/status',    protect, authorize('Admin'), userController.updateUserStatus);
router.patch('/:id/role',      protect, authorize('Admin'), userController.updateUserRole);
router.patch('/:id/profile',   protect, authorize('Admin'), validateUserEdit, userController.adminUpdateUserProfile);
router.delete('/:id',          protect, authorize('Admin'), userController.deleteUser);

module.exports = router;
