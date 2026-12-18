/* ============================================================
   NATIVE (Android app built with Capacitor): Azan and prayer notifications that still fire when the app is closed.
   In the browser/PWA this file does nothing. In the app it schedules the next NATIVE_DAYS days with the system alarm manager
   every time the app opens or settings change; open the app at least once in that period to refresh.
   ============================================================ */
const NATIVE_DAYS = 14;
const nativeLN = ()=>{ try{ return window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform() && Capacitor.Plugins && Capacitor.Plugins.LocalNotifications || null; }catch(e){ return null; } };
const nativeRaw = id=> String(id).replace(/-/g, '_');
let nativeSig = '', nativeBusy = false, nativeChannels = {};
async function nativeEnsureChannel(LN, id){
  const ch = id ? 'azan_' + nativeRaw(id) : 'waqt24_default';
  if(nativeChannels[ch]) return ch;
  try{ await LN.createChannel(id ? { id:ch, name:'Azan · ' + id, description:'Azan at prayer time', importance:5, sound:nativeRaw(id) + '.mp3', vibration:true, visibility:1 } : { id:ch, name:'Waqt24 reminders', description:'Prayer and learning reminders', importance:4, vibration:true, visibility:1 }); }catch(e){}
  nativeChannels[ch] = 1; return ch;
}
/* the list of notifications to schedule: [{ at: Date, title, body, key, azan: recordingId|null }] */
function nativePlan(now){
  const out = [], az = azaanState();
  for(let d = 0; d < NATIVE_DAYS; d++){
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d, 12, 0, 0);
    buildSchedule(day).forEach(p=>{
      if(p.start <= now) return;
      const isAz = FIVE.includes(p.key) && az.on && az.prayers[p.key];
      if(isAz){ out.push({ at:p.start, title:(PRAYER_META[p.key] ? PRAYER_META[p.key].icon : '🕌') + ' ' + p.name + ' ki Azaan', body:p.name + ' ka waqt ho gaya hai.', key:dayKey(day) + p.key, azan:az.pick[p.key] }); return; }
      if(state.notif && state.notif[p.type]) out.push({ at:p.start, title:(PRAYER_META[p.key] ? PRAYER_META[p.key].icon : '🕐') + ' ' + p.name + ' ka waqt', body:p.name + ' ka waqt ho gaya hai.', key:dayKey(day) + p.key, azan:null });
    });
  }
  for(let d = 0; d < NATIVE_DAYS; d++){
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d, 12, 0, 0);
    ramzanReminders(day).forEach(r=>{ if(r.at > now) out.push({ at:r.at, title:r.title, body:r.body, key:r.key, azan:null }); });
    if(typeof zakatReminders === 'function') zakatReminders(day).forEach(r=>{ if(r.at > now) out.push({ at:r.at, title:r.title, body:r.body, key:r.key, azan:null }); });
    /* Azaan se pehle, Juma, jamaat and the daily word / hadith (09zs-extras.js) */
    if(typeof extraNotifPlan === 'function'){ try{ extraNotifPlan(day, true).forEach(r=>{ if(r.at > now) out.push({ at:r.at, title:r.title, body:r.body, key:r.key, azan:null }); }); }catch(e){} }
  }
  /* Android keeps at most 500 alarms per app; stay well under it */
  return out.sort((a, b)=> a.at - b.at).slice(0, 380);
}
async function nativeSchedule(force){
  const LN = nativeLN(); if(!LN || nativeBusy) return;
  const plan = nativePlan(new Date());
  let h = 0; plan.forEach(n=>{ const t = n.key + '|' + n.azan + '|' + n.at.getTime() + '|' + n.title; for(let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; });
  const sig = plan.length + ':' + h;
  if(!force && sig === nativeSig) return;
  nativeBusy = true;
  try{
    let perm = await LN.checkPermissions();
    if(perm.display !== 'granted') perm = await LN.requestPermissions();
    if(perm.display !== 'granted') return;
    try{ const ex = await LN.checkExactNotificationSetting(); if(ex && ex.exact_alarm === 'prompt') await LN.changeExactNotificationSetting(); }catch(e){}
    const pending = await LN.getPending(); if(pending.notifications && pending.notifications.length) await LN.cancel({ notifications: pending.notifications });
    const items = []; let id = 1;
    for(const n of plan){ items.push({ id:id++, title:n.title, body:n.body, schedule:{ at:n.at, allowWhileIdle:true }, channelId:await nativeEnsureChannel(LN, n.azan), smallIcon:'ic_stat_waqt24' }); }
    for(let i = 0; i < items.length; i += 60) await LN.schedule({ notifications: items.slice(i, i + 60) });
    nativeSig = sig;
  }catch(e){ console.warn('native schedule', e); }
  finally{ nativeBusy = false; }
}
/* Optional ongoing "next prayer" notification (Android app, off by default): the flag goes to native storage,
   and SilentMode.refreshNext() redraws it (see native/widget/NextPrayerWidget.java) */
async function nativeOngoingSync(){
  try{
    const C = window.Capacitor && Capacitor.Plugins; if(!C || !C.Preferences) return;
    await C.Preferences.set({ key:'waqt24_ongoing', value:state.ongoingNext ? '1' : '0' });
    if(C.SilentMode && C.SilentMode.refreshNext) await C.SilentMode.refreshNext();
  }catch(e){ console.warn('ongoing', e); }
}
/* The Android home-screen widget reads the next prayers from native storage (see native/widget) */
let nativeWidgetSig = '';
async function nativeWidgetPush(){
  try{
    const P = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.Preferences; if(!P) return;
    const now = new Date(), items = [];
    for(let d = 0; d < 3; d++){
      const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d, 12, 0, 0);
      buildSchedule(day).forEach(p=>{ if(FIVE.includes(p.key) && p.start > now) items.push({ n:p.name, t:p.start.getTime() }); });
    }
    items.sort((a, b)=>a.t - b.t);
    const value = JSON.stringify({ city:(state.location && state.location.name) || '', fmt:state.timeFormat === '12' ? '12' : '24', items:items.slice(0, 12) });
    if(value === nativeWidgetSig) return;
    await P.set({ key:'waqt24_widget', value }); nativeWidgetSig = value;
    nativeOngoingSync();   /* the optional next-prayer notification reads the same times */
  }catch(e){ console.warn('native widget', e); }
}
if(nativeLN()){
  setTimeout(nativeWidgetPush, 2000);
  document.addEventListener('visibilitychange', ()=>{ if(!document.hidden) nativeWidgetPush(); });
  setInterval(nativeWidgetPush, 5 * 60000);
}
if(nativeLN()){
  document.body.classList.add('native-app');
  setTimeout(()=>nativeSchedule(), 1500);
  document.addEventListener('visibilitychange', ()=>{ if(!document.hidden) nativeSchedule(); });
  setInterval(()=>nativeSchedule(), 5 * 60000);
}
