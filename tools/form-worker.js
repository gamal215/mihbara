/**
 * form-worker.js — بديل احتياطي لنموذج التقديم، لرفعه على Cloudflare Workers يدويًا.
 * يستقبل POST من نموذج «اكتب معنا» ويحوّله رسالة على بوت تليجرام. بلا سيرفر وبلا قاعدة بيانات.
 *
 * كيف يُرفع (لم يُرفع بعد — يحتاج موافقة جمال):
 *   1. Cloudflare Dashboard ← Workers & Pages ← Create Worker ← الاسم: mihbara-form
 *   2. الصق محتوى هذا الملف.
 *   3. Settings ← Variables: أضف TELEGRAM_BOT_TOKEN و TELEGRAM_CHAT_ID كنوع Secret.
 *   4. Deploy ← الرابط: https://mihbara-form.<account>.workers.dev
 *   5. في المجلة: وجّه fetch POST من النموذج إلى ذلك الرابط بنفس الحقول.
 *
 * لا يوجد أي توكن مكتوب في الكود: كلاهما متغير بيئة.
 */

const ALLOWED_ORIGIN = 'https://gamal215.github.io';

export default {
  async fetch(request, env) {
    const cors = {
      'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: cors });

    let data = {};
    const type = request.headers.get('content-type') || '';
    try {
      if (type.includes('application/json')) data = await request.json();
      else {
        const fd = await request.formData();
        for (const [k, v] of fd.entries()) data[k] = String(v);
      }
    } catch (e) {
      return json({ success: false, message: 'bad payload' }, 400, cors);
    }

    if (data.website) return json({ success: true }, 200, cors);

    const lines = [
      'تقديم نص جديد إلى مِحْبَرة',
      'القسم: ' + (data.section || '-'),
      'العنوان: ' + (data.title || '-'),
      'الاسم: ' + (data.name || '-'),
      'البريد: ' + (data.email || '-'),
      '',
      (data.body || '').slice(0, 3500)
    ].join('\n');

    const r = await fetch('https://api.telegram.org/bot' + env.TELEGRAM_BOT_TOKEN + '/sendMessage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: lines, disable_web_page_preview: true })
    });
    if (!r.ok) return json({ success: false, message: 'send failed' }, 502, cors);
    return json({ success: true }, 200, cors);
  }
};

function json(obj, status, cors) {
  return new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json', ...cors } });
}
