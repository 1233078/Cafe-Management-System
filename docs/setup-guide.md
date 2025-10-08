# دليل إعداد وتشغيل نظام إدارة المقهى

## المتطلبات الأساسية

### Backend المتطلبات
- Node.js (الإصدار 16 أو أعلى)
- MongoDB (الإصدار 4.4 أو أعلى)
- npm أو yarn

### Frontend المتطلبات
- Node.js (الإصدار 16 أو أعلى)
- npm أو yarn

## خطوات الإعداد

### 1. إعداد Backend

```bash
# الانتقال لمجلد backend
cd backend

# تثبيت dependencies
npm install

# إنشاء ملف البيئة
cp .env.example .env

# تعديل ملف .env بإضافة المتغيرات الخاصة بك
MONGO_URI=mongodb://localhost:27017/cafe_management
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=30d
PORT=5000
CLIENT_URL=http://localhost:3000
NODE_ENV=development

# تشغيل قاعدة البيانات (MongoDB)
# على Windows: تشغيل MongoDB Service
# على Mac/Linux: mongod

# تشغيل السيرفر
npm run dev