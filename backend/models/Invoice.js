const mongoose = require('mongoose');

const invoiceSchema = new mongoose.Schema({
    invoiceNumber: {
        type: String,
        unique: true,
        required: true
    },
    order: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order',
        required: true
    },
    orderNumber: String,
    table: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Table'
    },
    tableNumber: String,
    cashier: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    cashierName: String,
    customerName: {
        type: String,
        trim: true
    },
    customerPhone: {
        type: String,
        trim: true
    },
    items: [{
        itemName: String,
        quantity: Number,
        price: Number,
        discount: Number,
        total: Number
    }],
    subtotal: {
        type: Number,
        required: true,
        min: 0
    },
    discount: {
        type: Number,
        default: 0,
        min: 0
    },
    discountType: {
        type: String,
        enum: ['percentage', 'fixed'],
        default: 'percentage'
    },
    tax: {
        type: Number,
        default: 15,
        min: 0
    },
    taxAmount: {
        type: Number,
        default: 0
    },
    serviceCharge: {
        type: Number,
        default: 0,
        min: 0
    },
    total: {
        type: Number,
        required: true,
        min: 0
    },
    paymentMethod: {
        type: String,
        enum: {
            values: ['cash', 'card', 'online', 'split'],
            message: 'طريقة الدفع غير صحيحة'
        },
        required: true
    },
    paymentDetails: {
        cashAmount: Number,
        cardAmount: Number,
        onlineAmount: Number,
        changeAmount: Number
    },
    paidAmount: {
        type: Number,
        required: true,
        min: 0
    },
    changeAmount: {
        type: Number,
        default: 0,
        min: 0
    },
    status: {
        type: String,
        enum: ['paid', 'pending', 'cancelled', 'refunded'],
        default: 'paid'
    },
    refundAmount: {
        type: Number,
        default: 0
    },
    refundReason: {
        type: String,
        trim: true
    },
    refundedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    refundDate: {
        type: Date
    },
    notes: {
        type: String,
        trim: true
    },
    printCount: {
        type: Number,
        default: 0
    },
    lastPrintedAt: {
        type: Date
    },
    receiptUrl: {
        type: String
    },
    qrCode: {
        type: String
    }
}, {
    timestamps: true
});

// توليد رقم فاتورة تلقائي
invoiceSchema.pre('save', async function(next) {
    if (!this.invoiceNumber) {
        const date = new Date();
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');

        const count = await mongoose.model('Invoice').countDocuments({
            createdAt: {
                $gte: new Date(date.setHours(0, 0, 0, 0)),
                $lt: new Date(date.setHours(23, 59, 59, 999))
            }
        });

        this.invoiceNumber = `INV-${year}${month}${day}-${String(count + 1).padStart(5, '0')}`;
    }
    next();
});

// حساب المبالغ تلقائياً
invoiceSchema.pre('save', function(next) {
    // حساب مبلغ الخصم
    let discountAmount = 0;
    if (this.discountType === 'percentage') {
        discountAmount = this.subtotal * (this.discount / 100);
    } else {
        discountAmount = this.discount;
    }

    // المبلغ بعد الخصم
    const afterDiscount = this.subtotal - discountAmount;

    // حساب الضريبة
    this.taxAmount = afterDiscount * (this.tax / 100);

    // الإجمالي
    this.total = afterDiscount + this.taxAmount + this.serviceCharge;

    // حساب الباقي
    if (this.paidAmount) {
        this.changeAmount = Math.max(0, this.paidAmount - this.total);
    }

    next();
});

// Methods
invoiceSchema.methods.print = function() {
    this.printCount += 1;
    this.lastPrintedAt = new Date();
    return this.save();
};

invoiceSchema.methods.refund = function(userId, reason, amount) {
    this.status = 'refunded';
    this.refundAmount = amount || this.total;
    this.refundReason = reason;
    this.refundedBy = userId;
    this.refundDate = new Date();
    return this.save();
};

invoiceSchema.methods.cancel = function(reason) {
    this.status = 'cancelled';
    this.notes = reason;
    return this.save();
};

// Virtuals
invoiceSchema.virtual('finalDiscount').get(function() {
    if (this.discountType === 'percentage') {
        return this.subtotal * (this.discount / 100);
    }
    return this.discount;
});

// Index لتحسين الأداء
invoiceSchema.index({ invoiceNumber: 1 });
invoiceSchema.index({ order: 1 });
invoiceSchema.index({ cashier: 1 });
invoiceSchema.index({ status: 1 });
invoiceSchema.index({ createdAt: -1 });
invoiceSchema.index({ paymentMethod: 1 });

invoiceSchema.set('toJSON', { virtuals: true });
invoiceSchema.set('toObject', { virtuals: true });

const Invoice = mongoose.model('Invoice', invoiceSchema);

module.exports = Invoice;