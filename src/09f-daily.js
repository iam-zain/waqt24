/* ============================================================
   DAILY CARD on Home: today's Du'a and Hadees (changes every day), "another" button, share as image
   ============================================================ */
var dailyTab = 'dua', dailyShift = { dua:0, hadees:0, ayat:0 }, dailyDrawnKey = ''; // var: renderHome may call renderDailyCard before this file's top level has run
/* Aaj ki Ayat: well-known ayaat that read whole on their own (sabr, tawakkul, rahmat, zikr, Qur'ani duas); the text is the app's own tarjuma */
var AYAT_DAY = [[2,152],[2,153],[2,186],[2,201],[3,8],[3,139],[3,200],[7,23],[7,56],[11,115],[13,28],[14,7],[14,40],[16,128],[20,114],[23,118],[25,74],[29,69],[33,41],[39,53],[40,60],[49,13],[50,16],[94,5],[94,6],[2,45],[6,162],[10,62]];
const DC_TABS = ['dua', 'hadees', 'ayat'];
function dcTabs(cur){ return `<div class="dc-tabs"><button type="button" class="${cur === 'dua' ? 'on' : ''}" data-dt="dua">🤲 ${L({rur:'Du\'a', en:'Du\'a'})}</button><button type="button" class="${cur === 'hadees' ? 'on' : ''}" data-dt="hadees">📜 ${L({rur:'Hadees', en:'Hadees'})}</button><button type="button" class="${cur === 'ayat' ? 'on' : ''}" data-dt="ayat">📖 ${L({rur:'Ayat', en:'Ayah'})}</button></div>`; }
function ayatAbs(s, a){ return QA_CUM[s - 1] + a; }
function ayatPage(id){ let p = 1; while(p < QA_PAGE_FIRST.length && QA_PAGE_FIRST[p] <= id) p++; return p; }
function dailyPick(kind){
  if(kind === 'ayat'){ const day = Math.floor(new Date().setHours(12, 0, 0, 0) / 86400000); const i = ((day * 3 + dailyShift.ayat) % AYAT_DAY.length + AYAT_DAY.length) % AYAT_DAY.length; const [s, a] = AYAT_DAY[i]; return { s, a, name:QURAN_SURAHS[s - 1].name }; }
  const list = kind === 'dua' ? DUAS : HADEES, day = Math.floor(new Date().setHours(12, 0, 0, 0) / 86400000);
  const i = ((day * (kind === 'dua' ? 7 : 5) + dailyShift[kind]) % list.length + list.length) % list.length;
  return list[i];
}
function renderDailyCard(){
  const el = document.getElementById('dailyCard'); if(!el || !dailyShift) return; // not initialised yet (called from the first renderHome)
  if(state.dailyOff || state.dailyHideDay === dayKey(new Date()) || !uiGateOpen(30)){ el.style.display = 'none'; el.innerHTML = ''; dailyDrawnKey = ''; return; }
  el.style.display = '';
  { const list = document.getElementById('timesList'); if(list && el.parentElement !== list) list.appendChild(el); }
  const open = state.dailyOpenDay === dayKey(new Date());   // starts folded on every new day; the choice is kept for the rest of the day
  const key = dayKey(new Date()) + dailyTab + dailyShift[dailyTab] + (isEn() ? 'e' : 'u') + (open ? 'o' : 'c');
  if(key === dailyDrawnKey && el.firstChild) return;
  dailyDrawnKey = key;
  const x = dailyPick(dailyTab), en = isEn(), isDua = dailyTab === 'dua', isAyat = dailyTab === 'ayat';
  const wasHidden = !el.firstChild;
  const closeIt = ()=>{ state.dailyHideDay = dayKey(new Date()); saveState(); el.classList.add('dc-out'); setTimeout(()=>{ el.classList.remove('dc-out', 'dc-in', 'dc-grow'); renderDailyCard(); }, document.body.classList.contains('calm') ? 0 : 280); };
  el.classList.toggle('dc-collapsed', !open);
  const tabsHtml = `${dcTabs(dailyTab)}`;
  const openCard = ()=>{ state.dailyOpenDay = dayKey(new Date()); saveState(); dailyDrawnKey = ''; renderDailyCard(); el.classList.remove('dc-grow'); void el.offsetWidth; el.classList.add('dc-grow'); setTimeout(()=>{ try{ el.scrollIntoView({ block:'nearest', behavior:'smooth' }); }catch(e){} }, 80); };
  if(!open){
    el.innerHTML = `<div class="dc-top">${tabsHtml}<button type="button" class="dc-fold" id="dcFold" aria-expanded="false" aria-label="${L({rur:'Kholein', en:'Expand'})}"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 6l5 5 5-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg></button><button type="button" class="dc-x" id="dcClose" aria-label="${L({rur:'Band karein', en:'Close'})}"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg></button></div>`;
    if(wasHidden){ el.classList.remove('dc-in'); void el.offsetWidth; el.classList.add('dc-in'); }
    el.querySelectorAll('[data-dt]').forEach(b=>{ b.onclick = ()=>{ dailyTab = b.dataset.dt; openCard(); }; });
    document.getElementById('dcFold').onclick = openCard;
    document.getElementById('dcClose').onclick = closeIt;
    return;
  }
  el.innerHTML = `<div class="dc-top">${dcTabs(dailyTab)}<button type="button" class="dc-fold" id="dcFold" aria-label="${L({rur:'Chhota karein', en:'Collapse'})}"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 10l5-5 5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg></button><button type="button" class="dc-x" id="dcClose" aria-label="${L({rur:'Band karein', en:'Close'})}"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg></button></div>
    <div class="dc-body">
      ${isDua ? `<div class="dc-title">${en && x.ent ? x.ent : x.title}</div><div class="dc-ar" dir="rtl">${x.arabic}</div><div class="dc-tr">${x.translit}</div><div class="dc-m">${en && x.enm ? x.enm : x.meaning}</div><div class="dc-ref">${x.ref || ''}</div>`
        : isAyat ? `<div class="dc-m dc-h dc-ay" id="dcAyat">…</div><div class="dc-ref">${L({rur:'Surah', en:'Surah'})} ${x.name} · ${x.s}:${x.a}</div>`
        : `<div class="dc-m dc-h">${en && x.en ? x.en : x.txt}</div><div class="dc-ref">${x.src}</div>`}
    </div>
    <div class="dc-dots" aria-hidden="true">${DC_TABS.map(t=>`<i class="${t === dailyTab ? 'on' : ''}"></i>`).join('')}</div>
    <div class="dc-btns"><button type="button" id="dcMore">🔄 ${L({rur:'Doosri', en:'Another'})}</button>${isAyat ? `<button type="button" id="dcOpenQ">📖 ${L({rur:'Qur\'an mein', en:'In Qur\'an'})}</button>` : ''}<button type="button" id="dcShare">📤 ${L({rur:'Share', en:'Share'})}</button></div>`;
  if(wasHidden){ el.classList.remove('dc-in'); void el.offsetWidth; el.classList.add('dc-in'); } else if(!el.classList.contains('dc-grow')){ const bd = el.querySelector('.dc-body'); bd.classList.add('dc-swap'); }
  el.querySelectorAll('[data-dt]').forEach(b=>{ b.onclick = ()=>{ if(dailyTab === b.dataset.dt) return; dailyTab = b.dataset.dt; renderDailyCard(); }; });
  document.getElementById('dcClose').onclick = closeIt;
  document.getElementById('dcFold').onclick = ()=>{ state.dailyOpenDay = ''; saveState(); dailyDrawnKey = ''; el.classList.remove('dc-grow'); renderDailyCard(); };
  document.getElementById('dcMore').onclick = ()=>{ dailyShift[dailyTab]++; renderDailyCard(); };
  if(isAyat){
    const lang = trLang(), box = document.getElementById('dcAyat');
    trLoad(x.s, lang).then(arr=>{ if(!box.isConnected) return; box.textContent = arr[x.a - 1] || ''; if(lang === 'ur'){ box.dir = 'rtl'; box.lang = 'ur'; } }).catch(()=>{ if(box.isConnected) box.textContent = L({rur:'Tarjuma load nahi ho saka.', en:'Could not load the translation.'}); });
    document.getElementById('dcOpenQ').onclick = ()=>{ const id = ayatAbs(x.s, x.a); trp.focus = id; if(!state.quranTrPage){ state.quranTrPage = true; saveState(); } openOverlay(()=> renderQuranReader(ayatPage(id))); };
    document.getElementById('dcShare').onclick = ()=>{ const t = (document.getElementById('dcAyat') || {}).textContent || ''; openCardShareChooser({ kind:L({rur:'Aaj ki Ayat', en:'Ayah of the day'}), body:t, foot:'Surah ' + x.name + ' ' + x.s + ':' + x.a + ' · Waqt24' }); };
    return;
  }
  document.getElementById('dcShare').onclick = ()=>{
    openCardShareChooser(isDua
      ? { kind:L({rur:'Aaj ki Du\'a', en:'Today\'s Du\'a'}), arabic:x.arabic, title:en && x.ent ? x.ent : x.title, sub:x.translit, body:en && x.enm ? x.enm : x.meaning, foot:(x.ref || '') + ' · Waqt24' }
      : { kind:L({rur:'Aaj ki Hadees', en:'Today\'s Hadees'}), body:en && x.en ? x.en : x.txt, foot:x.src + ' · Waqt24' });
  };
}
renderDailyCard();
setTimeout(()=>{ renderDailyCard(); }, 30100); // the card first appears 30 seconds after the app opens

