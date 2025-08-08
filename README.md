# تطبيق الدردشة العربي

تطبيق دردشة عربي عصري مع واجهة مستخدم متقدمة وتأثيرات ثلاثية الأبعاد.

## المميزات
- واجهة مستخدم عربية كاملة مع دعم RTL
- تأثيرات بصرية ثلاثية الأبعاد وانميشن متطورة
- نظام أصوات تفاعلي
- نظام ألوان مخصص باستخدام CSS Variables
- تصميم متجاوب يعمل على جميع الأجهزة
- خادم API كامل للرسائل والمستخدمين

## متطلبات التشغيل
- Node.js (الإصدار 18 أو أحدث)
- npm أو yarn

## طريقة التشغيل

### 1. تثبيت التبعيات
```bash
npm install
```

### 2. تشغيل التطبيق الكامل
```bash
npm run dev
```
سيتم تشغيل:
- خادم الواجهة الأمامية على: http://localhost:5173
- خادم API على: http://localhost:3000

### 3. تشغيل بسيط (HTML + Node.js)
```bash
# تشغيل خادم API
node server/simple.js

# في نافذة أخرى - تشغيل خادم الويب
python3 -m http.server 8080 --directory client
```
ثم افتح: http://localhost:8080/simple.html

## ملفات المشروع الرئيسية

### الخادم الخلفي
- `server/simple.js` - خادم Node.js بسيط
- `server/index.ts` - خادم Hono مع TypeScript
- `server/routes.ts` - مسارات API
- `server/storage.ts` - نظام تخزين الرسائل

### الواجهة الأمامية
- `client/simple.html` - تطبيق HTML كامل
- `client/src/` - مكونات React/TypeScript
- `client/src/index.css` - ملف CSS الرئيسي مع المتغيرات المخصصة

### المشترك
- `shared/schema.ts` - تعريفات البيانات
- `package.json` - تبعيات المشروع

## واجهة برمجة التطبيقات (API)

### الطرق المتاحة
- `GET /api/health` - فحص حالة الخادم
- `GET /api/messages` - جلب الرسائل
- `POST /api/messages` - إرسال رسالة جديدة
- `GET /api/users` - جلب المستخدمين النشطين
- `POST /api/users` - تسجيل مستخدم جديد

## التخصيص

### الألوان
يمكن تعديل الألوان في `client/src/index.css`:
```css
:root {
  --primary: #667eea;
  --secondary: #f093fb;
  --background: #0f0f23;
  /* المزيد من المتغيرات... */
}
```

### الأصوات
الأصوات مُفعلة افتراضياً ويمكن إيقافها من واجهة المستخدم.

## الدعم
لأي استفسارات أو مشاكل، يرجى مراجعة ملف `replit.md` للمزيد من التفاصيل التقنية.