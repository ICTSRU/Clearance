# خطوات التشغيل — v1.2

1. **أنشئ مستودع** `ICTSRU/Clearance` وارفع محتوى هذا المجلد كما هو، وفعّل GitHub Pages من الفرع `main`.
2. **أنشئ مشروع Apps Script** مستقلاً من https://script.new باسم «منصة إخلاء الطرف».
3. انسخ ملفات `apps-script/` (Code.gs، وملفات HTML بالأسماء نفسها: Index · Sign · MySig · Denied · Common · Styles)، وفعّل عرض `appsscript.json` من إعدادات المشروع والصق محتواه.
4. من المحرر شغّل **`setup`** مرة واحدة ووافق على الصلاحيات. ملف البيانات ومجلدات Drive **منشأة مسبقاً** ومعرّفاتها مضبوطة في `CONFIG` داخل `Code.gs`.
5. شغّل **`installTriggers`** مرة واحدة لتفعيل التذكير اليومي (أو من صفحة الإعدادات في المنصة).
6. **Deploy → New deployment → Web app**: Execute as = *Me*، Who has access = *Anyone within Sulaiman Al Rajhi University*. رابط `/exec` مثبت في `index.html` (المتغير `WEB_APP_URL`):
   `https://script.google.com/a/macros/sr.edu.sa/s/AKfycbxPc4uNfyRH4PsY0U488etQO8f0V2_yG7IwihQYgp-2N-Lum6qj2bSZ7uAXxYgFFFQ/exec` — حدّثه فقط إذا أنشأت نشراً جديداً بدلاً من تحديث النشر الحالي.
7. **النشر التلقائي (مفعّل):** الأسرار `CLASPRC_JSON` · `SCRIPT_ID` · `DEPLOYMENT_ID` مضافة في ICTSRU/Clearance.  كل `push` إلى `main` يرفع رقم الإصدار ويحدّث CHANGELOG وينشر على رابط `/exec` نفسه.
8. من المنصة ← **الإعدادات ودليل الموقّعين**: أدخل اسم وبريد موقّع كل جهة، والمدير المالي، ومدير الموارد البشرية.
9. من **المستخدمون والصلاحيات**: أضف موظفي رأس المال البشري بدور **HR**.

## ملاحظات
- الإرسال من `itoc@sr.edu.sa` يتطلب إضافته كـ «Send mail as» في حساب المالك، وإلا تُرسل الرسائل من حساب المالك.
- الشعارات الرسمية الثلاثة (الجامعة · الإدارة التنفيذية للاتصالات وتقنية المعلومات · ITOC) في `assets/logos/`، وتقرأها المنصة ونموذج PDF من `ictsru.github.io/Clearance/assets/logos/` عبر `CONFIG.LOGOS`.
- «المكتبة» غير موجودة في `sru-departments.json` الرسمي، فأُبقيت كما وردت في النموذج الورقي HR03P بوصفها صفاً في جدول الجهات فقط.
