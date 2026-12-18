/* ============================================================
   EXTRAS (Dec 2026): Azaan se pehle yaad-dahani, Juma ki tayyari, Safar mode, Hifz tracker,
   maahana heatmap, namaz ke baad ke azkaar, Hadees quiz, quiz ka category-wise nateeja,
   Namaz mein phone silent (Android app). Everything here is opt-in except the Friday card.
   ============================================================ */
function xState(){
  if(!state.preAzan || typeof state.preAzan !== 'object') state.preAzan = {};
  if(!state.juma || typeof state.juma !== 'object') state.juma = { card:true, remind:false, done:{} };
  if(!state.juma.done) state.juma.done = {};
  if(!state.safar || typeof state.safar !== 'object') state.safar = { on:false, mode:'manual', from:'', to:'' };
  if(!state.safar.mode) state.safar.mode = 'manual';
  if(state.safar.mode === 'auto' && state.safar.from && !state.safar.home){ state.safar.mode = 'manual'; state.safar.dated = true; }   /* earlier 'auto' meant dates */
  if(!state.hifz || typeof state.hifz !== 'object') state.hifz = {};
  if(!state.extras || typeof state.extras !== 'object') state.extras = { afterSalah:false, hadithQuiz:false, quizBreakdown:false };
  if(!state.afterSalah || typeof state.afterSalah !== 'object') state.afterSalah = {};
  if(!state.silent || typeof state.silent !== 'object') state.silent = { on:false, mode:'vibrate', juma:45, p:{} };
  FIVE.forEach(k=>{ if(!state.silent.p[k]) state.silent.p[k] = { on:true, start:'10', dur:20 }; });
  return state;
}
xState();
const xIcon = k=> (PRAYER_META[k] && PRAYER_META[k].icon) || '🕌';
const xLabel = k=> (typeof PRAYER_LABEL !== 'undefined' && PRAYER_LABEL[k]) || k;
const xSw = (id, on)=> `<div class="switch ${on ? 'on' : ''}" id="${id}" role="switch" aria-checked="${on ? 'true' : 'false'}" tabindex="0"><div class="knob"></div></div>`;
const xRow = (title, sub, ctl)=> `<div class="roza-toggle" style="padding:8px 0; gap:10px;"><span style="font-size:13px; font-weight:600;">${title}${sub ? `<span style="display:block; font-size:10.5px; color:var(--sub); font-weight:500; margin-top:2px;">${sub}</span>` : ''}</span>${ctl}</div>`;
function xResched(){ try{ scheduleNotifications(true); }catch(e){} try{ if(typeof nativeSchedule === 'function') nativeSchedule(true); }catch(e){} try{ silentSync(true); }catch(e){} }
function xIsNative(){ try{ return !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform()); }catch(e){ return false; } }

/* ------------------------------------------------------------
   Extra notifications: one list for the web timers and the Android schedule.
   [{ at:Date, title, body, key }]. native=true also adds the jamaat and learning reminders,
   which the browser already schedules elsewhere.
   ------------------------------------------------------------ */
function extraNotifPlan(day, native){
  xState();
  const out = [], sched = buildSchedule(day), dk = dayKey(day);
  const byKey = {}; sched.forEach(p=>{ byKey[p.key] = p; });
  /* 4. Azaan se pehle */
  FIVE.forEach(k=>{
    const m = +state.preAzan[k] || 0, p = byKey[k]; if(!m || !p) return;
    const isJuma = k === 'zuhr' && day.getDay() === 5;
    out.push({ at:new Date(p.start.getTime() - m * 60000), key:dk + 'pre' + k,
      title:`⏳ ${isJuma ? L({rur:'Juma', en:'Jumu\u2019ah'}) : p.name} ${L({rur:'ki Azaan', en:'Azaan in'})} ${m} ${L({rur:'minute mein', en:'minutes'})}`,
      body:L({rur:'Wuzu aur tayyari ka waqt hai.', en:'Time to make wudu and get ready.'}) });
  });
  /* 6. Juma: Jumeraat ki shaam (Juma ki raat shuru) aur Juma ki subah */
  if(state.juma.remind){
    if(day.getDay() === 4 && byKey.maghrib) out.push({ at:new Date(byKey.maghrib.start.getTime() + 15 * 60000), key:dk + 'jumaN',
      title:L({rur:'🌙 Juma ki raat shuru ho gayi', en:'🌙 The night of Jumu\u2019ah has begun'}),
      body:L({rur:'Surah Kahf padhne aur Nabi ﷺ par kasrat se durood bhejne ka waqt.', en:'A good time to recite Surah al-Kahf and send abundant salawat on the Prophet ﷺ.'}) });
    if(day.getDay() === 5 && byKey.zuhr) out.push({ at:new Date(byKey.zuhr.start.getTime() - 90 * 60000), key:dk + 'jumaD',
      title:L({rur:'🕌 Juma Mubarak: tayyari ka waqt', en:'🕌 Jumu\u2019ah Mubarak: time to get ready'}),
      body:L({rur:'Ghusl, saaf kapde, khushbu, aur masjid jaldi pahunchein.', en:'Ghusl, clean clothes, perfume, and reach the masjid early.'}) });
  }
  if(native){
    try{
      const iq = iqamahState();
      if(iq.on && iq.remind > 0) FIVE.forEach(k=>{
        const p = byKey[k]; if(!p) return; const j = jamaatTime(p, day); if(!j) return;
        out.push({ at:new Date(j.getTime() - iq.remind * 60000), key:dk + 'iq' + k, title:`🕌 ${p.name} ${L({rur:'ki jamaat', en:'jamaat at'})} ${fmtTimeCompact(j)}`, body:`${iq.remind} ${L({rur:'minute baaqi hain.', en:'minutes left.'})}` });
      });
    }catch(e){}
    const lt = String(state.notif.learnTime || '08:00').split(':').map(Number);
    const at = new Date(day); at.setHours(lt[0] || 0, lt[1] || 0, 0, 0);
    const dayNo = Math.floor(new Date(day).setHours(12, 0, 0, 0) / 86400000);
    if(state.notif.lafz){ try{ const off = Math.round((new Date(day).setHours(0,0,0,0) - new Date().setHours(0,0,0,0)) / 86400000); const w = KHAAS_SHABD[dailyWordIndex(off)]; out.push({ at, key:dk + 'lafz', title:'📚 ' + L({rur:'Aaj ka lafz', en:'Word of the day'}) + ': ' + w.tr, body:w.m }); }catch(e){} }
    if(state.notif.hadees){ const h = HADEES[dayNo % HADEES.length]; out.push({ at:new Date(at.getTime() + 60000), key:dk + 'hadees', title:'📖 ' + L({rur:'Aaj ki Hadees', en:'Hadith of the day'}) + ' (' + String(h.src).replace(/\s*\(number nahi diya gaya\)/, '') + ')', body:hTxt(h) }); }
  }
  return out;
}

/* ------------------------------------------------------------
   Settings: extra rows inside "Yaad-dahaniyan" (Azaan se pehle, Juma)
   ------------------------------------------------------------ */
function renderNotifExtras(box){
  if(!box) return; xState();
  const opts = [0,5,10,15,20,30,45];
  box.innerHTML = `
    <div class="section-title" style="margin-top:0;">${L({rur:'Azaan se pehle yaad-dahani', en:'Reminder before Azaan'})}</div>
    <div class="ramzan-card" style="margin:0 0 14px;">
      ${FIVE.map(k=> xRow(`${xIcon(k)} ${xLabel(k)}`, '', `<select class="az-select" data-pre="${k}" style="flex:0 0 auto; width:auto;">${opts.map(m=>`<option value="${m}" ${(+state.preAzan[k]||0)===m ? 'selected' : ''}>${m ? m + ' min ' + L({rur:'pehle', en:'before'}) : L({rur:'Off', en:'Off'})}</option>`).join('')}</select>`)).join('')}
      <div style="font-size:10.5px; color:var(--sub); margin-top:6px;">${L({rur:'Juma ke din Zuhr wali yaad-dahani "Juma" ke naam se aati hai.', en:'On Fridays the Zuhr reminder is labelled Jumu\u2019ah.'})}</div>
    </div>
    <div class="section-title" style="margin-top:0;">${L({rur:'Juma ki tayyari', en:'Jumu\u2019ah preparation'})}</div>
    <div class="ramzan-card" style="margin:0 0 14px;">
      ${xRow(L({rur:'Juma ki yaad-dahani', en:'Jumu\u2019ah reminders'}), L({rur:'Jumeraat Maghrib ke baad (Surah Kahf, durood) aur Juma ko Zuhr se 1.5 ghanta pehle', en:'Thursday after Maghrib (Surah al-Kahf, salawat) and Friday 1.5 hours before Zuhr'}), xSw('xJumaRem', state.juma.remind))}
      ${xRow(L({rur:'Juma ko Home par checklist', en:'Friday checklist on Home'}), L({rur:'Ghusl, khushbu, Surah Kahf, durood', en:'Ghusl, perfume, Surah al-Kahf, salawat'}), xSw('xJumaCard', state.juma.card !== false))}
    </div>`;
  box.querySelectorAll('[data-pre]').forEach(s=>{ s.onchange = async ()=>{
    state.preAzan[s.dataset.pre] = +s.value; saveState();
    if(+s.value && 'Notification' in window && Notification.permission === 'default'){ try{ await Notification.requestPermission(); }catch(e){} }
    xResched();
  }; });
  box.querySelector('#xJumaRem').onclick = e=>{ state.juma.remind = !state.juma.remind; saveState(); e.currentTarget.classList.toggle('on', state.juma.remind); xResched(); };
  box.querySelector('#xJumaCard').onclick = e=>{ state.juma.card = state.juma.card === false; saveState(); e.currentTarget.classList.toggle('on', state.juma.card); renderHome(); };
}

