/* ------------------------------------------------------------
   "Aaj ka Sabaq": one daily hub (top of Ma'rifat) for 11 things that change every day:
   Ayat, Hadees, Du'a, Lafz, Allah ka Naam, Nabi ﷺ ka Naam, Sunnat, Sawal, Tareekh, Ghalat Fehmi, Aadaab.
   Each card folds to one line; "✓ Padh liya" ticks it off for the day (state.aaj). Home shows a slim
   teaser in place of the old Du'a / Hadees / Ayat card. Content is the app's own data (nothing new invented).
   ------------------------------------------------------------ */
const AAJ_KINDS = [
  ['ayat',   '📖', {rur:'Aaj ki Ayat', en:'Ayah of the day'}],
  ['hadees', '📜', {rur:'Aaj ki Hadees', en:'Hadith of the day'}],
  ['dua',    '🤲', {rur:'Aaj ki Du\'a', en:'Du\'a of the day'}],
  ['lafz',   '🔤', {rur:'Aaj ka Lafz', en:'Word of the day'}],
  ['sunnat', '🌿', {rur:'Aaj ki Sunnat', en:'Sunnah of the day'}],
  ['sawal',  '🧠', {rur:'Aaj ka Sawal', en:'Question of the day'}],
  ['tareekh','📅', {rur:'Aaj ki Tareekh', en:'This day in Islam'}],
  ['myth',   '💡', {rur:'Ghalat Fehmi ka Izala', en:'Myth buster'}],
  ['aadaab', '🪴', {rur:'Aadaab-e-Zindagi', en:'Manners for life'}],
  ['asma',   '💚', {rur:'Allah ka Naam', en:'A Name of Allah'}],
  ['nabi',   '🌹', {rur:'Nabi ﷺ ka Naam', en:'A name of the Prophet ﷺ'}],
];
let aajOpen = 'ayat', aajSawalPick = null, aajMythPick = null;
/* aajBack: 0 = today, 1..AAJ_BACK_MAX = that many days ago (read-only look back; nothing is stored for past days) */
const AAJ_BACK_MAX = 6; let aajBack = 0; const aajPast = {};
const aajDate = ()=>{ const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - aajBack); return d; };
function aajState(){
  if(aajBack > 0){ const k = dayKey(aajDate()); if(!aajPast[k]) aajPast[k] = { d:k, read:[], shift:{}, past:true }; return aajPast[k]; }
  const k = dayKey(new Date());
  if(!state.aaj || state.aaj.d !== k) state.aaj = { d:k, read:[], shift:{} };
  return state.aaj;
}
const aajDay = ()=> Math.floor(new Date().setHours(12, 0, 0, 0) / 86400000) - aajBack;
function aajIdx(kind, n, mul){ const s = (aajState().shift[kind] || 0); return ((aajDay() * mul + s) % n + n) % n; }
let AAJ_SAWAL = {};
function aajSawalList(){ const k = isEn() ? 'en' : 'rur'; if(AAJ_SAWAL[k]) return AAJ_SAWAL[k]; try{ ensureQuizBank(); }catch(e){} AAJ_SAWAL[k] = QUIZ_BANK.filter(q=> Array.isArray(q[1]) && q[1].length >= 2 && quizWhy(q) && (k === 'rur' || (q[4] && q[4].q))); return AAJ_SAWAL[k]; }

