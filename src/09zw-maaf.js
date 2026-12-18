/* ------------------------------------------------------------
   Maaf din (Khawateen): haiz / nifaas ke din. Its own item in Deegar > Khidmaat ("Khawateen"); nothing changes until a period is marked.
   A period is started with the switch, or set ahead with From-To dates (it then turns on and off by itself).
   On a maaf day: no "waqt nikal gaya" bar, no qaza prompt, the streak is not broken, and (optional, on by default)
   prayer / azaan / jamaat / Juma reminders stay quiet. Everything stays on this phone only.
   state.maaf = { periods:[{ f:'YYYY-MM-DD', t:'YYYY-MM-DD' | null }], quiet:true }   (t null = still going on)
   ------------------------------------------------------------ */
function maafState(){
  if(!state.maaf || typeof state.maaf !== 'object') state.maaf = { periods:[], quiet:true };
  if(!Array.isArray(state.maaf.periods)) state.maaf.periods = [];
  if(typeof state.maaf.quiet !== 'boolean') state.maaf.quiet = true;
  return state.maaf;
}
function maafEnabled(){ return maafState().periods.length > 0; }
function maafOpen(){ return maafState().periods.find(p=> !p.t) || null; }
/* the period that covers today: an open one, or a dated one whose From-To includes today */
function maafCurrent(){ const k = ymd(new Date()); return maafState().periods.find(p=> k >= p.f && (!p.t || k <= p.t)) || null; }
/* is this date (Date or 'YYYY-MM-DD') a maaf day? An ongoing period covers every day from its start onward. */
function isMaafDay(d){
  if(!maafEnabled()) return false;
  const k = typeof d === 'string' ? d : ymd(d);
  return maafState().periods.some(p=> k >= p.f && (!p.t || k <= p.t));
}
function maafQuietOn(d){ return isMaafDay(d) && maafState().quiet; }
function maafResched(){ try{ scheduledNotifDay = null; scheduleNotifications(true); }catch(e){} try{ if(typeof nativeSchedule === 'function') nativeSchedule(true); }catch(e){} }
const maafAddDays = (k, n)=>{ const d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return ymd(d); };
const maafDaysIn = p=>{ const a = new Date(p.f + 'T12:00:00'), b = new Date((p.t || ymd(new Date())) + 'T12:00:00'); return Math.max(1, Math.round((b - a) / 86400000) + 1); };
const maafLbl = k=>{ const d = new Date(k + 'T12:00:00'); return d.getDate() + ' ' + MON[d.getMonth()].slice(0, 3); };

/* ---- 1. Streak: maaf days are skipped (they neither count nor break it) ---- */
(()=>{
  const orig = streakInfo;
  streakInfo = function(){
    if(!maafEnabled()) return orig.apply(this, arguments);
    const t = new Date(); t.setHours(0,0,0,0);
    let best = 0, run = 0;
    for(let i = 399; i >= 0; i--){ const d = new Date(t); d.setDate(d.getDate() - i); if(isMaafDay(d)) continue; if(dayAllPrayed(d)){ run++; if(run > best) best = run; } else if(i > 0) run = 0; }
    let cur = 0; const d0 = new Date(t); if(!dayAllPrayed(d0) || isMaafDay(d0)) d0.setDate(d0.getDate() - 1);
    for(let i = 0; i < 400; i++){ const d = new Date(d0); d.setDate(d.getDate() - i); if(isMaafDay(d)) continue; if(dayAllPrayed(d)) cur++; else break; }
    return { cur, best:Math.max(best, cur) };
  };
})();

/* ---- 2. Missed-prayer bar: not on a maaf day ---- */
(()=>{
  const orig = renderMissedBar;
  renderMissedBar = function(viewDate){
    if(isMaafDay(viewDate)){ const old = document.getElementById('missedBar'); if(old) old.remove(); return; }
    return orig.apply(this, arguments);
  };
})();

/* ---- 3. Reminders stay quiet on maaf days (web timers + the Android schedule) ---- */
(()=>{
  const origB = buildSchedule;
  /* buildSchedule is also used to draw the list, so only the notification paths see the quiet version */
  let quietCtx = false;
  buildSchedule = function(day){ const s = origB.apply(this, arguments); return (quietCtx && maafQuietOn(day)) ? [] : s; };
  const wrap = name=>{ const f = window[name]; if(typeof f !== 'function') return; window[name] = function(){ quietCtx = true; try{ return f.apply(this, arguments); } finally{ quietCtx = false; } }; };
  wrap('scheduleNotifications'); wrap('nativePlan');
  if(typeof extraNotifPlan === 'function'){
    const origX = extraNotifPlan;
    extraNotifPlan = function(day){ const out = origX.apply(this, arguments); if(!maafQuietOn(day)) return out; const dk = dayKey(day); return out.filter(r=>{ const k = String(r.key); return !/^(pre|iq|juma)/.test(k.startsWith(dk) ? k.slice(dk.length) : k); }); };
  }
})();