/* ------------------------------------------------------------
   6. Juma checklist (Home, Fridays)
   ------------------------------------------------------------ */
const JUMA_LIST = [
  { id:'ghusl', ic:'🚿', t:{rur:'Ghusl karein', en:'Take a ghusl'}, s:'Sahih Bukhari, Sahih Muslim' },
  { id:'kapde', ic:'👕', t:{rur:'Saaf kapde, khushbu aur miswak', en:'Clean clothes, perfume and miswak'}, s:'Sahih Bukhari' },
  { id:'khutba', ic:'🤫', t:{rur:'Khutba khamoshi se sunein', en:'Listen to the khutbah in silence'}, s:'Sahih Bukhari, Sahih Muslim' },
  { id:'kahf', ic:'📖', t:{rur:'Surah Kahf padhein', en:'Recite Surah al-Kahf'}, s:L({rur:'Mustadrak Hakim, Bayhaqi (kai muhaddisin ne sahih kaha)', en:'Mustadrak al-Hakim, al-Bayhaqi (graded sahih by several scholars)'}) },
  { id:'durood', ic:'💚', t:{rur:'Kasrat se durood padhein', en:'Send abundant salawat'}, s:'Sunan Abu Dawood, Sunan an-Nasa\u2019i' },
  { id:'jaldi', ic:'🚶', t:{rur:'Masjid jaldi pahunchein', en:'Reach the masjid early'}, s:'Sahih Bukhari, Sahih Muslim' },
  { id:'dua', ic:'🤲', t:{rur:'Dua ki khaas ghadi (Asr ke baad akhri waqt)', en:'The special hour of dua (last hour after Asr)'}, s:L({rur:'Bukhari, Muslim mein ghadi ka zikr; waqt par ulema ki raaye mukhtalif hai', en:'The hour is in Bukhari and Muslim; scholars differ on its exact time'}) },
];
function renderJumaBar(viewDate, isToday){
  const old = document.getElementById('jumaBar'); if(old) old.remove();
  xState();
  if(!isToday || viewDate.getDay() !== 5 || state.juma.card === false) return;
  const dk = dayKey(viewDate), done = state.juma.done[dk] || [];
  const bar = document.createElement('div'); bar.id = 'jumaBar'; bar.className = 'x-bar juma-bar home-card' + (window.__jumaOpen ? ' hc-open' : '');
  const open = !!window.__jumaOpen;
  bar.innerHTML = `<div class="xb-head"><b>🕌 ${L({rur:'Juma ki Sunnat', en:'Sunnahs of Jumu\u2019ah'})} · ${done.length}/${JUMA_LIST.length}</b><span><button type="button" class="xb-tog hc-tog" aria-expanded="${open}" aria-label="${open ? L({rur:'Band karein', en:'Collapse'}) : L({rur:'Kholein', en:'Expand'})}"><span class="hc-chev" aria-hidden="true"></span></button><button type="button" class="xb-x hero-x" aria-label="${L({rur:'Aaj ke liye chhupayein', en:'Hide for today'})}">✕</button></span></div>`
    + (open ? `<div class="xb-list">${JUMA_LIST.map(it=>`<label class="xb-item"><input type="checkbox" data-j="${it.id}" ${done.includes(it.id) ? 'checked' : ''}><span>${it.ic} ${L(it.t)}<small>${it.s}</small></span></label>`).join('')}
      <div class="xb-acts"><button type="button" class="xb-kahf">📖 ${L({rur:'Surah Kahf kholein', en:'Open Surah al-Kahf'})}</button></div></div>` : '');
  homeCardSwipe(bar, ()=>{ state.juma.done[dk] = (state.juma.done[dk] || []).concat('_hide'); saveState(); });
  bar.onclick = e=>{
    if(bar.__swiped && performance.now() - bar.__swiped < 350) return;
    if(e.target.closest('.xb-x')){ e.stopPropagation(); bar.__hcHide(1); return; }
    if(e.target.closest('.xb-tog') || (!e.target.closest('button') && (e.target.closest('.xb-head') || !open))){ window.__jumaOpen = !window.__jumaOpen; renderJumaBar(viewDate, isToday); return; }
    if(e.target.closest('.xb-kahf')){ try{ openOverlay(()=> renderQuranReader(QURAN_SURAHS[17].page)); }catch(err){} return; }
  };
  bar.onchange = e=>{
    const id = e.target.dataset && e.target.dataset.j; if(!id) return;
    const cur = new Set(state.juma.done[dk] || []); e.target.checked ? cur.add(id) : cur.delete(id);
    state.juma.done[dk] = [...cur]; saveState();
    const b = bar.querySelector('.xb-head b'); if(b) b.textContent = `🕌 ${L({rur:'Juma ki Sunnat', en:'Sunnahs of Jumu\u2019ah'})} · ${[...cur].filter(x=>x !== '_hide').length}/${JUMA_LIST.length}`;
    if(e.target.checked) buzz(10);
  };
  if((state.juma.done[dk] || []).includes('_hide')) return;
  placeHomeCard(bar);
}

/* ------------------------------------------------------------
   12. Safar (musafir) mode
   ------------------------------------------------------------ */
/* Two ways:
   Manual: an ON/OFF switch, or (optional) from-to dates when it turns on and off by itself.
   Automatic: GPS. Farther than the safar distance (Hanafi ~78 km) from "ghar" turns it on; back home turns it off. */
const ymd = d=> d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
function safarAuto(){ return !!(state.safar && state.safar.mode === 'auto'); }
function safarDated(){ const s = state.safar; return !!(s && s.mode !== 'auto' && s.dated); }
function safarOn(){
  const s = state.safar; if(!s) return false;
  if(s.mode === 'auto') return !!s.autoOn;
  if(s.dated){ const t = ymd(new Date()); return !!(s.from && s.to && s.from <= s.to && t >= s.from && t <= s.to); }
  return !!s.on;
}
function safarDateLbl(k){ if(!k) return '--'; const [y, m, d] = k.split('-').map(Number); return d + ' ' + MON[m - 1].slice(0, 3) + (y !== new Date().getFullYear() ? ' ' + y : ''); }
function safarToggle(force){
  xState();
  const s = state.safar;
  s.mode = 'manual'; s.dated = false;
  s.on = force === undefined ? !s.on : !!force;
  s.since = s.on ? Date.now() : 0;
  saveState();
  if(s.on) showToast(L({rur:'Safar mode on: Zuhr, Asr, Isha 2 rakaat (qasr)', en:'Travel mode on: Zuhr, Asr, Isha are 2 rak\u2019ahs (qasr)'}), '🧳');
  else showToast(L({rur:'Safar mode band', en:'Travel mode off'}), '🏠');
  renderHome();
}
const kmBetween = (a, b)=> Math.hypot((a.lat - b.lat) * 111, (a.lon - b.lon) * 111 * Math.cos(a.lat * Math.PI / 180));
/* Location while travelling. Manual mode: only when the person taps "Jagah" on Home.
   Automatic: on app open (at most every 20 min) GPS decides on/off and refreshes the prayer times. */
