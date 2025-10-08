const express = require('express');
const router = express.Router();
const {
    createInvoice,
    getAllInvoices,
    getInvoiceById,
    getInvoiceByOrder,
    printInvoice,
    refundInvoice,
    cancelInvoice,
    getInvoiceStats
} = require('../controllers/invoice.controller');
const { protect, authorize } = require('../middleware/auth');

// كل المسارات محمية
router.use(protect);

// المسارات العامة
router.get('/', authorize('admin', 'cashier'), getAllInvoices);
router.get('/stats/overview', authorize('admin', 'cashier'), getInvoiceStats);
router.get('/:id', getInvoiceById);
router.get('/order/:orderId', getInvoiceByOrder);

// مسارات Cashier & Admin
router.post('/', authorize('admin', 'cashier'), createInvoice);
router.post('/:id/print', authorize('admin', 'cashier'), printInvoice);

// مسارات Admin فقط
router.post('/:id/refund', authorize('admin'), refundInvoice);
router.post('/:id/cancel', authorize('admin'), cancelInvoice);

module.exports = router;