const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'اسم المنتج مطلوب'],
        trim: true,
        maxlength: [100, 'اسم المنتج يجب أن لا يتجاوز 100 حرف']
    },
    nameEn: {
        type: String,
        trim: true
    },
    description: {
        type: String,
        trim: true,
        maxlength: [500, 'الوصف يجب أن لا يتجاوز 500 حرف']
    },
    category: {
        type: String,
        required: [true, 'الفئة مطلوبة'],
        enum: {
            values: ['قهوة', 'شاي', 'عصائر', 'حلويات', 'سندويشات', 'مقبلات', 'أخرى'],
            message: 'الفئة غير صحيحة'
        }
    },
    price: {
        type: Number,
        required: [true, 'السعر مطلوب'],
        min: [0, 'السعر يجب أن يكون موجب']
    },
    cost: {
        type: Number,
        default: 0,
        min: [0, 'التكلفة يجب أن تكون موجبة']
    },
    image: {
        type: String,
        default: 'default-item.png'
    },
    isAvailable: {
        type: Boolean,
        default: true
    },
    preparationTime: {
        type: Number,
        default: 10,
        min: [0, 'وقت التحضير يجب أن يكون موجب']
    },
    ingredients: [{
        type: String,
        trim: true
    }],
    calories: {
        type: Number,
        min: [0, 'السعرات الحرارية يجب أن تكون موجبة']
    },
    allergens: [{
        type: String,
        trim: true
    }],
    discount: {
        type: Number,
        default: 0,
        min: [0, 'الخصم يجب أن يكون موجب'],
        max: [100, 'الخصم يجب أن لا يتجاوز 100%']
    },
    tags: [{
        type: String,
        trim: true
    }],
    rating: {
        type: Number,
        default: 0,
        min: [0, 'التقييم يجب أن يكون بين 0 و 5'],
        max: [5, 'التقييم يجب أن يكون بين 0 و 5']
    },
    totalOrders: {
        type: Number,
        default: 0
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

// حساب السعر بعد الخصم
itemSchema.virtual('finalPrice').get(function() {
    if (this.discount > 0) {
        return this.price - (this.price * this.discount / 100);
    }
    return this.price;
});

// حساب الربح
itemSchema.virtual('profit').get(function() {
    return this.finalPrice - this.cost;
});

// إضافة الحقول الافتراضية عند التحويل لـ JSON
itemSchema.set('toJSON', { virtuals: true });
itemSchema.set('toObject', { virtuals: true });

// Index لتحسين الأداء
itemSchema.index({ name: 1 });
itemSchema.index({ category: 1 });
itemSchema.index({ isAvailable: 1 });
itemSchema.index({ price: 1 });

const Item = mongoose.model('Item', itemSchema);

module.exports = Item;