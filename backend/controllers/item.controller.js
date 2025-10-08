const Item = require('../models/Item');
const { successResponse, errorResponse } = require('../utils/responseHandler');

// @desc    إنشاء منتج جديد
// @route   POST /api/items
// @access  Private (Admin only)
exports.createItem = async(req, res) => {
    try {
        const itemData = {
            ...req.body,
            createdBy: req.user._id
        };

        const item = await Item.create(itemData);

        return successResponse(res, { item }, 'تم إضافة المنتج بنجاح', 201);

    } catch (error) {
        console.error('خطأ في إضافة المنتج:', error);
        return errorResponse(res, error.message, 500);
    }
};

// @desc    الحصول على جميع المنتجات
// @route   GET /api/items
// @access  Public
exports.getAllItems = async(req, res) => {
    try {
        const {
            category,
            isAvailable,
            search,
            minPrice,
            maxPrice,
            sort = '-createdAt',
            page = 1,
            limit = 50
        } = req.query;

        let query = {};

        // الفلاتر
        if (category) query.category = category;
        if (isAvailable !== undefined) query.isAvailable = isAvailable === 'true';
        if (minPrice || maxPrice) {
            query.price = {};
            if (minPrice) query.price.$gte = Number(minPrice);
            if (maxPrice) query.price.$lte = Number(maxPrice);
        }
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { nameEn: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        // حساب الـ pagination
        const skip = (page - 1) * limit;
        const total = await Item.countDocuments(query);

        const items = await Item.find(query)
            .populate('createdBy', 'name email')
            .sort(sort)
            .limit(Number(limit))
            .skip(skip);

        return successResponse(res, {
            items,
            pagination: {
                page: Number(page),
                limit: Number(limit),
                total,
                pages: Math.ceil(total / limit)
            }
        }, 'تم جلب المنتجات بنجاح');

    } catch (error) {
        console.error('خطأ في جلب المنتجات:', error);
        return errorResponse(res, error.message, 500);
    }
};

// @desc    الحصول على منتج واحد
// @route   GET /api/items/:id
// @access  Public
exports.getItemById = async(req, res) => {
    try {
        const item = await Item.findById(req.params.id)
            .populate('createdBy', 'name email');

        if (!item) {
            return errorResponse(res, 'المنتج غير موجود', 404);
        }

        return successResponse(res, { item }, 'تم جلب المنتج بنجاح');

    } catch (error) {
        console.error('خطأ في جلب المنتج:', error);
        return errorResponse(res, error.message, 500);
    }
};

// @desc    تحديث منتج
// @route   PUT /api/items/:id
// @access  Private (Admin only)
exports.updateItem = async(req, res) => {
    try {
        let item = await Item.findById(req.params.id);

        if (!item) {
            return errorResponse(res, 'المنتج غير موجود', 404);
        }

        item = await Item.findByIdAndUpdate(
            req.params.id,
            req.body, { new: true, runValidators: true }
        );

        return successResponse(res, { item }, 'تم تحديث المنتج بنجاح');

    } catch (error) {
        console.error('خطأ في تحديث المنتج:', error);
        return errorResponse(res, error.message, 500);
    }
};

// @desc    حذف منتج
// @route   DELETE /api/items/:id
// @access  Private (Admin only)
exports.deleteItem = async(req, res) => {
    try {
        const item = await Item.findById(req.params.id);

        if (!item) {
            return errorResponse(res, 'المنتج غير موجود', 404);
        }

        await item.deleteOne();

        return successResponse(res, null, 'تم حذف المنتج بنجاح');

    } catch (error) {
        console.error('خطأ في حذف المنتج:', error);
        return errorResponse(res, error.message, 500);
    }
};

// @desc    تحديث توفر المنتج
// @route   PATCH /api/items/:id/availability
// @access  Private (Admin, Waiter)
exports.updateAvailability = async(req, res) => {
    try {
        const { isAvailable } = req.body;

        const item = await Item.findById(req.params.id);

        if (!item) {
            return errorResponse(res, 'المنتج غير موجود', 404);
        }

        item.isAvailable = isAvailable;
        await item.save();

        return successResponse(res, { item }, 'تم تحديث توفر المنتج بنجاح');

    } catch (error) {
        console.error('خطأ في تحديث التوفر:', error);
        return errorResponse(res, error.message, 500);
    }
};

// @desc    الحصول على الفئات
// @route   GET /api/items/categories
// @access  Public
exports.getCategories = async(req, res) => {
    try {
        const categories = await Item.distinct('category');

        const categoriesWithCount = await Promise.all(
            categories.map(async(category) => {
                const count = await Item.countDocuments({ category, isAvailable: true });
                return { name: category, count };
            })
        );

        return successResponse(res, { categories: categoriesWithCount }, 'تم جلب الفئات بنجاح');

    } catch (error) {
        console.error('خطأ في جلب الفئات:', error);
        return errorResponse(res, error.message, 500);
    }
};

// @desc    الحصول على المنتجات الأكثر مبيعاً
// @route   GET /api/items/top-selling
// @access  Private
exports.getTopSellingItems = async(req, res) => {
    try {
        const { limit = 10 } = req.query;

        const items = await Item.find({ isAvailable: true })
            .sort('-totalOrders')
            .limit(Number(limit));

        return successResponse(res, { items }, 'تم جلب المنتجات الأكثر مبيعاً بنجاح');

    } catch (error) {
        console.error('خطأ في جلب المنتجات:', error);
        return errorResponse(res, error.message, 500);
    }
};

// @desc    إضافة تقييم للمنتج
// @route   POST /api/items/:id/rating
// @access  Private
exports.rateItem = async(req, res) => {
    try {
        const { rating } = req.body;

        if (rating < 0 || rating > 5) {
            return errorResponse(res, 'التقييم يجب أن يكون بين 0 و 5', 400);
        }

        const item = await Item.findById(req.params.id);

        if (!item) {
            return errorResponse(res, 'المنتج غير موجود', 404);
        }

        // حساب التقييم الجديد (متوسط بسيط)
        const newRating = ((item.rating * item.totalOrders) + rating) / (item.totalOrders + 1);
        item.rating = newRating;

        await item.save();

        return successResponse(res, { item }, 'تم إضافة التقييم بنجاح');

    } catch (error) {
        console.error('خطأ في إضافة التقييم:', error);
        return errorResponse(res, error.message, 500);
    }
};