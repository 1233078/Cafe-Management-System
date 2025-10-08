const { body, validationResult } = require('express-validator');
const { errorResponse } = require('./responseHandler');

// معالج نتائج التحقق
const validate = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        const errorMessages = errors.array().map(err => err.msg);
        return errorResponse(res, 'خطأ في البيانات المدخلة', 400, errorMessages);
    }

    next();
};

// التحقق من بيانات التسجيل
const registerValidation = [
    body('name')
    .trim()
    .notEmpty().withMessage('الاسم مطلوب')
    .isLength({ min: 2, max: 50 }).withMessage('الاسم يجب أن يكون بين 2 و 50 حرف'),

    body('email')
    .trim()
    .notEmpty().withMessage('البريد الإلكتروني مطلوب')
    .isEmail().withMessage('البريد الإلكتروني غير صحيح')
    .normalizeEmail(),

    body('password')
    .notEmpty().withMessage('كلمة المرور مطلوبة')
    .isLength({ min: 6 }).withMessage('كلمة المرور يجب أن تكون 6 أحرف على الأقل'),

    body('role')
    .optional()
    .isIn(['admin', 'cashier', 'waiter']).withMessage('الدور غير صحيح'),

    body('phoneNumber')
    .optional()
    .matches(/^[0-9]{10,15}$/).withMessage('رقم الهاتف غير صحيح'),

    validate
];

// التحقق من بيانات تسجيل الدخول
const loginValidation = [
    body('email')
    .trim()
    .notEmpty().withMessage('البريد الإلكتروني مطلوب')
    .isEmail().withMessage('البريد الإلكتروني غير صحيح')
    .normalizeEmail(),

    body('password')
    .notEmpty().withMessage('كلمة المرور مطلوبة'),

    validate
];

// التحقق من بيانات المنتج
const itemValidation = [
    body('name')
    .trim()
    .notEmpty().withMessage('اسم المنتج مطلوب')
    .isLength({ max: 100 }).withMessage('اسم المنتج يجب أن لا يتجاوز 100 حرف'),

    body('category')
    .notEmpty().withMessage('الفئة مطلوبة')
    .isIn(['قهوة', 'شاي', 'عصائر', 'حلويات', 'سندويشات', 'مقبلات', 'أخرى'])
    .withMessage('الفئة غير صحيحة'),

    body('price')
    .notEmpty().withMessage('السعر مطلوب')
    .isFloat({ min: 0 }).withMessage('السعر يجب أن يكون رقم موجب'),

    body('cost')
    .optional()
    .isFloat({ min: 0 }).withMessage('التكلفة يجب أن تكون رقم موجب'),

    body('preparationTime')
    .optional()
    .isInt({ min: 0 }).withMessage('وقت التحضير يجب أن يكون رقم موجب'),

    body('discount')
    .optional()
    .isFloat({ min: 0, max: 100 }).withMessage('الخصم يجب أن يكون بين 0 و 100'),

    validate
];

// التحقق من بيانات الطاولة
const tableValidation = [
    body('tableNumber')
    .trim()
    .notEmpty().withMessage('رقم الطاولة مطلوب'),

    body('capacity')
    .notEmpty().withMessage('سعة الطاولة مطلوبة')
    .isInt({ min: 1, max: 20 }).withMessage('السعة يجب أن تكون بين 1 و 20'),

    body('location')
    .optional()
    .isIn(['داخلي', 'خارجي', 'VIP', 'شرفة']).withMessage('الموقع غير صحيح'),

    body('floor')
    .optional()
    .isInt({ min: 1 }).withMessage('رقم الطابق يجب أن يكون موجب'),

    validate
];

// التحقق من بيانات الطلب
const orderValidation = [
    body('table')
    .notEmpty().withMessage('رقم الطاولة مطلوب')
    .isMongoId().withMessage('معرف الطاولة غير صحيح'),

    body('items')
    .isArray({ min: 1 }).withMessage('يجب أن يحتوي الطلب على صنف واحد على الأقل'),

    body('items.*.item')
    .notEmpty().withMessage('معرف المنتج مطلوب')
    .isMongoId().withMessage('معرف المنتج غير صحيح'),

    body('items.*.quantity')
    .notEmpty().withMessage('الكمية مطلوبة')
    .isInt({ min: 1 }).withMessage('الكمية يجب أن تكون 1 على الأقل'),

    body('numberOfGuests')
    .optional()
    .isInt({ min: 1 }).withMessage('عدد الضيوف يجب أن يكون موجب'),

    body('discount')
    .optional()
    .isFloat({ min: 0, max: 100 }).withMessage('الخصم يجب أن يكون بين 0 و 100'),

    validate
];

// التحقق من بيانات الفاتورة
const invoiceValidation = [
    body('orderId')
    .notEmpty().withMessage('معرف الطلب مطلوب')
    .isMongoId().withMessage('معرف الطلب غير صحيح'),

    body('paymentMethod')
    .notEmpty().withMessage('طريقة الدفع مطلوبة')
    .isIn(['cash', 'card', 'online', 'split']).withMessage('طريقة الدفع غير صحيحة'),

    body('paidAmount')
    .optional()
    .isFloat({ min: 0 }).withMessage('المبلغ المدفوع يجب أن يكون موجب'),

    body('discount')
    .optional()
    .isFloat({ min: 0 }).withMessage('الخصم يجب أن يكون موجب'),

    body('serviceCharge')
    .optional()
    .isFloat({ min: 0 }).withMessage('رسوم الخدمة يجب أن تكون موجبة'),

    validate
];

module.exports = {
    registerValidation,
    loginValidation,
    itemValidation,
    tableValidation,
    orderValidation,
    invoiceValidation
};