function safarLocate(manual){
  xState(); const s = state.safar;
  if(!navigator.geolocation) return;
  if(!manual && !safarAuto()) return;
  if(!manual && s.lastFix && Date.now() - s.lastFix < 20 * 60000) return;
  const go = ()=> navigator.geolocation.getCurrentPosition(pos=>{
    const here = { lat:pos.coords.latitude, lon:pos.coords.longitude }, old = state.location || {};
    s.lastFix = Date.now();
    const wasOn = safarOn();
    if(safarAuto() && s.home){
      s.lastKm = Math.round(kmBetween(here, s.home));
      s.autoOn = s.lastKm >= (+s.km || 78);
    }
    const nowOn = safarOn();
    const moved = old.lat === undefined ? 999 : kmBetween(here, old);
    if(nowOn && (moved > 5 || manual)){
      state.location = { name:L({rur:'Safar: maujooda jagah', en:'Travel: current location'}), lat:here.lat, lon:here.lon, source:'gps', tz:deviceTZ() };
      if(moved > 5) showToast(L({rur:'Nayi jagah ke hisaab se waqt badal diye', en:'Times updated for your new location'}), '📍');
    } else if(!nowOn && wasOn && safarAuto() && s.home){
      state.location = Object.assign({}, s.home);   /* back home: the home city again */
    }
    saveState();
    if(nowOn !== wasOn){ showToast(nowOn ? L({rur:'Ghar se door: Safar mode khud on', en:'Away from home: travel mode on'}) : L({rur:'Ghar wapas: Safar mode khud band', en:'Back home: travel mode off'}), nowOn ? '🧳' : '🏠'); }
    renderHome(); try{ renderCalendar(); }catch(e){} xResched();
    if(document.getElementById('xSafarMan')) renderSafarScreen();
  }, ()=>{ if(manual) showToast(L({rur:'Location nahi mil saki', en:'Could not get the location'}), '📍'); }, { timeout:12000, maximumAge:10 * 60000 });
  if(manual || !navigator.permissions) return go();
  navigator.permissions.query({ name:'geolocation' }).then(r=>{ if(r.state === 'granted') go(); }).catch(()=>{});
}
document.addEventListener('visibilitychange', ()=>{ if(!document.hidden) safarLocate(false); });
setTimeout(()=> safarLocate(false), 4000);
/* Home: a slim Safar strip (same size as the prayer strip) at the very top, above it.
   It glides in 3 s after the app opens; ✕ or a sideways swipe hides it for this visit; ⚙️ (or a tap) opens Safar. */
