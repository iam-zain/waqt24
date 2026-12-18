/* ------------------------------------------------------------
   Motion polish (off in calm mode and with reduced motion):
   1) smooth height open/close for Settings groups, chip rows, Khawateen history, Juma / missed cards
   2) numbers count up once when a screen opens (qaza, qaza roze, report %, sadqa, khawateen summary)
   3) tab switches fade and slide (Namaz/Roze, Manual/Automatic and other .cal-toggle tabs)
   ------------------------------------------------------------ */
const motionOff = ()=> document.body.classList.contains('calm') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || typeof Element.prototype.animate !== 'function';
const MO_EASE = 'cubic-bezier(.2,.8,.2,1)';

/* ---- 1. height ---- */
(()=>{
  const MAP = [
    ['.set-grp-t', t=> t.parentElement],
    ['.cr-tog', t=> t.parentElement],
    ['#mfHistT', t=> t.parentElement],
    ['.hc-tog', t=> t.closest('.home-card')],
  ];
  document.addEventListener('click', e=>{
    if(motionOff()) return;
    let box = null;
    for(const [sel, get] of MAP){ const t = e.target.closest && e.target.closest(sel); if(t){ box = get(t); break; } }
    if(!box && e.target.classList && e.target.classList.contains('chip-row') && e.target.classList.contains('cr') && !e.target.classList.contains('cr-fold')) box = e.target;
    if(!box) return;
    (box.getAnimations ? box.getAnimations() : []).forEach(a=> a.cancel());
    const id = box.id, h0 = box.getBoundingClientRect().height;
    requestAnimationFrame(()=>{
      const el = box.isConnected ? box : (id && document.getElementById(id)); if(!el) return;
      const h1 = el.getBoundingClientRect().height; if(Math.abs(h1 - h0) < 2) return;
      const ov = el.style.overflow; el.style.overflow = 'hidden';
      const a = el.animate([{ height:h0 + 'px' }, { height:h1 + 'px' }], { duration:Math.min(380, 200 + Math.abs(h1 - h0) * .25), easing:MO_EASE });
      const end = ()=>{ el.style.overflow = ov; }; a.onfinish = end; a.oncancel = end;
    });
  }, true);
})();

/* ---- 2. count up, only on the first paint of a screen ---- */
const CU_SEL = '.qz-big, .qr-big, .rp-big > b, .sq-stats b, .mf-sum b';
function countUp(el){
  const tn = [...el.childNodes].find(n=> n.nodeType === 3 && /\d/.test(n.nodeValue)); if(!tn) return;
  const m = tn.nodeValue.match(/^(\D*)([\d,]+)(.*)$/s); if(!m) return;
  const target = parseInt(m[2].replace(/,/g, ''), 10); if(!(target > 1)) return;
  const comma = m[2].includes(','), fmt = n=> comma ? n.toLocaleString('en-IN') : String(n);
  const dur = Math.min(900, 380 + target * 6), t0 = performance.now();
  const step = now=>{
    if(!tn.isConnected) return;
    const p = Math.min(1, (now - t0) / dur), v = Math.round(target * (1 - Math.pow(1 - p, 3)));
    tn.nodeValue = m[1] + fmt(v) + m[3];
    if(p < 1) requestAnimationFrame(step);
  };
  tn.nodeValue = m[1] + fmt(0) + m[3]; requestAnimationFrame(step);
}
(()=>{
  const body = document.getElementById('detailBody'); if(!body) return;
  let lastTitle = '';
  new MutationObserver(()=>{
    const t = (document.getElementById('detailTitle') || {}).textContent || '';
    if(t === lastTitle) return; lastTitle = t;
    if(motionOff()) return;
    setTimeout(()=> body.querySelectorAll(CU_SEL).forEach(countUp), 30);
  }).observe(body, { childList:true });
  const orig = closeModal; closeModal = function(){ lastTitle = ''; return orig.apply(this, arguments); };
})();

/* ---- 3. tab switch fade / slide ---- */
(()=>{
  const slide = (els, dir)=> els.forEach(el=>{ if(el && el.isConnected && el.offsetParent !== null) el.animate([{ opacity:0, transform:`translateX(${dir * 14}px)` }, { opacity:1, transform:'none' }], { duration:240, easing:MO_EASE }); });
  document.addEventListener('click', e=>{
    if(motionOff() || !e.target.closest) return;
    const qt = e.target.closest('#qzTabs [data-qt]');
    if(qt){
      if(qt.classList.contains('active')) return;
      const dir = qt.dataset.qt === 'roze' ? 1 : -1;
      requestAnimationFrame(()=> slide([document.getElementById(qt.dataset.qt === 'roze' ? 'qzRozePane' : 'qzNamazPane')], dir));
      return;
    }
    const b = e.target.closest('.cal-toggle > button'); if(!b || b.classList.contains('active')) return;
    const tog = b.parentElement, btns = [...tog.children], was = btns.findIndex(x=> x.classList.contains('active')), dir = btns.indexOf(b) > was ? 1 : -1;
    requestAnimationFrame(()=>{
      if(!tog.isConnected){
        const card = document.getElementById('rpCard'); if(card && tog.classList.contains('rp-tog')) slide([...card.children].slice(1), dir);
        return;
      }
      const sibs = []; let n = tog.nextElementSibling; while(n && sibs.length < 6){ sibs.push(n); n = n.nextElementSibling; }
      slide(sibs, dir);
    });
  }, true);
})();
