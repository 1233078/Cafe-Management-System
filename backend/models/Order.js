const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
    item: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Item',
        required: true
    },
    itemName: String,
    quantity: {
        type: Number,
        required: true,
        min: [1, 'الكمية يجب أن تكون 1 على الأقل']
    },
    price: {
        type: Number,
        required: true
    },
    discount: {
        type: Number,
        default: 0
    },
    notes: {
        type: String,
        trim: true
    },
    status: {
        type: String,
        enum: ['pending', 'preparing', 'ready', 'served'],
        default: 'pending'
    }
}, { _id: true });

const orderSchema = new mongoose.Schema({
    orderNumber: {
        type: String,
        unique: true,
        required: true
    },
    table: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Table',
        required: [true, 'رقم الطاولة مطلوب']
    },
    tableNumber: String,
    items: [orderItemSchema],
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
    tax: {
        type: Number,
        default: 0,
        min: 0
    },
    total: {
        type: Number,
        required: true,
        min: 0
    },
    status: {
        type: String,
        enum: {
            values: ['pending', 'preparing', 'ready', 'served', 'completed', 'cancelled'],
            message: 'حالة الطلب غير صحيحة'
        },
        default: 'pending'
    },
    waiter: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    waiterName: String,
    customerName: {
        type: String,
        trim: true
    },
    customerPhone: {
        type: String,
        trim: true
    },
    numberOfGuests: {
        type: Number,
        default: 1,
        min: 1
    },
    paymentMethod: {
        type: String,
        enum: ['cash', 'card', 'online', 'pending'],
        default: 'pending'
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'paid', 'refunded'],
        default: 'pending'
    },
    notes: {
        type: String,
        trim: true
    },
    specialRequests: {
        type: String,
        trim: true
    },
    estimatedTime: {
        type: Number,
        default: 0
    },
    startTime: {
        type: Date,
        default: Date.now
    },
    completedTime: {
        type: Date
    },
    cancelledBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    cancelReason: {
        type: String,
        trim: true
    }
}, {
    timestamps: true
});

// توليد رقم طلب تلقائي
orderSchema.pre('save', async function(next) {
    if (!this.orderNumber) {
        const date = new Date();
        const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
        const count = await mongoose.model('Order').countDocuments({
            createdAt: {
                $gte: new Date(date.setHours(0, 0, 0, 0)),
                $lt: new Date(date.setHours(23, 59, 59, 999))
            }
        });
        this.orderNumber = `ORD-${dateStr}-${String(count + 1).padStart(4, '0')}`;
    }
    next();
});

// حساب المجاميع تلقائياً
orderSchema.pre('save', function(next) {
    if (this.items && this.items.length > 0) {
        this.subtotal = this.items.reduce((sum, item) => {
            const itemTotal = item.price * item.quantity;
            const itemDiscount = itemTotal * (item.discount / 100);
            return sum + (itemTotal - itemDiscount);
        }, 0);

        const orderDiscount = this.subtotal * (this.discount / 100);
        const afterDiscount = this.subtotal - orderDiscount;
        const taxAmount = afterDiscount * (this.tax / 100);
        this.total = afterDiscount + taxAmount;
    }
    next();
});

// Methods
orderSchema.methods.cancel = function(userId, reason) {
    this.status = 'cancelled';
    this.cancelledBy = userId;
    this.cancelReason = reason;
    return this.save();
};

orderSchema.methods.complete = function() {
    this.status = 'completed';
    this.completedTime = new Date();
    return this.save();
};

// Virtual للمدة
orderSchema.virtual('duration').get(function() {
    const end = this.completedTime || new Date();
    const diff = end - this.startTime;
    return Math.floor(diff / (1000 * 60)); // بالدقائق
});

// Index لتحسين الأداء
orderSchema.index({ orderNumber: 1 });
orderSchema.index({ table: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ createdAt: -1 });
orderSchema.index({ waiter: 1 });

orderSchema.set('toJSON', { virtuals: true });
orderSchema.set('toObject', { virtuals: true });

const Order = mongoose.model('Order', orderSchema);

module.exports = Order;