let safarStripHidden = false, safarStripReady = false;
setTimeout(()=>{ safarStripReady = true; try{ const now = new Date(), v = homeViewDate; renderSafarBar(isSameDay(v, now) || isSameDay(v, operatingDate(now)), true); }catch(e){} }, 3000);
function renderSafarBar(isToday, intro){
  const old = document.getElementById('safarBar'); if(old) old.remove();
  const strip = document.getElementById('safarStrip');
  ['zuhr','asr','isha'].forEach(k=>{
    const row = document.querySelector(`#timesList .time-row[data-key="${k}"] .name`);
    if(row && safarOn() && !row.querySelector('.qasr-chip')) row.insertAdjacentHTML('beforeend', `<span class="qasr-chip" title="${L({rur:'Musafir: is waqt ki 4 rakaat farz ki jagah 2 (qasr)', en:'Traveller: 2 rak\u2019ahs fard instead of 4 (qasr)'})}"><s>4</s> 2 ${L({rur:'farz', en:'fard'})}</span>`);
  });
  const show = safarOn() && isToday && safarStripReady && !safarStripHidden;
  if(!show){ if(strip) strip.remove(); return; }
  const s = state.safar;
  const extra = safarDated() ? ` · ${safarDateLbl(s.to)} ${L({rur:'tak', en:'until'})}` : safarAuto() ? ` · ${L({rur:'ghar se', en:'from home'})} ${s.lastKm || '?'} km` : '';
  const html = `<div class="hero-strip"><span class="hs-ic">🧳</span><span class="hs-main"><b>${L({rur:'Safar mode', en:'Travel mode'})}</b> · ${L({rur:'Zuhr, Asr, Isha 2 rakaat', en:'Zuhr, Asr, Isha 2 rak\u2019ahs'})}${extra}</span><button type="button" class="ss-set" aria-label="${L({rur:'Safar settings', en:'Travel settings'})}">⚙️</button></div><button class="hero-x" type="button" aria-label="${L({rur:'Card band karein', en:'Close card'})}">✕</button>`;
  if(strip){ if(strip.dataset.h !== html){ strip.innerHTML = html; strip.dataset.h = html; } return; }
  const el = document.createElement('div');
  el.id = 'safarStrip'; el.className = 'hero strip safar-strip'; el.innerHTML = html; el.dataset.h = html;
  const tab = document.getElementById('tab-home'), hero = document.getElementById('homeHero');
  if(!tab || !hero) return;
  tab.insertBefore(el, hero);
  const reduced = ()=> document.body.classList.contains('calm') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  if(intro && !reduced()){ el.classList.add('intro'); el.addEventListener('animationend', function f(e){ if(e.animationName === 'heroIntro'){ el.classList.remove('intro'); el.removeEventListener('animationend', f); } }); }
  const hide = dir=>{
    safarStripHidden = true;
    if(reduced()){ el.remove(); return; }
    el.classList.remove('dragging'); el.classList.add('snap');
    el.style.transform = `translateX(${dir * 110}%)`; el.style.opacity = '0';
    setTimeout(()=>{ const h = el.offsetHeight; const a = el.animate ? el.animate([{ height:h + 'px', marginTop:'2px' }, { height:'0px', marginTop:'-8px', paddingTop:0, paddingBottom:0 }], { duration:240, easing:'ease' }) : null; if(a) a.onfinish = ()=> el.remove(); else el.remove(); }, 200);
  };
  el.addEventListener('click', e=>{
    if(e.target.closest('.hero-x')){ e.stopPropagation(); hide(1); return; }
    openOverlay(renderSafarScreen);
  });
  let st = null;
  el.addEventListener('touchstart', e=>{ const t = e.touches[0]; st = { x:t.clientX, y:t.clientY, t:performance.now(), live:false, dx:0 }; }, { passive:true });
  el.addEventListener('touchmove', e=>{
    if(!st) return; const t = e.touches[0], dx = t.clientX - st.x, dy = t.clientY - st.y;
    if(!st.live){ if(Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)){ st = null; return; } if(Math.abs(dx) > 10){ st.live = true; el.classList.add('dragging'); } else return; }
    st.dx = dx; el.style.transform = `translateX(${dx}px)`; el.style.opacity = String(Math.max(0.25, 1 - Math.abs(dx) / 280));
  }, { passive:true });
  const end = ()=>{
    if(!st || !st.live){ st = null; return; }
    const s0 = st; st = null; const v = Math.abs(s0.dx) / Math.max(1, performance.now() - s0.t);
    if(Math.abs(s0.dx) > 90 || (v > 0.55 && Math.abs(s0.dx) > 40)) hide(s0.dx < 0 ? -1 : 1);
    else { el.classList.remove('dragging'); el.classList.add('snap'); el.style.transform = ''; el.style.opacity = ''; setTimeout(()=> el.classList.remove('snap'), 220); }
  };
  el.addEventListener('touchend', end); el.addEventListener('touchcancel', end);
}
function renderSafarScreen(){
  xState();
  const s = state.safar, auto = safarAuto(), on = safarOn(), today = ymd(new Date());
  document.getElementById('detailTitle').textContent = L({rur:'Safar (Musafir) Mode', en:'Travel (Musafir) Mode'});
  let dateNote = '';
  if(s.dated){
    if(!s.from || !s.to) dateNote = L({rur:'Safar shuru aur khatam hone ki tareekh chunein.', en:'Choose the start and end dates of the trip.'});
    else if(s.from > s.to) dateNote = '⚠️ ' + L({rur:'"Tak" wali tareekh "Se" ke baad honi chahiye.', en:'The "To" date must be after the "From" date.'});
    else if(today < s.from) dateNote = '⏳ ' + L({rur:`${safarDateLbl(s.from)} ko khud on hoga aur ${safarDateLbl(s.to)} ke baad khud band.`, en:`Turns on by itself on ${safarDateLbl(s.from)} and off after ${safarDateLbl(s.to)}.`});
    else if(today > s.to) dateNote = '✅ ' + L({rur:'Yeh safar khatam ho chuka. Naye safar ki tareekh chunein.', en:'This trip has ended. Choose dates for a new one.'});
    else dateNote = '🧳 ' + L({rur:`Abhi on hai, ${safarDateLbl(s.to)} ke baad khud band ho jayega.`, en:`On now; turns off by itself after ${safarDateLbl(s.to)}.`});
  }
  const manualHtml = `
    <div class="ramzan-card x-safar-sw ${on ? 'on' : ''}" style="margin:0 0 12px;">
      <div class="roza-toggle" style="padding:4px 0;"><span><span style="font-size:24px; vertical-align:middle;">🧳</span> <b style="font-size:15px;">${L({rur:'Safar mode', en:'Travel mode'})}</b><span style="display:block; font-size:11.5px; color:var(--sub); margin-top:3px;">${on ? L({rur:'ON hai: Zuhr, Asr, Isha 2 rakaat', en:'ON: Zuhr, Asr, Isha are 2 rak\u2019ahs'}) : L({rur:'OFF hai', en:'OFF'})}</span></span>${xSw('xSafarSw', s.dated ? on : !!s.on)}</div>
      ${s.dated ? `<div style="font-size:11px; color:var(--sub); margin-top:4px;">${L({rur:'Tareekhein lagi hain, isliye yeh unke hisaab se khud on/off hota hai. Switch dabane par tareekhein hat jayengi.', en:'Dates are set, so this follows them. Using the switch removes the dates.'})}</div>` : ''}
    </div>
    <div class="ramzan-card" style="margin:0 0 14px;">
      ${xRow('📅 ' + L({rur:'Tareekh se on/off (optional)', en:'On/off by dates (optional)'}), L({rur:'Safar ke din chunein; pehle din khud on, aakhri din ke baad khud band', en:'Pick the trip days; on by itself on the first day, off after the last'}), xSw('xSafarDated', !!s.dated))}
      ${s.dated ? `<div class="x-sil-sel x-dates" style="margin-top:6px;"><label>${L({rur:'Se', en:'From'})}<input type="date" id="xSafarFrom" value="${s.from || ''}"></label><label>${L({rur:'Tak', en:'To'})}<input type="date" id="xSafarTo" value="${s.to || ''}" min="${s.from || ''}"></label></div>
      <div class="x-tip">${dateNote}</div>` : ''}
    </div>`;
  const homeName = s.home ? s.home.name : '';
  const autoHtml = `
    <div class="ramzan-card ${on ? 'x-safar-sw on' : ''}" style="margin:0 0 12px;">
      <div class="stats-row"><span>🏠 ${L({rur:'Ghar', en:'Home'})}</span><b>${homeName || L({rur:'Chuna nahi', en:'Not set'})}</b></div>
      <button type="button" class="res-btn" id="xSafarHome" style="margin-top:8px;">🏠 ${homeName ? L({rur:'Abhi wali jagah ko ghar banayein', en:'Make the current place home'}) : L({rur:'Abhi wali jagah ko ghar banayein', en:'Set the current place as home'})}</button>
      <div class="stats-row" style="margin-top:8px;"><span>📏 ${L({rur:'Safar ki doori', en:'Travel distance'})}</span><select class="az-select" id="xSafarKm" style="flex:0 0 auto; width:auto;">${[78,80,90,100].map(k=>`<option value="${k}" ${(+s.km || 78) === k ? 'selected' : ''}>${k} km${k === 78 ? ' (Hanafi)' : ''}</option>`).join('')}</select></div>
      <div class="stats-row"><span>📡 ${L({rur:'Pichhli baar ghar se doori', en:'Last distance from home'})}</span><b>${s.lastKm !== undefined ? s.lastKm + ' km' : '--'}</b></div>
      <div class="stats-row"><span>🧳 ${L({rur:'Abhi', en:'Now'})}</span><b>${on ? L({rur:'Safar mode ON', en:'Travel mode ON'}) : L({rur:'OFF (ghar ke paas)', en:'OFF (near home)'})}</b></div>
      <button type="button" class="res-btn" id="xSafarCheck" style="margin-top:8px;">📡 ${L({rur:'Abhi GPS se check karein', en:'Check with GPS now'})}</button>
      <div style="font-size:11px; color:var(--sub); margin-top:6px; line-height:1.5;">${L({rur:'App khulte hi (20 minute mein ek baar) GPS se ghar se doori dekhi jati hai: tay ki hui doori se zyada ho to Safar mode khud on, aur namaz ke waqt nayi jagah ke hisaab se; ghar lautne par khud band. Yeh sirf andaza hai; asal hukm safar ki niyyat aur rukne ke dinon par hai.', en:'When the app opens (once every 20 minutes) GPS checks the distance from home: beyond the set distance travel mode turns on and times follow your location; back home it turns off. This is only an estimate; the ruling depends on your intention and days of stay.'})}</div>
    </div>`;
  document.getElementById('detailBody').innerHTML = `
    <div class="cal-toggle" style="padding:0 0 12px;">
      <button id="xSafarMan" class="${auto ? '' : 'active'}">✋ ${L({rur:'Manual', en:'Manual'})}</button>
      <button id="xSafarAuto" class="${auto ? 'active' : ''}">📡 ${L({rur:'Automatic (GPS)', en:'Automatic (GPS)'})}</button>
    </div>
    ${auto ? autoHtml : manualHtml}
    <div class="ramzan-card" style="margin:0 0 14px;">
      <div class="cal-detail-row-title" style="font-size:12.5px; color:var(--sub); margin-bottom:8px;">${L({rur:'Musafir ki namaz (Hanafi)', en:'The traveller\u2019s prayer (Hanafi)'})}</div>
      <div class="stats-row"><span>Zuhr, Asr, Isha</span><b>${L({rur:'2 rakaat farz', en:'2 rak\u2019ahs fard'})}</b></div>
      <div class="stats-row"><span>Fajr / Maghrib / Witr</span><b>2 / 3 / 3</b></div>
      <div style="font-size:11.5px; color:var(--sub); margin-top:8px; line-height:1.5;">${L({rur:'Hanafi mein takreeban 77-78 km ya zyada ke safar ki niyyat par, apni basti se nikalte hi qasr shuru hota hai; jahan 15 din ya zyada rukne ki niyyat ho wahan muqeem ho jate hain. Doosre madhab mein tafseel alag hai, apne ulema se mashwara karein.', en:'In Hanafi fiqh qasr starts once you leave your town with the intention of travelling about 77-78 km or more; intending to stay 15 days or more in a place makes you a resident there. Other schools differ in detail; consult your ulema.'})}</div>
      <button type="button" class="res-btn" id="xSafarGuide" style="margin-top:10px;">🕌 ${L({rur:'Poora Safar ki Namaz guide', en:'Full guide: prayer while travelling'})}</button>
    </div>`;
  const b = document.getElementById('detailBody');
  const after = (wasOn)=>{ saveState(); const now = safarOn(); if(now !== wasOn) showToast(now ? L({rur:'Safar mode on: Zuhr, Asr, Isha 2 rakaat (qasr)', en:'Travel mode on: Zuhr, Asr, Isha are 2 rak\u2019ahs (qasr)'}) : L({rur:'Safar mode band', en:'Travel mode off'}), now ? '🧳' : '🏠'); renderHome(); renderSafarScreen(); };
  b.querySelector('#xSafarMan').onclick = ()=>{ if(!safarAuto()) return; const w = safarOn(); s.mode = 'manual'; if(w && s.home && s.autoOn) state.location = Object.assign({}, s.home); s.autoOn = false; after(w); };
  b.querySelector('#xSafarAuto').onclick = ()=>{ if(safarAuto()) return; const w = safarOn(); s.mode = 'auto'; if(!s.home && state.location) s.home = Object.assign({}, state.location); s.km = s.km || 78; after(w); safarLocate(true); };
  const sw = b.querySelector('#xSafarSw'); if(sw) sw.onclick = ()=>{ const w = safarOn(); s.dated = false; s.on = !w; after(w); };
  const dt = b.querySelector('#xSafarDated'); if(dt) dt.onclick = ()=>{ const w = safarOn(); s.dated = !s.dated; if(s.dated && !s.from){ s.from = today; } after(w); };
  const fr = b.querySelector('#xSafarFrom'), to = b.querySelector('#xSafarTo');
  if(fr) fr.onchange = ()=>{ const w = safarOn(); s.from = fr.value; if(s.to && s.from && s.to < s.from) s.to = s.from; after(w); };
  if(to) to.onchange = ()=>{ const w = safarOn(); s.to = to.value; after(w); };
  const hm = b.querySelector('#xSafarHome'); if(hm) hm.onclick = ()=>{
    if(!navigator.geolocation){ s.home = Object.assign({}, state.location); saveState(); renderSafarScreen(); return; }
    navigator.geolocation.getCurrentPosition(pos=>{ s.home = { name:L({rur:'Ghar', en:'Home'}) + ' (GPS)', lat:pos.coords.latitude, lon:pos.coords.longitude, source:'gps', tz:deviceTZ() }; s.autoOn = false; s.lastKm = 0; saveState(); showToast(L({rur:'Yeh jagah ghar ban gayi', en:'This place is now home'}), '🏠'); renderHome(); renderSafarScreen(); },
      ()=> showToast(L({rur:'Location nahi mil saki', en:'Could not get the location'}), '📍'), { timeout:12000 });
  };
  const km = b.querySelector('#xSafarKm'); if(km) km.onchange = ()=>{ s.km = +km.value; if(s.lastKm !== undefined) s.autoOn = s.lastKm >= s.km; after(safarOn()); };
  const ck = b.querySelector('#xSafarCheck'); if(ck) ck.onclick = ()=> safarLocate(true);
  b.querySelector('#xSafarGuide').onclick = ()=>{ const g = IBADAT_GUIDES.find(x=>x.id === 'qasr'); if(g) openIbadatDetail(g); };
}

