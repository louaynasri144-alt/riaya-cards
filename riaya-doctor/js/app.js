// ===== بطاقة الطبيب: الملف السريري + الوصفة الرقمية =====
const NOTES_KEY = 'riaya-doctor-notes';
const notes = () => { try { return JSON.parse(localStorage.getItem(NOTES_KEY) || '[]'); } catch (e) { return []; } };
// قواعد تعارض مبسّطة للعرض (في النموذج النهائي: قاعدة الأدوية الوطنية)
const RULES = [
  { re: /amox|amoxi|pénic|penic|augmentin|ampicil|oxacil|cloxa|pénicil|penicil|extencil/i, lvl: 'crit', msg: 'من عائلة البنسلين، والمريض عنده حساسية خطيرة مسجّلة (طفح وضيق تنفس 2014). بديل ممكن: Azithromycine أو Clarithromycine حسب تقديرك.' },
  { re: /furosemide|lasilix|hydrochlorothiazide|esidrex/i, lvl: 'warn', msg: 'مدرّ للبول قد يُنقص البوتاسيوم، وآخر تحليل 3.4 mmol/L (منخفض). راقب البوتاسيوم.' },
  { re: /diltiazem|verapamil|nifedipine/i, lvl: 'warn', msg: 'من نفس عائلة Amlodipine (حاصرات الكالسيوم) الذي يأخذه المريض: خطر تكرار العلاج وانخفاض الضغط.' },
  { re: /ibuprof|brufen|diclof|voltar|naprox|ketopro|profenid/i, lvl: 'warn', msg: 'مضادات الالتهاب غير الستيرويدية قد ترفع ضغط الدم وتُضعف مفعول Amlodipine. استعمال قصير وبأقل جرعة.' },
];
const checkRx = t => RULES.filter(r => r.re.test(t));
boot({
  role: 'بطاقة الطبيب', roleIcon: 'steth', color: '#1F5F9E', title: 'بطاقة الطبيب · Carte médecin', sub: 'فضاء الطبيب · Espace médecin',
  pin: '1234', pinHint: 'رمز تجريبي للعرض: 1234', gateTitle: 'رمز الطبيب', gateText: 'هذه نسخة الطبيب من بطاقة المريض. أدخل رمزك المهني. كل اطلاع يُسجَّل باسمك ويراه المريض.', logAs: REC.doctor.n,
  tabs: [
    { id: 'summary', t: 'الملخّص السريري', i: 'steth', html: () => `${idHead(`<a class="btn primary" href="#rx">${I.pharm} وصفة جديدة</a>`)}
      ${allergyBar()}
      <div class="note warn">${I.info}<span><b>${REC.vision.status}</b> (${REC.vision.cause}) منذ ${REC.vision.since}. اقرأ له الوصفة بصوت واضح، وتأكّد أن أحد أقاربه أو صيدليّه يعرف المواقيت. يستعمل ${REC.vision.aids}.</span></div>
      <div class="grid g3">
        <div class="card"><div class="card-h"><h3>المشاكل الحالية</h3></div><div class="list small">${REC.chronic.map(c => `<div><b>${c.n}</b><div class="muted">منذ ${c.since} · ${c.ctrl}</div></div>`).join('')}<div><b>البوتاسيوم منخفض قليلاً</b><div class="muted num">3.4 mmol/L · 2026-11-04</div></div></div></div>
        <div class="card"><div class="card-h"><h3>العلاج الحالي</h3></div><div class="list small">${REC.meds.map(m => `<div><b class="num">${m.n}</b><div class="muted">${m.dose} · <span class="num">${m.times.join(' / ')}</span> · ${m.why}</div></div>`).join('')}</div></div>
        <div class="card"><div class="card-h"><h3>القياسات</h3>${pill('النظارة متصلة', 'ok')}</div><div class="tbl-wrap" style="border:0"><table><thead><tr><th>التاريخ</th><th>الضغط</th><th>النبض</th><th>SpO2</th></tr></thead><tbody>${REC.vitals.map(v => `<tr><td class="num">${v.d}</td><td class="num">${v.bp}</td><td class="num">${v.hr}</td><td class="num">${v.sp}%</td></tr>`).join('')}</tbody></table></div></div>
      </div>
      <div class="card"><div class="card-h"><h3>مؤشرات النظارة «عين» (30 يوماً)</h3><span class="small muted">آخر اتصال <span class="num">${REC.glasses.lastSeen}</span></span></div>
        <div class="grid g4"><div class="kpi"><span class="v">${REC.glasses.falls30}</span><span class="l">سقوط</span></div><div class="kpi"><span class="v">${REC.glasses.hr}</span><span class="l">متوسط النبض في الراحة</span></div><div class="kpi"><span class="v">${REC.glasses.sp}%</span><span class="l">متوسط SpO2</span></div><div class="kpi"><span class="v">${REC.glasses.obstacles7}</span><span class="l">عوائق نبّهته (7 أيام)</span></div></div></div>` },
    { id: 'history', t: 'التاريخ الطبي', i: 'clock', html: () => `${head('الملف', 'التاريخ الطبي', 'Antécédents')}
      <div class="grid g2"><div class="card">${timeline(notes().concat(REC.history))}</div>
        <div class="stack" style="gap:16px"><div class="card"><div class="card-h"><h3>التلاقيح</h3></div><div class="list small">${REC.vaccines.map(v => `<div class="row between"><span>${v.n}</span><span class="num muted">${v.d}</span></div>`).join('')}</div></div>
          <div class="card"><div class="card-h"><h3>الوثائق</h3></div><div class="list small">${REC.docs.map(d => `<div class="row between"><span>${I.upload.replace('<svg', '<svg style="width:15px;height:15px;vertical-align:-2px"')} ${d.n}</span><span class="muted"><span class="num">${d.d}</span> · ${d.t}</span></div>`).join('')}</div></div></div></div>` },
    { id: 'labs', t: 'التحاليل', i: 'research', html: () => `${head('الملف', 'التحاليل', 'Biologie')}${labsTable()}` },
    { id: 'rx', t: 'استشارة ووصفة', i: 'pharm', html: () => `${head('استشارة', 'استشارة جديدة ووصفة رقمية', 'Consultation · ordonnance')}
      ${allergyBar()}
      <div class="grid g2">
        <form class="card stack" id="rxf">
          <div class="field"><label for="dx">التشخيص / سبب الزيارة</label><input class="input" id="dx" value="التهاب البلعوم الحاد"></div>
          <div class="field"><label for="rx">الدواء</label><input class="input" id="rx" value="Amoxicilline 1 g" style="text-align:start" list="rxl"><datalist id="rxl"><option value="Amoxicilline 1 g"><option value="Azithromycine 500 mg"><option value="Paracétamol 1 g"><option value="Ibuprofène 400 mg"><option value="Furosémide 40 mg"></datalist></div>
          <div class="field"><label for="po">الجرعة والمدة</label><input class="input" id="po" value="قرص 3 مرات يومياً · 6 أيام"></div>
          <div id="warn"></div>
          <div class="row"><button class="btn" type="button" id="chk">${I.shield} فحص الحساسية والتعارض</button><button class="btn primary" type="submit">${I.check} حفظ في الملف</button></div>
        </form>
        <div class="card stack" id="rxPrint"><div class="card-h" style="margin:0"><h3>الوصفة</h3><button class="btn no-print" id="pr" type="button">طباعة</button></div><p class="muted small">تظهر الوصفة هنا بعد الحفظ، وتصل إلى الصيدلية رقمياً.</p></div>
      </div>`,
      init() { const run = () => { const hits = checkRx($('#rx').value);
          $('#warn').innerHTML = hits.length ? hits.map(h => `<div class="note ${h.lvl === 'crit' ? 'crit' : 'warn'}">${I.alert}<span><b>${h.lvl === 'crit' ? 'ممنوع' : 'انتباه'}:</b> ${h.msg}</span></div>`).join('') : `<div class="note" style="background:var(--ok-soft)">${I.check}<span>لا حساسية ولا تعارض مع العلاج الحالي.</span></div>`; return hits; };
        $('#chk').onclick = run; $('#rx').oninput = () => $('#warn').innerHTML = '';
        $('#rxf').onsubmit = e => { e.preventDefault(); const h = run(); if (h.some(x => x.lvl === 'crit')) { toast('لم تُحفظ: الدواء ممنوع بسبب الحساسية', 'alert'); return; }
          const n = { d: TODAYD(), t: $('#dx').value, w: REC.doctor.place, by: REC.doctor.n, k: 'ok', note: 'وصفة: ' + $('#rx').value + ' — ' + $('#po').value };
          try { const l = notes(); l.unshift(n); localStorage.setItem(NOTES_KEY, JSON.stringify(l)); } catch (x) {}
          $('#rxPrint').innerHTML = `<div class="card-h" style="margin:0"><h3>وصفة طبية · Ordonnance</h3><button class="btn no-print" id="pr" type="button">طباعة</button></div>${kv([['المريض', REC.name + ' · <span class="num">' + REC.id + '</span>'], ['التاريخ', '<span class="num">' + n.d + '</span>'], ['الطبيب', REC.doctor.n + ' · ' + REC.doctor.place], ['الدواء', '<b class="num">' + esc($('#rx').value) + '</b>'], ['الطريقة', esc($('#po').value)]])}<div class="note">${I.eye}<span>المريض كفيف: الوصفة متاحة صوتياً في فضائه، وتذكّره النظارة بالمواقيت.</span></div>`;
          $('#pr').onclick = () => print(); toast('حُفظت في الملف الوطني وأُرسلت الوصفة إلى الصيدليات', 'check'); };
        $('#pr').onclick = () => print(); } },
  ],
});
function TODAYD() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