/* swipe the card sideways to flip between Du'a and Hadees; the text area scrolls up and down when a passage is long */
(function(){
  const el = document.getElementById('dailyCard'); if(!el) return;
  let x0 = null, y0 = 0;
  el.addEventListener('touchstart', e=>{ if(e.target.closest('button')){ x0 = null; return; } x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive:true });
  el.addEventListener('touchend', e=>{
    if(x0 === null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if(el.classList.contains('dc-collapsed')) return;
    if(Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const i = DC_TABS.indexOf(dailyTab), want = DC_TABS[Math.max(0, Math.min(DC_TABS.length - 1, i + (dx < 0 ? 1 : -1)))]; if(want !== dailyTab){ dailyTab = want; renderDailyCard(); }
  });
})();

/* ============================================================
   Aaj ki Du'a aur Hadees as a screen: reachable from Rozana Hadaf in Deegar, so it can be read later even after
   the card on Maskan was closed for the day. Opening it counts as reading a dua / hadith.
   ============================================================ */
let dcuTab = 'dua';
function renderDailyCatchup(){
  const en = isEn();
  document.getElementById('detailTitle').textContent = L({rur:'Aaj ki Du\'a aur Hadees', en:'Today\'s Du\'a & Hadees'});
  const d = dailyPick('dua'), h = dailyPick('hadees'), dk = d.title, hk = hadeesKey(h), ds = duaStatus(dk), hs = duaStatus(hk);
  const stRow = (id, st)=>`<div class="aad-status-row"><button type="button" class="aad-status-btn soch ${st === 'soch' ? 'on' : ''}" id="${id}Soch">⏳ Yaad karna baaqi hai</button><button type="button" class="aad-status-btn amal ${st === 'amal' ? 'on' : ''}" id="${id}Amal">✅ Yaad ho chuka hai</button></div>`;
  document.getElementById('detailBody').innerHTML = `
    <div class="zk-seg dcu-tabs" id="dcuTabs"><button data-t="dua">🤲 ${L({rur:'Du\'a', en:'Du\'a'})}</button><button data-t="hadees">📜 ${L({rur:'Hadees', en:'Hadees'})}</button></div>
    <div class="dcu-sec" data-t="dua"><div class="dcu-h">🤲 ${L({rur:'Aaj ki Du\'a', en:'Today\'s Du\'a'})}</div>
      <div class="dcu-t">${en && d.ent ? d.ent : d.title}</div>
      <div class="arabic" dir="rtl">${d.arabic}</div>
      <div class="translit">${d.translit}</div>
      <div class="meaning">${en && d.enm ? d.enm : d.meaning}</div>
      <div class="dc-ref">${d.ref || ''}</div>
      ${stRow('dcuDua', ds)}
      <div class="dcu-btns"><button type="button" id="dcuMoreDua">🔄 ${L({rur:'Doosri', en:'Another'})}</button><button type="button" id="dcuShareDua">📤 ${L({rur:'Share', en:'Share'})}</button></div></div>
    <div class="dcu-sec" data-t="hadees"><div class="dcu-h">📜 ${L({rur:'Aaj ki Hadees', en:'Today\'s Hadees'})}</div>
      <div class="meaning dcu-hd">${en && h.en ? h.en : h.txt}</div>
      <div class="dc-ref">${h.src}</div>
      ${stRow('dcuHad', hs)}
      <div class="dcu-btns"><button type="button" id="dcuMoreHad">🔄 ${L({rur:'Doosri', en:'Another'})}</button><button type="button" id="dcuShareHad">📤 ${L({rur:'Share', en:'Share'})}</button></div></div>`;
  const dcuShow = ()=>{ document.querySelectorAll('#dcuTabs button').forEach(b=> b.classList.toggle('on', b.dataset.t === dcuTab)); document.querySelectorAll('.dcu-sec[data-t]').forEach(x=> x.style.display = x.dataset.t === dcuTab ? '' : 'none'); };
  document.querySelectorAll('#dcuTabs button').forEach(b=> b.onclick = ()=>{ dcuTab = b.dataset.t; dcuShow(); document.getElementById('detailBody').scrollTop = 0; });
  dcuShow();
  document.getElementById('dcuMoreDua').onclick = ()=>{ dailyShift.dua++; dailyDrawnKey = ''; renderDailyCard(); renderDailyCatchup(); };
  document.getElementById('dcuMoreHad').onclick = ()=>{ dailyShift.hadees++; dailyDrawnKey = ''; renderDailyCard(); renderDailyCatchup(); };
  document.getElementById('dcuShareDua').onclick = ()=> openCardShareChooser({ scene:duaSceneSvg(d), kind:L({rur:'Aaj ki Du\'a', en:'Today\'s Du\'a'}), arabic:d.arabic, title:en && d.ent ? d.ent : d.title, sub:d.translit, body:en && d.enm ? d.enm : d.meaning, foot:(d.ref || '') + ' · Waqt24' });
  document.getElementById('dcuShareHad').onclick = ()=> openCardShareChooser({ scene:hadeesSceneSvg(h), kind:L({rur:'Aaj ki Hadees', en:'Today\'s Hadees'}), body:en && h.en ? h.en : h.txt, foot:h.src + ' · Waqt24' });
  const sc = document.getElementById('detailBody').scrollTop;
  [['dcuDuaSoch', dk, 'soch'], ['dcuDuaAmal', dk, 'amal'], ['dcuHadSoch', hk, 'soch'], ['dcuHadAmal', hk, 'amal']].forEach(([id, key, v])=>{ document.getElementById(id).onclick = ()=>{ setDuaStatus(key, v); renderDailyCatchup(); document.getElementById('detailBody').scrollTop = sc; }; });
  if(typeof markReadDay === 'function') markReadDay();
}
navWrap('renderDailyCatchup', 0);
