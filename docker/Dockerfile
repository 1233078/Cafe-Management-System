# Dockerfile for Cafe Management System Backend

FROM node:18-alpine

WORKDIR /app

# نسخ package files
COPY package*.json ./

# تثبيت dependencies
RUN npm ci --only=production

# نسخ شفرة المصدر
COPY . .

# إنشاء المستخدم
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nextjs -u 1001

# تغيير ملكية الملفات
RUN chown -R nextjs:nodejs /app

# التبديل للمستخدم
USER nextjs

# كشف المنفذ
EXPOSE 5000

# متغيرات البيئة
ENV NODE_ENV=production
ENV PORT=5000

# تشغيل التطبيق
CMD ["npm", "start"]