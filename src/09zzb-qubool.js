/* ------------------------------------------------------------
   Small "qubool" cards (same look as the maaf-end card), each once per day / week:
   - Iftar: on a day marked Roza, at Maghrib a card "Iftar ka waqt" with Iftar ki dua + Allah qubool kare
   - Subah / Shaam azkaar mukammal (tasbeeh profiles morning / evening)
   - Rozana Hadaf mukammal, Haftawar Hadaf mukammal
   ("Allah" gets ﷻ by itself from the honorific script.)
   ------------------------------------------------------------ */
function qbSeen(k){ try{ if(localStorage.getItem('waqt24_qb_' + k)) return true; localStorage.setItem('waqt24_qb_' + k, '1'); }catch(e){} return false; }
function quboolCard({ ic, h, sub, lines, yes, onYes }){
  if(document.querySelector('.qb-wrap')) return;
  buzz('done');
  const w = document.createElement('div'); w.className = 'app-confirm mfe-wrap qb-wrap';
  w.innerHTML = `<div class="info-card mfe-card">
    <div class="mfe-ic">${ic}</div><div class="mfe-h">${h}</div>${sub ? `<div class="mfe-sub">${sub}</div>` : ''}
    ${lines && lines.length ? `<ul class="mfe-list">${lines.map(x=>`<li>${x}</li>`).join('')}</ul>` : ''}
    <div class="qb-dua">🤲 ${L({rur:'Allah qubool kare', en:'May Allah accept it'})}</div>
    <div class="ac-btns"><button class="ac-no">${L({rur:'Theek hai', en:'OK'})}</button>${yes ? `<button class="ac-yes">${yes}</button>` : ''}</div></div>`;
  document.body.appendChild(w);
  const close = ()=> w.remove();
  w.querySelector('.ac-no').onclick = close;
  w.onclick = e=>{ if(e.target === w) close(); };
  if(yes) w.querySelector('.ac-yes').onclick = ()=>{ close(); onYes && onYes(); };
}

/* ---- Iftar ---- */
function iftarCheck(){
  const now = new Date(), k = dayKey(now);
  if(!state.roza || !state.roza[k]) return;
  let mg; try{ mg = buildSchedule(now).find(r=> r.key === 'maghrib'); }catch(e){} if(!mg || !mg.start) return;
  const t = +mg.start; if(+now < t || +now > t + 90 * 60000) return;
  if(document.querySelector('.app-confirm') || document.querySelector('#bootSplash:not(.gone)')) return;
  if(qbSeen('iftar' + k)) return;
  quboolCard({ ic:'🌙', h:L({rur:'Iftar ka waqt ho gaya', en:'It\u2019s time for iftar'}), sub:L({rur:'Aaj ka roza mukammal, MashaAllah', en:'Today\u2019s fast is complete, MashaAllah'}),
    lines:[ '🍽️ ' + L({rur:'Khajoor ya paani se iftar karna sunnat hai.', en:'Breaking the fast with dates or water is sunnah.'}) ],
    yes:'📖 ' + L({rur:'Iftar ki dua kholein', en:'Open the iftar dua'}),
    onYes:()=>{ const d = (typeof DUAS !== 'undefined') && DUAS.find(x=> /^iftar karne ki dua$/i.test(x.title)); if(d) openOverlay(()=> openDuaDetail(d)); } });
}
setInterval(()=>{ try{ iftarCheck(); }catch(e){} }, 20000);
setTimeout(()=>{ try{ iftarCheck(); }catch(e){} }, 4000);

/* ---- Azkaar / Hadaf: on the change from not-done to done ---- */
function qbFlags(){
  const d = new Date(), f = {};
  try{ ensureZikrProfiles(); const P = state.tasbeeh.profiles;
    const m = P.find(p=> p.id === 'morning'), e = P.find(p=> p.id === 'evening');
    f.subah = !!(m && isZikrProfileComplete(d, m)); f.shaam = !!(e && isZikrProfileComplete(d, e)); }catch(e){}
  try{ const t = goalTasksFor(d); f.goal = t.length > 0 && t.every(x=> x.done); }catch(e){}
  try{ const w = wkState(), all = [...(w.items || []), ...(Array.isArray(w.own) ? w.own : [])]; f.week = all.length > 0 && all.every(x=> x.done); }catch(e){}
  return f;
}
(()=>{
  let was = {}; try{ was = qbFlags(); }catch(e){}
  let t = null;
  const orig = saveState;
  saveState = function(){
    const r = orig.apply(this, arguments);
    clearTimeout(t);
    t = setTimeout(()=>{
      let now; try{ now = qbFlags(); }catch(e){ return; }
      const k = dayKey(new Date()), turned = x=> now[x] && !was[x];
      if(turned('subah') && !qbSeen('subah' + k)) quboolCard({ ic:'🌅', h:L({rur:'Subah ke azkaar mukammal', en:'Morning adhkar complete'}), sub:L({rur:'MashaAllah! Din bhar ki hifazat', en:'MashaAllah! Protection for the day'}) });
      else if(turned('shaam') && !qbSeen('shaam' + k)) quboolCard({ ic:'🌙', h:L({rur:'Shaam ke azkaar mukammal', en:'Evening adhkar complete'}), sub:L({rur:'MashaAllah! Raat bhar ki hifazat', en:'MashaAllah! Protection for the night'}) });
      else if(turned('goal') && !qbSeen('goal' + k)) quboolCard({ ic:'🎯', h:L({rur:'Rozana Hadaf mukammal', en:'Daily Goal complete'}), sub:L({rur:'MashaAllah! Aaj ke saare kaam ho gaye', en:'MashaAllah! All of today\u2019s tasks are done'}) });
      else if(turned('week')){ let wk = ''; try{ wk = wkKey(); }catch(e){} if(!qbSeen('week' + wk)) quboolCard({ ic:'🏆', h:L({rur:'Haftawar Hadaf mukammal', en:'Weekly Goal complete'}), sub:L({rur:'MashaAllah! Is hafte ke saare hadaf poore', en:'MashaAllah! All of this week\u2019s goals are done'}) }); }
      was = now;
    }, 450);
    return r;
  };
})();
