// ===== ملصق النظارة: بطاقة الطوارئ (عامة، بلا رمز) =====
// عمداً لا تحتوي إلا على ما يلزم المسعف: لا ملف طبي كامل هنا.
const G = {
  id: 'AYN-0001', file: 'TN-RY-2026-0007341', name: 'سامي القاسمي', nameFr: 'Sami Gasmi', born: '1988-03-14', blood: 'A+', vision: 'كفيف كلياً',
  allergies: ['البنسلين (خطيرة)'], // الأمراض والأدوية تظهر فقط إذا وافق المريض
  contacts: [{ n: 'مراد القاسمي', rel: 'الأخ', p: '+216 20 000 000' }, { n: 'نجوى القاسمي', rel: 'الأم', p: '+216 98 000 000' }],
  note: 'يسمع جيداً: كلّمه قبل أن تلمسه.',
};
// اختياري: نفس رابط Firebase في منصة رعاية، لتصل للعائلة رسالة «قرأ أحدهم ملصق النظارة»
const FIREBASE_URL = '';
const tel = p => p.replace(/[^+\d]/g, '');
const ageOf = d => { const b = new Date(d), n = new Date(); let a = n.getFullYear() - b.getFullYear(); if (n < new Date(n.getFullYear(), b.getMonth(), b.getDate())) a--; return a; };
const notify = (t, extra) => { if (!/^https:\/\//.test(FIREBASE_URL)) return; fetch(FIREBASE_URL.replace(/\/$/, '') + '/ayn/' + G.id + '/events.json', { method: 'POST', body: JSON.stringify(Object.assign({ k: 'ملصق النظارة', t, dev: 'NFC', bad: true, ts: Date.now() }, extra || {})) }).catch(() => {}); };
document.body.innerHTML = `<main class="em">
  <div class="em-h"><div class="small">${I.pharm.replace('<svg', '<svg style="width:16px;height:16px;vertical-align:-3px"')} بطاقة طوارئ · <span class="fr" style="color:#fff">Carte d'urgence · RIAYA × AYN</span></div>
    <h1>${G.name}</h1><span class="em-b">${I.eye.replace('<svg', '<svg style="width:15px;height:15px"')} هذا الشخص ${G.vision} · Personne aveugle</span></div>
  <div class="em-in">
    <div class="grid g2" style="gap:10px"><div class="vital"><span class="small muted">فصيلة الدم <span class="fr">Groupe sanguin</span></span><span class="v">${G.blood}</span></div><div class="vital"><span class="small muted">السن <span class="fr">Âge</span></span><span class="v">${ageOf(G.born)} <small>ans</small></span></div></div>
    ${G.allergies.map(a => `<div class="allergy">${I.alert}<span>حساسية: ${a}<span class="fr" style="color:#fff;display:block">Allergie : pénicilline</span></span></div>`).join('')}
    <h2 style="font-size:1.1rem">اتصل بالعائلة <span class="fr">Appeler la famille</span></h2>
    ${G.contacts.map(c => `<a class="em-call" href="tel:${tel(c.p)}"><span><b>${c.rel} · ${c.n}</b> <span class="num muted">${c.p}</span></span><span class="em-go">${I.phone} اتصال</span></a>`).join('')}
    <a class="em-call" href="tel:190"><span><b>الإسعاف SAMU</b> <span class="num muted">190 · Protection civile 198</span></span><span class="em-go" style="background:var(--crit)">${I.phone} 190</span></a>
    <button class="btn primary" id="loc" type="button" style="justify-content:center;padding:12px">${I.pin} أرسل موقعي إلى العائلة</button><div class="small" id="locMsg" role="status"></div>
    <div class="card"><h3 style="margin-bottom:6px">كيف تساعده <span class="fr">Comment l'aider</span></h3><ol class="small" style="margin:0;padding-inline-start:18px"><li>${G.note}</li><li>إذا سقط ويتألّم فلا تحرّكه، واتصل بالإسعاف 190.</li><li>عند المشي اجعله يمسك ذراعك فوق المرفق، وامشِ أمامه بخطوة.</li><li>لا تنزع النظارة: فيها حسّاسات تُعلم عائلته.</li></ol></div>
    <p class="small muted">ملصق النظارة <span class="num">${G.id}</span> · الملف <span class="num">${G.file}</span> · الملف الطبي الكامل عند طبيبه وفي المستشفى، ويُفتح ببطاقته الصحية.</p>
  </div></main><div class="toast-zone" id="toasts" aria-live="polite"></div>`;
notify('قرأ أحدهم ملصق النظارة');
$('#loc').onclick = () => { const m = $('#locMsg'); if (!navigator.geolocation) { m.textContent = 'الهاتف لا يعطي الموقع. اتصل بالرقم أعلاه.'; return; } m.textContent = 'جارٍ تحديد الموقع…';
  navigator.geolocation.getCurrentPosition(p => { const url = `https://maps.google.com/?q=${p.coords.latitude.toFixed(5)},${p.coords.longitude.toFixed(5)}`; const c = G.contacts[0];
    notify('موقع من قرأ ملصق النظارة: ' + url, { lat: p.coords.latitude, lng: p.coords.longitude });
    m.innerHTML = `الرسالة جاهزة: <a href="sms:${tel(c.p)}?body=${encodeURIComponent(G.name + ' تعرّض لحادث. الموقع: ' + url)}">أرسلها إلى ${c.rel} ${c.n}</a> <span class="num">(${c.p})</span>`; },
    () => { m.textContent = 'تعذّر تحديد الموقع. اتصل بالرقم أعلاه وأخبرهم بمكانك.'; }, { enableHighAccuracy: true, timeout: 10000 }); };