/* each kind: { prev (one-line preview), body (html), open (full screen), share } */
function aajItem(kind){
  const en = isEn();
  switch(kind){
    case 'ayat': { const s0 = dailyShift.ayat; dailyShift.ayat = (aajState().shift.ayat || 0) - 3 * aajBack; const x = dailyPick('ayat'); dailyShift.ayat = s0;
      const AR = (typeof AYAT_AR !== 'undefined' && AYAT_AR[x.s + ':' + x.a]) || null;
      return { prev:`Surah ${x.name} · ${x.s}:${x.a}`, body:`${AR ? `<div class="aj-ar ip" dir="rtl" lang="ar">${AR[0]} <span class="aj-no">﴿${x.a.toLocaleString('ar-EG')}﴾</span></div><div class="aj-tr">${AR[1]}</div>` : ''}<div class="aj-m aj-ay" data-ay="${x.s}:${x.a}">…</div><div class="aj-ref">Surah ${x.name} · ${x.s}:${x.a}</div>
        <div class="aj-mini"><button type="button" data-ajlisten="${x.s}:${x.a}">🎧 ${L({rur:'Tilawat sunein', en:'Listen'})}</button><button type="button" data-ajhifz="${x.s}:${x.a}">➕ ${L({rur:'Hifz mein jodein', en:'Add to Hifz'})}</button></div>`,
        openLbl:L({rur:'Qur\'an mein', en:'In Qur\'an'}), open:()=>{ const id = ayatAbs(x.s, x.a); trp.focus = id; if(!state.quranTrPage){ state.quranTrPage = true; saveState(); } renderQuranReader(ayatPage(id)); },
        share:()=> openCardShareChooser({ kind:L({rur:'Aaj ki Ayat', en:'Ayah of the day'}), body:(document.querySelector('.aj-ay') || {}).textContent || '', foot:'Surah ' + x.name + ' ' + x.s + ':' + x.a + ' · Waqt24' }) }; }
    case 'hadees': { const x = HADEES[aajIdx('hadees', HADEES.length, 5)], t = en && x.en ? x.en : x.txt;
      return { prev:t, body:`<div class="aj-m">${t}</div><div class="aj-ref">${x.src}</div>`, open:()=> openHadeesDetail(x),
        share:()=> openCardShareChooser({ kind:L({rur:'Aaj ki Hadees', en:'Today\'s Hadees'}), body:t, foot:x.src + ' · Waqt24' }) }; }
    case 'dua': { const x = DUAS[aajIdx('dua', DUAS.length, 7)], ti = en && x.ent ? x.ent : x.title, m = en && x.enm ? x.enm : x.meaning;
      return { prev:ti, body:`<div class="aj-t">${ti}</div><div class="aj-ar" dir="rtl">${x.arabic}</div><div class="aj-tr">${x.translit}</div><div class="aj-m">${m}</div><div class="aj-ref">${x.ref || ''}</div>`, open:()=> openDuaDetail(x),
        share:()=> openCardShareChooser({ kind:L({rur:'Aaj ki Du\'a', en:'Today\'s Du\'a'}), arabic:x.arabic, title:ti, sub:x.translit, body:m, foot:(x.ref || '') + ' · Waqt24' }) }; }
    case 'lafz': { const w = KHAAS_SHABD[dailyWordIndex((aajState().shift.lafz || 0) - aajBack)];
      return { prev:`${w.tr} · ${en && w.en ? w.en : w.m}`, body:`<div class="aj-ar big" dir="rtl">${w.ar}</div><div class="aj-t c">${w.tr}</div><div class="aj-m c">${en && w.en ? w.en : w.m}</div>${w.cat ? `<div class="aj-ref c">${w.cat}</div>` : ''}`,
        openLbl:L({rur:'Yaad karein', en:'Learn it'}), open:()=>{ dailyWordOffset = (aajState().shift.lafz || 0) - aajBack; dailyWordPin = null; renderDailyWord(); } }; }
    case 'asma': case 'nabi': { const ds = kind === 'asma' ? ASMA_UL_HUSNA : PROPHET_NAMES, i = aajIdx(kind, ds.length, kind === 'asma' ? 1 : 3), w = ds[i];
      return { prev:`${w.tr} · ${en && w.en ? w.en : w.m}`, body:`<div class="aj-ar big" dir="rtl">${w.ar}</div><div class="aj-t c">${w.tr}</div><div class="aj-m c">${en && w.en ? w.en : w.m}</div>`,
        open:()=> renderNameDetail(kind === 'asma' ? 'asma' : 'prophet', i) }; }
    case 'sunnat': { const all = SN_TOPICS.flatMap(t=> t.items.map((x, i)=> ({ t, i }))), p0 = all[aajIdx('sunnat', all.length, 11)], p = { t:{ id:p0.t.id, ic:p0.t.ic }, it:snItem(p0.t, p0.i) };
      return { prev:p.it[0], body:`<div class="aj-t">${p.t.ic} ${p.it[0]}</div><div class="aj-m">${p.it[1]}</div>${p.it[2] ? `<div class="aj-ref">${p.it[2]}</div>` : ''}<div class="aj-note">${L({rur:'Kuch baaton mein madhab ka farq hai; ulema se mashwara karein.', en:'Some details differ by madhab; ask a scholar.'})}</div>`,
        open:()=> openSunnahDetail(p.t.id) }; }
    case 'sawal': { const list = aajSawalList(); if(!list.length) return null; const q = list[aajIdx('sawal', list.length, 13)];
      const qt = en && q[4] && q[4].q ? q[4].q : String(q[0]), opts = en && q[4] && q[4].o ? q[4].o : q[1];
      const picked = aajSawalPick, done = picked !== null;
      return { prev:qt.split('\n')[0], body:`<div class="aj-t">${qt.replace(/\n+/g, '<br>')}</div><div class="aj-opts">${opts.map((o, i)=>`<button type="button" data-ajo="${i}" class="${done ? (i === q[2] ? 'ok' : i === picked ? 'no' : '') : ''}" ${done ? 'disabled' : ''}>${o}</button>`).join('')}</div>
          ${done ? `<div class="aj-why"><b>${picked === q[2] ? L({rur:'✅ Sahi!', en:'✅ Correct!'}) : L({rur:'Sahi jawab hara hai.', en:'The right answer is green.'})}</b> ${quizWhy(q)}</div>` : ''}`,
        openLbl:L({rur:'Aur quiz', en:'More quiz'}), open:()=> renderKhel(), sawal:q }; }
    case 'tareekh': { const t = aajDate(); t.setHours(0, 0, 0, 0); const h = gregorianToHijri(t); let evs = [], next = null;
      try{ const all = islamicEventsList(); evs = all.filter(e=> !e.nights && e.greg.getTime() === t.getTime()); next = all.find(e=> e.greg > t && e.tag !== 'waqia'); }catch(e){}
      const days = next ? Math.round((next.greg - t) / 86400000) : 0;
      return { prev:evs.length ? evs.map(e=> e.name).join(', ') : `${h.day} ${h.monthName} ${h.year} AH`,
        body:`<div class="aj-t c">${h.day} ${h.monthName} ${h.year} AH</div>${evs.length ? evs.map(e=>`<div class="aj-ev">${e.ic} <b>${e.name}</b>${e.yr ? `<div class="aj-m">${e.yr}</div>` : ''}${e.note ? `<div class="aj-note">⚠️ ${e.note}</div>` : ''}</div>`).join('') : `<div class="aj-m c">${L({rur:'Aaj koi khaas din nahi.', en:'No special day today.'})}</div>`}
          ${next ? `<div class="aj-next">⏭️ ${L({rur:'Agla khaas din', en:'Next special day'})}: <b>${next.ic} ${next.name}</b> · ${days} ${L({rur:'din baad', en:'days away'})}</div>` : ''}<div class="aj-note">${L({rur:'Hijri hisaab se; chaand dikhne par 1 din aage-peeche ho sakta hai.', en:'By Hijri arithmetic; the moon sighting can shift it by a day.'})}</div>`,
        openLbl:L({rur:'Khaas Din', en:'Special days'}), open:()=> renderIslamicEvents() }; }
    case 'myth': { const m = MYTH_BUSTERS[aajIdx('myth', MYTH_BUSTERS.length, 3)], q = en && m.enq ? m.enq : m.q, a = en && m.enA ? m.enA : m.optA, b = en && m.enB ? m.enB : m.optB, ex = en && m.enExplain ? m.enExplain : m.explain;
      const picked = aajMythPick, done = picked !== null;
      return { prev:q, body:`<div class="aj-t">${q}</div><div class="aj-opts two">${[a, b].map((o, i)=>`<button type="button" data-ajm="${i}" class="${done ? (i === m.correctIdx ? 'ok' : i === picked ? 'no' : '') : ''}" ${done ? 'disabled' : ''}>${o}</button>`).join('')}</div>${done ? `<div class="aj-why">${ex}</div>` : ''}`,
        openLbl:L({rur:'Aur dekhein', en:'More'}), open:()=> renderMythBusters(), myth:m }; }
    case 'aadaab': { const t = AADAAB_TOPICS[aajIdx('aadaab', AADAAB_TOPICS.length, 2)], E = en && t.en ? t.en : t;
      return { prev:E.title, body:`<div class="aj-t">${t.ic} ${E.title}</div>${E.scene ? `<div class="aj-m aj-scene">${E.scene}</div>` : ''}${E.islam ? `<div class="aj-m">☪️ ${E.islam}</div>` : ''}${E.tabdeeli ? `<div class="aj-m">✅ ${E.tabdeeli}</div>` : ''}`,
        open:()=> openAadaabDetail(t) }; }
  }
  return null;
}

