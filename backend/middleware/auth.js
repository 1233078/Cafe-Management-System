const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { errorResponse } = require('../utils/responseHandler');

// التحقق من التوكن
exports.protect = async(req, res, next) => {
    let token;

    // التحقق من وجود التوكن في الهيدر
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }

    // التحقق من وجود التوكن
    if (!token) {
        return errorResponse(res, 'غير مصرح لك بالوصول لهذا المسار', 401);
    }

    try {
        // فك تشفير التوكن
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // جلب المستخدم من قاعدة البيانات
        req.user = await User.findById(decoded.id).select('-password');

        if (!req.user) {
            return errorResponse(res, 'المستخدم غير موجود', 401);
        }

        // التحقق من حالة الحساب
        if (!req.user.isActive) {
            return errorResponse(res, 'الحساب غير نشط', 403);
        }

        next();
    } catch (error) {
        console.error('خطأ في التحقق من التوكن:', error);
        return errorResponse(res, 'التوكن غير صالح', 401);
    }
};

// التحقق من الصلاحيات
exports.authorize = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return errorResponse(
                res,
                `دور ${req.user.role} غير مصرح له بالوصول لهذا المسار`,
                403
            );
        }
        next();
    };
};