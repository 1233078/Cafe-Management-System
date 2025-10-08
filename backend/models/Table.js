const mongoose = require('mongoose');

const tableSchema = new mongoose.Schema({
    tableNumber: {
        type: String,
        required: [true, 'رقم الطاولة مطلوب'],
        unique: true,
        trim: true
    },
    capacity: {
        type: Number,
        required: [true, 'سعة الطاولة مطلوبة'],
        min: [1, 'السعة يجب أن تكون 1 على الأقل'],
        max: [20, 'السعة يجب أن لا تتجاوز 20 شخص']
    },
    status: {
        type: String,
        enum: {
            values: ['available', 'occupied', 'reserved', 'cleaning'],
            message: 'حالة الطاولة غير صحيحة'
        },
        default: 'available'
    },
    location: {
        type: String,
        enum: {
            values: ['داخلي', 'خارجي', 'VIP', 'شرفة'],
            message: 'الموقع غير صحيح'
        },
        default: 'داخلي'
    },
    floor: {
        type: Number,
        default: 1,
        min: [1, 'رقم الطابق يجب أن يكون موجب']
    },
    currentOrder: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order',
        default: null
    },
    assignedWaiter: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    qrCode: {
        type: String
    },
    isActive: {
        type: Boolean,
        default: true
    },
    notes: {
        type: String,
        trim: true,
        maxlength: [500, 'الملاحظات يجب أن لا تتجاوز 500 حرف']
    },
    lastOccupied: {
        type: Date
    },
    lastCleaned: {
        type: Date
    }
}, {
    timestamps: true
});

// تحديث حالة الطاولة تلقائياً
tableSchema.methods.occupy = function(orderId, waiterId) {
    this.status = 'occupied';
    this.currentOrder = orderId;
    this.assignedWaiter = waiterId;
    this.lastOccupied = new Date();
    return this.save();
};

tableSchema.methods.release = function() {
    this.status = 'cleaning';
    this.currentOrder = null;
    return this.save();
};

tableSchema.methods.clean = function() {
    this.status = 'available';
    this.lastCleaned = new Date();
    this.assignedWaiter = null;
    return this.save();
};

// Virtual للحصول على الوقت منذ آخر استخدام
tableSchema.virtual('timeSinceLastOccupied').get(function() {
    if (!this.lastOccupied) return null;
    const diff = Date.now() - this.lastOccupied.getTime();
    return Math.floor(diff / (1000 * 60)); // بالدقائق
});

// Index لتحسين الأداء
tableSchema.index({ tableNumber: 1 });
tableSchema.index({ status: 1 });
tableSchema.index({ location: 1 });

const Table = mongoose.model('Table', tableSchema);

module.exports = Table;