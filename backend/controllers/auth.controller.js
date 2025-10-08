const User = require('../models/User');
const { generateToken } = require('../utils/generateToken');
const { successResponse, errorResponse } = require('../utils/responseHandler');

// @desc    تسجيل مستخدم جديد
// @route   POST /api/auth/register
// @access  Private (Admin only)
exports.register = async(req, res) => {
    try {
        const { name, email, password, role, phoneNumber } = req.body;

        // التحقق من وجود المستخدم
        const userExists = await User.findOne({ email });
        if (userExists) {
            return errorResponse(res, 'البريد الإلكتروني مستخدم بالفعل', 400);
        }

        // إنشاء مستخدم جديد
        const user = await User.create({
            name,
            email,
            password,
            role,
            phoneNumber,
            createdBy: req.user._id
        });

        return successResponse(res, {
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        }, 'تم إنشاء المستخدم بنجاح', 201);

    } catch (error) {
        console.error('خطأ في التسجيل:', error);
        return errorResponse(res, error.message, 500);
    }
};

// @desc    تسجيل الدخول
// @route   POST /api/auth/login
// @access  Public
exports.login = async(req, res) => {
    try {
        const { email, password } = req.body;

        // التحقق من البيانات
        if (!email || !password) {
            return errorResponse(res, 'يرجى إدخال البريد الإلكتروني وكلمة المرور', 400);
        }

        // البحث عن المستخدم
        const user = await User.findOne({ email }).select('+password');

        if (!user) {
            return errorResponse(res, 'البريد الإلكتروني أو كلمة المرور غير صحيحة', 401);
        }

        // التحقق من حالة الحساب
        if (!user.isActive) {
            return errorResponse(res, 'الحساب غير نشط. يرجى التواصل مع الإدارة', 403);
        }

        // التحقق من كلمة المرور
        const isMatch = await user.matchPassword(password);

        if (!isMatch) {
            return errorResponse(res, 'البريد الإلكتروني أو كلمة المرور غير صحيحة', 401);
        }

        // تحديث آخر تسجيل دخول
        user.lastLogin = new Date();
        await user.save();

        // توليد التوكن
        const token = generateToken(user._id);

        return successResponse(res, {
            token,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar
            }
        }, 'تم تسجيل الدخول بنجاح');

    } catch (error) {
        console.error('خطأ في تسجيل الدخول:', error);
        return errorResponse(res, error.message, 500);
    }
};

// @desc    الحصول على بيانات المستخدم الحالي
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async(req, res) => {
    try {
        const user = await User.findById(req.user._id);

        if (!user) {
            return errorResponse(res, 'المستخدم غير موجود', 404);
        }

        return successResponse(res, { user }, 'تم جلب البيانات بنجاح');

    } catch (error) {
        console.error('خطأ في جلب البيانات:', error);
        return errorResponse(res, error.message, 500);
    }
};

// @desc    تحديث الملف الشخصي
// @route   PUT /api/auth/profile
// @access  Private
exports.updateProfile = async(req, res) => {
    try {
        const { name, phoneNumber, avatar } = req.body;

        const user = await User.findById(req.user._id);

        if (!user) {
            return errorResponse(res, 'المستخدم غير موجود', 404);
        }

        user.name = name || user.name;
        user.phoneNumber = phoneNumber || user.phoneNumber;
        user.avatar = avatar || user.avatar;

        await user.save();

        return successResponse(res, { user }, 'تم تحديث الملف الشخصي بنجاح');

    } catch (error) {
        console.error('خطأ في التحديث:', error);
        return errorResponse(res, error.message, 500);
    }
};

// @desc    تغيير كلمة المرور
// @route   PUT /api/auth/change-password
// @access  Private
exports.changePassword = async(req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return errorResponse(res, 'يرجى إدخال كلمة المرور الحالية والجديدة', 400);
        }

        const user = await User.findById(req.user._id).select('+password');

        if (!user) {
            return errorResponse(res, 'المستخدم غير موجود', 404);
        }

        // التحقق من كلمة المرور الحالية
        const isMatch = await user.matchPassword(currentPassword);

        if (!isMatch) {
            return errorResponse(res, 'كلمة المرور الحالية غير صحيحة', 401);
        }

        user.password = newPassword;
        await user.save();

        return successResponse(res, null, 'تم تغيير كلمة المرور بنجاح');

    } catch (error) {
        console.error('خطأ في تغيير كلمة المرور:', error);
        return errorResponse(res, error.message, 500);
    }
};

// @desc    الحصول على جميع المستخدمين
// @route   GET /api/auth/users
// @access  Private (Admin only)
exports.getAllUsers = async(req, res) => {
    try {
        const { role, isActive, search } = req.query;

        let query = {};

        if (role) query.role = role;
        if (isActive !== undefined) query.isActive = isActive === 'true';
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }

        const users = await User.find(query)
            .select('-password')
            .sort('-createdAt');

        return successResponse(res, {
            users,
            count: users.length
        }, 'تم جلب المستخدمين بنجاح');

    } catch (error) {
        console.error('خطأ في جلب المستخدمين:', error);
        return errorResponse(res, error.message, 500);
    }
};

// @desc    تحديث حالة المستخدم
// @route   PUT /api/auth/users/:id/status
// @access  Private (Admin only)
exports.updateUserStatus = async(req, res) => {
    try {
        const { isActive } = req.body;

        const user = await User.findById(req.params.id);

        if (!user) {
            return errorResponse(res, 'المستخدم غير موجود', 404);
        }

        user.isActive = isActive;
        await user.save();

        return successResponse(res, { user }, 'تم تحديث حالة المستخدم بنجاح');

    } catch (error) {
        console.error('خطأ في تحديث الحالة:', error);
        return errorResponse(res, error.message, 500);
    }
};

// @desc    حذف مستخدم
// @route   DELETE /api/auth/users/:id
// @access  Private (Admin only)
exports.deleteUser = async(req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return errorResponse(res, 'المستخدم غير موجود', 404);
        }

        // منع حذف الأدمن لنفسه
        if (user._id.toString() === req.user._id.toString()) {
            return errorResponse(res, 'لا يمكنك حذف حسابك الخاص', 400);
        }

        await user.deleteOne();

        return successResponse(res, null, 'تم حذف المستخدم بنجاح');

    } catch (error) {
        console.error('خطأ في الحذف:', error);
        return errorResponse(res, error.message, 500);
    }
};