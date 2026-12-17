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
    tb.classList.remove('tb-anim'); void tb.offsetWidth; tb.classList.add('tb-anim');
    clearTimeout(fold._t); fold._t = setTimeout(()=> tb.classList.remove('tb-anim'), 560);
    tb.classList.toggle('tb-col', on);
    document.body.classList.toggle('tb-col', on);
    /* while the bar changes size the highlight rides along with the current tab, frame by frame */
    cancelAnimationFrame(fold._raf);
    const ind = document.getElementById('tabInd'), t0 = performance.now();
    if(ind){
      const follow = ()=>{
        const a = tb.querySelector('.tab-btn.active');
        if(a){ try{ ind.getAnimations().forEach(x=> x.cancel()); }catch(e){}
          ind.style.transform = `translateX(${a.offsetLeft}px)`; ind.style.width = a.offsetWidth + 'px'; ind.style.top = a.offsetTop + 'px'; ind.style.height = a.offsetHeight + 'px'; }
        if(performance.now() - t0 < 760) fold._raf = requestAnimationFrame(follow);
        else { indLast = null; try{ moveTabIndicator(); }catch(e){} }
      };
      follow();
    }
  }
  function armIdle(){
    clearTimeout(idleT);
    if(!folded) return;
    idleT = setTimeout(()=>{ if(touching) return armIdle(); fold(false); }, IDLE);
  }
  const lastTop = new WeakMap(); let acc = 0;
  /* only the person's own scrolling folds the bar (not the app scrolling the list to the live prayer) */
  let userAt = 0; const mark = ()=>{ userAt = Date.now(); };
  ['wheel','touchmove','keydown'].forEach(ev=> document.addEventListener(ev, mark, { passive:true, capture:true }));
  document.addEventListener('scroll', e=>{
    const el = e.target;
    if(!el || el.nodeType !== 1 || overlayOn()) return;
    if(!(el.id === 'timesList' || (el.classList.contains('screen') && el.classList.contains('active')))) return;
    const y = el.scrollTop, prev = lastTop.has(el) ? lastTop.get(el) : y, dy = y - prev;
    lastTop.set(el, y);
    if(Date.now() - userAt > 700 && !touching) return;
    acc = (dy > 0) === (acc > 0) ? acc + dy : dy;   /* distance scrolled in the same direction */
    if(y < 24) fold(false);
    else if(acc > 30) fold(true);
    else if(acc < -40) fold(false);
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

  /* ---------- 1b. the highlight behind the current tab slides to the new one, leading edge first ---------- */
  let indLast = null;
  moveTabIndicator = function(){
    const a = tb.querySelector('.tab-btn.active'), ind = document.getElementById('tabInd');
    if(!a || !ind || tb.classList.contains('tb-col')) return;
    const n = { x:a.offsetLeft, w:a.offsetWidth };
    ind.style.top = a.offsetTop + 'px'; ind.style.height = a.offsetHeight + 'px';
    if(indLast && (indLast.x !== n.x || indLast.w !== n.w)){
      const L0 = indLast.x, R0 = indLast.x + indLast.w, L1 = n.x, R1 = n.x + n.w, right = L1 > L0;
      const ml = L0 + (L1 - L0) * (right ? .22 : .78), mr = R0 + (R1 - R0) * (right ? .78 : .22);
      try{ ind.getAnimations().forEach(x=> x.cancel()); }catch(e){}
      ind.animate([
        { transform:`translateX(${L0}px)`, width:(R0 - L0) + 'px' },
        { transform:`translateX(${ml}px)`, width:(mr - ml) + 'px', offset:.5 },
        { transform:`translateX(${L1}px)`, width:(R1 - L1) + 'px' }
      ], { duration: RM() ? 260 : 560, easing:'cubic-bezier(.45,0,.2,1)' });
    }
    ind.style.width = n.w + 'px'; ind.style.transform = `translateX(${n.x}px)`;
    indLast = n;
  };
  requestAnimationFrame(()=> moveTabIndicator());
  window.addEventListener('resize', ()=>{ indLast = null; moveTabIndicator(); });

  /* ---------- 2. the dock inside deep screens ---------- */
  const dock = document.createElement('div');
  dock.id = 'tabDock'; dock.setAttribute('role', 'navigation'); dock.setAttribute('aria-label', L({rur:'Tabs', en:'Tabs'}));
  app.appendChild(dock);
  let dockOpen = false, dockT = 0, dockHold = false;
  const DOCK_IDLE = 5000;
  function dockArm(){ clearTimeout(dockT); if(dockOpen && !dockHold) dockT = setTimeout(()=>{ if(!dockHold) dockSet(false); }, DOCK_IDLE); }
  const tabs = ()=> [...document.querySelectorAll('#tabbar .tab-btn')];
  function dockDraw(){
    const act = document.querySelector('#tabbar .tab-btn.active') || tabs()[0];
    dock.innerHTML = `<button type="button" class="dk-main" aria-label="${L({rur:'Tabs dikhayein', en:'Show tabs'})}" aria-expanded="${dockOpen}">${act.querySelector('.ic').innerHTML}</button>
      <div class="dk-items">${tabs().map(b=>`<button type="button" class="dk-it${b === act ? ' on' : ''}" data-dk="${b.dataset.tab}">${b.querySelector('.ic').innerHTML}<span>${b.querySelector('.lb').textContent}</span></button>`).join('')}</div>`;
  }
  function dockSet(open){
    dockOpen = open;
    clearTimeout(dockT);
    if(open){ dockDraw(); void dock.offsetWidth; dockArm(); }
    dock.classList.toggle('open', open);
    const m = dock.querySelector('.dk-main'); if(m) m.setAttribute('aria-expanded', open);
    dock.querySelectorAll('.dk-it').forEach(x=> x.tabIndex = open ? 0 : -1);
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
  let prevOv = false;
  function dockSync(){
    const on = dockAllowed(), was = dock.classList.contains('show'), ovNow = overlayOn();
    if(on && !was){
      dockOpen = false; dock.classList.remove('open'); dockDraw();
      const doMorph = !prevOv && !RM();
      if(doMorph) dock.classList.add('dk-wait');   /* no own fade-in, and measured at its true place */
      dock.classList.add('show');
      if(doMorph) morph('in');            /* coming from a tab: the bar folds into the faded circle */
    } else if(!on && was){
      const m = dock.querySelector('.dk-main'), from = m && m.getBoundingClientRect();
      if(dockOpen) dockSet(false);
      dock.classList.remove('show'); dock.style.animation = '';
      if(!ovNow && from) morph('out', from);   /* back to the tab: the circle opens into the bar */
    }
    document.body.classList.toggle('dk-on', on);
    prevOv = ovNow;
  }
  /* ---------- 2b. morph between the bar and the dock (a stand-in copy of the bar does the moving) ---------- */
  let ghost = null, ghostAnim = null;
  function barRect(){
    const a = app.getBoundingClientRect(), bottom = parseFloat(getComputedStyle(tb).bottom) || 12;
    return { left:a.left + 14, top:a.bottom - bottom - 62, width:a.width - 28, height:62 };
  }
  function morph(dir, fromDock){
    if(ghost){ try{ ghostAnim && ghostAnim.cancel(); }catch(e){} ghost.remove(); ghost = null; }
    tb.style.visibility = '';
    const m = dock.querySelector('.dk-main'); if(!m) return;
    const bar = dir === 'in' ? tb.getBoundingClientRect() : barRect();
    const d = dir === 'in' ? m.getBoundingClientRect() : fromDock;
    if(!bar.width || !d || !d.width) return;
    const cs = getComputedStyle(tb), bw = parseFloat(cs.borderTopWidth) || 0;
    /* the moving shell: only its size, place and faintness change; what is inside never re-flows */
    const g = document.createElement('div');
    g.className = 'tb-ghost2'; g.setAttribute('aria-hidden', 'true');
    Object.assign(g.style, { position:'fixed', left:'0px', top:'0px', zIndex:62, pointerEvents:'none', overflow:'hidden', boxSizing:'border-box',
      width:bar.width + 'px', height:bar.height + 'px', backgroundColor:cs.backgroundColor, borderStyle:cs.borderTopStyle, borderWidth:cs.borderTopWidth, borderColor:cs.borderTopColor,
      backdropFilter:cs.backdropFilter, webkitBackdropFilter:cs.webkitBackdropFilter, willChange:'transform, width, height, opacity' });
    /* the bar's own buttons, kept at full size and only faded */
    const L = tb.cloneNode(true);
    L.classList.remove('tb-anim', 'tb-ghost'); L.classList.toggle('tb-col', dir === 'in' && tb.classList.contains('tb-col')); L.classList.add('gh-layer');
    Object.assign(L.style, { left:-bw + 'px', top:-bw + 'px', width:bar.width + 'px', height:bar.height + 'px' });
    g.appendChild(L); document.body.appendChild(g); ghost = g;
    const act = L.querySelector('.tab-btn.active .ic') || L.querySelector('.tab-btn .ic');
    const ir = act.getBoundingClientRect();
    const gr = g.getBoundingClientRect();   /* the shell is still at 0,0 here: measure the icon from its own corner */
    const sx = ir.left + ir.width / 2 - gr.left - bw, sy = ir.top + ir.height / 2 - gr.top - bw;
    act.style.visibility = 'hidden';
    /* the active tab's icon travels on its own to the middle of the circle */
    const ic = document.createElement('span');
    ic.innerHTML = act.innerHTML;
    Object.assign(ic.style, { position:'absolute', left:'0px', top:'0px', width:'24px', height:'24px', display:'flex', alignItems:'center', justifyContent:'center', color:getComputedStyle(act).color, willChange:'transform' });
    const sv = ic.querySelector('svg'); if(sv){ sv.style.width = '24px'; sv.style.height = '24px'; }
    g.appendChild(ic);
    const k = 20 / 24, ex = d.width / 2 - bw - 12, ey = d.height / 2 - bw - 12;
    const T = dir === 'in' ? 560 : 600, EASE = 'cubic-bezier(.4,0,.2,1)';
    const A = { transform:`translate(${bar.left}px, ${bar.top}px)`, width:bar.width + 'px', height:bar.height + 'px', borderRadius:bar.height / 2 + 'px', opacity:1, boxShadow:'0 8px 26px rgba(0,0,0,.20)' };
    const B = { transform:`translate(${d.left}px, ${d.top}px)`, width:d.width + 'px', height:d.height + 'px', borderRadius:d.height / 2 + 'px', opacity:.42, boxShadow:'0 0 0 rgba(0,0,0,0)' };
    const I0 = { transform:`translate(${sx - 12 - bw}px, ${sy - 12 - bw}px) scale(1)` }, I1 = { transform:`translate(${ex}px, ${ey}px) scale(${k})` };
    ghostAnim = g.animate(dir === 'in' ? [A, B] : [B, A], { duration:T, easing:EASE, fill:'forwards' });
    ic.animate(dir === 'in' ? [I0, I1] : [I1, I0], { duration:T, easing:EASE, fill:'forwards' });
    /* bar buttons go first when closing, come last when opening, so nothing is squeezed on screen */
    L.animate(dir === 'in' ? [{ opacity:1 }, { opacity:0 }] : [{ opacity:0 }, { opacity:1 }],
      dir === 'in' ? { duration:T * .42, easing:'cubic-bezier(.3,0,.6,1)', fill:'forwards' } : { duration:T * .45, delay:T * .55, easing:'cubic-bezier(.4,0,.7,1)', fill:'both' });
    if(dir === 'in'){ dock.classList.add('dk-wait'); tb.style.visibility = 'hidden'; }
    else tb.style.visibility = 'hidden';
    ghostAnim.onfinish = ()=>{
      if(ghost !== g) return;
      if(dir === 'in'){
        /* the shell now sits exactly where the dock is, at the same faintness: swap without any fade */
        dock.style.animation = 'none';
        dock.classList.add('dk-swap'); dock.classList.remove('dk-wait'); tb.style.visibility = ''; g.remove(); ghost = null;
        requestAnimationFrame(()=> requestAnimationFrame(()=> dock.classList.remove('dk-swap')));
      } else {
        tb.style.visibility = ''; g.remove(); ghost = null;
      }
    };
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
  /* stays open while a finger or the cursor is on it; then 5 s, or until a tap outside or a scroll, whichever comes first */
  dock.addEventListener('pointerenter', ()=>{ dockHold = true; clearTimeout(dockT); });
  dock.addEventListener('pointerleave', e=>{ if(e.pointerType === 'mouse'){ dockHold = false; dockArm(); } });
  dock.addEventListener('pointerdown', ()=>{ dockHold = true; clearTimeout(dockT); });
  ['pointerup','pointercancel'].forEach(ev=> dock.addEventListener(ev, e=>{ if(e.pointerType !== 'mouse'){ dockHold = false; dockArm(); } }));
  document.addEventListener('pointerdown', e=>{ if(dockOpen && !dock.contains(e.target)) dockSet(false); }, true);
  document.addEventListener('scroll', e=>{ if(dockOpen && !dock.contains(e.target)) dockSet(false); }, { capture:true, passive:true });
  document.addEventListener('touchmove', e=>{ if(dockOpen && !dock.contains(e.target)) dockSet(false); }, { capture:true, passive:true });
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