/* ------------------------------------------------------------
   10a. Namaz ke baad ke azkaar (opt-in): shows after a Farz is marked "Padh li" today
   ------------------------------------------------------------ */
const AFTER_SALAH = [
  { id:'istighfar', ar:'أَسْتَغْفِرُ ٱللَّٰهَ', t:{rur:'Astaghfirullah (3 baar)', en:'Astaghfirullah (3 times)'}, s:'Sahih Muslim' },
  { id:'salam', ar:'ٱللَّٰهُمَّ أَنْتَ ٱلسَّلَامُ وَمِنْكَ ٱلسَّلَامُ تَبَارَكْتَ يَا ذَا ٱلْجَلَالِ وَٱلْإِكْرَامِ', t:{rur:'Allahumma antas-salam... (1 baar)', en:'Allahumma antas-salam... (once)'}, s:'Sahih Muslim' },
  { id:'subhan', ar:'سُبْحَانَ ٱللَّٰهِ', t:{rur:'SubhanAllah (33 baar)', en:'SubhanAllah (33 times)'}, s:'Sahih Muslim' },
  { id:'hamd', ar:'ٱلْحَمْدُ لِلَّٰهِ', t:{rur:'Alhamdulillah (33 baar)', en:'Alhamdulillah (33 times)'}, s:'Sahih Muslim' },
  { id:'takbir', ar:'ٱللَّٰهُ أَكْبَرُ', t:{rur:'Allahu Akbar (34 baar, ya 33 aur phir "La ilaha illallahu wahdahu...")', en:'Allahu Akbar (34 times, or 33 then "La ilaha illallahu wahdahu...")'}, s:'Sahih Muslim' },
  { id:'kursi', ar:'آيَةُ ٱلْكُرْسِيِّ', t:{rur:'Ayat-ul-Kursi (1 baar)', en:'Ayat al-Kursi (once)'}, s:L({rur:'Nasa\u2019i (Sunan al-Kubra); kuch muhaddisin ne sahih kaha', en:'an-Nasa\u2019i (Sunan al-Kubra); graded sahih by some scholars'}) },
];
function openAfterSalah(date, key){
  xState();
  const dk = dayKey(date), sk = dk + '_' + key;
  const done = new Set(state.afterSalah[sk] || []);
  let sh = document.getElementById('afterSalahSheet'); if(sh) sh.remove();
  sh = document.createElement('div'); sh.id = 'afterSalahSheet'; sh.className = 'x-sheet'; sh.setAttribute('role', 'dialog');
  sh.innerHTML = `<div class="x-sheet-card"><div class="x-sheet-head"><b>📿 ${xLabel(key)} ${L({rur:'ke baad ke azkaar', en:'after-prayer adhkar'})}</b><button type="button" class="x-sheet-x" aria-label="${L({rur:'Band karein', en:'Close'})}">✕</button></div>
    ${AFTER_SALAH.map(it=>`<label class="xb-item"><input type="checkbox" data-a="${it.id}" ${done.has(it.id) ? 'checked' : ''}><span>${L(it.t)}<span class="x-ar">${it.ar}</span><small>${it.s}</small></span></label>`).join('')}
    <div class="xb-acts"><button type="button" class="xb-count">📿 ${L({rur:'Tasbeeh counter kholein', en:'Open the tasbeeh counter'})}</button><button type="button" class="xb-done">${L({rur:'Ho gaya', en:'Done'})}</button></div></div>`;
  document.body.appendChild(sh);
  requestAnimationFrame(()=> sh.classList.add('open'));
  const close = ()=>{ sh.classList.remove('open'); setTimeout(()=> sh.remove(), 220); };
  sh.onclick = e=>{
    if(e.target === sh || e.target.closest('.x-sheet-x') || e.target.closest('.xb-done')) return close();
    if(e.target.closest('.xb-count')){ close(); try{ openOverlay(renderTasbeeh); }catch(err){} }
  };
  sh.onchange = e=>{ const id = e.target.dataset && e.target.dataset.a; if(!id) return; e.target.checked ? done.add(id) : done.delete(id); state.afterSalah[sk] = [...done]; saveState(); if(e.target.checked) buzz(10); };
}
const _xCycle = cycleStatus;
cycleStatus = function(d, prayer){
  const r = _xCycle.apply(this, arguments);
  try{
    xState();
    if(state.extras.afterSalah && FIVE.includes(prayer) && getStatus(d, prayer) === 'green' && isSameDay(d, operatingDate(new Date()))) setTimeout(()=> openAfterSalah(d, prayer), 380);
  }catch(e){}
  return r;
};

/* ------------------------------------------------------------
   Home: add the Juma and Safar bars after every render
   ------------------------------------------------------------ */
const _xRenderHome = renderHome;
renderHome = function(){
  const r = _xRenderHome.apply(this, arguments);
  try{
    const now = new Date(), v = homeViewDate, isToday = isSameDay(v, now) || isSameDay(v, operatingDate(now));
    renderJumaBar(v, isToday); renderSafarBar(isToday);
  }catch(e){ console.warn('home extras', e); }
  return r;
};

/* ------------------------------------------------------------
   7. Maahana report: a heatmap of the month inside Safar-e-Taraqqi
   ------------------------------------------------------------ */
const _xRenderStats = renderStats;
renderStats = function(){
  const r = _xRenderStats.apply(this, arguments);
  try{ xStatsHeatmap(); }catch(e){ console.warn('heatmap', e); }
  return r;
};
function xStatsHeatmap(){
  if(typeof statsRange !== 'undefined' && statsRange !== 'month') return;
  const { days } = getStatsPeriod(); if(!days || !days.length) return;
  const today = new Date(); today.setHours(0,0,0,0);
  const cells = days.map(d=>{
    if(d > today) return { d, n:-1 };
    let n = 0, any = false; FIVE.forEach(p=>{ const s = getStatus(d, p); if(s) any = true; if(s === 'green') n++; });
    return { d, n, any };
  });
  const lead = (days[0].getDay() + 7) % 7;
  const past = cells.filter(c=>c.n >= 0), marked = past.filter(c=>c.any);
  /* one gentle, useful line: the prayer missed most this month */
  const miss = {}; FIVE.forEach(p=> miss[p] = 0);
  past.forEach(c=> FIVE.forEach(p=>{ const s = getStatus(c.d, p); if(s && s !== 'green') miss[p]++; }));
  const worst = FIVE.slice().sort((a, b)=> miss[b] - miss[a])[0];
  const tip = !marked.length ? L({rur:'Is mahine abhi koi namaz mark nahi hui. Home par har namaz ke saamne tap karke mark karein.', en:'Nothing marked this month yet. Tap each prayer on Home to mark it.'})
    : miss[worst] >= 2 ? `${xIcon(worst)} ${L({rur:`${xLabel(worst)} sabse zyada chhooti ya qaza hui (${miss[worst]} baar). Iske liye "Azaan se pehle yaad-dahani" laga kar dekhein.`, en:`${xLabel(worst)} was missed or late most often (${miss[worst]} times). Try a reminder before its Azaan.`})}`
    : L({rur:'MashaAllah, is mahine namaz ki pabandi achhi rahi. Isi tarah jaari rakhein.', en:'MashaAllah, a steady month of prayer. Keep it up.'});
  const html = `<div class="ramzan-card x-heat-card" style="margin:0 0 14px;">
    <div class="cal-detail-row-title" style="font-size:12.5px; color:var(--sub); margin-bottom:10px;">🗓️ ${L({rur:'Mahine ka naqsha (waqt par padhi gayi Farz)', en:'Month map (Fard prayed on time)'})}</div>
    <div class="x-heat">${['S','M','T','W','T','F','S'].map(x=>`<i class="x-hd">${x}</i>`).join('')}${'<i></i>'.repeat(lead)}${cells.map(c=>`<i class="x-hc ${c.n < 0 ? 'fut' : c.any ? 'l' + c.n : 'none'}" title="${c.d.getDate()}: ${c.n < 0 ? '' : c.n + '/5'}">${c.d.getDate()}</i>`).join('')}</div>
    <div class="x-heat-key"><span>0</span><i class="x-hc l0"></i><i class="x-hc l2"></i><i class="x-hc l4"></i><i class="x-hc l5"></i><span>5</span></div>
    <div class="x-tip">${tip}</div>
    ${miss[worst] >= 2 && !(+state.preAzan[worst]) ? `<button type="button" class="res-btn" id="xHeatRem">⏳ ${L({rur:`${xLabel(worst)} se 15 min pehle yaad dilayein`, en:`Remind me 15 min before ${xLabel(worst)}`})}</button>` : ''}
  </div>`;
  const hdr = document.getElementById('statsNext'); const anchor = hdr && hdr.closest('.cal-header');
  if(!anchor) return;
  anchor.insertAdjacentHTML('afterend', html);
  const b = document.getElementById('xHeatRem');
  if(b) b.onclick = async ()=>{ xState(); state.preAzan[worst] = 15; saveState(); if('Notification' in window && Notification.permission === 'default'){ try{ await Notification.requestPermission(); }catch(e){} } xResched(); b.remove(); showToast(L({rur:'Yaad-dahani lag gayi', en:'Reminder set'}), '⏳'); };
}

