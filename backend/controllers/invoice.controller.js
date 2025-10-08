const Invoice = require('../models/Invoice');
const Order = require('../models/Order');
const Table = require('../models/Table');
const { successResponse, errorResponse } = require('../utils/responseHandler');

// @desc    إنشاء فاتورة جديدة
// @route   POST /api/invoices
// @access  Private (Cashier, Admin)
exports.createInvoice = async(req, res) => {
    try {
        const {
            orderId,
            paymentMethod,
            paidAmount,
            discount,
            discountType,
            serviceCharge,
            notes,
            paymentDetails
        } = req.body;

        // جلب الطلب
        const order = await Order.findById(orderId)
            .populate('table', 'tableNumber')
            .populate('waiter', 'name');

        if (!order) {
            return errorResponse(res, 'الطلب غير موجود', 404);
        }

        if (order.status !== 'completed' && order.status !== 'served') {
            return errorResponse(res, 'لا يمكن إنشاء فاتورة لطلب غير مكتمل', 400);
        }

        if (order.paymentStatus === 'paid') {
            return errorResponse(res, 'تم الدفع لهذا الطلب مسبقاً', 400);
        }

        // تجهيز بيانات الأصناف
        const invoiceItems = order.items.map(item => ({
            itemName: item.itemName,
            quantity: item.quantity,
            price: item.price,
            discount: item.discount,
            total: (item.price * item.quantity) * (1 - item.discount / 100)
        }));

        // إنشاء الفاتورة
        const invoice = await Invoice.create({
            order: order._id,
            orderNumber: order.orderNumber,
            table: order.table._id,
            tableNumber: order.table.tableNumber,
            cashier: req.user._id,
            cashierName: req.user.name,
            customerName: order.customerName,
            customerPhone: order.customerPhone,
            items: invoiceItems,
            subtotal: order.subtotal,
            discount: discount || order.discount || 0,
            discountType: discountType || 'percentage',
            tax: 15,
            serviceCharge: serviceCharge || 0,
            paymentMethod,
            paymentDetails: paymentDetails || {},
            paidAmount: paidAmount || order.total,
            notes
        });

        // تحديث حالة الدفع في الطلب
        order.paymentStatus = 'paid';
        order.paymentMethod = paymentMethod;
        await order.save();

        // تنظيف الطاولة
        if (order.table) {
            const table = await Table.findById(order.table);
            if (table) {
                await table.release();
            }
        }

        const populatedInvoice = await Invoice.findById(invoice._id)
            .populate('order', 'orderNumber status')
            .populate('table', 'tableNumber location')
            .populate('cashier', 'name email');

        return successResponse(res, { invoice: populatedInvoice }, 'تم إنشاء الفاتورة بنجاح', 201);

    } catch (error) {
        console.error('خطأ في إنشاء الفاتورة:', error);
        return errorResponse(res, error.message, 500);
    }
};

// @desc    الحصول على جميع الفواتير
// @route   GET /api/invoices
// @access  Private (Cashier, Admin)
exports.getAllInvoices = async(req, res) => {
    try {
        const {
            status,
            paymentMethod,
            cashier,
            startDate,
            endDate,
            search,
            page = 1,
            limit = 20,
            sort = '-createdAt'
        } = req.query;

        let query = {};

        if (status) query.status = status;
        if (paymentMethod) query.paymentMethod = paymentMethod;
        if (cashier) query.cashier = cashier;

        // البحث
        if (search) {
            query.$or = [
                { invoiceNumber: { $regex: search, $options: 'i' } },
                { orderNumber: { $regex: search, $options: 'i' } },
                { customerName: { $regex: search, $options: 'i' } }
            ];
        }

        // فلتر التاريخ
        if (startDate || endDate) {
            query.createdAt = {};
            if (startDate) query.createdAt.$gte = new Date(startDate);
            if (endDate) query.createdAt.$lte = new Date(endDate);
        }

        const skip = (page - 1) * limit;
        const total = await Invoice.countDocuments(query);

        const invoices = await Invoice.find(query)
            .populate('order', 'orderNumber status')
            .populate('table', 'tableNumber')
            .populate('cashier', 'name email')
            .sort(sort)
            .limit(Number(limit))
            .skip(skip);

        return successResponse(res, {
            invoices,
            pagination: {
                page: Number(page),
                limit: Number(limit),
                total,
                pages: Math.ceil(total / limit)
            }
        }, 'تم جلب الفواتير بنجاح');

    } catch (error) {
        console.error('خطأ في جلب الفواتير:', error);
        return errorResponse(res, error.message, 500);
    }
};

// @desc    الحصول على فاتورة واحدة
// @route   GET /api/invoices/:id
// @access  Private
exports.getInvoiceById = async(req, res) => {
    try {
        const invoice = await Invoice.findById(req.params.id)
            .populate('order', 'orderNumber status items')
            .populate('table', 'tableNumber location')
            .populate('cashier', 'name email phoneNumber')
            .populate('refundedBy', 'name email');

        if (!invoice) {
            return errorResponse(res, 'الفاتورة غير موجودة', 404);
        }

        return successResponse(res, { invoice }, 'تم جلب الفاتورة بنجاح');

    } catch (error) {
        console.error('خطأ في جلب الفاتورة:', error);
        return errorResponse(res, error.message, 500);
    }
};