/* ---- 4. Home card while maaf days are on (part of Show Cards) ---- */
function renderMaafBar(){
  const old = document.getElementById('maafBar');
  const v = homeViewDate || new Date();
  if(!maafEnabled() || !isMaafDay(v) || !(isSameDay(v, new Date()) || isSameDay(v, operatingDate(new Date())))){ if(old) old.remove(); return; }
  const p = maafCurrent(); const n = p ? Math.round((new Date(ymd(new Date()) + 'T12:00:00') - new Date(p.f + 'T12:00:00')) / 86400000) + 1 : 0, tot = p && p.t ? maafDaysIn(p) : 0;
  const html = `<span class="hs-ic">🌸</span><span class="mf-t"><b>${L({rur:'Maaf din', en:'Excused days'})}</b> · ${L({rur:'namaz maaf hai', en:'salah is excused'})}${n ? ' · ' + L({rur:`din ${n}${tot ? '/' + tot : ''}`, en:`day ${n}${tot ? '/' + tot : ''}`}) : ''}</span><button type="button" class="hero-x mf-x" aria-label="${L({rur:'Maaf din ki settings', en:'Excused-day settings'})}">⚙️</button>`;
  if(old){ if(old.dataset.h !== html){ old.innerHTML = html; old.dataset.h = html; } return; }
  const bar = document.createElement('div'); bar.id = 'maafBar'; bar.className = 'maaf-bar home-card'; bar.innerHTML = html; bar.dataset.h = html;
  bar.onclick = ()=> openOverlay(()=> renderMaafScreen());
  placeHomeCard(bar);
}
if(typeof HOME_CARD_ORDER !== 'undefined' && !HOME_CARD_ORDER.includes('maafBar')) HOME_CARD_ORDER.splice(HOME_CARD_ORDER.indexOf('jumaBar'), 0, 'maafBar');
(()=>{ const orig = renderHome; renderHome = function(){ const r = orig.apply(this, arguments); try{ renderMaafBar(); }catch(e){} return r; }; })();

/* ---- 5. Deegar menu item (only when the feature is on) ---- */
/* lives in Deegar > Khidmaat, right after Qaza Namaz */
function syncMaafMenu(){
  if(document.querySelector('.more-item[data-open="maaf"]')) return;
  const after = document.querySelector('.more-item[data-open="qaza"]'); if(!after) return;
  const it = document.createElement('div'); it.className = 'more-item'; it.dataset.open = 'maaf'; it.setAttribute('role', 'button'); it.tabIndex = 0;
  it.innerHTML = `<div class="ic">${(typeof uiIcon === 'function' && uiIcon('khawateen')) || '🌸'}</div><div class="lbl">${L({rur:'Khawateen', en:'For Women'})}<span class="lblSub">${L({rur:'Maaf din: haiz / nifaas ki tareekhen aur history', en:'Excused days: menses / postnatal dates and history'})}</span></div><div class="chev">›</div>`;
  it.onclick = ()=> openOverlay(()=> renderMaafScreen());
  after.after(it);
}

