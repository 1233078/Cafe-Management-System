const express = require('express');
const router = express.Router();
const {
    createOrder,
    getAllOrders,
    getOrderById,
    updateOrder,
    updateOrderStatus,
    cancelOrder,
    addItemsToOrder,
    getOrderStats
} = require('../controllers/order.controller');
const { protect, authorize } = require('../middleware/auth');

// كل المسارات محمية
router.use(protect);

// المسارات العامة
router.get('/', getAllOrders);
router.get('/stats/overview', authorize('admin', 'cashier'), getOrderStats);
router.get('/:id', getOrderById);

// مسارات Waiter & Admin
router.post('/', authorize('admin', 'waiter'), createOrder);
router.put('/:id', authorize('admin', 'waiter'), updateOrder);
router.patch('/:id/status', authorize('admin', 'waiter'), updateOrderStatus);
router.post('/:id/cancel', authorize('admin', 'waiter'), cancelOrder);
router.post('/:id/items', authorize('admin', 'waiter'), addItemsToOrder);

module.exports = router;