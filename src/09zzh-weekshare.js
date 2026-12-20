/* ------------------------------------------------------------
   1) Hafte ka Khulasa: on Sundays a Home card (same size as the others) sums up the last 7 days:
      farz namaz, full days, roze, Aaj ka Sabaq, Qur'an pages, tasbeeh, qaza ada, sadqa. Tap: details + share.
   2) Aaj ka Sabaq share: one picture card with today's Ayat, Hadees, Allah ka Naam and Sunnat.
   3) Tasbeeh ka roz ka hadaf (state.tasbeehGoal): becomes a 4th task in Rozana Hadaf, counted from the tasbeeh log.
   ------------------------------------------------------------ */

/* Aaj ka Sabaq: keep a small per-day log (how many items were ticked) for the weekly sum */
(()=>{
  const om = aajMark;
  aajMark = function(){ const r = om.apply(this, arguments); try{ const S = aajState(); state.aajLog = state.aajLog || {}; state.aajLog[S.d] = S.read.length;
    Object.keys(state.aajLog).forEach(k=>{ const [y, m, d] = k.split('-').map(Number); if(Date.now() - new Date(y, m - 1, d).getTime() > 60 * 86400000) delete state.aajLog[k]; }); saveState(); }catch(e){} return r; };
})();

/* ---- 1. weekly summary ---- */
function weekStats(){
  const days = []; for(let i = 7; i >= 1; i--){ const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - i); days.push(d); }
  let farz = 0, farzMax = 0, full = 0, roza = 0, aaj = 0, aajDays = 0, pages = 0, tasb = 0, qaza = 0, sadqa = 0;
  const tl = (typeof tasbeehLog === 'function' && state.tasbeeh) ? tasbeehLog() : {};
  days.forEach(d=>{
    const k = dayKey(d), maaf = typeof isMaafDay === 'function' && isMaafDay(d);
    if(!maaf){ const ok = FIVE.filter(p=>{ const s = getStatus(d, p); return s === 'green' || s === 'yellow'; }).length; farz += ok; farzMax += 5; if(ok === 5) full++; }
    if(state.roza && state.roza[k]) roza++;
    const a = (state.aajLog || {})[k] || 0; aaj += a; if(a) aajDays++;
    try{ pages += tilawatCount(d); }catch(e){}
    tasb += tl[k] || 0;
    try{ qaza += qazaDoneOn(d); }catch(e){}
    if(Array.isArray(state.sadqa)) sadqa += state.sadqa.filter(x=> x.d === ymd(d)).length;
  });
  return { days, farz, farzMax, full, roza, aaj, aajDays, pages, tasb, qaza, sadqa };
}
function weekRange(W){ const a = W.days[0], b = W.days[6]; return `${a.getDate()} ${MON[a.getMonth()]} – ${b.getDate()} ${MON[b.getMonth()]}`; }
function weekLines(W){
  const L2 = [];
  L2.push(['🕌', L({rur:'Farz namaz', en:'Farz prayers'}), W.farzMax ? `${W.farz}/${W.farzMax}` : '–']);
  L2.push(['🌟', L({rur:'Paanchon wale din', en:'Days with all five'}), `${W.full}/7`]);
  if(W.roza) L2.push(['🌙', L({rur:'Roze', en:'Fasts'}), W.roza]);
  L2.push(['📚', L({rur:'Aaj ka Sabaq', en:'Today\'s lessons'}), W.aaj ? L({rur:`${W.aaj} cheezein · ${W.aajDays} din`, en:`${W.aaj} items · ${W.aajDays} days`}) : '0']);
  if(W.pages) L2.push(['📖', L({rur:'Qur\'an ke safhe', en:'Qur\'an pages'}), W.pages]);
  if(W.tasb) L2.push(['📿', L({rur:'Tasbeeh', en:'Tasbeeh'}), W.tasb.toLocaleString('en-IN')]);
  if(W.qaza) L2.push(['🧎', L({rur:'Qaza ada', en:'Qaza made up'}), W.qaza]);
  if(W.sadqa && !(typeof pinLocked === 'function' && pinLocked('sadqa'))) L2.push(['🤍', L({rur:'Sadqa', en:'Charity'}), W.sadqa]);
  return L2;
}
function weekSheet(){
  if(document.querySelector('.wk-sheet')) return;
  const W = weekStats(), lines = weekLines(W), pct = W.farzMax ? Math.round(W.farz / W.farzMax * 100) : 0;
  const w = document.createElement('div'); w.className = 'app-confirm mfe-wrap wk-sheet';
  w.innerHTML = `<div class="info-card mfe-card">
    <div class="mfe-ic">🗓️</div><div class="mfe-h">${L({rur:'Hafte ka Khulasa', en:'Your week'})}</div><div class="mfe-sub">${weekRange(W)}</div>
    <div class="wk-ring" style="--p:${pct}"><b>${pct}%</b><span>${L({rur:'namaz', en:'prayers'})}</span></div>
    <div class="wk-lines">${lines.map(([ic, t, v])=> `<div><span>${ic} ${t}</span><b>${v}</b></div>`).join('')}</div>
    <div class="qb-dua">🤲 ${L({rur:'Allah qubool kare, aur agla hafta aur behtar ho', en:'May Allah accept it, and may next week be better'})}</div>
    <div class="ac-btns"><button class="ac-no">${L({rur:'Theek hai', en:'OK'})}</button><button class="ac-yes">📤 ${L({rur:'Share', en:'Share'})}</button></div></div>`;
  document.body.appendChild(w);
  const close = ()=> w.remove();
  w.querySelector('.ac-no').onclick = close; w.onclick = e=>{ if(e.target === w) close(); };
  w.querySelector('.ac-yes').onclick = ()=>{ close(); openCardShareChooser({ kind:L({rur:'Mera Hafta', en:'My week'}), title:weekRange(W), body:lines.map(([ic, t, v])=> `${ic} ${t}: ${v}`).join('\n'), foot:'Waqt24' }); };
}
function renderWeekBar(){
  const old = document.getElementById('weekBar'); if(old) old.remove();
  const now = new Date(), k = dayKey(now);
  if(now.getDay() !== 0 || state.weekSumOff || state.weekSumHide === k || !uiGateOpen(AAJ_BAR_DELAY)) return;
  try{ const v = homeViewDate; if(!(isSameDay(v, now) || isSameDay(v, operatingDate(now)))) return; }catch(e){}
  const W = weekStats();
  const bar = document.createElement('div'); bar.id = 'weekBar'; bar.className = 'x-bar aaj-bar home-card';
  bar.innerHTML = `<div class="xb-head"><span class="hs-ic">🗓️</span><b>${L({rur:'Hafte ka Khulasa', en:'Your week'})}</b><span class="aajb-sub">${L({rur:'Namaz', en:'Prayers'})} ${W.farz}/${W.farzMax || 35} · ${L({rur:'Sabaq', en:'Lessons'})} ${W.aajDays}/7</span><span><button type="button" class="xb-x hero-x" aria-label="${L({rur:'Aaj ke liye chhupayein', en:'Hide for today'})}">✕</button></span></div>`;
  homeCardSwipe(bar, ()=>{ state.weekSumHide = k; saveState(); });
  bar.onclick = e=>{ if(bar.__swiped && performance.now() - bar.__swiped < 350) return; if(e.target.closest('.xb-x')){ e.stopPropagation(); bar.__hcHide(1); return; } weekSheet(); };
  placeHomeCard(bar);
}
if(typeof HOME_CARD_ORDER !== 'undefined' && !HOME_CARD_ORDER.includes('weekBar')) HOME_CARD_ORDER.splice(HOME_CARD_ORDER.indexOf('aajBar') + 1, 0, 'weekBar');
(()=>{ const orig = renderHome; renderHome = function(){ const r = orig.apply(this, arguments); try{ renderWeekBar(); }catch(e){} return r; }; })();

