const Table = require('../models/Table');
const { successResponse, errorResponse } = require('../utils/responseHandler');

// @desc    إنشاء طاولة جديدة
// @route   POST /api/tables
// @access  Private (Admin only)
exports.createTable = async(req, res) => {
    try {
        const table = await Table.create(req.body);

        return successResponse(res, { table }, 'تم إضافة الطاولة بنجاح', 201);

    } catch (error) {
        console.error('خطأ في إضافة الطاولة:', error);
        if (error.code === 11000) {
            return errorResponse(res, 'رقم الطاولة موجود بالفعل', 400);
        }
        return errorResponse(res, error.message, 500);
    }
};

// @desc    الحصول على جميع الطاولات
// @route   GET /api/tables
// @access  Private
exports.getAllTables = async(req, res) => {
    try {
        const { status, location, floor, isActive } = req.query;

        let query = {};

        if (status) query.status = status;
        if (location) query.location = location;
        if (floor) query.floor = Number(floor);
        if (isActive !== undefined) query.isActive = isActive === 'true';

        const tables = await Table.find(query)
            .populate('currentOrder', 'orderNumber status total')
            .populate('assignedWaiter', 'name email')
            .sort('tableNumber');

        // إحصائيات الطاولات
        const stats = {
            total: tables.length,
            available: tables.filter(t => t.status === 'available').length,
            occupied: tables.filter(t => t.status === 'occupied').length,
            reserved: tables.filter(t => t.status === 'reserved').length,
            cleaning: tables.filter(t => t.status === 'cleaning').length
        };

        return successResponse(res, { tables, stats }, 'تم جلب الطاولات بنجاح');

    } catch (error) {
        console.error('خطأ في جلب الطاولات:', error);
        return errorResponse(res, error.message, 500);
    }
};

// @desc    الحصول على طاولة واحدة
// @route   GET /api/tables/:id
// @access  Private
exports.getTableById = async(req, res) => {
    try {
        const table = await Table.findById(req.params.id)
            .populate('currentOrder')
            .populate('assignedWaiter', 'name email phoneNumber');

        if (!table) {
            return errorResponse(res, 'الطاولة غير موجودة', 404);
        }

        return successResponse(res, { table }, 'تم جلب الطاولة بنجاح');

    } catch (error) {
        console.error('خطأ في جلب الطاولة:', error);
        return errorResponse(res, error.message, 500);
    }
};

// @desc    تحديث طاولة
// @route   PUT /api/tables/:id
// @access  Private (Admin only)
exports.updateTable = async(req, res) => {
    try {
        let table = await Table.findById(req.params.id);

        if (!table) {
            return errorResponse(res, 'الطاولة غير موجودة', 404);
        }

        table = await Table.findByIdAndUpdate(
            req.params.id,
            req.body, { new: true, runValidators: true }
        );

        return successResponse(res, { table }, 'تم تحديث الطاولة بنجاح');

    } catch (error) {
        console.error('خطأ في تحديث الطاولة:', error);
        return errorResponse(res, error.message, 500);
    }
};

// @desc    حذف طاولة
// @route   DELETE /api/tables/:id
// @access  Private (Admin only)
exports.deleteTable = async(req, res) => {
    try {
        const table = await Table.findById(req.params.id);

        if (!table) {
            return errorResponse(res, 'الطاولة غير موجودة', 404);
        }

        // التحقق من عدم وجود طلب نشط
        if (table.currentOrder) {
            return errorResponse(res, 'لا يمكن حذف طاولة عليها طلب نشط', 400);
        }

        await table.deleteOne();

        return successResponse(res, null, 'تم حذف الطاولة بنجاح');

    } catch (error) {
        console.error('خطأ في حذف الطاولة:', error);
        return errorResponse(res, error.message, 500);
    }
};

