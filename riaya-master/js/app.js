// ===== البطاقة الأصلية: السجل الكامل المحفوظ في المستشفى + إدارة البطاقات =====
const ICON_OF = { G: 'eye', P: 'user', D: 'steth', M: 'ministry' };
boot({
  role: 'البطاقة الأصلية', roleIcon: 'ministry', color: '#10233A', title: 'البطاقة الأصلية · Carte maîtresse', sub: 'أرشيف المستشفى · Archive hospitalière',
  pin: '7341', pinHint: 'رمز تجريبي للعرض: 7341', gateTitle: 'السجل الأصلي', gateText: 'هذه البطاقة تبقى في خزنة الأرشيف. الدخول لمسؤول الأرشيف فقط، ويُسجَّل كل اطلاع.', logAs: 'مسؤول الأرشيف',
  tabs: [
    { id: 'record', t: 'السجل الكامل', i: 'card', html: () => `${idHead(`${pill('النسخة الأصلية', 'info')}<button class="btn no-print" onclick="print()">طباعة السجل</button>`)}
      ${allergyBar()}
      <div class="grid g2">
        <div class="card"><div class="card-h"><h3>الهوية <span class="fr">Identité</span></h3></div>${kv([['الاسم', REC.name + ' · ' + REC.nameFr], ['تاريخ الولادة', `<span class="num">${REC.born}</span> (${age(REC.born)} سنة)`], ['الجنس', REC.sex], ['بطاقة التعريف', `<span class="num">${REC.cin}</span>`], ['الهاتف', `<span class="num">${REC.phone}</span>`], ['العنوان', REC.address + ' · ' + REC.gov], ['رقم الملف', `<span class="num">${REC.id}</span>`]])}</div>
        <div class="card"><div class="card-h"><h3>المعطيات الطبية الأساسية</h3></div>${kv([['فصيلة الدم', `<span class="num">${REC.blood}</span>`], ['الطول / الوزن', `<span class="num">${REC.height} cm · ${REC.weight} kg</span>`], ['البصر', REC.vision.status + ' · ' + REC.vision.cause + ' · منذ ' + REC.vision.since], ['الوسائل', REC.vision.aids], ['الحساسية', REC.allergies.map(a => `<span class="pill p-crit">${a.n}</span> ${a.r}`).join('')], ['الأمراض المزمنة', REC.chronic.map(c => c.n + ' (' + c.since + ')').join('، ')]])}</div>
        <div class="card"><div class="card-h"><h3>العلاج</h3></div><div class="list small">${REC.meds.map(m => `<div class="row between"><div><b class="num">${m.n}</b><div class="muted">${m.dose} · <span class="num">${m.times.join(' / ')}</span> · ${m.why} · ${m.by}</div></div><span class="muted">إلى <span class="num">${m.until}</span></span></div>`).join('')}</div></div>
        <div class="card"><div class="card-h"><h3>الأشخاص الذين يُتّصل بهم</h3></div><div class="list small">${REC.contacts.map(c => `<div class="row between"><span><b>${c.n}</b> · ${c.rel}${c.first ? ' ' + pill('الأول', 'info') : ''}</span><span class="num">${c.p}</span></div>`).join('')}<div class="row between"><span><b>${REC.doctor.n}</b> · الطبيب المعالج</span><span class="num">${REC.doctor.p}</span></div></div></div>
      </div>` },
    { id: 'history', t: 'التاريخ والوثائق', i: 'clock', html: () => `${head('السجل الأصلي', 'التاريخ الطبي الكامل', 'Historique complet')}
      <div class="grid g2"><div class="card">${timeline(REC.history)}</div><div class="stack" style="gap:16px">
        <div class="card"><div class="card-h"><h3>الوثائق الأصلية</h3>${pill(REC.docs.length + ' وثائق', 'neutral')}</div><div class="list small">${REC.docs.map(d => `<div class="row between"><span>${d.n}</span><span class="muted"><span class="num">${d.d}</span> · ${d.t}</span></div>`).join('')}</div></div>
        <div class="card"><div class="card-h"><h3>التلاقيح</h3></div><div class="list small">${REC.vaccines.map(v => `<div class="row between"><span>${v.n}</span><span class="num muted">${v.d}</span></div>`).join('')}</div></div>
        <div class="card"><div class="card-h"><h3>المواعيد</h3></div><div class="list small">${REC.appts.map(a => `<div><b>${a.w}</b><div class="muted"><span class="num">${a.d}</span> · ${a.p}</div></div>`).join('')}</div></div></div></div>` },
    { id: 'labs', t: 'التحاليل والقياسات', i: 'research', html: () => `${head('السجل الأصلي', 'التحاليل والقياسات', 'Biologie et constantes')}${labsTable()}
      <div class="tbl-wrap"><table><thead><tr><th>التاريخ</th><th>الضغط</th><th>النبض</th><th>SpO2</th><th>المصدر</th></tr></thead><tbody>${REC.vitals.map(v => `<tr><td class="num">${v.d}</td><td class="num">${v.bp}</td><td class="num">${v.hr}</td><td class="num">${v.sp}%</td><td>${v.src}</td></tr>`).join('')}</tbody></table></div>` },
    { id: 'cards', t: 'البطاقات المرتبطة', i: 'nfc', html: () => `${head('إدارة', 'البطاقات الأربع المرتبطة بالملف', 'Cartes NFC liées', pill('البطاقة الأصلية تُصدر وتعطّل البقية', 'info'))}
      <div class="card" id="cl"></div>
      <div class="note">${I.lock}<span>كل بطاقة تحمل رابطها فقط. إذا ضاعت بطاقة، تُعطَّل من هنا ويُكتب رابط جديد على بطاقة بديلة، والملف لا يضيع لأنه محفوظ في هذه النسخة الأصلية.</span></div>`,
      init() { const draw = () => { $('#cl').innerHTML = REC.cards.map(c => { const st = cardState(c.k); return `<div class="cardrow"><span class="ci" style="background:${c.color}">${I[ICON_OF[c.k]]}</span>
          <div><b>${c.n}</b> <span class="small muted">· ${c.t}</span><div class="small">${c.shows}</div><div class="small muted num" style="text-align:start">UID ${c.uid} · ${c.issued}</div><a class="small num" href="${SITES[c.k]}" target="_blank" rel="noopener">${SITES[c.k].replace('https://', '')}</a></div>
          <div class="stack" style="gap:6px;justify-items:end">${st === 'active' ? pill('مفعّلة', 'ok') : st === 'lost' ? pill('مُبلّغ عنها', 'warn') : pill('معطّلة', 'crit')}${c.k === 'M' ? '' : st === 'active' ? `<button class="btn" data-off="${c.k}" style="font-size:.8rem;padding:5px 10px">تعطيل</button>` : `<button class="btn primary" data-new="${c.k}" style="font-size:.8rem;padding:5px 10px">إصدار بديل</button>`}</div></div>`; }).join('');
          $$('[data-off]').forEach(b => b.onclick = () => { setCardState(b.dataset.off, 'off'); toast('عُطّلت البطاقة', 'lock'); draw(); });
          $$('[data-new]').forEach(b => b.onclick = () => { setCardState(b.dataset.new, 'active'); toast('صدرت بطاقة بديلة: اكتب نفس الرابط على بطاقة NFC جديدة', 'check'); draw(); }); }; draw(); } },
    { id: 'log', t: 'سجل الاطلاع', i: 'search', html: () => `${head('رقابة', 'سجل الاطلاع الكامل', 'Journal d\'accès complet')}
      <div class="tbl-wrap"><table><thead><tr><th>التاريخ</th><th>من</th><th>أين</th><th>السبب</th><th>البطاقة</th></tr></thead><tbody>${accessLog().map(a => `<tr><td class="num">${a.d}</td><td>${a.who}</td><td>${a.where}</td><td>${a.why}</td><td>${a.card ? pill(REC.cards.find(c => c.k === a.card).n, 'neutral') : '—'}</td></tr>`).join('')}</tbody></table></div>
      <div class="card"><div class="card-h"><h3>الموافقات</h3></div><div class="list small">${REC.consents.map(c => `<div class="row between"><span>${c.n}</span><span>${c.on ? pill('موافق', 'ok') : pill('غير موافق', 'neutral')} <span class="num muted">${c.d}</span></span></div>`).join('')}</div></div>` },
    { id: 'backup', t: 'النسخة والبصمة', i: 'shield', html: () => `${head('حماية', 'بصمة السجل والنسخة الاحتياطية', 'Intégrité et sauvegarde')}
      <div class="card stack"><p>البصمة (SHA-256) تُحسب من كامل السجل. إذا تغيّر حرف واحد في أي نسخة، تتغيّر البصمة، فيُعرف أن النسخة لا تطابق الأصل.</p>
        <div class="row"><b>بصمة السجل:</b><code class="num small" id="hash" style="overflow-wrap:anywhere">…</code></div>
        <div class="row"><button class="btn" id="cp" type="button">${I.upload} نسخ السجل (JSON)</button><span class="small muted">يُلصق في نظام المستشفى أو يُحفظ في ملف.</span></div></div>`,
      init() { const json = JSON.stringify(REC, null, 2);
        (crypto.subtle ? crypto.subtle.digest('SHA-256', new TextEncoder().encode(json)).then(b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('')) : Promise.resolve('غير متاح هنا')).then(h => $('#hash') && ($('#hash').textContent = h));
        $('#cp').onclick = async () => { try { await navigator.clipboard.writeText(json); toast('نُسخ السجل كاملاً', 'check'); } catch (e) { toast('تعذّر النسخ', 'info'); } }; } },
  ],
});