/* ------------------------------------------------------------
   8. Hifz tracker
   ------------------------------------------------------------ */
let hifzFilter = 'all', hifzQ = '', hifzDesc = true;
function hifzGet(n){ xState(); return state.hifz[n] || null; }
function hifzSet(n, s){
  xState();
  if(!s) delete state.hifz[n];
  else state.hifz[n] = Object.assign({}, state.hifz[n] || {}, { s, at: (state.hifz[n] && state.hifz[n].s === s && state.hifz[n].at) || Date.now() }, s === 2 && !(state.hifz[n] && state.hifz[n].r) ? { r: dayKey(new Date()) } : {});
  saveState();
}
function hifzAyat(n){ try{ return QA_COUNTS[n - 1]; }catch(e){ return 0; } }
function hifzDaysSince(k){ if(!k) return 9999; const [y, m, d] = k.split('-').map(Number); return Math.round((new Date().setHours(12,0,0,0) - new Date(y, m - 1, d, 12).getTime()) / 86400000); }
function hifzToday(){
  const known = QURAN_SURAHS.filter(s=> (hifzGet(s.n) || {}).s === 2);
  return known.filter(s=> hifzDaysSince(hifzGet(s.n).r) >= 1).sort((a, b)=> hifzDaysSince(hifzGet(b.n).r) - hifzDaysSince(hifzGet(a.n).r)).slice(0, 3);
}
function renderHifz(){
  xState();
  document.getElementById('detailTitle').textContent = L({rur:'Hifz Tracker', en:'Hifz Tracker'});
  const S = QURAN_SURAHS;
  const known = S.filter(s=> (hifzGet(s.n) || {}).s === 2), learning = S.filter(s=> (hifzGet(s.n) || {}).s === 1);
  const ayat = known.reduce((a, s)=> a + hifzAyat(s.n), 0);
  const due = hifzToday();
  const revisedToday = known.filter(s=> hifzGet(s.n).r === dayKey(new Date())).length;
  const norm = s=> String(s).toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]/g, ''), q = norm(hifzQ);
  let list = S.filter(s=>{ const st = (hifzGet(s.n) || {}).s || 0; return (hifzFilter === 'all' || (hifzFilter === 'known' && st === 2) || (hifzFilter === 'learning' && st === 1) || (hifzFilter === 'new' && !st)) && (!q || norm(s.name).includes(q) || String(s.n) === q || norm(s.ar).includes(q)); });
  if(hifzDesc) list = list.slice().reverse();
  const stLbl = st=> st === 2 ? L({rur:'Yaad hai', en:'Memorised'}) : st === 1 ? L({rur:'Yaad ho rahi', en:'Learning'}) : L({rur:'Baaki', en:'Not yet'});
  document.getElementById('detailBody').innerHTML = `
    <div class="ramzan-card hifz-sum" style="margin:0 0 12px;">
      <div><b>${known.length}</b><span>${L({rur:'Surah yaad', en:'Surahs memorised'})}</span></div>
      <div><b>${learning.length}</b><span>${L({rur:'Yaad ho rahi', en:'Learning'})}</span></div>
      <div><b>${ayat}</b><span>${L({rur:'Ayat yaad', en:'Ayahs memorised'})}</span></div>
    </div>
    <div class="ramzan-card" style="margin:0 0 12px;">
      <div class="cal-detail-row-title" style="font-size:12.5px; color:var(--sub); margin-bottom:8px;">🔁 ${L({rur:'Aaj ka dohraana', en:'Today\u2019s revision'})}${revisedToday ? ` · ✅ ${revisedToday}` : ''}</div>
      ${!known.length ? `<div style="font-size:12.5px; color:var(--sub);">${L({rur:'Jo surah yaad hai use neeche list mein "Yaad hai" mark karein. Phir yahan roz 3 surah dohraane ke liye aayengi, sabse purani dohraayi hui pehle.', en:'Mark the surahs you know as "Memorised" below. Each day up to 3 of them show here, the longest-unrevised first.'})}</div>`
        : !due.length ? `<div style="font-size:12.5px;">🌟 ${L({rur:'Aaj ke liye sab dohra liya. MashaAllah!', en:'All revised for today. MashaAllah!'})}</div>`
        : due.map(s=>`<div class="hifz-due"><span><b>${s.n}. ${s.name}</b><small>${hifzDaysSince(hifzGet(s.n).r) >= 9999 ? L({rur:'Abhi tak nahi dohraayi', en:'Not revised yet'}) : hifzDaysSince(hifzGet(s.n).r) + ' ' + L({rur:'din pehle dohraayi', en:'days since revision'})}</small></span><span class="hifz-acts"><button type="button" data-hl="${s.n}" title="${L({rur:'Sunein', en:'Listen'})}">🎧</button><button type="button" data-hr="${s.n}" class="ok">✓ ${L({rur:'Dohra li', en:'Revised'})}</button></span></div>`).join('')}
    </div>
    <div class="cal-toggle hifz-filt" style="padding:0 0 8px;">${[['all', L({rur:'Sabhi', en:'All'})], ['known', L({rur:'Yaad hai', en:'Memorised'})], ['learning', L({rur:'Yaad ho rahi', en:'Learning'})], ['new', L({rur:'Baaki', en:'Not yet'})]].map(([k, l])=>`<button data-hf="${k}" class="${hifzFilter === k ? 'active' : ''}">${l}</button>`).join('')}</div>
    <div class="set-search" style="display:flex; gap:8px;"><input id="hifzQ" type="search" autocomplete="off" value="${hifzQ.replace(/"/g, '&quot;')}" placeholder="${L({rur:'Surah dhoondhiye...', en:'Search surah...'})}"><button type="button" id="hifzSort" class="act-btn hifz-sort" title="${L({rur:'Tarteeb badlein', en:'Change order'})}">${hifzDesc ? '114→1' : '1→114'}</button></div>
    <div class="hifz-list">${list.map(s=>{ const st = (hifzGet(s.n) || {}).s || 0; return `<div class="hifz-row st${st}">
      <button type="button" class="hifz-st" data-hs="${s.n}" aria-label="${stLbl(st)}">${st === 2 ? '●' : st === 1 ? '◐' : '○'}</button>
      <span class="hifz-name"><b>${s.n}. ${s.name}</b><small>${hifzAyat(s.n)} ${L({rur:'ayat', en:'ayahs'})} · ${stLbl(st)}</small></span>
      <span class="hifz-ar">${s.ar}</span>
      <span class="hifz-acts"><button type="button" data-hl="${s.n}" title="${L({rur:'Sunein (har ayat 3 baar)', en:'Listen (each ayah 3 times)'})}">🎧</button><button type="button" data-ho="${s.n}" title="${L({rur:'Padhein', en:'Read'})}">📖</button></span>
    </div>`; }).join('') || `<div class="empty-state">${L({rur:'Koi surah nahi mili.', en:'No surah found.'})}</div>`}</div>
    <div class="backup-note">${L({rur:'○ Baaki → ◐ Yaad ho rahi → ● Yaad hai: gol nishaan par tap karke badlein. 🎧 har ayat 3 baar sunata hai, yaad karne ke liye.', en:'○ Not yet → ◐ Learning → ● Memorised: tap the circle to change. 🎧 plays each ayah 3 times for memorising.'})}</div>`;
  const body = document.getElementById('detailBody');
  body.querySelectorAll('[data-hf]').forEach(b=> b.onclick = ()=>{ hifzFilter = b.dataset.hf; renderHifz(); });
  const qi = body.querySelector('#hifzQ'); qi.oninput = ()=>{ hifzQ = qi.value; const pos = qi.selectionStart; renderHifz(); const n = document.getElementById('hifzQ'); n.focus(); try{ n.setSelectionRange(pos, pos); }catch(e){} };
  body.querySelector('#hifzSort').onclick = ()=>{ hifzDesc = !hifzDesc; renderHifz(); };
  body.querySelectorAll('[data-hs]').forEach(b=> b.onclick = ()=>{ const n = +b.dataset.hs, st = (hifzGet(n) || {}).s || 0; hifzSet(n, (st + 1) % 3); buzz(10); const y = body.scrollTop; renderHifz(); document.getElementById('detailBody').scrollTop = y; });
  body.querySelectorAll('[data-hr]').forEach(b=> b.onclick = ()=>{ const n = +b.dataset.hr; state.hifz[n].r = dayKey(new Date()); saveState(); markLearnDay(); showToast(L({rur:'Dohraana mark ho gaya', en:'Revision marked'}), '✅'); renderHifz(); });
  body.querySelectorAll('[data-hl]').forEach(b=> b.onclick = ()=>{ try{ qa.rep = 3; qa.repCount = 0; qaListenRef('Qur\u2019an ' + b.dataset.hl); showToast(L({rur:'Har ayat 3 baar sunai jayegi', en:'Each ayah will play 3 times'}), '🎧'); }catch(e){ showToast(L({rur:'Audio shuru nahi ho saka', en:'Could not start audio'})); } });
  body.querySelectorAll('[data-ho]').forEach(b=> b.onclick = ()=>{ try{ renderQuranReader(QURAN_SURAHS[+b.dataset.ho - 1].page); }catch(e){} });
}

