/* ------------------------------------------------------------
   Qaza ada karne ka plan: a daily pace (state.qazaPlan = qaza per day, 0 = off) turns the big "baaki" number into
   a daily target with today's progress and an estimated finishing date. Shown under the total on the Qaza screen.
   ------------------------------------------------------------ */
const QZ_PACES = [3, 6, 12, 18];
function qazaPlanCard(){
  const body = document.getElementById('detailBody'); if(!body) return;
  const top = body.querySelector('.qz-total'); if(!top || body.querySelector('#qzPlan')) return;
  const pace = +state.qazaPlan || 0, left = qazaTotal(), today = qazaDoneOn(new Date());
  const box = document.createElement('div'); box.className = 'ramzan-card qz-plan'; box.id = 'qzPlan';
  let info = '';
  if(pace && left > 0){
    const days = Math.ceil(left / pace), end = new Date(); end.setDate(end.getDate() + days);
    const months = days / 30.4, span = days < 45 ? L({rur:`${days} din`, en:`${days} days`}) : months < 24 ? L({rur:`lagbhag ${Math.round(months)} mahine`, en:`about ${Math.round(months)} months`}) : L({rur:`lagbhag ${(months / 12).toFixed(1)} saal`, en:`about ${(months / 12).toFixed(1)} years`});
    const pct = Math.min(100, Math.round(today / pace * 100));
    info = `<div class="qzp-today"><span>${L({rur:'Aaj ka hadaf', en:'Today\u2019s target'})}</span><b>${today}/${pace}</b></div>
      <div class="qzp-bar"><i style="width:${pct}%"></i></div>
      <div class="qzp-end">${today >= pace ? '✅ ' + L({rur:'Aaj ka hadaf poora, MashaAllah!', en:'Today\u2019s target done, MashaAllah!'}) + ' ' : ''}${L({rur:`Is raftar se ${span} mein poori, InshaAllah · ${end.getDate()} ${MON[end.getMonth()]} ${end.getFullYear()}`, en:`At this pace, done in ${span}, InshaAllah · ${end.getDate()} ${MON[end.getMonth()]} ${end.getFullYear()}`})}</div>`;
  } else if(pace && left <= 0) info = `<div class="qzp-end">🎉 ${L({rur:'Koi qaza baaki nahi. Alhamdulillah!', en:'No qaza left. Alhamdulillah!'})}</div>`;
  else info = `<div class="qzp-end">${L({rur:'Roz kitni qaza padhenge? Chunne par aaj ka hadaf aur poori hone ki andazan tareekh dikhegi.', en:'How many qaza a day? Pick one to see a daily target and an estimated finishing date.'})}</div>`;
  box.innerHTML = `<div class="qzp-head">🗓️ ${L({rur:'Ada karne ka plan', en:'Make-up plan'})}</div>
    <div class="cal-toggle qzp-pace"><button type="button" data-p="0" class="${!pace ? 'active' : ''}">${L({rur:'Band', en:'Off'})}</button>${QZ_PACES.map(n=>`<button type="button" data-p="${n}" class="${pace === n ? 'active' : ''}">${n}/${L({rur:'din', en:'day'})}</button>`).join('')}</div>
    <div class="qzp-hint">${L({rur:'6/din = har farz ke saath ek qaza (Witr samet)', en:'6/day = one qaza with each fard (Witr included)'})}</div>
    ${info}`;
  top.after(box);
  box.querySelectorAll('[data-p]').forEach(b=> b.onclick = ()=>{ state.qazaPlan = +b.dataset.p; saveState(); box.remove(); qazaPlanCard(); });
}
(()=>{
  const hook = f=> function(){ const r = f.apply(this, arguments); try{ qazaPlanCard(); }catch(e){} return r; };
  if(typeof navOrig !== 'undefined' && navOrig.renderQaza) navOrig.renderQaza = hook(navOrig.renderQaza);
  window.renderQaza = hook(window.renderQaza);
})();
