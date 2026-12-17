/* ============================================================
   TAB BAR: floating pill that folds into a small circle while scrolling down (like X),
   and opens again on scrolling up, on tap, or 2 s after scrolling stops.
   TAB DOCK: inside deep screens (the detail overlay) a faded circle with the current tab's icon
   sits bottom-left; tap shows the 4 tabs, and with no choice it fades back after 2 s.
   The "upar jayein" button sits on the same line, bottom-right.
   ============================================================ */
(function(){
  const tb = document.getElementById('tabbar'), app = document.getElementById('app');
  if(!tb || !app) return;
  tb.classList.add('tb-float');
  document.body.classList.add('tb-floating');
  const RM = ()=> window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const IDLE = 2000;
  const overlayOn = ()=> document.getElementById('detailOverlay').classList.contains('active');

  /* ---------- 1. fold / unfold the pill ---------- */
  let folded = false, touching = false, idleT = 0;
  function fold(on){
    if(folded === on) return;
    folded = on;
    tb.classList.toggle('tb-col', on);
    document.body.classList.toggle('tb-col', on);
    if(!on) requestAnimationFrame(()=>{ try{ moveTabIndicator(); }catch(e){} });
  }
  function armIdle(){
    clearTimeout(idleT);
    if(!folded) return;
    idleT = setTimeout(()=>{ if(touching) return armIdle(); fold(false); }, IDLE);
  }
  const lastTop = new WeakMap();
  document.addEventListener('scroll', e=>{
    const el = e.target;
    if(!el || el.nodeType !== 1 || overlayOn()) return;
    if(!(el.id === 'timesList' || (el.classList.contains('screen') && el.classList.contains('active')))) return;
    const y = el.scrollTop, prev = lastTop.has(el) ? lastTop.get(el) : y, dy = y - prev;
    lastTop.set(el, y);
    if(y < 24) fold(false);
    else if(dy > 6) fold(true);
    else if(dy < -12) fold(false);
    armIdle();
  }, { capture:true, passive:true });
  document.addEventListener('touchstart', ()=>{ touching = true; }, { passive:true, capture:true });
  document.addEventListener('touchend', ()=>{ touching = false; armIdle(); }, { passive:true, capture:true });
  document.addEventListener('touchcancel', ()=>{ touching = false; armIdle(); }, { passive:true, capture:true });
  /* a tap on the folded circle opens the bar instead of switching tabs */
  tb.addEventListener('click', e=>{
    if(!folded) return;
    e.preventDefault(); e.stopImmediatePropagation();
    fold(false);
  }, true);
  document.querySelectorAll('.tab-btn').forEach(b=> b.addEventListener('click', ()=>{ if(!folded) setTimeout(()=> fold(false), 0); }));

  /* ---------- 2. the dock inside deep screens ---------- */
  const dock = document.createElement('div');
  dock.id = 'tabDock'; dock.setAttribute('role', 'navigation'); dock.setAttribute('aria-label', L({rur:'Tabs', en:'Tabs'}));
  app.appendChild(dock);
  let dockOpen = false, dockT = 0;
  const tabs = ()=> [...document.querySelectorAll('#tabbar .tab-btn')];
  function dockDraw(){
    const act = document.querySelector('#tabbar .tab-btn.active') || tabs()[0];
    dock.innerHTML = `<button type="button" class="dk-main" aria-label="${L({rur:'Tabs dikhayein', en:'Show tabs'})}" aria-expanded="${dockOpen}">${act.querySelector('.ic').innerHTML}</button>
      <div class="dk-items">${tabs().map(b=>`<button type="button" class="dk-it${b === act ? ' on' : ''}" data-dk="${b.dataset.tab}">${b.querySelector('.ic').innerHTML}<span>${b.querySelector('.lb').textContent}</span></button>`).join('')}</div>`;
  }
  function dockSet(open){
    dockOpen = open;
    clearTimeout(dockT);
    if(open){ dockDraw(); dockT = setTimeout(()=> dockSet(false), IDLE); }
    dock.classList.toggle('open', open);
    const m = dock.querySelector('.dk-main'); if(m) m.setAttribute('aria-expanded', open);
  }
  /* screens with their own controls at the bottom keep the corner free */
  function dockAllowed(){
    if(!overlayOn()) return false;
    if(document.body.classList.contains('qp-on')) return false;
    try{ if(typeof quranReaderOpen !== 'undefined' && quranReaderOpen) return false; }catch(e){}
    const b = document.getElementById('detailBody');
    if(b && b.querySelector('.quiz-q, .tasbeeh-tap, .myth-quiz, #quranWrap, #tfWrap, .kh-game')) return false;
    return true;
  }
  function dockSync(){
    const on = dockAllowed();
    if(on && !dock.classList.contains('show')){ dockOpen = false; dock.classList.remove('open'); dockDraw(); }
    dock.classList.toggle('show', on);
    document.body.classList.toggle('dk-on', on);
    if(!on && dockOpen) dockSet(false);
  }
  dock.addEventListener('click', e=>{
    e.stopPropagation();
    const it = e.target.closest('[data-dk]');
    if(it){
      const k = it.dataset.dk;
      dockSet(false);
      try{ document.getElementById('detailHome').onclick(); }catch(err){ try{ closeModal(); }catch(e2){} }
      const b = document.querySelector(`#tabbar .tab-btn[data-tab="${k}"]`);
      setTimeout(()=>{ if(b && !b.classList.contains('active')) b.click(); fold(false); dockSync(); }, 60);
      return;
    }
    if(e.target.closest('.dk-main')) dockSet(!dockOpen);
  });
  dock.addEventListener('pointerdown', ()=>{ if(dockOpen){ clearTimeout(dockT); dockT = setTimeout(()=> dockSet(false), IDLE); } });
  document.addEventListener('pointerdown', e=>{ if(dockOpen && !dock.contains(e.target)) dockSet(false); }, true);
  const ov = document.getElementById('detailOverlay'), body = document.getElementById('detailBody');
  let syncQ = 0;
  const queue = ()=>{ if(syncQ) return; syncQ = requestAnimationFrame(()=>{ syncQ = 0; dockSync(); }); };
  new MutationObserver(queue).observe(ov, { attributes:true, attributeFilter:['class'] });
  new MutationObserver(queue).observe(body, { childList:true });
  new MutationObserver(queue).observe(document.body, { attributes:true, attributeFilter:['class'] });
  dockSync();

  /* ---------- 3. bottom bars that measured the old in-flow tab bar ---------- */
  window.tabbarSpace = function(){
    if(overlayOn()) return 0;
    const r = tb.getBoundingClientRect(), a = app.getBoundingClientRect();
    return Math.max(0, Math.round(a.bottom - r.top)) + 6;
  };
  if(RM()) document.body.classList.add('tb-rm');
})();
