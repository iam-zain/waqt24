/* ------------------------------------------------------------
   Maaf din (Khawateen): haiz / nifaas ke din. Turned on in Settings > Extra Features (off by default).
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
function maafEnabled(){ return !!(state.extras && state.extras.maaf); }
function maafOpen(){ return maafState().periods.find(p=> !p.t) || null; }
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
  const p = maafOpen(); const n = p ? maafDaysIn(p) : 0;
  const html = `<span class="hs-ic">🌸</span><span class="mf-t"><b>${L({rur:'Maaf din', en:'Excused days'})}</b> · ${L({rur:'namaz maaf hai', en:'salah is excused'})}${n ? ' · ' + L({rur:`din ${n}`, en:`day ${n}`}) : ''}</span><button type="button" class="hero-x mf-x" aria-label="${L({rur:'Maaf din ki settings', en:'Excused-day settings'})}">⚙️</button>`;
  if(old){ if(old.dataset.h !== html){ old.innerHTML = html; old.dataset.h = html; } return; }
  const bar = document.createElement('div'); bar.id = 'maafBar'; bar.className = 'maaf-bar home-card'; bar.innerHTML = html; bar.dataset.h = html;
  bar.onclick = ()=> openOverlay(renderMaafScreen);
  placeHomeCard(bar);
}
if(typeof HOME_CARD_ORDER !== 'undefined' && !HOME_CARD_ORDER.includes('maafBar')) HOME_CARD_ORDER.splice(HOME_CARD_ORDER.indexOf('jumaBar'), 0, 'maafBar');
(()=>{ const orig = renderHome; renderHome = function(){ const r = orig.apply(this, arguments); try{ renderMaafBar(); }catch(e){} return r; }; })();

/* ---- 5. Deegar menu item (only when the feature is on) ---- */
function syncMaafMenu(){
  let it = document.querySelector('.more-item[data-open="maaf"]');
  if(!maafEnabled()){ if(it) it.remove(); return; }
  if(it) return;
  const after = document.querySelector('.more-item[data-open="qaza"]'); if(!after) return;
  it = document.createElement('div'); it.className = 'more-item'; it.dataset.open = 'maaf'; it.setAttribute('role', 'button'); it.tabIndex = 0;
  it.innerHTML = `<div class="ic">🌸</div><div class="lbl">${L({rur:'Maaf Din', en:'Excused Days'})}<span class="lblSub">${L({rur:'Khawateen: haiz / nifaas ke din', en:'For women: days of menses / postnatal bleeding'})}</span></div><div class="chev">›</div>`;
  it.onclick = ()=> openOverlay(renderMaafScreen);
  after.after(it);
}

