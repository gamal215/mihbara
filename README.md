# مِحْبَرة — Mihbara

مجلة أدبية عربية إلكترونية (RTL) بواجهة ثابتة خفيفة، تُنشر على GitHub Pages.
An Arabic literary magazine — static, RTL, built to be light on slow mobile connections.

## الصفحات
- `index.html` الرئيسية · `maqalat.html` `qisas.html` `shir.html` `turath.html` `murajaat.html` `khatira.html` أقسام
- `articles/*.html` نصوص · `writers/gamal-ayman.html` صفحة الكاتب
- `about.html` `board.html` `terms.html` `write.html` `review-policy.html` `corrections.html` `contact.html`
- `archive.html` `issues.html` `search.html` · `en/` النسخة الإنجليزية (الرئيسية، عن المجلة، شروط النشر، المقالات)
- `rss.xml` `en/feed.xml` `sitemap.xml` `robots.txt` `.well-known/security.txt` `_headers`

## البناء
الموقع مُولَّد من `src/build.py` (بيانات النصوص في `src/content.json`، والستايل في `src/static/`). لإعادة البناء: `python3 src/build.py` من جذر المستودع.
لا توجد مكتبات خارجية: CSS واحد، ملف JS واحد، وخطّان محليان (Noto Naskh Arabic)، وأغلفة SVG مولَّدة.

## الأمان
- رؤوس أمان في `_headers` (CSP, HSTS, X-Frame-Options, Permissions-Policy…) لاستخدامها على Cloudflare Pages.
- في GitHub Pages: CSP عبر `<meta>` مع hash لكل سكربت JSON-LD، وReferrer-Policy وnosniff.
- لا مفاتيح ولا أسرار ولا بيانات شخصية في المستودع. الإبلاغ الأمني في `.well-known/security.txt`.

## الحقوق
© جمال أيمن 2026 — كل الحقوق محفوظة. النصوص المنشورة تبقى حقوقها لأصحابها.
