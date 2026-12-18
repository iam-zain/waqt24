/* ------------------------------------------------------------
   1) Paanchon mukammal: when today's five farz become marked (on time or late), a soft noor glow with
      "MashaAllah" shows once a day. Not on maaf days. Calm / reduced motion: a plain toast instead.
   2) Maaf daur khatam: when a haiz / nifaas period has ended (switch, "aaj se / kal se", or a dated period
      passing its end), a gentle sheet once per period: ghusl farz reminder (link to the guide), qaza roze
      if Ramzan days fell in it, and "ulema se mashwara".
   ------------------------------------------------------------ */
function noorReduced(){ return document.body.classList.contains('calm') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
function fiveDoneToday(){
  const d = typeof operatingDate === 'function' ? operatingDate(new Date()) : new Date();
  if(typeof isMaafDay === 'function' && isMaafDay(d)) return false;
  return FIVE.every(p=>{ const s = getStatus(d, p); return s === 'green' || s === 'yellow'; });
}
function showNoor(){
  const d = typeof operatingDate === 'function' ? operatingDate(new Date()) : new Date(), k = dayKey(d);
  try{ if(localStorage.getItem('waqt24_noorDay') === k) return; localStorage.setItem('waqt24_noorDay', k); }catch(e){}
  const msg = L({rur:'Aaj ki paanchon namazein mukammal', en:'All five prayers done today'});
  if(noorReduced()){ showToast('MashaAllah! ' + msg, '✨'); return; }
  buzz('done');
  const w = document.createElement('div'); w.className = 'noor-wrap'; w.setAttribute('role', 'status');
  w.innerHTML = `<div class="noor-glow"></div><div class="noor-rays"></div>
    <div class="noor-txt"><b>MashaAllah</b><span>${msg}</span><small>🤲 ${L({rur:'Allah qubool kare', en:'May Allah accept it'})}</small></div>`;
  document.body.appendChild(w);
  const bye = ()=>{ if(!w.isConnected) return; w.classList.add('out'); setTimeout(()=> w.remove(), 500); };
  w.onclick = bye; setTimeout(bye, 3200);
}
(()=>{
  let was = false; try{ was = fiveDoneToday(); }catch(e){}
  let t = null;
  const orig = saveState;
  saveState = function(){
    const r = orig.apply(this, arguments);
    clearTimeout(t);
    t = setTimeout(()=>{ try{ const now = fiveDoneToday(); if(now && !was) showNoor(); was = now; }catch(e){} }, 350);
    return r;
  };
})();

/* ---- maaf daur khatam ---- */
function maafEndedToShow(){
  if(typeof maafState !== 'function') return null;
  const M = maafState(), today = ymd(new Date()), seen = M.endSeen || (M.endSeen = []);
  const lim = maafAddDays(today, -4);   /* only a period that ended in the last few days */
  return M.periods.filter(p=> p.t && p.t < today && p.t >= lim && !seen.includes(p.f + '|' + p.t)).sort((a, b)=> b.t.localeCompare(a.t))[0] || null;
}
function maafRamzanIn(p){
  let n = 0; const a = new Date(p.f + 'T12:00:00'), b = new Date(p.t + 'T12:00:00');
  for(let d = new Date(a); d <= b; d.setDate(d.getDate() + 1)){ try{ if(gregorianToHijri(d).month === 9) n++; }catch(e){} }
  return n;
}
function maafEndSheet(){
  if(document.querySelector('.mfe-wrap') || (typeof pinLocked === 'function' && pinLocked('maaf'))) return;
  const p = maafEndedToShow(); if(!p) return;
  const M = maafState(); M.endSeen.push(p.f + '|' + p.t); if(M.endSeen.length > 40) M.endSeen = M.endSeen.slice(-40); saveState();
  const rz = maafRamzanIn(p);
  const w = document.createElement('div'); w.className = 'app-confirm mfe-wrap';
  w.innerHTML = `<div class="info-card mfe-card">
    <div class="mfe-ic">🌸</div>
    <div class="mfe-h">${L({rur:'Maaf din mukammal', en:'Excused days are over'})}</div>
    <div class="mfe-sub">${maafLbl(p.f)} – ${maafLbl(p.t)} · ${L({rur:`${maafDaysIn(p)} din`, en:`${maafDaysIn(p)} days`})}</div>
    <ul class="mfe-list">
      <li>🚿 ${L({rur:'Paak hone par <b>ghusl farz</b> hai, phir namaz shuru karein.', en:'Once pure, <b>ghusl is obligatory</b>; then resume salah.'})}</li>
      ${rz ? `<li>🌙 ${L({rur:`Is daur mein Ramzan ke <b>${rz} roze</b> chhoote — inki qaza baad mein rakhni hai (Qaza Roze mein jud gaye).`, en:`<b>${rz} Ramadan fast(s)</b> were missed in this period; they are to be made up later (added to Missed fasts).`})}</li>` : ''}
      <li>🤲 ${L({rur:'Masail mein shak ho to ulema se mashwara karein.', en:'If unsure about any ruling, ask a scholar.'})}</li>
    </ul>
    <div class="ac-btns"><button class="ac-no">${L({rur:'Theek hai', en:'OK'})}</button><button class="ac-yes">🚿 ${L({rur:'Ghusl ka tareeqa', en:'How to do ghusl'})}</button></div></div>`;
  document.body.appendChild(w);
  const close = ()=> w.remove();
  w.querySelector('.ac-no').onclick = close;
  w.onclick = e=>{ if(e.target === w) close(); };
  w.querySelector('.ac-yes').onclick = ()=>{ close(); const g = (typeof IBADAT_GUIDES !== 'undefined') && IBADAT_GUIDES.find(x=> x.id === 'ghusl'); if(g) openOverlay(()=> openIbadatDetail(g)); };
}
(()=>{
  const orig = renderHome;
  let tries = 0;
  const go = ()=>{ try{ if(document.querySelector('#bootSplash:not(.gone)') || document.querySelector('.tour-wrap, .app-confirm')){ if(++tries < 8) setTimeout(go, 1500); return; } tries = 0; maafEndSheet(); }catch(e){} };
  renderHome = function(){ const r = orig.apply(this, arguments); setTimeout(go, 900); return r; };
})();