// @desc    تغيير حالة الطاولة
// @route   PATCH /api/tables/:id/status
// @access  Private (Waiter, Admin)
exports.updateTableStatus = async(req, res) => {
    try {
        const { status } = req.body;

        const table = await Table.findById(req.params.id);

        if (!table) {
            return errorResponse(res, 'الطاولة غير موجودة', 404);
        }

        // التحقق من الحالات المسموحة
        const allowedStatuses = ['available', 'occupied', 'reserved', 'cleaning'];
        if (!allowedStatuses.includes(status)) {
            return errorResponse(res, 'حالة غير صحيحة', 400);
        }

        table.status = status;

        // تحديث التواريخ حسب الحالة
        if (status === 'occupied') {
            table.lastOccupied = new Date();
        } else if (status === 'available') {
            table.lastCleaned = new Date();
            table.currentOrder = null;
            table.assignedWaiter = null;
        }

        await table.save();

        return successResponse(res, { table }, 'تم تحديث حالة الطاولة بنجاح');

    } catch (error) {
        console.error('خطأ في تحديث الحالة:', error);
        return errorResponse(res, error.message, 500);
    }
};

// @desc    حجز طاولة
// @route   POST /api/tables/:id/occupy
// @access  Private (Waiter, Admin)
exports.occupyTable = async(req, res) => {
    try {
        const { orderId } = req.body;

        const table = await Table.findById(req.params.id);

        if (!table) {
            return errorResponse(res, 'الطاولة غير موجودة', 404);
        }

        if (table.status !== 'available') {
            return errorResponse(res, 'الطاولة غير متاحة حالياً', 400);
        }

        await table.occupy(orderId, req.user._id);

        return successResponse(res, { table }, 'تم حجز الطاولة بنجاح');

    } catch (error) {
        console.error('خطأ في حجز الطاولة:', error);
        return errorResponse(res, error.message, 500);
    }
};

// @desc    تحرير طاولة
// @route   POST /api/tables/:id/release
// @access  Private (Waiter, Admin)
exports.releaseTable = async(req, res) => {
    try {
        const table = await Table.findById(req.params.id);

        if (!table) {
            return errorResponse(res, 'الطاولة غير موجودة', 404);
        }

        if (table.status !== 'occupied') {
            return errorResponse(res, 'الطاولة ليست محجوزة', 400);
        }

        await table.release();

        return successResponse(res, { table }, 'تم تحرير الطاولة بنجاح');

    } catch (error) {
        console.error('خطأ في تحرير الطاولة:', error);
        return errorResponse(res, error.message, 500);
    }
};

// @desc    تنظيف طاولة
// @route   POST /api/tables/:id/clean
// @access  Private (Waiter, Admin)
exports.cleanTable = async(req, res) => {
    try {
        const table = await Table.findById(req.params.id);

        if (!table) {
            return errorResponse(res, 'الطاولة غير موجودة', 404);
        }

        if (table.status !== 'cleaning') {
            return errorResponse(res, 'الطاولة ليست في حالة تنظيف', 400);
        }

        await table.clean();

        return successResponse(res, { table }, 'تم تنظيف الطاولة بنجاح');

    } catch (error) {
        console.error('خطأ في تنظيف الطاولة:', error);
        return errorResponse(res, error.message, 500);
    }
};

// @desc    تعيين نادل للطاولة
// @route   PATCH /api/tables/:id/assign-waiter
// @access  Private (Admin, Waiter)
exports.assignWaiter = async(req, res) => {
    try {
        const { waiterId } = req.body;

        const table = await Table.findById(req.params.id);

        if (!table) {
            return errorResponse(res, 'الطاولة غير موجودة', 404);
        }

        table.assignedWaiter = waiterId || req.user._id;
        await table.save();

        await table.populate('assignedWaiter', 'name email');

        return successResponse(res, { table }, 'تم تعيين النادل بنجاح');

    } catch (error) {
        console.error('خطأ في تعيين النادل:', error);
        return errorResponse(res, error.message, 500);
    }
};

// @desc    الحصول على الطاولات المتاحة
// @route   GET /api/tables/available
// @access  Private
exports.getAvailableTables = async(req, res) => {
    try {
        const tables = await Table.find({
            status: 'available',
            isActive: true
        }).sort('tableNumber');

        return successResponse(res, {
            tables,
            count: tables.length
        }, 'تم جلب الطاولات المتاحة بنجاح');

    } catch (error) {
        console.error('خطأ في جلب الطاولات المتاحة:', error);
        return errorResponse(res, error.message, 500);
    }
};