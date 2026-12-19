/* ============================================================
   UI POLISH: display options (high contrast, calm motion, daily card), swipe-down sheets, tap ripple, first-run tour
   ============================================================ */
function applyDisplayPrefs(){
  document.body.classList.toggle('hc', !!state.hc);
  document.body.classList.toggle('calm', !!state.calm);
  if(typeof renderDailyCard === 'function') renderDailyCard();
}
(function displayOptions(){
  const anchor = document.getElementById('palRow'); if(!anchor) return;
  const box = document.createElement('div'); box.className = 'disp-opts'; box.id = 'dispOpts';
  const rows = [
    ['hc',  uiIcon('auto'), {rur:'Zyada contrast', en:'High contrast'}, ()=>!!state.hc],
    ['calm',uiIcon('leaf'), {rur:'Kam animation', en:'Calmer motion'}, ()=>!!state.calm],
    ['daily',uiIcon('dua'), {rur:'Aaj ka Sabaq card', en:'Today\'s lessons card'}, ()=>!state.dailyOff],
  ];
  const draw = ()=>{
    const tabs = [['home',uiIcon('home'),'Maskan'], ['calendar',uiIcon('calendar'),'Taareekh'], ['explore',uiIcon('explore'),"Ma'rifat"], ['more',uiIcon('more'),'Deegar']], cur = state.startTab || 'home';
    box.innerHTML = `<div class="disp-start"><div class="disp-start-t">${L({rur:'App kholne par pehle yeh tab dikhe', en:'Open this tab when the app starts'})}</div><div class="disp-start-row" role="radiogroup">${tabs.map(t=>`<button type="button" role="radio" aria-checked="${cur === t[0]}" class="${cur === t[0] ? 'on' : ''}" data-start="${t[0]}"><span>${t[1]}</span>${t[2]}</button>`).join('')}</div></div>`
      + `<div class="disp-trio">` + rows.map(r=>`<div class="disp-cell"><span class="disp-cl">${r[1]}<em>${L(r[2])}</em></span><div class="roza-mini ${r[3]() ? 'on' : ''}" role="switch" aria-checked="${r[3]()}" aria-label="${L(r[2])}" tabindex="0" data-disp="${r[0]}"><div class="roza-mini-knob"></div></div></div>`).join('') + `</div>`
      + `<button type="button" class="disp-tour" id="dispTour">${uiIcon('compass')} ${L({rur:'Tour dobara dekhein', en:'Show the tour again'})}</button>`;
    box.querySelectorAll('[data-disp]').forEach(b=>{
      const flip = ()=>{ const k = b.dataset.disp; if(k === 'hc') state.hc = !state.hc; else if(k === 'calm') state.calm = !state.calm; else state.dailyOff = !state.dailyOff; saveState(); applyDisplayPrefs(); draw(); };
      b.onclick = flip; b.onkeydown = e=>{ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); flip(); } };
    });
    box.querySelectorAll('[data-start]').forEach(b=>{ b.onclick = ()=>{ state.startTab = b.dataset.start; saveState(); draw(); showToast(L({rur:'Ab app isi tab se khulega', en:'The app will now open on this tab'})); }; });
    document.getElementById('dispTour').onclick = ()=> startTour(true);
  };
  anchor.after(box); draw(); applyDisplayPrefs();
})();

