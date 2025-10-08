const Order = require('../models/Order');
const Table = require('../models/Table');
const Item = require('../models/Item');
const { successResponse, errorResponse } = require('../utils/responseHandler');

// @desc    إنشاء طلب جديد
// @route   POST /api/orders
// @access  Private (Waiter, Admin)
exports.createOrder = async(req, res) => {
    try {
        const { table, items, customerName, customerPhone, numberOfGuests, notes, discount, tax } = req.body;

        // التحقق من الطاولة
        const tableDoc = await Table.findById(table);
        if (!tableDoc) {
            return errorResponse(res, 'الطاولة غير موجودة', 404);
        }

        if (tableDoc.status !== 'available') {
            return errorResponse(res, 'الطاولة غير متاحة', 400);
        }

        // التحقق من المنتجات وحساب المجاميع
        let orderItems = [];
        let subtotal = 0;
        let estimatedTime = 0;

        for (let orderItem of items) {
            const item = await Item.findById(orderItem.item);

            if (!item) {
                return errorResponse(res, `المنتج ${orderItem.item} غير موجود`, 404);
            }

            if (!item.isAvailable) {
                return errorResponse(res, `المنتج ${item.name} غير متوفر حالياً`, 400);
            }

            const itemPrice = item.finalPrice;
            const itemTotal = itemPrice * orderItem.quantity;

            orderItems.push({
                item: item._id,
                itemName: item.name,
                quantity: orderItem.quantity,
                price: itemPrice,
                discount: orderItem.discount || 0,
                notes: orderItem.notes || '',
                status: 'pending'
            });

            subtotal += itemTotal;
            estimatedTime = Math.max(estimatedTime, item.preparationTime);

            // تحديث عدد الطلبات للمنتج
            item.totalOrders += orderItem.quantity;
            await item.save();
        }

        // إنشاء الطلب
        const order = await Order.create({
            table,
            tableNumber: tableDoc.tableNumber,
            items: orderItems,
            subtotal,
            discount: discount || 0,
            tax: tax || 15,
            waiter: req.user._id,
            waiterName: req.user.name,
            customerName,
            customerPhone,
            numberOfGuests: numberOfGuests || 1,
            notes,
            estimatedTime: estimatedTime * items.reduce((sum, i) => sum + i.quantity, 0)
        });

        // تحديث حالة الطاولة
        await tableDoc.occupy(order._id, req.user._id);

        const populatedOrder = await Order.findById(order._id)
            .populate('table', 'tableNumber location')
            .populate('waiter', 'name email')
            .populate('items.item', 'name image');

        return successResponse(res, { order: populatedOrder }, 'تم إنشاء الطلب بنجاح', 201);

    } catch (error) {
        console.error('خطأ في إنشاء الطلب:', error);
        return errorResponse(res, error.message, 500);
    }
};

// @desc    الحصول على جميع الطلبات
// @route   GET /api/orders
// @access  Private
exports.getAllOrders = async(req, res) => {
    try {
        const {
            status,
            table,
            waiter,
            paymentStatus,
            startDate,
            endDate,
            page = 1,
            limit = 20,
            sort = '-createdAt'
        } = req.query;

        let query = {};

        if (status) query.status = status;
        if (table) query.table = table;
        if (paymentStatus) query.paymentStatus = paymentStatus;

        // إذا كان المستخدم نادل، يعرض طلباته فقط
        if (req.user.role === 'waiter' && !waiter) {
            query.waiter = req.user._id;
        } else if (waiter) {
            query.waiter = waiter;
        }

        // فلتر التاريخ
        if (startDate || endDate) {
            query.createdAt = {};
            if (startDate) query.createdAt.$gte = new Date(startDate);
            if (endDate) query.createdAt.$lte = new Date(endDate);
        }

        const skip = (page - 1) * limit;
        const total = await Order.countDocuments(query);

        const orders = await Order.find(query)
            .populate('table', 'tableNumber location')
            .populate('waiter', 'name email')
            .populate('items.item', 'name image')
            .sort(sort)
            .limit(Number(limit))
            .skip(skip);

        return successResponse(res, {
            orders,
            pagination: {
                page: Number(page),
                limit: Number(limit),
                total,
                pages: Math.ceil(total / limit)
            }
        }, 'تم جلب الطلبات بنجاح');

    } catch (error) {
        console.error('خطأ في جلب الطلبات:', error);
        return errorResponse(res, error.message, 500);
    }
};

// @desc    الحصول على طلب واحد
// @route   GET /api/orders/:id
// @access  Private
exports.getOrderById = async(req, res) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate('table', 'tableNumber location capacity')
            .populate('waiter', 'name email phoneNumber')
            .populate('items.item', 'name image category')
            .populate('cancelledBy', 'name email');

        if (!order) {
            return errorResponse(res, 'الطلب غير موجود', 404);
        }

        return successResponse(res, { order }, 'تم جلب الطلب بنجاح');

    } catch (error) {
        console.error('خطأ في جلب الطلب:', error);
        return errorResponse(res, error.message, 500);
    }
};

// @desc    تحديث طلب
// @route   PUT /api/orders/:id
// @access  Private (Waiter, Admin)
exports.updateOrder = async(req, res) => {
    try {
        let order = await Order.findById(req.params.id);

        if (!order) {
            return errorResponse(res, 'الطلب غير موجود', 404);
        }

        // التحقق من الصلاحيات
        if (req.user.role === 'waiter' && order.waiter.toString() !== req.user._id.toString()) {
            return errorResponse(res, 'غير مصرح لك بتعديل هذا الطلب', 403);
        }

        if (order.status === 'completed' || order.status === 'cancelled') {
            return errorResponse(res, 'لا يمكن تعديل طلب مكتمل أو ملغي', 400);
        }

        order = await Order.findByIdAndUpdate(
            req.params.id,
            req.body, { new: true, runValidators: true }
        ).populate('table waiter items.item');

        return successResponse(res, { order }, 'تم تحديث الطلب بنجاح');

    } catch (error) {
        console.error('خطأ في تحديث الطلب:', error);
        return errorResponse(res, error.message, 500);
    }
};