/* ---- 6. The Maaf Din screen ---- */
let mfHistOpen = false;   /* the history starts folded */
/* every marked period, newest first, grouped by year, with a short summary of the person's own dates */
function maafHistoryHtml(cur){
  const M = maafState(), today = ymd(new Date());
  const all = M.periods.slice().sort((a, b)=> b.f.localeCompare(a.f));
  if(!all.length) return `<div class="mf-empty">${L({rur:'Abhi koi tareekh nahi.', en:'No dates yet.'})}</div>`;
  const done = all.filter(p=> p.t && p.t < today).slice().sort((a, b)=> a.f.localeCompare(b.f));
  const avgLen = done.length ? Math.round(done.reduce((n, p)=> n + maafDaysIn(p), 0) / done.length) : 0;
  const starts = all.filter(p=> p.f <= today).map(p=> p.f).sort(), gaps = [];
  for(let i = 1; i < starts.length; i++){ const g = Math.round((new Date(starts[i] + 'T12:00:00') - new Date(starts[i - 1] + 'T12:00:00')) / 86400000); if(g > 10 && g < 90) gaps.push(g); }
  const avgGap = gaps.length ? Math.round(gaps.reduce((a, b)=> a + b, 0) / gaps.length) : 0;
  const sum = `<div class="mf-sum">
    <div><b>${all.length}</b><span>${L({rur:'kul daur', en:'periods'})}</span></div>
    <div><b>${avgLen || '–'}</b><span>${L({rur:'ausat din', en:'avg days'})}</span></div>
    <div><b>${avgGap || '–'}</b><span>${L({rur:'ek se agle tak (din)', en:'start to start (days)'})}</span></div></div>
    <div class="mf-sum-note">${L({rur:'Yeh sirf aapki apni likhi tareekhon ka hisaab hai.', en:'Worked out only from the dates you entered.'})}</div>`;
  const tag = p=> p === cur ? `<span class="mf-tag now">${L({rur:'Abhi', en:'Now'})}</span>` : p.f > today ? `<span class="mf-tag up">${L({rur:'Aane wale', en:'Upcoming'})}</span>` : '';
  let html = sum, yr = '';
  all.forEach(p=>{
    const y = p.f.slice(0, 4); if(y !== yr){ yr = y; html += `<div class="mf-yr">${y}</div>`; }
    html += `<div class="stats-row"><span>${tag(p)}${maafLbl(p.f)} – ${p.t ? maafLbl(p.t) : '…'}</span><span style="display:flex; align-items:center; gap:10px;"><b>${maafDaysIn(p)} ${L({rur:'din', en:'days'})}</b><button type="button" class="mf-del" data-f="${p.f}" data-t="${p.t || ''}" aria-label="${L({rur:'Hatayein', en:'Remove'})}">✕</button></span></div>`;
  });
  return html;
}
function renderMaafScreen(){
  const M = maafState(), cur = maafCurrent(), today = ymd(new Date());
  document.getElementById('detailTitle').textContent = L({rur:'Khawateen · Maaf Din', en:'For Women · Excused Days'});
  const curTxt = !cur ? L({rur:'Band hai', en:'Off'}) : cur.t ? L({rur:`${maafLbl(cur.f)} se ${maafLbl(cur.t)} tak`, en:`${maafLbl(cur.f)} to ${maafLbl(cur.t)}`}) : L({rur:`${maafLbl(cur.f)} se chal rahe hain · din ${maafDaysIn(cur)}`, en:`Since ${maafLbl(cur.f)} · day ${maafDaysIn(cur)}`});
  document.getElementById('detailBody').innerHTML = `
    <div class="ramzan-card x-safar-sw ${cur ? 'on' : ''}" style="margin:0 0 12px;">
      <div class="roza-toggle" style="padding:4px 0;"><span><span style="font-size:24px; vertical-align:middle;">🌸</span> <b style="font-size:16px;">${L({rur:'Abhi maaf din', en:'Excused days now'})}</b>
        <span style="display:block; font-size:11px; color:var(--sub); margin-top:3px;">${curTxt}</span></span>${xSw('mfSw', !!cur)}</div>
      ${cur ? `<div class="mf-end"><button type="button" class="qz-btn" id="mfEndToday">${L({rur:'Aaj se namaz shuru', en:'Salah from today'})}</button><button type="button" class="qz-btn" id="mfEndTomorrow">${L({rur:'Kal se', en:'From tomorrow'})}</button></div>` : ''}
    </div>
    <div class="ramzan-card" style="margin:0 0 12px;">
      <div style="font-size:14px; font-weight:700;">📅 ${L({rur:'Tareekh se on/off', en:'On/off by dates'})}</div>
      <div style="font-size:11px; color:var(--sub); margin-top:3px;">${L({rur:'Pehle se pata ho to "Se" aur "Tak" chunein: us din khud on, aur "Tak" ke baad khud band. Pichhli tareekhen bhi jod sakte hain.', en:'If you know ahead, pick From and To: it turns on that day and off after To. Past dates can be added too.'})}</div>
      <div class="mf-add"><label>${L({rur:'Se', en:'From'})}<input type="date" id="mfF" value="${today}"></label><label>${L({rur:'Tak', en:'To'})}<input type="date" id="mfT"></label><button type="button" class="qz-btn md-save" id="mfAdd">${L({rur:'Save', en:'Save'})}</button></div>
    </div>
    <div class="ramzan-card" style="margin:0 0 12px;">
      ${xRow('🔕 ' + L({rur:'Maaf dino mein yaad-dahani band', en:'Quiet reminders on excused days'}), L({rur:'Namaz, azaan, jamaat aur Juma ki notification nahi aayegi', en:'No prayer, azaan, jamaat or Jumu\u2019ah notifications'}), xSw('mfQuiet', M.quiet))}
    </div>
    <div class="mf-hist ${mfHistOpen ? '' : 'closed'}">
      <button type="button" class="mf-hist-t" id="mfHistT" aria-expanded="${mfHistOpen}"><span>📋 ${L({rur:'Tareekhen aur history', en:'Dates and history'})} <small>(${M.periods.length})</small></span><span class="cr-chev" aria-hidden="true"></span></button>
      <div class="mf-hist-b">${maafHistoryHtml(cur)}</div>
    </div>
    <div class="backup-note">${L({rur:'Haiz aur nifaas ke dino mein namaz maaf hai aur uski qaza nahi hoti; Ramzan ke jo roze chhoot jaayein unki qaza baad mein rakhi jaati hai. Paak hone ka waqt kisi namaz ke waqt ke andar ho to us namaz ka hukm, aur baaqi tafseel ke liye ulema se mashwara karein.', en:'During menses and postnatal bleeding salah is excused and is not made up; missed Ramadan fasts are made up later. If purity comes within a prayer\u2019s time, ask a scholar about that prayer and other details.'})}</div>
    <div class="backup-note">🔒 ${L({rur:'Yeh sab sirf isi phone mein rehta hai. Chahein to Settings > PIN Lock se ise PIN ke peeche rakh sakti hain.', en:'All of this stays on this phone only. You can also hide it with a PIN in Settings > PIN Lock.'})}</div>`;
  const b = document.getElementById('detailBody');
  const done = ()=>{ saveState(); maafResched(); try{ renderHome(); }catch(e){} renderMaafScreen(); };
  const endAt = (p, t)=>{ p.t = t; if(p.t < p.f) M.periods.splice(M.periods.indexOf(p), 1); };
  b.querySelector('#mfSw').onclick = ()=>{ const c = maafCurrent(); if(c) endAt(c, maafAddDays(today, -1)); else M.periods.push({ f:today, t:null }); done(); };
  const endBtn = (id, t)=>{ const e = b.querySelector(id); if(e) e.onclick = ()=>{ const c = maafCurrent(); if(!c) return; endAt(c, t); done(); }; };
  endBtn('#mfEndToday', maafAddDays(today, -1)); endBtn('#mfEndTomorrow', today);
  b.querySelector('#mfHistT').onclick = e=>{ mfHistOpen = !mfHistOpen; const h = e.currentTarget.parentElement; h.classList.toggle('closed', !mfHistOpen); e.currentTarget.setAttribute('aria-expanded', mfHistOpen); };
  b.querySelector('#mfQuiet').onclick = ()=>{ M.quiet = !M.quiet; done(); };
  b.querySelectorAll('.mf-del').forEach(x=> x.onclick = ()=>{ const i = M.periods.findIndex(p=> p.f === x.dataset.f && (p.t || '') === x.dataset.t); if(i < 0) return; const [gone] = M.periods.splice(i, 1); done(); undoToast(L({rur:'Tareekhen hata di gayin', en:'Dates removed'}), ()=>{ M.periods.splice(i, 0, gone); done(); }); });
  b.querySelector('#mfAdd').onclick = ()=>{
    const f = b.querySelector('#mfF').value, t = b.querySelector('#mfT').value;
    if(!f || !t || t < f){ showToast(L({rur:'Sahi "Se" aur "Tak" tareekh chunein', en:'Pick a valid From and To date'})); return; }
    const open = maafOpen(); if(open && f >= open.f) M.periods.splice(M.periods.indexOf(open), 1);   /* dates replace a switch-started period they cover */
    M.periods.push({ f, t }); done();
    showToast(f > today ? L({rur:`${maafLbl(f)} ko khud on hoga`, en:`Turns on by itself on ${maafLbl(f)}`}) : L({rur:'Tareekhen save ho gayin', en:'Dates saved'}), '🌸');
  };
}

navWrap('renderMaafScreen', 1);   /* opened from Settings: Back returns there */
try{ xState(); maafState(); syncMaafMenu(); renderMaafBar(); }catch(e){}
