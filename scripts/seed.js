import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

// تحميل متغيرات البيئة
dotenv.config();

// نماذج البيانات (يجب استيرادها من الملفات الفعلية)
const UserSchema = new mongoose.Schema({
    name: String,
    email: String,
    password: String,
    role: String,
    phoneNumber: String,
    isActive: Boolean,
    avatar: String
}, { timestamps: true });

const ItemSchema = new mongoose.Schema({
    name: String,
    category: String,
    price: Number,
    description: String,
    isAvailable: Boolean,
    preparationTime: Number,
    image: String,
    cost: Number,
    discount: Number
}, { timestamps: true });

const TableSchema = new mongoose.Schema({
    tableNumber: String,
    capacity: Number,
    status: String,
    location: String,
    floor: Number,
    isActive: Boolean
}, { timestamps: true });

const User = mongoose.model('User', UserSchema);
const Item = mongoose.model('Item', ItemSchema);
const Table = mongoose.model('Table', TableSchema);

const seedData = async() => {
    try {
        // الاتصال بقاعدة البيانات
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/cafe_management');
        console.log('✅ تم الاتصال بقاعدة البيانات');

        // مسح البيانات القديمة
        await User.deleteMany({});
        await Item.deleteMany({});
        await Table.deleteMany({});
        console.log('🗑️  تم مسح البيانات القديمة');

        // إنشاء المستخدمين
        const hashedPassword = await bcrypt.hash('123456', 10);

        const users = [{
                name: 'المدير العام',
                email: 'admin@cafe.com',
                password: hashedPassword,
                role: 'admin',
                phoneNumber: '0500000001',
                isActive: true,
                avatar: 'default-avatar.png'
            },
            {
                name: 'أحمد الكاشير',
                email: 'cashier@cafe.com',
                password: hashedPassword,
                role: 'cashier',
                phoneNumber: '0500000002',
                isActive: true,
                avatar: 'default-avatar.png'
            },
            {
                name: 'محمد النادل',
                email: 'waiter@cafe.com',
                password: hashedPassword,
                role: 'waiter',
                phoneNumber: '0500000003',
                isActive: true,
                avatar: 'default-avatar.png'
            },
            {
                name: 'خالد النادل',
                email: 'waiter2@cafe.com',
                password: hashedPassword,
                role: 'waiter',
                phoneNumber: '0500000004',
                isActive: true,
                avatar: 'default-avatar.png'
            }
        ];

        const createdUsers = await User.insertMany(users);
        console.log('👥 تم إنشاء المستخدمين');

        // إنشاء المنتجات
        const items = [
            // قهوة
            {
                name: 'إسبريسو',
                category: 'قهوة',
                price: 15,
                cost: 5,
                description: 'قهوة إسبريسو مركزة',
                isAvailable: true,
                preparationTime: 5,
                image: 'espresso.png',
                discount: 0
            },
            {
                name: 'لاتيه',
                category: 'قهوة',
                price: 20,
                cost: 7,
                description: 'قهوة لاتيه مع حليب',
                isAvailable: true,
                preparationTime: 7,
                image: 'latte.png',
                discount: 0
            },
            {
                name: 'كابتشينو',
                category: 'قهوة',
                price: 18,
                cost: 6,
                description: 'كابتشينو تقليدي',
                isAvailable: true,
                preparationTime: 6,
                image: 'cappuccino.png',
                discount: 10
            },
            {
                name: 'قهوة عربية',
                category: 'قهوة',
                price: 12,
                cost: 3,
                description: 'قهوة عربية أصيلة',
                isAvailable: true,
                preparationTime: 8,
                image: 'arabic-coffee.png',
                discount: 0
            },
            {
                name: 'موكا',
                category: 'قهوة',
                price: 22,
                cost: 8,
                description: 'قهوة موكا مع الشوكولاتة',
                isAvailable: true,
                preparationTime: 7,
                image: 'mocha.png',
                discount: 5
            },

            // شاي
            {
                name: 'شاي أخضر',
                category: 'شاي',
                price: 10,
                cost: 2,
                description: 'شاي أخضر طازج',
                isAvailable: true,
                preparationTime: 4,
                image: 'green-tea.png',
                discount: 0
            },
            {
                name: 'شاي أحمر',
                category: 'شاي',
                price: 8,
                cost: 1,
                description: 'شاي أحمر تقليدي',
                isAvailable: true,
                preparationTime: 4,
                image: 'red-tea.png',
                discount: 0
            },
            {
                name: 'شاي بالزعفران',
                category: 'شاي',
                price: 15,
                cost: 4,
                description: 'شاي متميز بالزعفران',
                isAvailable: true,
                preparationTime: 5,
                image: 'saffron-tea.png',
                discount: 0
            },
            {
                name: 'شاي بالنعناع',
                category: 'شاي',
                price: 12,
                cost: 2,
                description: 'شاي منعش بالنعناع',
                isAvailable: true,
                preparationTime: 5,
                image: 'mint-tea.png',
                discount: 0
            },

            // عصائر
            {
                name: 'عصير برتقال',
                category: 'عصائر',
                price: 18,
                cost: 6,
                description: 'عصير برتقال طازج',
                isAvailable: true,
                preparationTime: 3,
                image: 'orange-juice.png',
                discount: 0
            },
            {
                name: 'عصير فراولة',
                category: 'عصائر',
                price: 20,
                cost: 7,
                description: 'عصير فراولة طبيعي',
                isAvailable: true,
                preparationTime: 4,
                image: 'strawberry-juice.png',
                discount: 0
            },
            {
                name: 'عصير مانجو',
                category: 'عصائر',
                price: 22,
                cost: 8,
                description: 'عصير مانجو طازج',
                isAvailable: true,
                preparationTime: 4,
                image: 'mango-juice.png',
                discount: 15
            },
            {
                name: 'عصير تفاح',
                category: 'عصائر',
                price: 16,
                cost: 5,
                description: 'عصير تفاح طبيعي',
                isAvailable: true,
                preparationTime: 3,
                image: 'apple-juice.png',
                discount: 0
            },

            // حلويات
            {
                name: 'كنافة',
                category: 'حلويات',
                price: 25,
                cost: 10,
                description: 'كنافة نابلسية',
                isAvailable: true,
                preparationTime: 2,
                image: 'kunafa.png',
                discount: 0
            },
            {
                name: 'بقلاوة',
                category: 'حلويات',
                price: 20,
                cost: 8,
                description: 'بقلاوة تركية',
                isAvailable: true,
                preparationTime: 2,
                image: 'baklava.png',
                discount: 10
            },
            {
                name: 'كيك شوكولاتة',
                category: 'حلويات',
                price: 18,
                cost: 6,
                description: 'كيك شوكولاتة غني',
                isAvailable: true,
                preparationTime: 2,
                image: 'chocolate-cake.png',
                discount: 0
            },
            {
                name: 'تشيز كيك',
                category: 'حلويات',
                price: 22,
                cost: 9,
                description: 'تشيز كيك كريمي',
                isAvailable: true,
                preparationTime: 2,
                image: 'cheesecake.png',
                discount: 5
            },

            // سندويشات
            {
                name: 'سندويش جبن',
                category: 'سندويشات',
                price: 15,
                cost: 5,
                description: 'سندويش جبن مشوي',
                isAvailable: true,
                preparationTime: 8,
                image: 'cheese-sandwich.png',
                discount: 0
            },
            {
                name: 'سندويش زعتر',
                category: 'سندويشات',
                price: 12,
                cost: 3,
                description: 'سندويش زعتر وزيت',
                isAvailable: true,
                preparationTime: 5,
                image: 'zaatar-sandwich.png',
                discount: 0
            },
            {
                name: 'سندويش لبنة',
                category: 'سندويشات',
                price: 14,
                cost: 4,
                description: 'سندويش لبنة وزيتون',
                isAvailable: true,
                preparationTime: 5,
                image: 'labneh-sandwich.png',
                discount: 0
            },
            {
                name: 'سندويش دجاج',
                category: 'سندويشات',
                price: 18,
                cost: 7,
                description: 'سندويش دجاج مشوي',
                isAvailable: true,
                preparationTime: 10,
                image: 'chicken-sandwich.png',
                discount: 0
            },

            // مقبلات
            {
                name: 'بطاطس مقلية',
                category: 'مقبلات',
                price: 10,
                cost: 3,
                description: 'بطاطس مقلية مقرمشة',
                isAvailable: true,
                preparationTime: 8,
                image: 'fries.png',
                discount: 0
            },
            {
                name: 'سلطة خضار',
                category: 'مقبلات',
                price: 15,
                cost: 5,
                description: 'سلطة خضار طازجة',
                isAvailable: true,
                preparationTime: 5,
                image: 'salad.png',
                discount: 0
            },
            {
                name: 'حمسة',
                category: 'مقبلات',
                price: 12,
                cost: 4,
                description: 'حمسة لبنانية',
                isAvailable: true,
                preparationTime: 3,
                image: 'hummus.png',
                discount: 0
            }
        ];

        const createdItems = await Item.insertMany(items);
        console.log('☕ تم إنشاء المنتجات');

        // إنشاء الطاولات
        const tables = [
            { tableNumber: '1', capacity: 4, status: 'available', location: 'داخلي', floor: 1, isActive: true },
            { tableNumber: '2', capacity: 4, status: 'available', location: 'داخلي', floor: 1, isActive: true },
            { tableNumber: '3', capacity: 6, status: 'available', location: 'داخلي', floor: 1, isActive: true },
            { tableNumber: '4', capacity: 2, status: 'available', location: 'داخلي', floor: 1, isActive: true },
            { tableNumber: '5', capacity: 4, status: 'available', location: 'خارجي', floor: 1, isActive: true },
            { tableNumber: '6', capacity: 8, status: 'available', location: 'خارجي', floor: 1, isActive: true },
            { tableNumber: '7', capacity: 4, status: 'available', location: 'شرفة', floor: 2, isActive: true },
            { tableNumber: '8', capacity: 6, status: 'available', location: 'شرفة', floor: 2, isActive: true },
            { tableNumber: '9', capacity: 4, status: 'available', location: 'VIP', floor: 2, isActive: true },
            { tableNumber: '10', capacity: 6, status: 'available', location: 'VIP', floor: 2, isActive: true },
            { tableNumber: '11', capacity: 4, status: 'occupied', location: 'داخلي', floor: 1, isActive: true },
            { tableNumber: '12', capacity: 4, status: 'cleaning', location: 'داخلي', floor: 1, isActive: true }
        ];

        const createdTables = await Table.insertMany(tables);
        console.log('🪑 تم إنشاء الطاولات');

        console.log('\n🎉 تم تعبئة البيانات بنجاح!');
        console.log('\n📋 بيانات الدخول:');
        console.log('👑 المدير: admin@cafe.com / 123456');
        console.log('💰 الكاشير: cashier@cafe.com / 123456');
        console.log('👨‍💼 النادل: waiter@cafe.com / 123456');
        console.log('👨‍💼 النادل 2: waiter2@cafe.com / 123456');
        console.log('\n📊 الإحصائيات:');
        console.log(`👥 المستخدمين: ${createdUsers.length}`);
        console.log(`☕ المنتجات: ${createdItems.length}`);
        console.log(`🪑 الطاولات: ${createdTables.length}`);
        console.log('\n🚀 يمكنك الآن تشغيل التطبيق');

    } catch (error) {
        console.error('❌ خطأ في تعبئة البيانات:', error);
    } finally {
        await mongoose.connection.close();
        process.exit(0);
    }
};

// تشغيل التعبيئة
seedData();