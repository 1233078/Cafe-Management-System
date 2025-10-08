const mongoose = require('mongoose');

const connectDB = async() => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });

        console.log(`✅ MongoDB متصل: ${conn.connection.host}`);
        console.log(`📊 قاعدة البيانات: ${conn.connection.name}`);

    } catch (error) {
        console.error(`❌ خطأ في الاتصال بقاعدة البيانات: ${error.message}`);
        process.exit(1);
    }
};

// معالجة قطع الاتصال
mongoose.connection.on('disconnected', () => {
    console.log('⚠️  MongoDB غير متصل');
});

// معالجة إعادة الاتصال
mongoose.connection.on('reconnected', () => {
    console.log('🔄 تم إعادة الاتصال بـ MongoDB');
});

// معالجة الأخطاء
mongoose.connection.on('error', (err) => {
    console.error(`❌ خطأ في MongoDB: ${err}`);
});

module.exports = connectDB;