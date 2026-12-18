/* ------------------------------------------------------------
   Nafil roze ki yaad-dahani (all off by default; Settings > Mazeed Features):
   the night before Ayyam-e-Beez (13, 14, 15), Peer / Jumeraat, Ashura (9 + 10 Muharram) and Arafah (9 Zul-Hijjah),
   45 minutes after Isha, so the intention for sehri can be made.
   Never on a day when fasting is not allowed (Eid-ul-Fitr, Eid-ul-Azha and Ayyam-e-Tashreeq 11-13 Zul-Hijjah),
   none of the voluntary ones inside Ramzan, and none when the next day is a maaf day.
   ------------------------------------------------------------ */
function nrState(){ if(!state.nafilRoza || typeof state.nafilRoza !== 'object') state.nafilRoza = { beez:false, peer:false, ashura:false, arafah:false }; return state.nafilRoza; }
const NR_TYPES = ()=>[
  ['beez', '🌕', L({rur:'Ayyam-e-Beez', en:'Ayyam al-Bid'}), L({rur:'Har Hijri mahine ki 13, 14, 15', en:'13th, 14th, 15th of each Hijri month'})],
  ['peer', '📅', L({rur:'Peer aur Jumeraat', en:'Monday and Thursday'}), L({rur:'Har hafte', en:'Every week'})],
  ['ashura', '🖤', L({rur:'Ashura', en:'Ashura'}), L({rur:'9 aur 10 Muharram', en:'9th and 10th Muharram'})],
  ['arafah', '🕋', L({rur:'Arafah', en:'Arafah'}), L({rur:'9 Zul-Hijjah (Hajj na karne walon ke liye)', en:'9th Dhul-Hijjah (for those not on Hajj)'})],
];
/* which voluntary fasts fall on this date (empty if fasting that day is not allowed) */
function nrFastsOn(d){
  const h = gregorianToHijri(d), out = [];
  if((h.month === 10 && h.day === 1) || (h.month === 12 && h.day >= 10 && h.day <= 13)) return out;   /* Eid days and Ayyam-e-Tashreeq */
  const ram = h.month === 9;
  if(!ram && h.day >= 13 && h.day <= 15) out.push(['beez', `${h.day} ${HIJRI_MONTHS[h.month - 1]}`]);
  if(!ram && (d.getDay() === 1 || d.getDay() === 4)) out.push(['peer', d.getDay() === 1 ? L({rur:'Peer', en:'Monday'}) : L({rur:'Jumeraat', en:'Thursday'})]);
  if(h.month === 1 && (h.day === 9 || h.day === 10)) out.push(['ashura', `${h.day} Muharram`]);
  if(h.month === 12 && h.day === 9) out.push(['arafah', '9 Zul-Hijjah']);
  return out;
}
(()=>{
  if(typeof extraNotifPlan !== 'function') return;
  const orig = extraNotifPlan;
  extraNotifPlan = function(day){
    const out = orig.apply(this, arguments);
    const S = nrState(); if(!S.beez && !S.peer && !S.ashura && !S.arafah) return out;
    const next = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1, 12);
    if(typeof isMaafDay === 'function' && isMaafDay(next)) return out;
    const want = nrFastsOn(next).filter(([k])=> S[k]); if(!want.length) return out;
    let at = null; try{ const isha = buildSchedule(day).find(p=> p.key === 'isha'); if(isha) at = new Date(isha.start.getTime() + 45 * 60000); }catch(e){}
    if(!at) at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 21, 0);
    const names = { beez:L({rur:'Ayyam-e-Beez', en:'Ayyam al-Bid'}), peer:L({rur:'sunnat', en:'sunnah'}), ashura:'Ashura', arafah:'Arafah' };
    const title = '🌙 ' + L({rur:'Kal nafil roza', en:'Voluntary fast tomorrow'}) + ': ' + want.map(([k, w])=> k === 'peer' ? w + ' (' + names.peer + ')' : names[k] + ' · ' + w).join(', ');
    out.push({ at, key:dayKey(day) + 'nr', title, body:L({rur:'Sehri ka iraada kar lein, InshaAllah.', en:'Make the intention for sehri, InshaAllah.'}) });
    return out;
  };
})();
/* Settings > Mazeed Features: four switches, all off */
(()=>{
  const hook = orig=> function(){
    const r = orig.apply(this, arguments);
    const body = document.getElementById('detailBody'); if(!body || body.querySelector('#nrCard')) return r;
    const S = nrState();
    const card = document.createElement('div'); card.className = 'ramzan-card'; card.id = 'nrCard'; card.style.margin = '0 0 14px';
    card.innerHTML = `<div style="font-size:14px; font-weight:800; margin-bottom:2px;">🌙 ${L({rur:'Nafil roze ki yaad-dahani', en:'Voluntary fast reminders'})}</div>
      <div style="font-size:11px; color:var(--sub); margin-bottom:6px;">${L({rur:'Ek raat pehle, Isha ke 45 minute baad. Eid aur Ayyam-e-Tashreeq par kabhi nahi; Ramzan mein nahi.', en:'The night before, 45 minutes after Isha. Never on Eid or Ayyam al-Tashriq; not in Ramadan.'})}</div>
      ${NR_TYPES().map(([k, ic, t, sub])=> xRow(ic + ' ' + t, sub, xSw('nr_' + k, !!S[k]))).join('')}`;
    body.appendChild(card);
    /* Android app: next prayer in the notification bar (off by default) */
    if(!body.querySelector('#ogCard')){
      const isNative = !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
      const og = document.createElement('div'); og.className = 'ramzan-card'; og.id = 'ogCard'; og.style.margin = '0 0 14px';
      og.innerHTML = xRow('📌 ' + L({rur:'Agli namaz notification bar mein', en:'Next prayer in the notification bar'}), isNative ? L({rur:'Hamesha dikhe: agli namaz aur chalta countdown, bina awaaz', en:'Always shown: next prayer and a live countdown, silent'}) : L({rur:'Sirf Android app (APK) mein', en:'Android app (APK) only'}), xSw('ogSw', !!state.ongoingNext));
      body.appendChild(og);
      og.querySelector('#ogSw').onclick = async e=>{
        if(!isNative){ showToast(L({rur:'Yeh sirf Android app mein chalta hai', en:'This works in the Android app only'})); return; }
        state.ongoingNext = !state.ongoingNext; saveState(); e.currentTarget.classList.toggle('on', state.ongoingNext);
        if(state.ongoingNext && window.Capacitor && Capacitor.Plugins.LocalNotifications){ try{ await Capacitor.Plugins.LocalNotifications.requestPermissions(); }catch(err){} }
        if(typeof nativeOngoingSync === 'function') nativeOngoingSync();
      };
    }
    NR_TYPES().forEach(([k])=>{ card.querySelector('#nr_' + k).onclick = async e=>{ S[k] = !S[k]; saveState(); e.currentTarget.classList.toggle('on', S[k]); if(S[k] && 'Notification' in window && Notification.permission === 'default'){ try{ await Notification.requestPermission(); }catch(err){} } xResched(); }; });
    return r;
  };
  if(typeof navOrig !== 'undefined' && navOrig.renderExtrasSettings) navOrig.renderExtrasSettings = hook(navOrig.renderExtrasSettings);
  renderExtrasSettings = hook(renderExtrasSettings);
})();