// @desc    تحديث حالة الطلب
// @route   PATCH /api/orders/:id/status
// @access  Private (Waiter, Admin)
exports.updateOrderStatus = async(req, res) => {
    try {
        const { status } = req.body;

        const order = await Order.findById(req.params.id);

        if (!order) {
            return errorResponse(res, 'الطلب غير موجود', 404);
        }

        const allowedStatuses = ['pending', 'preparing', 'ready', 'served', 'completed'];
        if (!allowedStatuses.includes(status)) {
            return errorResponse(res, 'حالة غير صحيحة', 400);
        }

        order.status = status;

        if (status === 'completed') {
            order.completedTime = new Date();

            // تحرير الطاولة
            const table = await Table.findById(order.table);
            if (table) {
                await table.release();
            }
        }

        await order.save();

        return successResponse(res, { order }, 'تم تحديث حالة الطلب بنجاح');

    } catch (error) {
        console.error('خطأ في تحديث الحالة:', error);
        return errorResponse(res, error.message, 500);
    }
};

// @desc    إلغاء طلب
// @route   POST /api/orders/:id/cancel
// @access  Private (Waiter, Admin)
exports.cancelOrder = async(req, res) => {
    try {
        const { reason } = req.body;

        const order = await Order.findById(req.params.id);

        if (!order) {
            return errorResponse(res, 'الطلب غير موجود', 404);
        }

        if (order.status === 'completed') {
            return errorResponse(res, 'لا يمكن إلغاء طلب مكتمل', 400);
        }

        if (order.paymentStatus === 'paid') {
            return errorResponse(res, 'لا يمكن إلغاء طلب تم الدفع له', 400);
        }

        await order.cancel(req.user._id, reason);

        // تحرير الطاولة
        const table = await Table.findById(order.table);
        if (table) {
            await table.release();
        }

        return successResponse(res, { order }, 'تم إلغاء الطلب بنجاح');

    } catch (error) {
        console.error('خطأ في إلغاء الطلب:', error);
        return errorResponse(res, error.message, 500);
    }
};

// @desc    إضافة أصناف للطلب
// @route   POST /api/orders/:id/items
// @access  Private (Waiter, Admin)
exports.addItemsToOrder = async(req, res) => {
    try {
        const { items } = req.body;

        const order = await Order.findById(req.params.id);

        if (!order) {
            return errorResponse(res, 'الطلب غير موجود', 404);
        }

        if (order.status === 'completed' || order.status === 'cancelled') {
            return errorResponse(res, 'لا يمكن إضافة أصناف لطلب مكتمل أو ملغي', 400);
        }

        // إضافة الأصناف الجديدة
        for (let newItem of items) {
            const item = await Item.findById(newItem.item);

            if (!item || !item.isAvailable) {
                return errorResponse(res, `المنتج غير متوفر`, 400);
            }

            order.items.push({
                item: item._id,
                itemName: item.name,
                quantity: newItem.quantity,
                price: item.finalPrice,
                discount: newItem.discount || 0,
                notes: newItem.notes || '',
                status: 'pending'
            });

            item.totalOrders += newItem.quantity;
            await item.save();
        }

        await order.save();

        const populatedOrder = await Order.findById(order._id)
            .populate('table waiter items.item');

        return successResponse(res, { order: populatedOrder }, 'تم إضافة الأصناف بنجاح');

    } catch (error) {
        console.error('خطأ في إضافة الأصناف:', error);
        return errorResponse(res, error.message, 500);
    }
};

// @desc    إحصائيات الطلبات
// @route   GET /api/orders/stats/overview
// @access  Private (Admin, Cashier)
exports.getOrderStats = async(req, res) => {
    try {
        const { startDate, endDate } = req.query;

        let dateQuery = {};
        if (startDate || endDate) {
            dateQuery.createdAt = {};
            if (startDate) dateQuery.createdAt.$gte = new Date(startDate);
            if (endDate) dateQuery.createdAt.$lte = new Date(endDate);
        }

        const [
            totalOrders,
            completedOrders,
            cancelledOrders,
            pendingOrders,
            totalRevenue
        ] = await Promise.all([
            Order.countDocuments(dateQuery),
            Order.countDocuments({...dateQuery, status: 'completed' }),
            Order.countDocuments({...dateQuery, status: 'cancelled' }),
            Order.countDocuments({...dateQuery, status: { $in: ['pending', 'preparing', 'ready'] } }),
            Order.aggregate([
                { $match: {...dateQuery, status: 'completed', paymentStatus: 'paid' } },
                { $group: { _id: null, total: { $sum: '$total' } } }
            ])
        ]);

        const stats = {
            totalOrders,
            completedOrders,
            cancelledOrders,
            pendingOrders,
            totalRevenue: totalRevenue[0] ? .total || 0,
            completionRate: totalOrders > 0 ? ((completedOrders / totalOrders) * 100).toFixed(2) : 0
        };

        return successResponse(res, { stats }, 'تم جلب الإحصائيات بنجاح');

    } catch (error) {
        console.error('خطأ في جلب الإحصائيات:', error);
        return errorResponse(res, error.message, 500);
    }
};