function renderAaj(){
  document.getElementById('detailTitle').textContent = L({rur:'Aaj ka Sabaq', en:'Today\'s lessons'});
  const S = aajState(), t = aajDate(), h = gregorianToHijri(t), n = AAJ_KINDS.length, done = S.read.length, past = aajBack > 0;
  const pct = Math.round(done / n * 100);
  const body = document.getElementById('detailBody');
  const dayLbl = b=>{ if(b === 0) return L({rur:'Aaj', en:'Today'}); if(b === 1) return L({rur:'Kal', en:'Yesterday'}); const d = new Date(); d.setDate(d.getDate() - b); return DOW[d.getDay()].slice(0, 3) + ' ' + d.getDate(); };
  body.innerHTML = `<div class="aj-days" role="tablist">${Array.from({length:AAJ_BACK_MAX + 1}, (_, i)=> AAJ_BACK_MAX - i).map(b=> `<button type="button" role="tab" data-ajb="${b}" class="${b === aajBack ? 'on' : ''}" aria-selected="${b === aajBack}">${dayLbl(b)}</button>`).join('')}</div>
    ${past ? `<div class="aj-pastnote">📜 ${L({rur:'Pichhle din ka sabaq. Sirf padhne ke liye; tick aaj ke sabaq par hi lagta hai.', en:'An earlier day\'s lessons, to read only; ticks count for today.'})}</div>` : ''}
    <div class="aj-head"><div><div class="aj-date">${DOW[t.getDay()]}, ${t.getDate()} ${MON[t.getMonth()]}</div><div class="aj-hij">${h.day} ${h.monthName} ${h.year} AH</div></div>
      ${past ? '' : `<div class="aj-ring" style="--p:${pct}"><b>${done}</b><span>/${n}</span></div>`}</div>
    <div class="aj-list">${AAJ_KINDS.map(([k, ic, lbl])=>{
      let it = null; try{ it = aajItem(k); }catch(e){} if(!it) return '';
      const open = aajOpen === k, rd = S.read.includes(k);
      return `<div class="aj-card${open ? ' open' : ''}${rd ? ' read' : ''}" data-k="${k}">
        <button type="button" class="aj-h" aria-expanded="${open}"><span class="aj-ic">${ic}</span><span class="aj-hl"><b>${L(lbl)}</b>${open ? '' : `<span class="aj-pv">${String(it.prev).replace(/<[^>]+>/g, '')}</span>`}</span><span class="aj-tick">${rd ? '✓' : ''}</span><span class="aj-chev">›</span></button>
        ${open ? `<div class="aj-b">${it.body}<div class="aj-btns">
          <button type="button" data-a="more">🔄 ${L({rur:'Doosra', en:'Another'})}</button>
          ${it.share ? `<button type="button" data-a="share">📤 ${L({rur:'Share', en:'Share'})}</button>` : ''}
          <button type="button" data-a="open">${it.openLbl || L({rur:'Poora dekhein', en:'Open'})} ›</button>
          ${past ? '' : `<button type="button" data-a="read" class="aj-rd${rd ? ' on' : ''}">${rd ? '✓ ' + L({rur:'Padh liya', en:'Done'}) : L({rur:'Padh liya?', en:'Mark done'})}</button>`}</div></div>` : ''}
      </div>`; }).join('')}</div>
    <div class="aj-foot">${L({rur:'Har din naya sabaq. Sab cheezein app ke apne data se hain, hawale ke saath.', en:'New every day, from the app\'s own data, with sources.'})}</div>`;
  body.querySelectorAll('[data-ajb]').forEach(b=> b.onclick = ()=>{ aajBack = +b.dataset.ajb; aajSawalPick = null; aajMythPick = null; buzz('tap'); renderAaj(); const d = document.getElementById('detailBody'); if(d) d.scrollTop = 0; });
  try{ const on = body.querySelector('.aj-days .on'); if(on) on.scrollIntoView({ block:'nearest', inline:'center' }); }catch(e){}
  body.querySelectorAll('.aj-card').forEach(c=>{
    const k = c.dataset.k;
    c.querySelector('.aj-h').onclick = ()=>{ aajOpen = aajOpen === k ? '' : k; renderAajKeep(); };
    if(!c.classList.contains('open')) return;
    /* tapping anywhere in the open card that is not a button (text, empty space) folds it */
    c.querySelector('.aj-b').addEventListener('click', e=>{
      if(e.target.closest('button, a, input, label')) return;
      const sel = window.getSelection && String(window.getSelection()); if(sel && sel.length > 1) return;
      aajOpen = ''; buzz('tap'); renderAajKeep();
    });
    const it = aajItem(k);
    c.querySelectorAll('[data-a]').forEach(b=> b.onclick = ()=>{
      const a = b.dataset.a, S2 = aajState();
      if(a === 'more'){ S2.shift[k] = (S2.shift[k] || 0) + 1; if(k === 'sawal') aajSawalPick = null; if(k === 'myth') aajMythPick = null; saveState(); renderAajKeep(); }
      else if(a === 'share') it.share();
      else if(a === 'open') it.open();
      else if(a === 'read'){ aajMark(k); renderAajKeep(); }
    });
    c.querySelectorAll('[data-ajo]').forEach(b=> b.onclick = ()=>{ aajSawalPick = +b.dataset.ajo; buzz(aajSawalPick === it.sawal[2] ? 'done' : 'tap'); aajMark(k, true); renderAajKeep(); });
    c.querySelectorAll('[data-ajm]').forEach(b=> b.onclick = ()=>{ aajMythPick = +b.dataset.ajm; buzz(aajMythPick === it.myth.correctIdx ? 'done' : 'tap'); aajMark(k, true); renderAajKeep(); });
    c.querySelectorAll('[data-ajlisten]').forEach(b=> b.onclick = e=>{ e.stopPropagation(); try{ qa.rep = 0; qaListenRef('Qur’an ' + b.dataset.ajlisten); }catch(x){ showToast(L({rur:'Audio shuru nahi ho saka', en:'Could not start audio'})); } });
    c.querySelectorAll('[data-ajhifz]').forEach(b=> b.onclick = e=>{ e.stopPropagation(); const [s2, a3] = b.dataset.ajhifz.split(':').map(Number), ab = qaAbs(s2, a3); hzAdd(ab, ab, L({rur:'Aaj ki Ayat', en:'Ayah of the day'}) + ' · ' + QURAN_SURAHS[s2 - 1].name + ' ' + s2 + ':' + a3); });
    const ay = c.querySelector('.aj-ay');
    if(ay){ const [s, a2] = ay.dataset.ay.split(':').map(Number), lang = isEn() ? 'en' : 'rom';   /* meaning in Roman Urdu (English in English mode) */
      trLoad(s, lang).then(arr=>{ if(!ay.isConnected) return; ay.textContent = arr[a2 - 1] || ''; if(lang === 'ur'){ ay.dir = 'rtl'; ay.lang = 'ur'; } }).catch(()=>{ if(ay.isConnected) ay.textContent = L({rur:'Tarjuma load nahi ho saka.', en:'Could not load the translation.'}); }); }
  });
}
function renderAajKeep(){ const b = document.getElementById('detailBody'), y = b ? b.scrollTop : 0; renderAaj(); if(b) b.scrollTop = y; }
function aajMark(k, onlyOn){
  if(aajBack > 0) return;
  const S = aajState(), i = S.read.indexOf(k);
  if(i >= 0){ if(onlyOn) return; S.read.splice(i, 1); }
  else { S.read.push(k); buzz('mark'); }
  saveState();
  if(S.read.length === AAJ_KINDS.length && typeof quboolCard === 'function' && !qbSeen('aaj' + S.d))
    setTimeout(()=> quboolCard({ ic:'📚', h:L({rur:'Aaj ka Sabaq mukammal', en:'Today\'s lessons complete'}), sub:L({rur:'MashaAllah! Ilm ka safar jaari rahe', en:'MashaAllah! Keep learning'}) }), 300);
}

