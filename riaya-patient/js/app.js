// ===== بطاقة المريض: فضائي الصحي =====
const TODAY = new Date().toISOString().slice(0, 10);
const takenKey = 'riaya-taken-' + TODAY;
const taken = () => { try { return JSON.parse(localStorage.getItem(takenKey) || '{}'); } catch (e) { return {}; } };
boot({
  role: 'بطاقة المريض', roleIcon: 'user', color: '#0B5D5B', title: 'بطاقة المريض · Carte patient', sub: 'فضاء المريض · Espace patient',
  pin: '2580', pinHint: 'رمز تجريبي للعرض: 2580', gateTitle: 'مرحباً ' + REC.name.split(' ')[0], gateText: 'أدخل رمزك السري المكوّن من 4 أرقام. يمكن أن يقرأه لك أحد أقاربك، أو استعمل قارئ الشاشة في هاتفك.', logAs: 'المريض',
  tabs: [
    { id: 'me', t: 'ملفي', i: 'user', html: () => `${idHead(`<a class="btn" href="#meds">${I.clock} أدويتي اليوم</a>`)}
      ${allergyBar()}
      <div class="grid g3">
        <div class="card"><div class="card-h"><h3>صحّتي</h3></div>${kv([['فصيلة الدم', `<span class="num">${REC.blood}</span>`], ['الطول / الوزن', `<span class="num">${REC.height} cm · ${REC.weight} kg</span>`], ['البصر', REC.vision.status + ' منذ ' + REC.vision.since], ['الأمراض المزمنة', REC.chronic.map(c => c.n + ' (' + c.ctrl + ')').join('، ')]])}</div>
        <div class="card"><div class="card-h"><h3>آخر القياسات</h3>${pill('من النظارة', 'info')}</div>${kv([['الضغط', `<span class="num">${REC.vitals[0].bp}</span>`], ['النبض', `<span class="num">${REC.vitals[0].hr} bpm</span>`], ['الأكسجين', `<span class="num">${REC.vitals[0].sp} %</span>`], ['التاريخ', `<span class="num">${REC.vitals[0].d}</span>`]])}</div>
        <div class="card"><div class="card-h"><h3>أطبائي</h3></div><div class="list small"><div><b>${REC.doctor.n}</b><div class="muted">${REC.doctor.spec} · ${REC.doctor.place}</div></div><div><b>${REC.eye.n}</b><div class="muted">${REC.eye.spec} · ${REC.eye.place}</div></div></div></div>
      </div>
      <div class="card"><div class="card-h"><h3>موعدي القادم</h3></div><div class="row between"><div><b>${REC.appts[0].w}</b><div class="small muted"><span class="num">${REC.appts[0].d}</span> · ${REC.appts[0].p}</div></div><button class="btn" id="say">${I.phone} اقرأ لي</button></div></div>`,
      init() { $('#say').onclick = () => { try { const u = new SpeechSynthesisUtterance('موعدك القادم: ' + REC.appts[0].w + '، يوم ' + REC.appts[0].d.replace('·', 'على الساعة')); u.lang = 'ar'; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { toast('القراءة الصوتية غير متاحة', 'info'); } }; } },
    { id: 'meds', t: 'أدويتي', i: 'pharm', html: () => `${head('ملفي', 'أدويتي اليوم', 'Mes médicaments · ' + TODAY)}
      <div class="card" id="medList"></div>
      <div class="card"><div class="card-h"><h3>الوصفات الحالية</h3></div><div class="list">${REC.meds.map(m => `<div class="row between"><div><b class="num">${m.n}</b><div class="small muted">${m.dose} · ${m.why} · ${m.by}</div></div><span class="small muted">إلى <span class="num">${m.until}</span></span></div>`).join('')}</div></div>
      <div class="note">${I.info}<span>تُحفظ العلامات على هذا الهاتف. في النموذج المتصل تذكّرك النظارة بالصوت في وقت الدواء، ويرى طبيبك نسبة الالتزام.</span></div>`,
      init() { const draw = () => { const tk = taken(); const rows = REC.meds.flatMap(m => m.times.map(t => ({ m, t, k: m.n + '@' + t }))).sort((a, b) => a.t.localeCompare(b.t));
          const done = rows.filter(r => tk[r.k]).length;
          $('#medList').innerHTML = `<div class="card-h"><h3>جدول اليوم</h3>${pill(done + ' / ' + rows.length + ' أُخذت', done === rows.length ? 'ok' : 'warn')}</div>` + rows.map(r => `<div class="med-time"><span class="h">${r.t}</span><div><b class="num">${r.m.n}</b><div class="small muted">${r.m.dose} · ${r.m.why}</div></div><label><input type="checkbox" data-k="${esc(r.k)}" ${tk[r.k] ? 'checked' : ''}> أخذته</label></div>`).join('');
          $$('#medList input').forEach(c => c.onchange = () => { const t = taken(); t[c.dataset.k] = c.checked ? new Date().toTimeString().slice(0, 5) : undefined; try { localStorage.setItem(takenKey, JSON.stringify(t)); } catch (e) {} if (c.checked) toast('سُجّل الدواء', 'check'); draw(); }); };
        draw(); } },
    { id: 'appts', t: 'مواعيدي', i: 'clock', html: () => `${head('ملفي', 'مواعيدي', 'Mes rendez-vous')}
      <div class="card"><div class="list">${REC.appts.map(a => `<div class="row between"><div><b>${a.w}</b><div class="small muted"><span class="num">${a.d}</span> · ${a.p}</div></div>${pill('مؤكّد', 'ok')}</div>`).join('')}</div></div>
      <div class="card"><div class="card-h"><h3>تاريخي الطبي</h3></div>${timeline(REC.history)}</div>` },
    { id: 'glasses', t: 'نظارتي', i: 'eye', html: () => `${head('ملفي', 'نظارة «عين»', 'Lunettes AYN · ' + REC.glasses.id)}
      <div class="grid g4"><div class="vital"><span class="small muted">البطارية</span><span class="v">${REC.glasses.bat} <small>%</small></span></div><div class="vital"><span class="small muted">النبض</span><span class="v">${REC.glasses.hr} <small>bpm</small></span></div><div class="vital"><span class="small muted">سقوط (30 يوماً)</span><span class="v">${REC.glasses.falls30}</span></div><div class="vital"><span class="small muted">عوائق نبّهتني (7 أيام)</span><span class="v">${REC.glasses.obstacles7}</span></div></div>
      <div class="card"><div class="card-h"><h3>ما يظهر لمن يقرأ ملصق النظارة</h3>${pill('عند الحادث', 'crit')}</div>${kv([['الاسم', REC.name], ['البصر', REC.vision.status], ['فصيلة الدم', REC.blood], ['الحساسية', REC.allergies.map(a => a.n).join('، ')], ['الاتصال', REC.contacts.filter(c => c.first).map(c => c.rel + ' ' + c.n).join('')]])}
        <p class="small muted" style="margin-top:8px">الأمراض والأدوية لا تظهر على الملصق إلا بموافقتك (قسم «موافقاتي»).</p><a class="btn" href="${SITES.G}" target="_blank" rel="noopener">${I.nfc} معاينة صفحة الملصق</a></div>` },
    { id: 'cards', t: 'بطاقاتي', i: 'card', html: () => `${head('ملفي', 'بطاقاتي الأربع', 'Mes cartes NFC')}
      <div class="card">${REC.cards.map(c => { const st = cardState(c.k); return `<div class="cardrow"><span class="ci" style="background:${c.color}">${c.k === 'G' ? I.eye : c.k === 'D' ? I.steth : c.k === 'M' ? I.ministry : I.user}</span><div><b>${c.n}</b><div class="small muted">${c.t}</div><div class="small">${c.shows}</div></div><div class="stack" style="gap:6px;justify-items:end">${st === 'active' ? pill('مفعّلة', 'ok') : st === 'lost' ? pill('مُبلّغ عنها', 'warn') : pill('معطّلة', 'crit')}${c.k !== 'M' && st === 'active' ? `<button class="btn" data-lost="${c.k}" style="font-size:.8rem;padding:5px 10px">فقدتها</button>` : ''}</div></div>`; }).join('')}</div>
      <div class="note">${I.lock}<span>عند فقدان بطاقة، تُعطَّل فوراً ويُطبع بديلها من البطاقة الأصلية المحفوظة في المستشفى، دون أن تضيع أي معلومة.</span></div>`,
      init(v) { $$('[data-lost]', v).forEach(b => b.onclick = () => { setCardState(b.dataset.lost, 'lost'); toast('تم الإبلاغ. البطاقة معطّلة إلى حين إصدار بديل في المستشفى.', 'lock'); location.hash = 'cards'; dispatchEvent(new HashChangeEvent('hashchange')); }); } },
    { id: 'log', t: 'من اطّلع على ملفي', i: 'search', html: () => `${head('ملفي', 'من اطّلع على ملفي', 'Journal d\'accès')}
      <div class="tbl-wrap"><table><thead><tr><th>التاريخ</th><th>من</th><th>أين</th><th>السبب</th></tr></thead><tbody>${accessLog().map(a => `<tr><td class="num">${a.d}</td><td>${a.who}</td><td>${a.where}</td><td>${a.why}</td></tr>`).join('')}</tbody></table></div>` },
    { id: 'consent', t: 'موافقاتي', i: 'shield', html: () => `${head('ملفي', 'موافقاتي', 'Mes consentements')}
      <div class="card stack">${REC.consents.map((c, i) => `<label class="row between" style="cursor:pointer"><span>${c.n}<span class="small muted" style="display:block">آخر تغيير <span class="num">${c.d}</span></span></span><input type="checkbox" data-c="${i}" ${c.on ? 'checked' : ''} style="width:22px;height:22px;accent-color:var(--primary)"></label>`).join('')}</div>`,
      init(v) { $$('[data-c]', v).forEach(c => c.onchange = () => toast(c.checked ? 'سُجّلت موافقتك' : 'سُحبت الموافقة', c.checked ? 'check' : 'info')); } },
  ],
});
