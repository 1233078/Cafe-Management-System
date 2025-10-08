const express = require('express');
const router = express.Router();
const {
    register,
    login,
    getMe,
    updateProfile,
    changePassword,
    getAllUsers,
    updateUserStatus,
    deleteUser
} = require('../controllers/auth.controller');
const { protect, authorize } = require('../middleware/auth');

// المسارات العامة
router.post('/login', login);

// المسارات المحمية
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.put('/change-password', protect, changePassword);

// مسارات الأدمن فقط
router.post('/register', protect, authorize('admin'), register);
router.get('/users', protect, authorize('admin'), getAllUsers);
router.put('/users/:id/status', protect, authorize('admin'), updateUserStatus);
router.delete('/users/:id', protect, authorize('admin'), deleteUser);

module.exports = router;