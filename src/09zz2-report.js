/* ------------------------------------------------------------
   Mahine ki report (top of Safar-e-Taraqqi): this month so far, or the whole of last month, with a fair comparison
   (this month's first N days against the same N days of the month before). Shareable as a card.
   Maaf days (Khawateen) are left out of the namaz count.
   ------------------------------------------------------------ */
let rpMonthOff = 0;   /* 0 = this month, 1 = last month */
function rpStats(y, m, upTo){
  const out = { farz:0, farzOf:0, late:0, qazaAda:0, pages:0, tasbeeh:0, roza:0, fullDays:0, sadqa:0, qroza:0 };
  const tl = tasbeehLog(), qr = state.qread || {}, qm = state.qmanual || {}, today = new Date(); today.setHours(0,0,0,0);
  for(let d = 1; d <= upTo; d++){
    const day = new Date(y, m, d); if(day > today) break;
    const dk = dayKey(day);
    if(!(typeof isMaafDay === 'function' && isMaafDay(day))){
      let all = true;
      FIVE.forEach(p=>{ const s = getStatus(day, p); out.farzOf++; if(s === 'green') out.farz++; else all = false; if(s === 'yellow') out.late++; });
      if(all) out.fullDays++;
    }
    out.qazaAda += qazaDoneOn(day);
    out.pages += (qr[dk] || []).length + (qm[dk] || 0);
    out.tasbeeh += tl[dk] || 0;
    if(state.roza && state.roza[dk]) out.roza++;
    if(state.qazaRoza && state.qazaRoza.log) out.qroza += +state.qazaRoza.log[dk] || 0;
    if(Array.isArray(state.sadqa)){ const k2 = ymd(day); out.sadqa += state.sadqa.filter(x=> x.d === k2).length; }
  }
  return out;
}
function monthReportHtml(){
  const now = new Date(), base = new Date(now.getFullYear(), now.getMonth() - rpMonthOff, 1);
  const y = base.getFullYear(), m = base.getMonth(), dim = new Date(y, m + 1, 0).getDate();
  const upTo = rpMonthOff === 0 ? now.getDate() : dim;
  const prev = new Date(y, m - 1, 1), pdim = new Date(prev.getFullYear(), prev.getMonth() + 1, 0).getDate();
  const a = rpStats(y, m, upTo), b = rpStats(prev.getFullYear(), prev.getMonth(), Math.min(upTo, pdim));
  const pct = (n, d)=> d ? Math.round(n / d * 100) : 0;
  const cmp = (x, z, good)=>{ if(x === z) return '<span class="rp-eq">=</span>'; const up = x > z; return `<span class="${up === good ? 'rp-up' : 'rp-dn'}">${up ? '▲' : '▼'} ${Math.abs(x - z)}</span>`; };
  const row = (ic, lbl, val, x, z, good)=> `<div class="rp-row"><span>${ic} ${lbl}</span><b>${val}</b>${cmp(x, z, good)}</div>`;
  const mName = MON[m] + ' ' + y;
  return `<div class="ramzan-card rp-card" id="rpCard">
    <div class="rp-head"><b>📅 ${L({rur:'Mahine ki report', en:'Monthly report'})}</b>
      <div class="cal-toggle rp-tog"><button type="button" data-rm="0" class="${rpMonthOff === 0 ? 'active' : ''}">${L({rur:'Is mahine', en:'This month'})}</button><button type="button" data-rm="1" class="${rpMonthOff === 1 ? 'active' : ''}">${L({rur:'Pichhla', en:'Last'})}</button></div></div>
    <div class="rp-sub">${mName}${rpMonthOff === 0 ? ' · ' + L({rur:`${upTo} din tak`, en:`first ${upTo} days`}) : ''} · ${L({rur:`muqabla: ${MON[prev.getMonth()]} ke pehle ${Math.min(upTo, pdim)} din`, en:`vs first ${Math.min(upTo, pdim)} days of ${MON[prev.getMonth()]}`})}</div>
    <div class="rp-big"><b>${pct(a.farz, a.farzOf)}%</b><span>${L({rur:'farz namaz waqt par', en:'fard on time'})} · ${a.farz}/${a.farzOf}</span>${cmp(pct(a.farz, a.farzOf), pct(b.farz, b.farzOf), true).replace(/(\d+)<\/span>$/, '$1%</span>')}</div>
    ${row('🌟', L({rur:'Paanchon padhi (din)', en:'All five (days)'}), a.fullDays, a.fullDays, b.fullDays, true)}
    ${row('🕰️', L({rur:'Der se (qaza) padhi', en:'Prayed late (qaza)'}), a.late, a.late, b.late, false)}
    ${row('🧎', L({rur:'Purani qaza ada', en:'Old qaza made up'}), a.qazaAda, a.qazaAda, b.qazaAda, true)}
    ${row('📖', L({rur:'Qur\u2019an ke safhe', en:'Qur\u2019an pages'}), a.pages, a.pages, b.pages, true)}
    ${row('📿', L({rur:'Tasbeeh', en:'Tasbeeh'}), a.tasbeeh, a.tasbeeh, b.tasbeeh, true)}
    ${(a.qroza || b.qroza) && !(typeof pinLocked === 'function' && pinLocked('qaza')) ? row('🌙', L({rur:'Qaza roze ada', en:'Missed fasts made up'}), a.qroza, a.qroza, b.qroza, true) : ''}
    ${(a.sadqa || b.sadqa) && !(typeof pinLocked === 'function' && pinLocked('sadqa')) ? row('🤲', L({rur:'Sadqa (baar)', en:'Sadaqah (times)'}), a.sadqa, a.sadqa, b.sadqa, true) : ''}
    ${a.roza || b.roza ? row('🌙', L({rur:'Roze', en:'Fasts'}), a.roza, a.roza, b.roza, true) : ''}
    <button type="button" class="qz-btn full rp-share" id="rpShare">📤 ${L({rur:'Report share karein', en:'Share report'})}</button>
  </div>`;
}
function wireMonthReport(){
  const c = document.getElementById('rpCard'); if(!c) return;
  c.querySelectorAll('[data-rm]').forEach(b=> b.onclick = ()=>{ rpMonthOff = +b.dataset.rm; c.outerHTML = monthReportHtml(); wireMonthReport(); });
  c.querySelector('#rpShare').onclick = ()=>{
    const lines = [...c.querySelectorAll('.rp-big, .rp-row')].map(r=>{ const sp = r.querySelectorAll('span'), bb = r.querySelector('b'); return r.classList.contains('rp-big') ? bb.textContent + ' ' + sp[0].textContent : sp[0].textContent + ': ' + bb.textContent; });
    openCardShareChooser({ kind:L({rur:'Mahine ki report', en:'Monthly report'}), title:c.querySelector('.rp-sub').textContent.split(' · ')[0], body:lines.join('\n'), foot:'Waqt24' });
  };
}
(()=>{
  const hook = f=> function(){
    const r = f.apply(this, arguments);
    try{ const body = document.getElementById('detailBody'); if(body && !body.querySelector('#rpCard')){ body.insertAdjacentHTML('afterbegin', monthReportHtml()); wireMonthReport(); } }catch(e){}
    return r;
  };
  if(typeof navOrig !== 'undefined' && navOrig.renderStats) navOrig.renderStats = hook(navOrig.renderStats);
  window.renderStats = hook(window.renderStats);
})();
