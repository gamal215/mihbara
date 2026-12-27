(function(){
  var EMAIL = "";

  /* ---- search ---- */
  var input = document.getElementById('q');
  if (input) {
    var list = document.getElementById('results');
    var hint = document.getElementById('q-hint');
    var data = null;
    function norm(s){
      return (s||'').toLowerCase()
        .replace(/[\u064B-\u0652\u0670\u0640]/g,'')
        .replace(/[\u0623\u0625\u0622]/g,'\u0627')
        .replace(/\u0649/g,'\u064A')
        .replace(/\u0629/g,'\u0647');
    }
    function load(cb){
      if (data) return cb();
      var x = new XMLHttpRequest();
      x.open('GET','search-index.json',true);
      x.onload = function(){
        try { data = JSON.parse(x.responseText); } catch(e){ data = []; }
        cb();
      };
      x.onerror = function(){ data = []; cb(); };
      x.send();
    }
    function render(){
      if (!data) { load(render); return; }
      var q = norm(input.value.trim());
      while (list.firstChild) list.removeChild(list.firstChild);
      if (q.length < 2) { hint.textContent = 'اكتب حرفين على الأقل.'; return; }
      var hits = data.filter(function(it){ return norm(it.t).indexOf(q) > -1 || norm(it.d).indexOf(q) > -1 || norm(it.s).indexOf(q) > -1; });
      hint.textContent = hits.length ? (hits.length + ' نتيجة') : 'لا نتائج. جرّب كلمة أخرى.';
      hits.slice(0,40).forEach(function(it){
        var li = document.createElement('li');
        var s = document.createElement('span'); s.className = 's'; s.textContent = it.s + ' · ' + it.k;
        var a = document.createElement('a'); a.href = it.u; a.textContent = it.t;
        var p = document.createElement('p'); p.textContent = it.d;
        li.appendChild(s); li.appendChild(document.createElement('br'));
        li.appendChild(a); li.appendChild(p);
        list.appendChild(li);
      });
    }
    load(function(){ if (input.value) render(); });
    input.addEventListener('input', render);
    var btn = document.getElementById('q-btn');
    if (btn) btn.addEventListener('click', render);
    var pre = new URLSearchParams(location.search).get('q');
    if (pre) { input.value = pre; render(); }
  }

})();

/* random reading pick from the published article index */
(function(){
  var button = document.getElementById('random-read');
  var result = document.getElementById('random-read-result');
  if (!button || !result) return;
  var entries = null;
  var busy = false;
  var english = (document.documentElement.lang || '').toLowerCase().indexOf('en') === 0;

  function clearResult(){
    while (result.firstChild) result.removeChild(result.firstChild);
  }
  function say(text){
    clearResult();
    result.textContent = text;
  }
  function show(entry){
    clearResult();
    var category = document.createElement('span');
    category.className = 'category';
    category.textContent = [entry.s, entry.k].filter(function(value){ return !!value; }).join(' · ');
    var link = document.createElement('a');
    link.href = (english ? '../' : '') + entry.u;
    link.textContent = entry.t;
    result.appendChild(category);
    result.appendChild(link);
    if (typeof entry.d === 'string' && entry.d.trim()) {
      var summary = document.createElement('p');
      summary.className = 'summary';
      summary.textContent = entry.d;
      result.appendChild(summary);
    }
  }
  function choose(){
    var route = english ? /^en\/articles\/[a-z0-9-]+\.html$/ : /^articles\/[a-z0-9-]+\.html$/;
    var articles = entries.filter(function(entry){
      return entry && typeof entry.t === 'string' && typeof entry.u === 'string' && route.test(entry.u);
    });
    if (!articles.length) { say('لا توجد نصوص متاحة الآن.'); return; }
    var previous = button.getAttribute('data-last-url');
    var choices = articles.filter(function(entry){ return entry.u !== previous; });
    if (!choices.length) choices = articles;
    var entry = choices[Math.floor(Math.random() * choices.length)];
    button.setAttribute('data-last-url', entry.u);
    show(entry);
  }
  function loadAndChoose(){
    if (entries) { choose(); return; }
    if (busy) return;
    busy = true;
    button.disabled = true;
    say('جارٍ اختيار نص…');
    var request = new XMLHttpRequest();
    request.open('GET', english ? '../search-index.json' : 'search-index.json', true);
    request.onload = function(){
      busy = false;
      button.disabled = false;
      if (request.status < 200 || request.status >= 300) { say('تعذّر تحميل الأرشيف الآن.'); return; }
      try {
        var parsed = JSON.parse(request.responseText);
        entries = Array.isArray(parsed) ? parsed : [];
      } catch (error) {
        entries = [];
      }
      choose();
    };
    request.onerror = function(){
      busy = false;
      button.disabled = false;
      say('تعذّر تحميل الأرشيف الآن.');
    };
    request.send();
  }
  button.addEventListener('click', loadAndChoose);
})();

/* submission form: Web3Forms AJAX when a key is configured, otherwise a prepared mailto */
(function(){
  var f=document.getElementById('sub-form'); if(!f) return;
  if(!f.getAttribute('data-endpoint')) return; /* native POST to Web3Forms */
  var note=document.getElementById('form-note');
  function say(t){ if(note) note.textContent=t; }
  f.addEventListener('submit',function(ev){
    ev.preventDefault();
    var els=f.elements, d={};
    for(var i=0;i<els.length;i++){var el=els[i]; if(!el.name) continue; if(el.type==='checkbox'){ if(el.checked) d[el.name]=el.value; } else d[el.name]=el.value;}
    if(d.website){ return; }
    var ep=f.getAttribute('data-endpoint'), key=f.getAttribute('data-key');
    if(ep && key){
      say('جارٍ الإرسال…');
      d.access_key=key; if(!d.subject) d.subject='تقديم نص إلى مِحْبَرة';
      fetch(ep,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(d)})
        .then(function(r){return r.json();})
        .then(function(j){ if(j && j.success){ location.href='thanks.html'; } else { say('تعذّر الإرسال. استخدم رابط البريد بالأسفل.'); } })
        .catch(function(){ say('تعذّر الإرسال. استخدم رابط البريد بالأسفل.'); });
      return;
    }
    var mail=f.getAttribute('data-mail');
    var body='القسم: '+(d.section||'')+'\nالعنوان: '+(d.title||'')+'\nالاسم: '+(d.name||'')+'\nالبريد: '+(d.email||'')+'\n\n'+(d.body||'');
    var href='mailto:'+mail+'?subject='+encodeURIComponent('تقديم نص: '+(d.title||''))+'&body='+encodeURIComponent(body);
    var a=document.getElementById('mail-fallback'); if(a) a.href=href;
    say('فتحنا برنامج البريد عندك بالرسالة جاهزة — اضغط إرسال هناك.');
    location.href=href;
    setTimeout(function(){ location.href='thanks.html'; }, 1500);
  });
})();

/* copy RSS link */
(function(){
  var b=document.getElementById('copy-feed'); if(!b) return;
  var n=document.getElementById('copy-note');
  b.addEventListener('click',function(){
    var url=b.getAttribute('data-url');
    function done(ok){ if(n) n.textContent = ok ? 'اتنسخ ✓' : 'مش قادر أنسخ تلقائيًا: حدد اللينك وانسخه بإيدك.'; }
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(url).then(function(){done(true);},function(){done(false);});
    } else { done(false); }
  });
})();
