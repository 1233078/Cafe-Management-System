const { errorResponse } = require('../utils/responseHandler');

// معالج الأخطاء الشامل
const errorHandler = (err, req, res, next) => {
    let error = {...err };
    error.message = err.message;

    // تسجيل الخطأ في الكونسول
    console.error('❌ خطأ:', err);

    // خطأ Mongoose - ID غير صحيح
    if (err.name === 'CastError') {
        const message = 'المعرف غير صحيح';
        return errorResponse(res, message, 404);
    }

    // خطأ Mongoose - تكرار القيمة
    if (err.code === 11000) {
        const field = Object.keys(err.keyValue)[0];
        const message = `${field} موجود بالفعل`;
        return errorResponse(res, message, 400);
    }

    // خطأ Mongoose - التحقق من البيانات
    if (err.name === 'ValidationError') {
        const message = Object.values(err.errors).map(val => val.message).join(', ');
        return errorResponse(res, message, 400);
    }

    // خطأ JWT - توكن غير صالح
    if (err.name === 'JsonWebTokenError') {
        const message = 'التوكن غير صالح';
        return errorResponse(res, message, 401);
    }

    // خطأ JWT - توكن منتهي
    if (err.name === 'TokenExpiredError') {
        const message = 'التوكن منتهي الصلاحية';
        return errorResponse(res, message, 401);
    }

    // خطأ افتراضي
    return errorResponse(
        res,
        error.message || 'خطأ في الخادم',
        err.statusCode || 500
    );
};

// معالج المسارات غير الموجودة
const notFound = (req, res, next) => {
    const message = `المسار ${req.originalUrl} غير موجود`;
    return errorResponse(res, message, 404);
};

module.exports = { errorHandler, notFound };