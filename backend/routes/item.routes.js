const express = require('express');
const router = express.Router();
const {
    createItem,
    getAllItems,
    getItemById,
    updateItem,
    deleteItem,
    updateAvailability,
    getCategories,
    getTopSellingItems,
    rateItem
} = require('../controllers/item.controller');
const { protect, authorize } = require('../middleware/auth');

// المسارات العامة (يمكن الوصول لها بدون تسجيل دخول للعرض فقط)
router.get('/', getAllItems);
router.get('/categories', getCategories);
router.get('/top-selling', protect, getTopSellingItems);
router.get('/:id', getItemById);

// المسارات المحمية - Admin فقط
router.post('/', protect, authorize('admin'), createItem);
router.put('/:id', protect, authorize('admin'), updateItem);
router.delete('/:id', protect, authorize('admin'), deleteItem);

// المسارات المحمية - Admin & Waiter
router.patch('/:id/availability', protect, authorize('admin', 'waiter'), updateAvailability);

// تقييم المنتج
router.post('/:id/rating', protect, rateItem);

module.exports = router;