/* ------------------------------------------------------------
   Motion, part 2 (all off in calm mode / reduced motion, via motionOff()):
   1) Aaj ka Sabaq: progress ring fills smoothly from its last value; a freshly ticked card's ✓ pops
   2) Home card swipe: a hint layer behind the card ("Aaj ke liye chhupayein") that shows as you drag
   3) Namaz ✓ / ~ / ⏳: a ripple from the tap point and a small pop
   4) Bottom tabs: the new tab slides in from the side of the tab you came from
   5) Qibla: on open, the needle sweeps from 0° round to the Qibla once
   ------------------------------------------------------------ */

/* ---- 1. Aaj ring + tick ---- */
let ajRingPct = null, ajJustRead = '';
(()=>{
  const hasNav = typeof navOrig !== 'undefined' && navOrig.renderAaj, orig = hasNav ? navOrig.renderAaj : renderAaj;
  const wrapped = function(){
    const r = orig.apply(this, arguments);
    try{
      const ring = document.querySelector('#detailBody .aj-ring'); if(!ring) return r;
      const to = parseFloat(ring.style.getPropertyValue('--p')) || 0;
      if(ajRingPct !== null && ajRingPct !== to && !motionOff()){
        const from = ajRingPct; ring.style.setProperty('--p', from);
        const t0 = performance.now(), dur = 520;
        const step = now=>{ const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3); ring.style.setProperty('--p', (from + (to - from) * e).toFixed(2)); if(p < 1 && ring.isConnected) requestAnimationFrame(step); };
        requestAnimationFrame(step);
        if(to > from) ring.animate([{ transform:'scale(1)' }, { transform:'scale(1.08)' }, { transform:'scale(1)' }], { duration:420, delay:300, easing:'ease-out' });
      }
      ajRingPct = to;
      if(ajJustRead){ const tk = document.querySelector(`#detailBody .aj-card[data-k="${ajJustRead}"] .aj-tick`); if(tk && !motionOff()) tk.animate([{ transform:'scale(0)' }, { transform:'scale(1.6)' }, { transform:'scale(1)' }], { duration:420, easing:'cubic-bezier(.2,.8,.2,1)' }); ajJustRead = ''; }
    }catch(e){}
    return r;
  };
  if(hasNav) navOrig.renderAaj = wrapped; else renderAaj = wrapped;   /* the nav wrapper (window.renderAaj) calls navOrig.renderAaj */
  const om = aajMark; aajMark = function(k){ const had = aajState().read.includes(k); const r = om.apply(this, arguments); if(!had && aajState().read.includes(k)) ajJustRead = k; return r; };
  const oc = closeModal; closeModal = function(){ ajRingPct = null; return oc.apply(this, arguments); };
})();

/* ---- 2. swipe hint behind Home cards ---- */
(()=>{
  let hint = null, card = null;
  const ensure = el=>{
    if(hint && card === el) return hint;
    if(hint) hint.remove();
    card = el; const r = el.getBoundingClientRect();
    hint = document.createElement('div'); hint.className = 'hc-hint';
    hint.innerHTML = `<span>🙈 ${L({rur:'Aaj ke liye chhupayein', en:'Hide for today'})}</span><span>${L({rur:'Aaj ke liye chhupayein', en:'Hide for today'})} 🙈</span>`;
    Object.assign(hint.style, { top:r.top + 'px', left:r.left + 'px', width:r.width + 'px', height:r.height + 'px' });
    document.body.appendChild(hint); return hint;
  };
  const clear = ()=>{ if(hint){ const h = hint; h.style.opacity = '0'; setTimeout(()=> h.remove(), 200); } hint = null; card = null; };
  new MutationObserver(muts=>{
    if(motionOff()) return;
    for(const m of muts){
      const el = m.target; if(!el.classList || !el.classList.contains('home-card') && el.id !== 'homeHero' && el.id !== 'safarStrip') continue;
      const tx = (el.style.transform || '').match(/translateX\((-?[\d.]+)px\)/);
      if(el.classList.contains('dragging') && tx){ const dx = +tx[1], h = ensure(el); h.classList.toggle('left', dx < 0); h.style.opacity = String(Math.min(1, Math.abs(dx) / 90)); const w = h.offsetWidth, gap = Math.max(0, w - Math.abs(dx) + 6); h.style.clipPath = dx < 0 ? `inset(0 0 0 ${gap}px round 14px)` : `inset(0 ${gap}px 0 0 round 14px)`; }
      else if(card === el && !el.classList.contains('dragging')) clear();
    }
  }).observe(document.getElementById('tab-home') || document.body, { attributes:true, attributeFilter:['style', 'class'], subtree:true });
  document.addEventListener('touchend', ()=> setTimeout(()=>{ if(card && !card.classList.contains('dragging')) clear(); }, 260), true);
})();