/* one behaviour for every bottom sheet: drag down from its top (when scrolled to the top) to close */
function sheetSwipe(container, sheetSel, close){
  let y0 = null, dy = 0, sheet = null;
  container.addEventListener('touchstart', e=>{
    sheet = e.target.closest(sheetSel); if(!sheet || e.target.closest('textarea, input, select')){ y0 = null; return; }
    if(sheet.scrollTop > 0){ y0 = null; return; }
    y0 = e.touches[0].clientY; dy = 0; sheet.style.transition = 'none';
  }, { passive:true });
  container.addEventListener('touchmove', e=>{
    if(y0 === null || !sheet) return; dy = e.touches[0].clientY - y0;
    if(dy > 0) sheet.style.transform = `translateY(${dy}px)`; else dy = 0;
  }, { passive:true });
  const end = ()=>{
    if(y0 === null || !sheet) return; const s = sheet; y0 = null;
    s.style.transition = 'transform .22s var(--fx-ease, ease)';
    if(dy > 90){ s.style.transform = 'translateY(110%)'; setTimeout(()=>{ s.style.transform = ''; s.style.transition = ''; close(); }, 180); }
    else{ s.style.transform = ''; setTimeout(()=>{ s.style.transition = ''; }, 240); }
  };
  container.addEventListener('touchend', end); container.addEventListener('touchcancel', end);
}
(function(){
  const sc = document.getElementById('shareChooser'); if(sc) sheetSwipe(sc, '.info-card', ()=> closeModal());
  new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{
    if(n.nodeType === 1 && n.classList.contains('note-ov')) sheetSwipe(n, '.note-sheet', ()=>{ const x = n.querySelector('.note-x'); if(x) x.click(); else n.remove(); });
  }))).observe(document.body, { childList:true });
})();

/* tap ripple on the Tasbeeh button */
document.addEventListener('pointerdown', e=>{
  const b = e.target.closest('.tasbeeh-tap'); if(!b || document.body.classList.contains('calm')) return;
  const r = b.getBoundingClientRect(), s = document.createElement('i'); s.className = 'tap-ripple';
  s.style.left = (e.clientX - r.left) + 'px'; s.style.top = (e.clientY - r.top) + 'px'; b.appendChild(s); setTimeout(()=>s.remove(), 600);
});

