#!/bin/bash
set -e

echo "🚀 بدء تشغيل خادم الدردشة العربية..."

# تشغيل الخادم الخلفي
echo "⚡ تشغيل الخادم الخلفي على المنفذ 3000..."
npx tsx server/dev.ts &
SERVER_PID=$!

# انتظار قليل لبدء الخادم
sleep 3

# تشغيل الواجهة الأمامية
echo "🎨 تشغيل الواجهة الأمامية على المنفذ 5173..."
npx vite client --host 0.0.0.0 --port 5173 &
CLIENT_PID=$!

echo "✅ التطبيق يعمل الآن!"
echo "📱 الواجهة الأمامية: http://localhost:5173"
echo "🔧 API الخلفي: http://localhost:3000"

# انتظار العمليات
wait $SERVER_PID $CLIENT_PID