/* ---- 2. share Aaj ka Sabaq as one picture ---- */
async function aajShare(){
  const lines = [];
  try{ const x = (()=>{ const s0 = dailyShift.ayat; dailyShift.ayat = aajState().shift.ayat || 0; const r = dailyPick('ayat'); dailyShift.ayat = s0; return r; })();
    const arr = await trLoad(x.s, isEn() ? 'en' : 'rom'); const t = arr[x.a - 1]; if(t) lines.push(`📖 ${t} (${x.name} ${x.s}:${x.a})`); }catch(e){}
  try{ const h = aajItem('hadees'); lines.push('📜 ' + String(h.prev).replace(/<[^>]+>/g, '')); }catch(e){}
  try{ const a = aajItem('asma'); lines.push('💚 ' + a.prev); }catch(e){}
  try{ const s = aajItem('sunnat'); lines.push('🌿 ' + s.prev); }catch(e){}
  const t = new Date();
  openCardShareChooser({ kind:L({rur:'Aaj ka Sabaq', en:'Today\'s lessons'}), title:`${DOW[t.getDay()]}, ${t.getDate()} ${MON[t.getMonth()]}`, body:lines.join('\n\n'), foot:'Waqt24' });
}
(()=>{
  const wrap = orig=> function(){
    const r = orig.apply(this, arguments);
    try{ const h = document.querySelector('#detailBody .aj-head'); if(h && !h.querySelector('.aj-share')){ const b = document.createElement('button'); b.type = 'button'; b.className = 'aj-share'; b.setAttribute('aria-label', L({rur:'Share karein', en:'Share'})); b.textContent = '📤'; b.onclick = aajShare; h.querySelector('.aj-ring').before(b); } }catch(e){}
    return r;
  };
  if(typeof navOrig !== 'undefined' && navOrig.renderAaj) navOrig.renderAaj = wrap(navOrig.renderAaj); else renderAaj = wrap(renderAaj);
})();