/* ------------------------------------------------------------
   10c. Hadees quiz (opt-in): built from the app's own HADEES list
   ------------------------------------------------------------ */
const HQ_CAT = 'Hadees Pehchaanein';
const HQ_BOOKS = [[/bukhari/i, 'Bukhari'], [/muslim/i, 'Muslim'], [/tirmi/i, 'Tirmizi'], [/abu ?daw/i, 'Abu Dawood'], [/nasa/i, 'Nasa\u2019i'], [/ibn ?majah/i, 'Ibn Majah'], [/ahmad/i, 'Ahmad'], [/muwatta|imam malik/i, 'Muwatta Malik'], [/hakim/i, 'Hakim'], [/bayhaqi/i, 'Bayhaqi'], [/tabarani/i, 'Tabarani'], [/darimi/i, 'Darimi']];
function hqBooks(src){ const s = String(src || '').replace(/\(.*?\)/g, ''); if(/qur/i.test(s.slice(0, 6))) return []; return HQ_BOOKS.filter(([re])=> re.test(s)).map(([, n])=> n); }
let hqBuilt = false;
function hadithQuizBuild(){
  if(hqBuilt) return; hqBuilt = true;
  const cats = [...new Set(HADEES.map(h=> h.cat))];
  const withBooks = HADEES.map(h=>({ h, b: hqBooks(h.src) })).filter(x=> x.b.length && x.b.length <= 2);
  const lbl = b=> b.join(L({rur:' aur ', en:' and '}));
  HADEES.forEach(h=>{
    const mine = hadeesCats(h), wrong = shuffleArr(cats.filter(c=> !mine.includes(c))).slice(0, 3);
    if(wrong.length < 3) return;
    const opts = shuffleArr([h.cat, ...wrong]);
    const why = `${hTxt(h)} (${L({rur:'Hawala', en:'Source'})}: ${h.src})`;
    QUIZ_BANK.push([`${L({rur:'Yeh hadees kis mauzoo (topic) ki hai?', en:'Which topic is this hadith about?'})}\n\n${hTxt(h)}`, opts, opts.indexOf(h.cat), HQ_CAT, undefined, { u: why, e: why }]);
  });
  withBooks.forEach(x=>{
    const right = lbl(x.b), seen = new Set([right]), wrong = [];
    shuffleArr(withBooks).forEach(y=>{ const l = lbl(y.b); if(wrong.length < 3 && !seen.has(l) && !y.b.some(b=> x.b.includes(b))){ seen.add(l); wrong.push(l); } });
    if(wrong.length < 3) return;
    const opts = shuffleArr([right, ...wrong]);
    const why = `${L({rur:'Hawala', en:'Source'})}: ${x.h.src}`;
    QUIZ_BANK.push([`${L({rur:'Yeh hadees kis kitab mein hai?', en:'Which book is this hadith in?'})}\n\n${hTxt(x.h)}`, opts, opts.indexOf(right), HQ_CAT, undefined, { u: why, e: why }]);
  });
  if(!QUIZ_CATEGORIES.includes(HQ_CAT)) QUIZ_CATEGORIES.push(HQ_CAT);
  QUIZ_CAT_ICON[HQ_CAT] = '📜';
}
function hadithQuizRemove(){
  if(!hqBuilt) return; hqBuilt = false;
  for(let i = QUIZ_BANK.length - 1; i >= 0; i--) if(QUIZ_BANK[i][3] === HQ_CAT) QUIZ_BANK.splice(i, 1);
  const ci = QUIZ_CATEGORIES.indexOf(HQ_CAT); if(ci >= 0) QUIZ_CATEGORIES.splice(ci, 1);
}
queueQuizGen(function hadithQuizGen(){ xState(); if(state.extras.hadithQuiz) hadithQuizBuild(); });

/* ------------------------------------------------------------
   10d. Quiz result: category-wise breakdown (opt-in)
   ------------------------------------------------------------ */
const _xQuizResult = renderQuizResult;
renderQuizResult = function(){
  const qs = quizState;
  const r = _xQuizResult.apply(this, arguments);
  try{
    xState(); if(!state.extras.quizBreakdown || !qs) return r;
    const by = {};
    qs.questions.forEach((q, i)=>{ const c = q[3] || '—'; by[c] = by[c] || [0, 0]; by[c][1]++; if(qs.results && qs.results[i]) by[c][0]++; });
    const keys = Object.keys(by); if(keys.length < 2) return r;
    const html = `<div class="ramzan-card x-break" style="margin:0 0 14px; text-align:left;"><div class="cal-detail-row-title" style="font-size:12.5px; color:var(--sub); margin-bottom:8px;">📊 ${L({rur:'Category ke hisaab se', en:'By category'})}</div>
      ${keys.sort((a, b)=> by[a][0] / by[a][1] - by[b][0] / by[b][1]).map(c=>{ const [ok, n] = by[c], p = Math.round(ok / n * 100); return `<div class="x-br-row"><span>${(QUIZ_CAT_ICON[c] || '•')} ${c}</span><div class="x-br-bar"><i style="width:${p}%; background:${p >= 80 ? 'var(--green)' : p >= 50 ? 'var(--yellow)' : 'var(--red)'}"></i></div><b>${ok}/${n}</b></div>`; }).join('')}</div>`;
    const btn = document.getElementById('quizRetry'); if(btn) btn.insertAdjacentHTML('beforebegin', html);
  }catch(e){}
  return r;
};

/* ------------------------------------------------------------
   Settings: "Extra Features" (all off by default)
   ------------------------------------------------------------ */
function renderExtrasSettings(){
  xState();
  document.getElementById('detailTitle').textContent = L({rur:'Extra Features', en:'Extra Features'});
  const E = state.extras;
  document.getElementById('detailBody').innerHTML = `
    <div class="backup-note" style="margin-top:0;">${L({rur:'Yeh sab shuru mein band hain. Jo chahiye use on karein.', en:'All of these start off. Turn on what you want.'})}</div>
    <div class="ramzan-card" style="margin:0 0 14px;">
      ${xRow('📿 ' + L({rur:'Namaz ke baad ke azkaar', en:'After-prayer adhkar'}), L({rur:'Farz ko "Padh li" mark karte hi chhoti checklist: Astaghfirullah, 33-33-34 tasbeeh, Ayat-ul-Kursi', en:'A short checklist when you mark a Fard as prayed: Astaghfirullah, 33-33-34 tasbih, Ayat al-Kursi'}), xSw('xAfter', E.afterSalah))}
      ${xRow('📖 ' + L({rur:'Roz ki hadees ki notification', en:'Daily hadith notification'}), L({rur:'Roz ek hadees, Yaad-dahaniyan wale waqt par', en:'One hadith a day, at your learning-reminder time'}), xSw('xHadNotif', !!state.notif.hadees))}
      ${xRow('📜 ' + L({rur:'Hadees quiz', en:'Hadith quiz'}), L({rur:'Quiz mein nayi category: hadees kis topic aur kis kitab ki hai', en:'A new quiz category: which topic and which book a hadith is from'}), xSw('xHadQuiz', E.hadithQuiz))}
      ${xRow('📊 ' + L({rur:'Quiz ka category-wise nateeja', en:'Quiz result by category'}), L({rur:'Mix quiz ke baad har category mein kitne sahi', en:'After a mixed quiz, how many were right in each category'}), xSw('xBreak', E.quizBreakdown))}
    </div>`;
  const b = document.getElementById('detailBody');
  b.querySelector('#xAfter').onclick = e=>{ E.afterSalah = !E.afterSalah; saveState(); e.currentTarget.classList.toggle('on', E.afterSalah); };
  b.querySelector('#xBreak').onclick = e=>{ E.quizBreakdown = !E.quizBreakdown; saveState(); e.currentTarget.classList.toggle('on', E.quizBreakdown); };
  b.querySelector('#xHadQuiz').onclick = e=>{ E.hadithQuiz = !E.hadithQuiz; saveState(); e.currentTarget.classList.toggle('on', E.hadithQuiz); if(quizBankReady){ E.hadithQuiz ? hadithQuizBuild() : hadithQuizRemove(); } };
  b.querySelector('#xHadNotif').onclick = async e=>{
    state.notif.hadees = !state.notif.hadees; saveState(); e.currentTarget.classList.toggle('on', state.notif.hadees);
    if(state.notif.hadees && 'Notification' in window && Notification.permission === 'default'){ try{ await Notification.requestPermission(); }catch(err){} }
    xResched();
  };
}

