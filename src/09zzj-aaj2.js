/* ------------------------------------------------------------
   Aaj ka Sabaq, part 2: a streak (days in a row with at least one item done) and a daily reminder
   (state.aajRem: off / fajr / zuhr / isha → 30 min after that prayer starts). Hafte ka Khulasa gets
   a comparison with the week before.
   ------------------------------------------------------------ */
function aajStreak(){
  const log = state.aajLog || {}, d = new Date(); d.setHours(12, 0, 0, 0);
  if(!log[dayKey(d)]) d.setDate(d.getDate() - 1);   /* today not started yet: count up to yesterday */
  let n = 0; while(log[dayKey(d)] && n < 400){ n++; d.setDate(d.getDate() - 1); }
  return n;
}
const AAJ_REM = ()=> [['off', L({rur:'Band', en:'Off'})], ['fajr', 'Fajr'], ['zuhr', 'Zuhr'], ['asr', 'Asr'], ['maghrib', 'Maghrib'], ['isha', 'Isha']];
(()=>{
  const wrap = orig=> function(){
    const r = orig.apply(this, arguments);
    try{
      const head = document.querySelector('#detailBody .aj-head'); if(!head) return r;
      const st = aajStreak(), hij = head.querySelector('.aj-hij');
      if(st >= 2 && hij && !head.querySelector('.aj-streak')) hij.insertAdjacentHTML('afterend', `<div class="aj-streak">🔥 ${L({rur:`${st} din lagataar`, en:`${st} days in a row`})}</div>`);
      const foot = document.querySelector('#detailBody .aj-foot');
      if(foot && !document.getElementById('ajRem')){
        const cur = state.aajRem || 'off';
        const mins = state.aajRemMin == null ? 30 : state.aajRemMin;
        const opt = (v, l, cur)=> `<option value="${v}" ${String(v) === String(cur) ? 'selected' : ''}>${l}</option>`;
        foot.insertAdjacentHTML('beforebegin', `<div class="aj-rem" id="ajRem"><span>🔔 ${L({rur:'Roz yaad dilayein', en:'Daily reminder'})}</span>
          <div class="aj-rem-sel"><label><small>${L({rur:'Kis namaz ke baad', en:'After which prayer'})}</small><select id="ajRemP">${AAJ_REM().map(([k, l])=> opt(k, l, cur)).join('')}</select></label>
          <label><small>${L({rur:'Kitni der baad', en:'How long after'})}</small><select id="ajRemM" ${cur === 'off' ? 'disabled' : ''}>${[0, 5, 10, 15, 20, 30].map(m=> opt(m, m === 0 ? L({rur:'Fauran (shuru par)', en:'Right at the start'}) : m + ' ' + L({rur:'min baad', en:'min after'}), mins)).join('')}</select></label></div></div>`);
        const apply = ()=>{
          state.aajRem = document.getElementById('ajRemP').value; state.aajRemMin = +document.getElementById('ajRemM').value; saveState(); buzz('tap');
          document.getElementById('ajRemM').disabled = state.aajRem === 'off';
          try{ if(state.aajRem !== 'off' && window.Notification && Notification.permission === 'default') Notification.requestPermission(); }catch(e){}
          try{ scheduledNotifDay = null; scheduleNotifications(true); }catch(e){} try{ if(typeof nativeSchedule === 'function') nativeSchedule(true); }catch(e){}
          showToast(state.aajRem === 'off' ? L({rur:'Yaad-dahani band', en:'Reminder off'}) : L({rur:'Yaad-dahani lag gayi', en:'Reminder set'}), '🔔');
        };
        document.getElementById('ajRemP').onchange = apply; document.getElementById('ajRemM').onchange = apply;
      }
    }catch(e){}
    return r;
  };
  if(typeof navOrig !== 'undefined' && navOrig.renderAaj) navOrig.renderAaj = wrap(navOrig.renderAaj); else renderAaj = wrap(renderAaj);
  /* streak on the Home card */
  const ob = renderAajBar;
  renderAajBar = function(){ const r = ob.apply(this, arguments); try{ const st = aajStreak(), b = document.querySelector('#aajBar .xb-head b'); if(b && st >= 2) b.insertAdjacentText('beforeend', ' · 🔥' + st); }catch(e){} return r; };
  /* reminder */
  if(typeof extraNotifPlan === 'function'){
    const oe = extraNotifPlan;
    extraNotifPlan = function(day){
      const out = oe.apply(this, arguments), w = state.aajRem;
      if(!w || w === 'off' || state.dailyOff) return out;
      try{ const p = buildSchedule(day).find(x=> x.key === w); if(p && p.start) out.push({ at:new Date(p.start.getTime() + (state.aajRemMin == null ? 30 : state.aajRemMin) * 60000), key:dayKey(day) + 'aaj', title:'📚 ' + L({rur:'Aaj ka Sabaq', en:'Today\'s lessons'}), body:L({rur:'Ayat, Hadees, Du\'a, Lafz aur 7 aur cheezein aapka intezar kar rahi hain.', en:'Ayah, Hadith, Du\'a, Word and 7 more are waiting for you.'}) }); }catch(e){}
      return out;
    };
  }
})();

/* ---- Hafte ka Khulasa: compare with the week before ---- */
(()=>{
  const ws = weekStats;
  weekStats = function(back){
    if(!back) return ws.apply(this, arguments);
    /* the same sums for an older 7-day block */
    const RealDate = Date, shift = back * 86400000;
    const days = []; for(let i = 7; i >= 1; i--){ const d = new RealDate(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - i - back); days.push(d); }
    let farz = 0, farzMax = 0, aajDays = 0, pages = 0;
    days.forEach(d=>{ const k = dayKey(d), maaf = typeof isMaafDay === 'function' && isMaafDay(d);
      if(!maaf){ farz += FIVE.filter(p=>{ const s = getStatus(d, p); return s === 'green' || s === 'yellow'; }).length; farzMax += 5; }
      if((state.aajLog || {})[k]) aajDays++; try{ pages += tilawatCount(d); }catch(e){} });
    return { farz, farzMax, aajDays, pages, shift };
  };
  const wl = weekLines;
  weekLines = function(W){
    const L2 = wl.apply(this, arguments);
    try{
      const P = weekStats(7), arrow = (a, b)=> a > b ? ` ↑${a - b}` : a < b ? ` ↓${b - a}` : '';
      L2.forEach(row=>{
        if(row[0] === '🕌' && P.farzMax) row[2] += arrow(W.farz, P.farz);
        if(row[0] === '📚') row[2] += arrow(W.aajDays, P.aajDays);
        if(row[0] === '📖') row[2] += arrow(W.pages, P.pages);
      });
      L2.push(['📊', L({rur:'Pichhla hafta: namaz', en:'Week before: prayers'}), P.farzMax ? `${P.farz}/${P.farzMax}` : '–']);
    }catch(e){}
    return L2;
  };
})();