/* ---- 3. tasbeeh goal inside Rozana Hadaf ---- */
const TASBEEH_GOALS = [0, 33, 100, 300, 500, 1000];
function tasbeehTodayCount(d){ try{ return (tasbeehLog()[dayKey(d || new Date())]) || 0; }catch(e){ return 0; } }
(()=>{
  const og = goalTasksFor;
  goalTasksFor = function(d){
    const r = og.apply(this, arguments), g = +state.tasbeehGoal || 0;
    if(g > 0){ const c = Math.min(tasbeehTodayCount(d), g); r.push({ id:'tasbeeh', ic:'📿', label:{rur:`Tasbeeh ka hadaf: ${c}/${g}`, en:`Tasbeeh goal: ${c}/${g}`}, go:{tab:'more', open:'tasbeeh'}, done:tasbeehTodayCount(d) >= g }); }
    return r;
  };
  const oc = renderGoalCard;
  renderGoalCard = function(){
    const r = oc.apply(this, arguments);
    try{
      const el = document.getElementById('goalCard'); if(!el) return r;
      /* the tasbeeh task has no "change" button; the daily button now opens Aaj ka Sabaq */
      el.querySelectorAll('[data-sw]').forEach(b=>{ if(+b.dataset.sw >= 3) b.remove(); });
      const gd = document.getElementById('goalDailyBtn');
      if(gd){ gd.querySelector('.gi-txt').textContent = L({rur:'Aaj ka Sabaq', en:'Today\'s lessons'}); gd.onclick = ()=> openOverlay(()=>{ aajBack = 0; renderAaj(); }); }
      const body = el.querySelector('.wk-body'); if(body && !el.querySelector('#tgRow')){
        const g = +state.tasbeehGoal || 0, row = document.createElement('div'); row.className = 'tg-row'; row.id = 'tgRow';
        row.innerHTML = `<span>📿 ${L({rur:'Tasbeeh ka roz ka hadaf', en:'Daily tasbeeh goal'})}</span><div class="tg-opts">${TASBEEH_GOALS.map(n=> `<button type="button" data-tg="${n}" class="${n === g ? 'on' : ''}">${n ? n : L({rur:'Band', en:'Off'})}</button>`).join('')}</div>`;
        const wk = body.querySelector('.goal-week'); wk ? wk.before(row) : body.appendChild(row);
        row.querySelectorAll('[data-tg]').forEach(b=> b.onclick = e=>{ e.stopPropagation(); state.tasbeehGoal = +b.dataset.tg; saveState(); buzz('tap'); renderGoalCard(); });
      }
    }catch(e){}
    return r;
  };
})();