/* ------------------------------------------------------------
   5. Namaz ke waqt phone silent (Android app: SilentMode plugin in native/widget)
   ------------------------------------------------------------ */
function silentPlugin(){ try{ return xIsNative() && Capacitor.Plugins && Capacitor.Plugins.SilentMode || null; }catch(e){ return null; } }
function silentWindows(now){
  xState(); const S = state.silent, out = [];
  if(!S.on) return out;
  let iq = null; try{ iq = iqamahState(); }catch(e){}
  for(let d = 0; d < 14; d++){
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d, 12, 0, 0);
    buildSchedule(day).forEach(p=>{
      if(!FIVE.includes(p.key)) return;
      const c = S.p[p.key]; if(!c || !c.on) return;
      let st;
      if(c.start === 'jamaat'){ const j = iq && iq.on ? jamaatTime(p, day) : null; st = j ? j.getTime() - 2 * 60000 : p.start.getTime() + 10 * 60000; }
      else st = p.start.getTime() + (+c.start || 0) * 60000;
      const dur = (p.key === 'zuhr' && day.getDay() === 5 ? +S.juma || 45 : +c.dur || 20) * 60000;
      if(st + dur > now.getTime()) out.push({ start: Math.max(st, now.getTime() + 5000), end: st + dur });
    });
  }
  return out;
}
let silentSig = '';
async function silentSync(force){
  const P = silentPlugin(); if(!P) return;
  try{
    const w = silentWindows(new Date());
    const sig = state.silent.mode + '|' + w.map(x=> x.start + '-' + x.end).join(',');
    if(!force && sig === silentSig) return;
    if(!w.length) await P.cancelAll(); else await P.schedule({ windows: w, mode: state.silent.mode || 'vibrate' });
    silentSig = sig;
  }catch(e){ console.warn('silent', e); }
}
if(xIsNative()){
  setTimeout(()=> silentSync(), 2500);
  document.addEventListener('visibilitychange', ()=>{ if(!document.hidden) silentSync(); });
  setInterval(()=> silentSync(), 15 * 60000);
}
async function renderSilentSettings(){
  xState();
  const S = state.silent, P = silentPlugin();
  let st = null; if(P){ try{ st = await P.status(); }catch(e){} }
  document.getElementById('detailTitle').textContent = L({rur:'Namaz mein Phone Silent', en:'Silence Phone for Prayer'});
  let iqOn = false; try{ iqOn = iqamahState().on; }catch(e){}
  const startOpts = [['0', L({rur:'Azaan par', en:'At Azaan'})], ...[5,10,15,20,30].map(m=>[String(m), L({rur:`Azaan + ${m} min`, en:`Azaan + ${m} min`})])].concat(iqOn ? [['jamaat', L({rur:'Jamaat − 2 min', en:'Jamaat − 2 min'})]] : []);
  const durOpts = [10,15,20,30,45,60];
  document.getElementById('detailBody').innerHTML = `
    ${!P ? `<div style="font-size:11.5px; line-height:1.5; color:var(--sub); margin:0 0 12px; padding:8px 10px; border-radius:10px; background:color-mix(in srgb, var(--yellow) 12%, var(--card2));">📱 ${L({rur:'Yeh feature sirf Waqt24 Android app mein chalta hai, browser mein phone silent nahi kiya ja sakta. Settings yahan bhi save ho jati hain.', en:'This works only in the Waqt24 Android app; a browser cannot silence the phone. Settings are still saved here.'})}</div>` : ''}
    <div class="ramzan-card" style="margin:0 0 14px;">
      ${xRow(L({rur:'Namaz ke waqt phone silent karein', en:'Silence the phone during prayer'}), L({rur:'Waqt khatam hote hi phone pehle jaisa ho jata hai', en:'The phone goes back to normal afterwards'}), xSw('xSilOn', S.on))}
      ${xRow(L({rur:'Tareeqa', en:'Mode'}), '', `<select class="az-select" id="xSilMode" style="flex:0 0 auto; width:auto;"><option value="vibrate" ${S.mode !== 'silent' ? 'selected' : ''}>${L({rur:'Vibrate', en:'Vibrate'})}</option><option value="silent" ${S.mode === 'silent' ? 'selected' : ''}>${L({rur:'Poora silent', en:'Fully silent'})}</option></select>`)}
      ${S.mode === 'silent' && P && st && !st.dnd ? `<div style="font-size:11.5px; color:var(--sub); margin:4px 0 8px;">${L({rur:'Poora silent karne ke liye "Do Not Disturb" ki ijaazat chahiye. Ijaazat na ho to phone vibrate par jayega.', en:'Fully silent needs "Do Not Disturb" access. Without it the phone switches to vibrate.'})}</div><button type="button" class="res-btn" id="xSilDnd">🔓 ${L({rur:'Ijaazat dein', en:'Grant access'})}</button>` : ''}
    </div>
    ${FIVE.map(k=>{ const c = S.p[k]; return `<div class="ramzan-card x-sil-row" style="margin:0 0 8px;">
      <div class="roza-toggle"><b>${xIcon(k)} ${xLabel(k)}</b>${xSw('xSil_' + k, c.on)}</div>
      <div class="x-sil-sel"><label>${L({rur:'Kab se', en:'From'})}<select class="az-select" data-sils="${k}">${startOpts.map(([v, l])=>`<option value="${v}" ${String(c.start) === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <label>${L({rur:'Kitni der', en:'For'})}<select class="az-select" data-sild="${k}">${durOpts.map(m=>`<option value="${m}" ${+c.dur === m ? 'selected' : ''}>${m} min</option>`).join('')}</select></label></div>
    </div>`; }).join('')}
    <div class="ramzan-card" style="margin:0 0 14px;">${xRow('🕌 ' + L({rur:'Juma (Zuhr) par kitni der', en:'On Friday (Zuhr), for'}), L({rur:'Khutba ki wajah se zyada waqt', en:'Longer because of the khutbah'}), `<select class="az-select" id="xSilJuma" style="flex:0 0 auto; width:auto;">${[30,45,60,75,90].map(m=>`<option value="${m}" ${+S.juma === m ? 'selected' : ''}>${m} min</option>`).join('')}</select>`)}</div>
    <div class="backup-note">${L({rur:'App har baar khulne par agle 14 din ka silent schedule bana deti hai. Phone restart ho to ek baar app khol lein. Agar aap khud beech mein awaaz badal dein to app use waapas nahi badlegi.', en:'Each time the app opens it plans the next 14 days. After a phone restart, open the app once. If you change the sound yourself in between, the app will not override it.'})}</div>`;
  const b = document.getElementById('detailBody');
  const save = ()=>{ saveState(); silentSync(true); };
  b.querySelector('#xSilOn').onclick = e=>{ S.on = !S.on; e.currentTarget.classList.toggle('on', S.on); save(); };
  b.querySelector('#xSilMode').onchange = e=>{ S.mode = e.target.value; save(); renderSilentSettings(); };
  b.querySelector('#xSilJuma').onchange = e=>{ S.juma = +e.target.value; save(); };
  const dnd = b.querySelector('#xSilDnd'); if(dnd) dnd.onclick = async ()=>{ try{ await P.openDndSettings(); }catch(e){} };
  FIVE.forEach(k=>{ b.querySelector('#xSil_' + k).onclick = e=>{ S.p[k].on = !S.p[k].on; e.currentTarget.classList.toggle('on', S.p[k].on); save(); }; });
  b.querySelectorAll('[data-sils]').forEach(s=> s.onchange = ()=>{ S.p[s.dataset.sils].start = s.value; save(); });
  b.querySelectorAll('[data-sild]').forEach(s=> s.onchange = ()=>{ S.p[s.dataset.sild].dur = +s.value; save(); });
}

['renderHifz','renderSafarScreen'].forEach(n=> navWrap(n, 0));
['renderExtrasSettings','renderSilentSettings'].forEach(n=> navWrap(n, 1));
/* Home was already drawn before this file loaded: add the Friday / travel bars without a full re-render */
try{ const now = new Date(), v = homeViewDate; const isT = isSameDay(v, now) || isSameDay(v, operatingDate(now)); renderJumaBar(v, isT); renderSafarBar(isT); }catch(e){}