/* first-run tour: three cards, once, never during automated tests */
const TOUR = [
  { ic:'✓', t:{rur:'Namaz mark karein', en:'Mark your prayers'}, b:{rur:'Har namaz ke saamne ✓ (padh li), ~ (qaza padhi) ya ⏳ (baaki) dabayein. Paanchon farz mark hon to din mein ek baar "MashaAllah" noor dikhta hai. Waqt nikal jaye to Home par patti aati hai, jahan se seedha Qaza mein jod sakte hain.', en:'Tap ✓ (prayed), ~ (made up) or ⏳ (pending) beside each prayer. When all five farz are marked, a "MashaAllah" glow shows once a day. If a time passes unmarked, a bar on Home lets you add it to Qaza.'} },
  { ic:'🃏', t:{rur:'Home ke cards', en:'Home cards'}, b:{rur:'Upar ek size ke cards aate hain: Aaj ka Sabaq, Safar, Juma ki Sunnat, chhooti namaz, aur sabse neeche agli namaz. Kisi card ko left/right swipe karein ya ✕ dabayein to aaj ke liye chhup jaata hai. "Show Cards" se sab ek saath band ya chalu.', en:'Same-size cards sit at the top: Today\'s lessons, Travel, Friday sunnahs, missed prayers, and the next prayer always last. Swipe a card or tap ✕ to hide it for today. "Show Cards" turns them all on or off.'} },
  { ic:'📚', t:{rur:'Aaj ka Sabaq', en:'Today\'s lessons'}, b:{rur:"Ma'rifat mein sabse upar: roz Ayat (Arabi, talaffuz aur matlab ke saath), Hadees, Du'a, Lafz, Sunnat, Sawal, Tareekh, Ghalat Fehmi, Aadaab, Allah ka Naam aur Nabi ﷺ ka Naam. 'Padh liya' dabate jaayein; sab poora ho to qubool ki dua wala card aata hai.", en:"At the top of Knowledge: every day an Ayah (Arabic, transliteration and meaning), Hadith, Du'a, Word, Sunnah, Question, the date in Islam, a Myth, Manners, a Name of Allah and of the Prophet ﷺ. Tap 'Done' as you go."} },
  { ic:'📖', t:{rur:'Qur\'an aur Tarjuma', en:'Quran and Translation'}, b:{rur:'Qur\'an mein Tilawat sunein, Tarjuma (Hinglish, Urdu, Hindi, English) kholen, kisi bhi page par Note likhein, aur Khatm ka plan banayein. "Aur" button mein baaki auzaar hain.', en:'In the Quran, listen to recitation, open the Translation, write a Note on any page and set a Khatm plan. More tools are under the "More" button.'} },
  { ic:'🕌', t:{rur:'Deegar mein kya hai', en:'What is under More'}, b:{rur:'Qaza Namaz aur Roze, Khawateen, Sadqa, Zakat, Tasbeeh, Azaan, Hifz, Safar aur 11 rangon wala Qibla Numa (Qibla milte hi chamakta hai). PIN Lock se Qaza, Sadqa jaisi cheezein riyakari se bachane ke liye chhupa sakte hain.', en:'Missed prayers and fasts, Women\'s days, Charity, Zakat, Tasbeeh, Azan, Hifz, Travel and the Qibla compass with 11 looks (it lights up when you face the Qibla). PIN Lock can hide things like Qaza and Charity, to keep deeds from showing off.'} },
  { ic:'🔎', t:{rur:'Dhoondhein aur badlein', en:'Search and settings'}, b:{rur:'Upar search mein dua, hadees, surah ke saath app ki screens aur settings bhi milti hain (jaise "qaza", "pin", "theme"). Settings 4 hisson mein hain; buzurgon ke liye "Aasaan Mode" bhi hai. Ye tour Settings > Madad mein dobara dekh sakte hain.', en:'The search at the top finds du\'as, hadith and surahs, and also app screens and settings (try "qaza", "pin", "theme"). Settings come in four groups, with an "Easy mode" for elders. See this tour again in Settings > Help.'} },
];
function startTour(force){
  if(!force && (state.tourDone || navigator.webdriver || document.getElementById('setupOverlay'))) return;
  if(document.getElementById('tourOv')) return;
  let i = 0; const ov = document.createElement('div'); ov.id = 'tourOv'; ov.className = 'tour-ov';
  const done = ()=>{ state.tourDone = true; saveState(); ov.remove(); };
  const draw = ()=>{
    const s = TOUR[i];
    ov.innerHTML = `<div class="tour-card" role="dialog" aria-label="Tour"><div class="tour-ic">${s.ic}</div><h3>${L(s.t)}</h3><p>${L(s.b)}</p><div class="tour-dots">${TOUR.map((_, k)=>`<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div><div class="tour-btns"><button type="button" id="tourSkip">${L({rur:'Chhodein', en:'Skip'})}</button><button type="button" id="tourNext" class="go">${i === TOUR.length - 1 ? L({rur:'Shuru karein', en:'Start'}) : L({rur:'Aage', en:'Next'})}</button></div></div>`;
    document.getElementById('tourSkip').onclick = done;
    document.getElementById('tourNext').onclick = ()=>{ if(i >= TOUR.length - 1) done(); else{ i++; draw(); } };
  };
  document.body.appendChild(ov); draw();
}
setTimeout(()=> startTour(false), 20000);

/* open the chosen start tab once, when the app loads */
(function(){
  const t = state.startTab; if(!t || t === 'home') return;
  const b = document.querySelector(`.tab-btn[data-tab="${t}"]`); if(b) setTimeout(()=> b.click(), 0);
})();

/* cold-start safety: some phones paint the tab bar and lists late until the first touch; re-lay-out and re-promote the bar a few times right after launch and whenever the app comes back to the front */
function paintNudge(){
  const tb = document.getElementById('tabbar'); if(!tb) return;
  void document.body.offsetHeight; tb.style.willChange = 'transform';
  requestAnimationFrame(()=> requestAnimationFrame(()=>{ tb.style.willChange = ''; }));
}
[100, 400, 1000, 2500].forEach(t=> setTimeout(paintNudge, t));
document.addEventListener('visibilitychange', ()=>{ if(!document.hidden) paintNudge(); });
window.addEventListener('pageshow', paintNudge);
