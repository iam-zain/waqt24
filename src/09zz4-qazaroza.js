/* ------------------------------------------------------------
   Qaza Roze: missed fasts still to make up. Shown on the Qaza Namaz screen (and behind its PIN).
   baaki = added by hand + Ramzan days marked "maaf" (Khawateen, counted live, so removing dates lowers it) - made up.
   state.qazaRoza = { m: hand count, d: made-up count, log:{ dayKey: n } }
   ------------------------------------------------------------ */
function qrState(){ if(!state.qazaRoza || typeof state.qazaRoza !== 'object') state.qazaRoza = { m:0, d:0, log:{} }; const q = state.qazaRoza; q.m = +q.m || 0; q.d = +q.d || 0; if(!q.log) q.log = {}; return q; }
/* Ramzan days inside the marked maaf periods, up to today */
function qrMaafRamzanDays(){
  if(typeof maafState !== 'function') return 0;
  const today = new Date(); today.setHours(12, 0, 0, 0); let n = 0;
  maafState().periods.forEach(p=>{
    const a = new Date(p.f + 'T12:00:00'), b = p.t ? new Date(p.t + 'T12:00:00') : today, end = b < today ? b : today;
    for(let d = new Date(a); d <= end; d.setDate(d.getDate() + 1)){ try{ if(gregorianToHijri(d).month === 9) n++; }catch(e){} }
  });
  return n;
}
function qrLeft(){ const q = qrState(); return Math.max(0, q.m + qrMaafRamzanDays() - q.d); }
/* plan: N fasts a week -> rough finish date (skips nothing; only a guide) */
function qrPlanHtml(left){
  const q = qrState(), pace = [1,2,3,5].includes(+q.pace) ? +q.pace : 2;
  const weeks = Math.ceil(left / pace), end = new Date(); end.setDate(end.getDate() + weeks * 7);
  const endTxt = end.getDate() + ' ' + MON[end.getMonth()] + ' ' + end.getFullYear();
  return `<div class="qr-plan"><div class="qr-plan-h">🎯 ${L({rur:'Hafte mein kitne?', en:'How many a week?'})}</div>
    <div class="cal-toggle qr-pace">${[1,2,3,5].map(n=>`<button type="button" data-qrp="${n}" class="${n === pace ? 'active' : ''}">${n}</button>`).join('')}</div>
    <div class="qr-plan-r">${L({rur:`Is raftaar se ~${weeks} hafte · <b>${endTxt}</b> tak mukammal, in shaa Allah`, en:`At this pace ~${weeks} weeks · done by <b>${endTxt}</b>, in shaa Allah`})}</div>
    <div class="qzp-hint">${L({rur:'Peer aur Jumeraat ke din aasaan rehte hain. Eid aur Ayyam-e-Tashreeq mein roza mana hai.', en:'Mondays and Thursdays are easy picks. Fasting is not allowed on Eid and the days of Tashreeq.'})}</div></div>`;
}
function qazaRozaCard(){
  const body = document.getElementById('detailBody'); if(!body || body.querySelector('#qrCard')) return;
  const anchor = body.querySelector('#qzPlan') || body.querySelector('.qz-total'); if(!anchor) return;
  const q = qrState(), auto = qrMaafRamzanDays(), left = Math.max(0, q.m + auto - q.d), today = q.log[dayKey(new Date())] || 0;
  const el = document.createElement('div'); el.className = 'ramzan-card qr-card'; el.id = 'qrCard';
  el.innerHTML = `<div class="qzp-head">🌙 ${L({rur:'Qaza Roze', en:'Missed fasts'})}</div>
    <div class="qr-top"><div class="qr-big">${left}<span>${L({rur:'baaki', en:'left'})}</span></div>
    </div>
    <div class="qr-in"><label for="qrM">${L({rur:'Kitne roze qaza hain? (likh sakte hain)', en:'How many fasts to make up? (type it)'})}</label>
      <div class="qr-adj"><button type="button" class="qz-btn" id="qrMinus" aria-label="${L({rur:'Ek kam', en:'One less'})}">−</button><input type="number" id="qrM" class="qr-m" min="0" max="9999" step="1" inputmode="numeric" value="${q.m}"><button type="button" class="qz-btn" id="qrPlus" aria-label="${L({rur:'Ek jodein', en:'Add one'})}">＋</button></div></div>
    <div class="qr-parts">${L({rur:`Likhe hue: ${q.m}`, en:`Entered: ${q.m}`})}${auto ? ' · ' + L({rur:`Ramzan ke maaf din: ${auto}`, en:`Ramadan excused days: ${auto}`}) : ''} · ${L({rur:`Ada kiye: ${q.d}`, en:`Made up: ${q.d}`})}${today ? ' · ' + L({rur:`aaj ${today}`, en:`today ${today}`}) : ''}</div>
    ${left ? qrPlanHtml(left) : ''}
    <button type="button" class="qz-btn full qr-done" id="qrDone" ${left ? '' : 'disabled'}>✓ ${L({rur:'Aaj ek qaza roza rakha', en:'Made up one fast today'})}</button>
    <div class="qr-reset"><button type="button" class="qz-btn danger full" id="qrResetLeft">↺ ${L({rur:'Baaki Qaza Roze Reset Karein (0)', en:'Reset fasts left (0)'})}</button>
      <button type="button" class="qz-btn danger full" id="qrResetDone">↺ ${L({rur:'Rakhe Gaye Qaza Roze ka Record Reset Karein', en:'Reset the made-up fasts record'})}</button></div>
    <div class="qzp-hint" style="margin-top:8px;">${L({rur:'Khawateen mein Ramzan ke jo din maaf mark hon, woh yahan khud jud jaate hain. Kaffarah / fidya ke masail ke liye ulema se mashwara karein.', en:'Ramadan days marked as excused (For Women) are added here by themselves. For kaffarah / fidya, ask a scholar.'})}</div>`;
  anchor.after(el);
  const redo = ()=>{ saveState(); el.remove(); qazaRozaCard(); try{ updateQazaBadge(); }catch(e){} const pane = document.getElementById('qzRozePane'), card = document.getElementById('qrCard'); if(pane && card && card.parentElement !== pane) pane.appendChild(card); const t = document.querySelector('#qzTabs [data-qt="roze"]'); if(t){ const n = qrLeft(); t.textContent = '🌙 ' + L({rur:'Roze', en:'Fasts'}) + (n ? ' · ' + n : ''); t.classList.add('active'); } };
  el.querySelector('#qrPlus').onclick = ()=>{ q.m++; redo(); };
  el.querySelector('#qrMinus').onclick = ()=>{ if(q.m > 0){ q.m--; redo(); } };
  const mIn = el.querySelector('#qrM');
  mIn.oninput = ()=>{ mIn.value = mIn.value.replace(/\D/g, '').slice(0, 4); };
  mIn.onchange = ()=>{ q.m = Math.max(0, Math.min(9999, parseInt(mIn.value, 10) || 0)); redo(); };
  mIn.onkeydown = e=>{ if(e.key === 'Enter') mIn.blur(); };
  /* two taps, like the Namaz resets: the first asks "Pakka?", the second does it */
  const twoStep = (btn, action)=>{ const label = btn.textContent; let armed = null;
    btn.onclick = ()=>{ if(armed){ clearTimeout(armed); armed = null; action(); return; } btn.textContent = L({rur:'Pakka? Dobara dabayein', en:'Sure? Tap again'}); armed = setTimeout(()=>{ armed = null; btn.textContent = label; }, 4000); }; };
  twoStep(el.querySelector('#qrResetLeft'), ()=>{ q.m = 0; q.d = qrMaafRamzanDays(); redo(); showToast(L({rur:'Baaki qaza roze 0 ho gaye', en:'Fasts left set to 0'})); });
  twoStep(el.querySelector('#qrResetDone'), ()=>{ q.d = 0; q.log = {}; redo(); showToast(L({rur:'Rakhe gaye rozon ka record saaf', en:'Made-up record cleared'})); });
  el.querySelectorAll('[data-qrp]').forEach(b=> b.onclick = ()=>{ q.pace = +b.dataset.qrp; buzz('tap'); redo(); });
  el.querySelector('#qrDone').onclick = ()=>{ if(!qrLeft()) return; q.d++; const k = dayKey(new Date()); q.log[k] = (q.log[k] || 0) + 1; buzz('mark'); showToast(L({rur:'Allah qubool farmaye', en:'May Allah accept it'}), '🌙'); redo(); };
}
(()=>{
  const hook = f=> function(){ const r = f.apply(this, arguments); try{ qazaRozaCard(); }catch(e){} return r; };
  if(typeof navOrig !== 'undefined' && navOrig.renderQaza) navOrig.renderQaza = hook(navOrig.renderQaza);
  window.renderQaza = hook(window.renderQaza);
})();
