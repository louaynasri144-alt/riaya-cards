// ===== هيكل مشترك للمواقع الأربعة: الشريط، رمز الدخول، التبويبات =====
// boot({ role, roleIcon, color, title, sub, pin, pinHint, tabs: [{ id, t, i, html, init }] })
let CLEAN = [];
function boot(C) {
  document.documentElement.style.setProperty('--role', C.color);
  document.body.innerHTML = `
  <div class="band" role="note"><span><b>الجمهورية التونسية</b> · منصة رعاية · نموذج أولي</span><span class="fr">République Tunisienne · RIAYA · Prototype</span></div>
  <header class="top"><div class="top-in">
    <a class="brand" href="#${C.tabs[0].id}"><svg width="38" height="38" viewBox="0 0 40 40" aria-hidden="true"><rect x="2" y="7" width="36" height="26" rx="5" fill="var(--primary)"/><rect x="2" y="7" width="36" height="3" fill="var(--red)"/><path d="M7 23h6l2.5-6 4 11 3-8 2 3h8.5" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <span><span class="brand-name">رعاية</span><span class="brand-sub">${C.sub}</span></span></a>
    <div class="top-actions"><span class="role-chip">${I[C.roleIcon]}${C.role}</span>
      <button class="btn ghost no-print" id="themeBtn" aria-label="تبديل المظهر">${P('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>')}</button>
      ${C.pin ? `<button class="btn ghost no-print" id="lockBtn" aria-label="قفل">${I.lock}</button>` : ''}</div>
  </div><nav class="tabs no-print" id="tabs" aria-label="الأقسام"></nav></header>
  <main class="wrap" id="view"></main>
  <footer class="foot"><div class="disclaimer">نموذج أولي — معطيات تجريبية وأسماء وهمية · ${C.title}</div><p style="margin-top:8px">فكرة وتطوير: لؤي نصري · <span class="fr">RIAYA × AYN</span></p></footer>
  <div class="toast-zone" id="toasts" aria-live="polite"></div>`;
  $('#themeBtn').onclick = () => { const r = document.documentElement; const dark = r.dataset.theme ? r.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; r.dataset.theme = dark ? 'light' : 'dark'; try { localStorage.setItem('riaya-theme', r.dataset.theme); } catch (e) {} };
  try { const t = localStorage.getItem('riaya-theme'); if (t) document.documentElement.dataset.theme = t; } catch (e) {}
  const KEY = 'riaya-unlock-' + C.pin;
  const unlocked = () => { if (!C.pin) return true; try { const t = +sessionStorage.getItem(KEY); return t && Date.now() - t < 15 * 60 * 1000; } catch (e) { return window._u; } };
  const route = () => { CLEAN.forEach(f => f()); CLEAN = [];
    if (!unlocked()) { $('#tabs').innerHTML = ''; gate(); return; }
    let id = location.hash.slice(1); const tab = C.tabs.find(t => t.id === id) || C.tabs[0];
    $('#tabs').innerHTML = C.tabs.map(t => `<a href="#${t.id}" ${t === tab ? 'aria-current="page"' : ''}>${I[t.i] || ''}${t.t}</a>`).join('');
    $('#view').innerHTML = tab.html(); tab.init && tab.init($('#view')); window.scrollTo(0, 0); };
  const gate = () => {
    $('#view').innerHTML = `<form class="card gate" id="gf" autocomplete="off"><span class="lockic">${I.lock}</span><h2>${C.gateTitle || 'أدخل الرمز'}</h2><p class="muted small">${C.gateText || ''}</p>
      <div class="pinrow">${[0, 1, 2, 3].map(i => `<input inputmode="numeric" maxlength="1" aria-label="الرقم ${i + 1}" data-i="${i}">`).join('')}</div>
      <button class="btn primary" type="submit" style="justify-content:center">${I.login} دخول</button><p class="small muted" id="gm">${C.pinHint || ''}</p></form>`;
    const ins = $$('.pinrow input'); ins[0].focus();
    ins.forEach((el, i) => { el.oninput = () => { el.value = el.value.replace(/\D/g, ''); if (el.value && ins[i + 1]) ins[i + 1].focus(); if (ins.every(x => x.value)) $('#gf').requestSubmit(); };
      el.onkeydown = e => { if (e.key === 'Backspace' && !el.value && ins[i - 1]) ins[i - 1].focus(); }; });
    $('#gf').onsubmit = e => { e.preventDefault(); const v = ins.map(x => x.value).join('');
      if (v === C.pin) { try { sessionStorage.setItem(KEY, Date.now()); } catch (x) { window._u = true; } logAccess(C.logAs || C.role); route(); }
      else { $('#gm').innerHTML = `<span style="color:var(--crit)">رمز غير صحيح</span> · ${C.pinHint || ''}`; ins.forEach(x => x.value = ''); ins[0].focus(); } };
  };
  if (C.pin) $('#lockBtn').onclick = () => { try { sessionStorage.removeItem(KEY); } catch (e) {} window._u = false; route(); };
  addEventListener('hashchange', route); route();
}
// سجلّ الاطلاع المحلي (في النموذج النهائي يُكتب في قاعدة المعطيات الوطنية)
function logAccess(who) { try { const l = JSON.parse(localStorage.getItem('riaya-access') || '[]'); l.unshift({ d: new Date().toLocaleString('fr-TN').slice(0, 17), who, where: 'هذا الجهاز', why: 'قراءة البطاقة' }); localStorage.setItem('riaya-access', JSON.stringify(l.slice(0, 30))); } catch (e) {} }
function accessLog() { let l = []; try { l = JSON.parse(localStorage.getItem('riaya-access') || '[]'); } catch (e) {} return l.concat(REC.access); }
const kv = rows => `<dl class="kv">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;
const idHead = (extra = '') => `<section class="card idhead"><span class="avatar">${initials(REC.name)}</span><div><h1 style="font-size:1.5rem">${REC.name} <span class="fr">${REC.nameFr}</span></h1>
  <div class="muted small"><span class="num">${REC.id}</span> · ${age(REC.born)} سنة · ${REC.sex} · ${REC.gov}</div><div class="row" style="margin-top:6px">${pill(REC.vision.status, 'info')}${pill('فصيلة ' + REC.blood, 'neutral')}${REC.chronic.map(c => pill(c.n, 'warn')).join('')}</div></div>${extra ? `<div class="row">${extra}</div>` : ''}</section>`;
const allergyBar = () => REC.allergies.map(a => `<div class="allergy">${I.alert}<span>حساسية خطيرة: ${a.n} — ${a.r}</span></div>`).join('');
const timeline = items => `<div class="tl">${items.map(e => `<div class="tl-item"><span class="tl-dot" style="${e.k === 'crit' ? 'background:var(--crit);border-color:var(--crit-soft)' : ''}"></span><div><div class="row between"><strong>${e.t}</strong><span class="num muted small">${e.d}</span></div><div class="small muted">${e.w}${e.by ? ' · ' + e.by : ''}</div><p class="small" style="margin-top:4px">${e.note}</p></div></div>`).join('')}</div>`;
const labsTable = () => `<div class="tbl-wrap"><table><thead><tr><th>التحليل</th><th>النتيجة</th><th>المرجع</th><th>الحالة</th><th>التاريخ</th></tr></thead><tbody>${REC.labs.map(l => `<tr><td>${l.n}</td><td class="num">${l.v}</td><td class="num muted">${l.ref}</td><td>${l.s === 'ok' ? pill('طبيعي', 'ok') : pill('خارج المجال', 'warn')}</td><td class="num muted">${l.d}</td></tr>`).join('')}</tbody></table></div>`;
