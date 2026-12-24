# طلب دومين is-a.dev — mihbara

## الملف المطلوب (JSON)
يوضع في مستودع `is-a-dev/register` في المسار: `domains/mihbara.json`

```json
{
  "owner": {
    "username": "gamal215",
    "email": ""
  },
  "records": {
    "CNAME": "gamal215.github.io"
  },
  "proxied": false
}
```

## خطوات الـPR (من المتصفح)
1. افتح https://github.com/is-a-dev/register وسجّل الدخول بحساب gamal215.
2. Fork للمستودع (زر Fork).
3. في الـfork: Add file ← Create new file ← اسم الملف `domains/mihbara.json` والصق الـJSON أعلاه.
4. Commit changes، ثم Compare & pull request.
5. عنوان الـPR: `Add mihbara.is-a.dev`، والوصف: «Arabic literary magazine, hosted on GitHub Pages.»
6. انتظر المراجعة (عادة يوم إلى ثلاثة). عند القبول، أضف الدومين في GitHub: Settings ← Pages ← Custom domain: `mihbara.is-a.dev`، وفعّل Enforce HTTPS بعد صدور الشهادة.

## بعد القبول
- تحديث ثابت `BASE` في `src/build.py` إلى `https://mihbara.is-a.dev` وإعادة البناء والنشر.
- تحديث `sitemap.xml` و`rss.xml` و`security.txt` (تتحدث تلقائيًا من نفس الثابت).
- بدائل لو رُفض: `mihbara.js.org` أو `mihbara.eu.org`، وإن فشل الكل يبقى `gamal215.github.io/mihbara`.
