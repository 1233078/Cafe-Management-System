const express = require('express');
const router = express.Router();
const {
    createTable,
    getAllTables,
    getTableById,
    updateTable,
    deleteTable,
    updateTableStatus,
    occupyTable,
    releaseTable,
    cleanTable,
    assignWaiter,
    getAvailableTables
} = require('../controllers/table.controller');
const { protect, authorize } = require('../middleware/auth');

// كل المسارات محمية
router.use(protect);

// المسارات العامة للمستخدمين المسجلين
router.get('/', getAllTables);
router.get('/available', getAvailableTables);
router.get('/:id', getTableById);

// مسارات Admin فقط
router.post('/', authorize('admin'), createTable);
router.put('/:id', authorize('admin'), updateTable);
router.delete('/:id', authorize('admin'), deleteTable);

// مسارات Waiter & Admin
router.patch('/:id/status', authorize('admin', 'waiter'), updateTableStatus);
router.post('/:id/occupy', authorize('admin', 'waiter'), occupyTable);
router.post('/:id/release', authorize('admin', 'waiter'), releaseTable);
router.post('/:id/clean', authorize('admin', 'waiter'), cleanTable);
router.patch('/:id/assign-waiter', authorize('admin', 'waiter'), assignWaiter);

module.exports = router;