/* ---- 6. The Maaf Din screen ---- */
function renderMaafScreen(){
  const M = maafState(), open = maafOpen(), today = ymd(new Date());
  document.getElementById('detailTitle').textContent = L({rur:'Maaf Din', en:'Excused Days'});
  const past = M.periods.filter(p=> p.t).sort((a, b)=> b.f.localeCompare(a.f)).slice(0, 12);
  document.getElementById('detailBody').innerHTML = `
    <div class="ramzan-card x-safar-sw ${open ? 'on' : ''}" style="margin:0 0 12px;">
      <div class="roza-toggle" style="padding:4px 0;"><span><span style="font-size:24px; vertical-align:middle;">🌸</span> <b style="font-size:16px;">${L({rur:'Abhi maaf din', en:'Excused days now'})}</b>
        <span style="display:block; font-size:11px; color:var(--sub); margin-top:3px;">${open ? L({rur:`${maafLbl(open.f)} se chal rahe hain · din ${maafDaysIn(open)}`, en:`Since ${maafLbl(open.f)} · day ${maafDaysIn(open)}`}) : L({rur:'Band hai', en:'Off'})}</span></span>${xSw('mfSw', !!open)}</div>
      ${open ? `<div class="mf-end"><button type="button" class="qz-btn" id="mfEndToday">${L({rur:'Aaj se namaz shuru', en:'Salah from today'})}</button><button type="button" class="qz-btn" id="mfEndTomorrow">${L({rur:'Kal se', en:'From tomorrow'})}</button></div>` : ''}
    </div>
    <div class="ramzan-card" style="margin:0 0 12px;">
      ${xRow('🔕 ' + L({rur:'Maaf dino mein yaad-dahani band', en:'Quiet reminders on excused days'}), L({rur:'Namaz, azaan, jamaat aur Juma ki notification nahi aayegi', en:'No prayer, azaan, jamaat or Jumu\u2019ah notifications'}), xSw('mfQuiet', M.quiet))}
    </div>
    <div class="section-title" style="margin:14px 0 8px;">${L({rur:'Pichhle din', en:'Past days'})}</div>
    <div class="ramzan-card" style="margin:0 0 12px;">
      ${past.length ? past.map(p=>`<div class="stats-row"><span>${maafLbl(p.f)} – ${maafLbl(p.t)}</span><span style="display:flex; align-items:center; gap:10px;"><b>${maafDaysIn(p)} ${L({rur:'din', en:'days'})}</b><button type="button" class="mf-del" data-f="${p.f}" aria-label="${L({rur:'Hatayein', en:'Remove'})}">✕</button></span></div>`).join('') : `<div style="font-size:12.5px; color:var(--sub);">${L({rur:'Abhi koi nahi.', en:'None yet.'})}</div>`}
      <div class="mf-add"><label>${L({rur:'Se', en:'From'})}<input type="date" id="mfF" max="${today}"></label><label>${L({rur:'Tak', en:'To'})}<input type="date" id="mfT" max="${today}"></label><button type="button" class="qz-btn" id="mfAdd">＋ ${L({rur:'Jodein', en:'Add'})}</button></div>
    </div>
    <div class="backup-note">${L({rur:'Haiz aur nifaas ke dino mein namaz maaf hai aur uski qaza nahi hoti; Ramzan ke jo roze chhoot jaayein unki qaza baad mein rakhi jaati hai. Paak hone ka waqt kisi namaz ke waqt ke andar ho to us namaz ka hukm, aur baaqi tafseel ke liye ulema se mashwara karein.', en:'During menses and postnatal bleeding salah is excused and is not made up; missed Ramadan fasts are made up later. If purity comes within a prayer\u2019s time, ask a scholar about that prayer and other details.'})}</div>
    <div class="backup-note">🔒 ${L({rur:'Yeh sab sirf isi phone mein rehta hai.', en:'All of this stays on this phone only.'})}</div>`;
  const b = document.getElementById('detailBody');
  const done = ()=>{ saveState(); maafResched(); try{ renderHome(); }catch(e){} renderMaafScreen(); };
  b.querySelector('#mfSw').onclick = ()=>{
    const o = maafOpen();
    if(o){ o.t = maafAddDays(today, -1); if(o.t < o.f) M.periods.splice(M.periods.indexOf(o), 1); }
    else M.periods.push({ f:today, t:null });
    done();
  };
  const endBtn = (id, t)=>{ const e = b.querySelector(id); if(e) e.onclick = ()=>{ const o = maafOpen(); if(!o) return; o.t = t; if(o.t < o.f) M.periods.splice(M.periods.indexOf(o), 1); done(); }; };
  endBtn('#mfEndToday', maafAddDays(today, -1)); endBtn('#mfEndTomorrow', today);
  b.querySelector('#mfQuiet').onclick = ()=>{ M.quiet = !M.quiet; done(); };
  b.querySelectorAll('.mf-del').forEach(x=> x.onclick = ()=>{ const i = M.periods.findIndex(p=> p.f === x.dataset.f && p.t); if(i >= 0){ M.periods.splice(i, 1); done(); } });
  b.querySelector('#mfAdd').onclick = ()=>{
    const f = b.querySelector('#mfF').value, t = b.querySelector('#mfT').value;
    if(!f || !t || t < f){ showToast(L({rur:'Sahi "Se" aur "Tak" tareekh chunein', en:'Pick a valid From and To date'})); return; }
    M.periods.push({ f, t }); done();
  };
}

/* ---- 7. Settings > Extra Features gets the switch ---- */
(()=>{
  const hook = orig=> function(){
    const r = orig.apply(this, arguments);
    const card = document.querySelector('#detailBody .ramzan-card'); if(!card) return r;
    card.insertAdjacentHTML('beforeend', xRow('🌸 ' + L({rur:'Khawateen: Maaf din', en:'For women: excused days'}), L({rur:'Haiz / nifaas ke din: qaza nahi judti, streak nahi tootta. Deegar mein "Maaf Din" aa jayega.', en:'Menses / postnatal days: no qaza is added, the streak is kept. "Excused Days" appears in the menu.'}), xSw('xMaaf', maafEnabled())));
    document.getElementById('xMaaf').onclick = e=>{ state.extras.maaf = !state.extras.maaf; saveState(); e.currentTarget.classList.toggle('on', state.extras.maaf); syncMaafMenu(); maafResched(); try{ renderHome(); }catch(err){} };
    return r;
  };
  if(typeof navOrig !== 'undefined' && navOrig.renderExtrasSettings) navOrig.renderExtrasSettings = hook(navOrig.renderExtrasSettings);   /* Back calls this one */
  renderExtrasSettings = hook(renderExtrasSettings);
})();
try{ xState(); maafState(); syncMaafMenu(); renderMaafBar(); }catch(e){}
