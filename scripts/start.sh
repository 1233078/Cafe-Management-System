#!/bin/bash

# سكريبت تشغيل نظام إدارة المقهى
# تأكد من منح الصلاحية: chmod +x scripts/start.sh

echo "🚀 بدء تشغيل نظام إدارة المقهى..."

# التحقق من تثبيت Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js غير مثبت. يرجى تثبيته أولاً."
    exit 1
fi

# التحقق من تثبيت MongoDB
if ! command -v mongod &> /dev/null; then
    echo "⚠️  MongoDB غير مثبت. تأكد من تشغيل MongoDB يدوياً."
fi

# إنشاء مجلدات اللوجات
mkdir -p logs

echo "📦 تحديث ال dependencies..."
cd backend && npm install
cd ../frontend && npm install

echo "🔧 تشغيل قاعدة البيانات..."
# على نظام Linux/Mac
if command -v mongod &> /dev/null; then
    mongod --dbpath ./data/db --fork --logpath ./logs/mongodb.log
fi

echo "🔄 تشغيل Backend..."
cd ../backend
npm run dev >> ../logs/backend.log 2>&1 &
BACKEND_PID=$!

echo "🔄 تشغيل Frontend..."
cd ../frontend
npm run dev >> ../logs/frontend.log 2>&1 &
FRONTEND_PID=$!

# حفظ معرفات العمليات
echo $BACKEND_PID > ../logs/backend.pid
echo $FRONTEND_PID > ../logs/frontend.pid

echo "✅ تم بدء التشغيل بنجاح!"
echo "📊 Backend يعمل على: http://localhost:5000"
echo "🎨 Frontend يعمل على: http://localhost:3000"
echo "📝 اللوجات: مجلد logs/"

# وظيفة لإيقاف الخدمات
trap 'echo "🛑 إيقاف الخدمات..."; kill $BACKEND_PID $FRONTEND_PID; exit' INT

# الانتظار
wait