/* ---- 3. namaz mark ripple + pop ---- */
document.addEventListener('pointerdown', e=>{
  const b = e.target.closest && e.target.closest('.dot-btn[data-set]'); if(!b || motionOff()) return;
  const r = b.getBoundingClientRect(), s = document.createElement('i'); s.className = 'mk-ripple ' + (b.dataset.set || '');
  s.style.left = (e.clientX - r.left) + 'px'; s.style.top = (e.clientY - r.top) + 'px';
  b.appendChild(s); setTimeout(()=> s.remove(), 600);
}, true);
document.addEventListener('click', e=>{
  const b = e.target.closest && e.target.closest('.dot-btn[data-set]'); if(!b || motionOff()) return;
  const key = b.dataset.prayer, set = b.dataset.set;
  requestAnimationFrame(()=>{ const nb = document.querySelector(`.dot-btn[data-prayer="${key}"][data-set="${set}"]`); if(nb && nb.animate) nb.animate([{ transform:'scale(.7)' }, { transform:'scale(1.22)' }, { transform:'scale(1)' }], { duration:360, easing:'cubic-bezier(.2,.8,.2,1)' }); });
}, true);

/* ---- 4. bottom tabs slide in from the side you came from ---- */
(()=>{
  const order = ['home', 'calendar', 'explore', 'more'];
  let cur = (document.querySelector('.tab-btn.active') || {}).dataset; cur = cur ? cur.tab : 'home';
  document.addEventListener('click', e=>{
    const b = e.target.closest && e.target.closest('.tab-btn[data-tab]'); if(!b) return;
    const to = b.dataset.tab, from = cur; cur = to;
    if(motionOff() || to === from) return;
    const dir = order.indexOf(to) > order.indexOf(from) ? 1 : -1;
    requestAnimationFrame(()=>{ const sc = document.getElementById('tab-' + to); if(sc && sc.animate) sc.animate([{ transform:`translateX(${dir * 28}px)`, opacity:.35 }, { transform:'none', opacity:1 }], { duration:320, easing:'cubic-bezier(.22,1,.36,1)' }); });
  }, true);
})();

/* ---- 5. Qibla: one sweep from 0° to the Qibla on open ---- */
let qsSweepId = 0;
function qsSweep(bearing){
  if(motionOff()) return;
  const needle = document.getElementById('qiblaNeedle'); if(!needle) return;
  const id = ++qsSweepId, t0 = performance.now(), dur = 1100;
  const step = now=>{
    if(id !== qsSweepId || !needle.isConnected) return;
    if(qiblaOrientHandler && document.querySelector('.qs-stage.live')) return;   /* the live compass has taken over */
    const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3), a = bearing * e;
    needle.style.transform = `rotate(${a}deg)`; qsUpright(a);
    if(p < 1) requestAnimationFrame(step);
  };
  needle.style.transform = 'rotate(0deg)'; qsUpright(0); requestAnimationFrame(step);
}
