// أدوار المستخدمين
export const USER_ROLES = {
    ADMIN: 'admin',
    CASHIER: 'cashier',
    WAITER: 'waiter'
}

// حالات الطاولات
export const TABLE_STATUS = {
    AVAILABLE: 'available',
    OCCUPIED: 'occupied',
    RESERVED: 'reserved',
    CLEANING: 'cleaning'
}

// حالات الطلبات
export const ORDER_STATUS = {
    PENDING: 'pending',
    PREPARING: 'preparing',
    READY: 'ready',
    SERVED: 'served',
    COMPLETED: 'completed',
    CANCELLED: 'cancelled'
}

// حالات الدفع
export const PAYMENT_STATUS = {
    PENDING: 'pending',
    PAID: 'paid',
    REFUNDED: 'refunded'
}

// طرق الدفع
export const PAYMENT_METHODS = {
    CASH: 'cash',
    CARD: 'card',
    ONLINE: 'online',
    SPLIT: 'split'
}

// فئات المنتجات
export const ITEM_CATEGORIES = {
    COFFEE: 'قهوة',
    TEA: 'شاي',
    JUICES: 'عصائر',
    DESSERTS: 'حلويات',
    SANDWICHES: 'سندويشات',
    APPETIZERS: 'مقبلات',
    OTHER: 'أخرى'
}

// مواقع الطاولات
export const TABLE_LOCATIONS = {
    INDOOR: 'داخلي',
    OUTDOOR: 'خارجي',
    VIP: 'VIP',
    BALCONY: 'شرفة'
}

// رسائل الخطأ
export const ERROR_MESSAGES = {
    NETWORK_ERROR: 'خطأ في الاتصال بالخادم',
    UNAUTHORIZED: 'غير مصرح بالوصول',
    FORBIDDEN: 'غير مسموح بالوصول',
    NOT_FOUND: 'لم يتم العثور على المورد',
    VALIDATION_ERROR: 'خطأ في البيانات المدخلة',
    SERVER_ERROR: 'خطأ في الخادم'
}

// رسائل النجاح
export const SUCCESS_MESSAGES = {
    ORDER_CREATED: 'تم إنشاء الطلب بنجاح',
    ORDER_UPDATED: 'تم تحديث الطلب بنجاح',
    ORDER_CANCELLED: 'تم إلغاء الطلب بنجاح',
    INVOICE_CREATED: 'تم إنشاء الفاتورة بنجاح',
    USER_CREATED: 'تم إنشاء المستخدم بنجاح',
    USER_UPDATED: 'تم تحديث المستخدم بنجاح',
    ITEM_ADDED: 'تم إضافة المنتج بنجاح',
    ITEM_UPDATED: 'تم تحديث المنتج بنجاح'
}

// إعدادات النظام
export const SYSTEM_SETTINGS = {
    TAX_RATE: 15, // نسبة الضريبة
    SERVICE_CHARGE: 0, // رسوم الخدمة
    CURRENCY: 'ر.س',
    TIMEZONE: 'Asia/Riyadh',
    LANGUAGE: 'ar'
}

// ألوان الحالات
export const STATUS_COLORS = {
    AVAILABLE: '#27ae60',
    OCCUPIED: '#e74c3c',
    RESERVED: '#f39c12',
    CLEANING: '#F4A460',
    PENDING: '#f39c12',
    PREPARING: '#3498db',
    READY: '#27ae60',
    SERVED: '#9b59b6',
    COMPLETED: '#2c3e50',
    CANCELLED: '#e74c3c'
}