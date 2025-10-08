const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');
const { errorHandler, notFound } = require('./middleware/error');

// تحميل المتغيرات البيئية
dotenv.config();

// الاتصال بقاعدة البيانات
connectDB();

// إنشاء التطبيق
const app = express();

// Middleware
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Morgan للتسجيل في بيئة التطوير فقط
if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}

// الصفحة الرئيسية
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: '🎉 مرحباً بك في نظام إدارة مقهى الأصالة',
        version: '1.0.0',
        endpoints: {
            auth: '/api/auth',
            items: '/api/items',
            tables: '/api/tables',
            orders: '/api/orders',
            invoices: '/api/invoices'
        }
    });
});

// Routes
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/items', require('./routes/item.routes'));
app.use('/api/tables', require('./routes/table.routes'));
app.use('/api/orders', require('./routes/order.routes'));
app.use('/api/invoices', require('./routes/invoice.routes'));

// معالجة المسارات غير الموجودة
app.use(notFound);

// معالج الأخطاء الشامل
app.use(errorHandler);

// تشغيل السيرفر
const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
    console.log(`
╔══════════════════════════════════════════════╗
║                                              ║
║     ☕ مقهى الأصالة - نظام الإدارة          ║
║                                              ║
║     🚀 السيرفر يعمل على المنفذ: ${PORT}        ║
║     🌍 البيئة: ${process.env.NODE_ENV || 'development'}                    ║
║     📱 الموقع: http://localhost:${PORT}         ║
║                                              ║
╚══════════════════════════════════════════════╝
    `);
});

// معالجة الأخطاء غير المعالجة
process.on('unhandledRejection', (err) => {
    console.error('❌ خطأ غير معالج:', err.message);
    server.close(() => process.exit(1));
});

process.on('uncaughtException', (err) => {
    console.error('❌ خطأ غير متوقع:', err.message);
    process.exit(1);
});