// @desc    الحصول على فاتورة بواسطة رقم الطلب
// @route   GET /api/invoices/order/:orderId
// @access  Private
exports.getInvoiceByOrder = async(req, res) => {
    try {
        const invoice = await Invoice.findOne({ order: req.params.orderId })
            .populate('order', 'orderNumber status')
            .populate('table', 'tableNumber')
            .populate('cashier', 'name email');

        if (!invoice) {
            return errorResponse(res, 'لا توجد فاتورة لهذا الطلب', 404);
        }

        return successResponse(res, { invoice }, 'تم جلب الفاتورة بنجاح');

    } catch (error) {
        console.error('خطأ في جلب الفاتورة:', error);
        return errorResponse(res, error.message, 500);
    }
};

// @desc    طباعة فاتورة
// @route   POST /api/invoices/:id/print
// @access  Private (Cashier, Admin)
exports.printInvoice = async(req, res) => {
    try {
        const invoice = await Invoice.findById(req.params.id);

        if (!invoice) {
            return errorResponse(res, 'الفاتورة غير موجودة', 404);
        }

        await invoice.print();

        return successResponse(res, {
            invoice,
            message: `تم طباعة الفاتورة ${invoice.printCount} مرة`
        }, 'تم طباعة الفاتورة بنجاح');

    } catch (error) {
        console.error('خطأ في طباعة الفاتورة:', error);
        return errorResponse(res, error.message, 500);
    }
};

// @desc    استرجاع مبلغ (Refund)
// @route   POST /api/invoices/:id/refund
// @access  Private (Admin only)
exports.refundInvoice = async(req, res) => {
    try {
        const { reason, amount } = req.body;

        const invoice = await Invoice.findById(req.params.id);

        if (!invoice) {
            return errorResponse(res, 'الفاتورة غير موجودة', 404);
        }

        if (invoice.status === 'refunded') {
            return errorResponse(res, 'تم استرجاع هذه الفاتورة مسبقاً', 400);
        }

        if (invoice.status !== 'paid') {
            return errorResponse(res, 'يمكن فقط استرجاع فاتورة مدفوعة', 400);
        }

        await invoice.refund(req.user._id, reason, amount);

        // تحديث حالة الطلب
        const order = await Order.findById(invoice.order);
        if (order) {
            order.paymentStatus = 'refunded';
            await order.save();
        }

        return successResponse(res, { invoice }, 'تم استرجاع المبلغ بنجاح');

    } catch (error) {
        console.error('خطأ في الاسترجاع:', error);
        return errorResponse(res, error.message, 500);
    }
};

// @desc    إلغاء فاتورة
// @route   POST /api/invoices/:id/cancel
// @access  Private (Admin only)
exports.cancelInvoice = async(req, res) => {
    try {
        const { reason } = req.body;

        const invoice = await Invoice.findById(req.params.id);

        if (!invoice) {
            return errorResponse(res, 'الفاتورة غير موجودة', 404);
        }

        if (invoice.status === 'cancelled') {
            return errorResponse(res, 'الفاتورة ملغاة مسبقاً', 400);
        }

        await invoice.cancel(reason);

        // تحديث حالة الطلب
        const order = await Order.findById(invoice.order);
        if (order) {
            order.paymentStatus = 'pending';
            await order.save();
        }

        return successResponse(res, { invoice }, 'تم إلغاء الفاتورة بنجاح');

    } catch (error) {
        console.error('خطأ في إلغاء الفاتورة:', error);
        return errorResponse(res, error.message, 500);
    }
};

// @desc    إحصائيات الفواتير
// @route   GET /api/invoices/stats/overview
// @access  Private (Admin, Cashier)
exports.getInvoiceStats = async(req, res) => {
    try {
        const { startDate, endDate, cashier } = req.query;

        let dateQuery = {};
        if (startDate || endDate) {
            dateQuery.createdAt = {};
            if (startDate) dateQuery.createdAt.$gte = new Date(startDate);
            if (endDate) dateQuery.createdAt.$lte = new Date(endDate);
        }

        if (cashier) {
            dateQuery.cashier = cashier;
        }

        const [
            totalInvoices,
            paidInvoices,
            refundedInvoices,
            totalRevenue,
            totalRefunds,
            paymentMethods
        ] = await Promise.all([
            Invoice.countDocuments(dateQuery),
            Invoice.countDocuments({...dateQuery, status: 'paid' }),
            Invoice.countDocuments({...dateQuery, status: 'refunded' }),
            Invoice.aggregate([
                { $match: {...dateQuery, status: 'paid' } },
                { $group: { _id: null, total: { $sum: '$total' } } }
            ]),
            Invoice.aggregate([
                { $match: {...dateQuery, status: 'refunded' } },
                { $group: { _id: null, total: { $sum: '$refundAmount' } } }
            ]),
            Invoice.aggregate([
                { $match: {...dateQuery, status: 'paid' } },
                { $group: { _id: '$paymentMethod', count: { $sum: 1 }, total: { $sum: '$total' } } }
            ])
        ]);

        const stats = {
            totalInvoices,
            paidInvoices,
            refundedInvoices,
            totalRevenue: totalRevenue[0] ? .total || 0,
            totalRefunds: totalRefunds[0] ? .total || 0,
            netRevenue: (totalRevenue[0] ? .total || 0) - (totalRefunds[0] ? .total || 0),
            paymentMethods: paymentMethods.map(pm => ({
                method: pm._id,
                count: pm.count,
                total: pm.total
            }))
        };

        return successResponse(res, { stats }, 'تم جلب الإحصائيات بنجاح');

    } catch (error) {
        console.error('خطأ في جلب الإحصائيات:', error);
        return errorResponse(res, error.message, 500);
    }
};