/* Home: "Aaj ka Sabaq" is one of the Home cards (same size, swipe / ✕ hides it for today), on top of the stack;
   it comes a few seconds after the app opens. The old daily card under the times list is retired. */
const AAJ_BAR_DELAY = 6;
if(typeof HOME_CARD_ORDER !== 'undefined' && !HOME_CARD_ORDER.includes('aajBar')) HOME_CARD_ORDER.unshift('aajBar');
renderDailyCard = function(){ const el = document.getElementById('dailyCard'); if(el){ el.style.display = 'none'; el.innerHTML = ''; } };
try{ renderDailyCard(); }catch(e){}
function renderAajBar(){
  const old = document.getElementById('aajBar'); if(old) old.remove();
  const k = dayKey(new Date());
  if(state.dailyOff || state.dailyHideDay === k || !uiGateOpen(AAJ_BAR_DELAY)) return;
  try{ const v = homeViewDate, now = new Date(); if(!(isSameDay(v, now) || isSameDay(v, operatingDate(now)))) return; }catch(e){}
  const S = aajState(), n = AAJ_KINDS.length, done = S.read.length;
  const bar = document.createElement('div'); bar.id = 'aajBar'; bar.className = 'x-bar aaj-bar home-card';
  bar.innerHTML = `<div class="xb-head"><span class="hs-ic">📚</span><b>${L({rur:'Aaj ka Sabaq', en:'Today\'s lessons'})} · ${done}/${n}</b><span class="aajb-sub">${L({rur:'Ayat, Hadees, Du\'a, Lafz +7', en:'Ayah, Hadith, Du\'a, Word +7'})}</span><span><button type="button" class="xb-x hero-x" aria-label="${L({rur:'Aaj ke liye chhupayein', en:'Hide for today'})}">✕</button></span></div>`;
  homeCardSwipe(bar, ()=>{ state.dailyHideDay = k; saveState(); });
  bar.onclick = e=>{
    if(bar.__swiped && performance.now() - bar.__swiped < 350) return;
    if(e.target.closest('.xb-x')){ e.stopPropagation(); bar.__hcHide(1); return; }
    openOverlay(()=>{ aajBack = 0; renderAaj(); });
  };
  placeHomeCard(bar);
}
(()=>{
  const orig = renderHome;
  renderHome = function(){ const r = orig.apply(this, arguments); try{ renderAajBar(); }catch(e){} return r; };
  setTimeout(()=>{ try{ renderHome(); }catch(e){} }, AAJ_BAR_DELAY * 1000 + 150);
})();

(()=>{ const sub = ()=>{ const s = document.getElementById('aajSub'); if(s){ const S = aajState(); s.textContent = `${S.read.length}/${AAJ_KINDS.length} ` + L({rur:'padh liya', en:'done'}) + ' · ' + L({rur:'Ayat, Hadees, Du\'a, Lafz aur 7 aur', en:'Ayah, Hadith, Du\'a, Word and 7 more'}); } };
  const orig = saveState; saveState = function(){ const r = orig.apply(this, arguments); try{ sub(); }catch(e){} return r; }; setTimeout(sub, 0); })();
