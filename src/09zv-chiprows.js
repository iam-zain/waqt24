/* ------------------------------------------------------------
   Chip rows (category filters on Dua, Aadaab, Ahadees, Qur'an alfaaz, Khaas Din ...):
   folded to ONE line by default (scroll sideways), a chevron at the end opens the full grid and closes it again.
   The chosen chip is kept in view; open/closed is remembered per row (localStorage waqt24_chipOpen).
   Works on every .chip-row, now and in the future, without touching the screens that build them.
   ------------------------------------------------------------ */
(()=>{
  const KEY = 'waqt24_chipOpen';
  let open = {}; try{ open = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; }catch(e){}
  const save = ()=>{ try{ localStorage.setItem(KEY, JSON.stringify(open)); }catch(e){} };
  const rowKey = row => row.id || ((document.getElementById('detailTitle') || {}).textContent || 'row') + ':' + [...document.querySelectorAll('.chip-row')].indexOf(row);
  const chips = row => [...row.children].filter(c=> !c.classList.contains('cr-tog'));
  const sel = row => row.querySelector('.chip.prayed, .chip.active, .chip.on, .chip[aria-pressed="true"]');

  function sync(row){
    if(!row.isConnected) return;
    const k = rowKey(row), list = chips(row);
    let t = row.querySelector(':scope > .cr-tog');
    if(list.length < 3){ if(t) t.remove(); row.classList.remove('cr', 'cr-fold'); return; }
    if(!t){
      t = document.createElement('button'); t.type = 'button'; t.className = 'cr-tog';
      t.innerHTML = '<span class="cr-chev" aria-hidden="true"></span>';
      t.onclick = e=>{ e.stopPropagation(); open[k] = !open[k]; save(); apply(row, k, true); };
    }
    if(row.lastElementChild !== t) row.appendChild(t);
    /* tapping the empty space inside the open panel (not a chip) closes it too */
    if(!row.__crTap){ row.__crTap = true; row.addEventListener('click', e=>{ if(e.target !== row || row.classList.contains('cr-fold')) return; const kk = rowKey(row); if(!open[kk]) return; open[kk] = false; save(); apply(row, kk, true); }); }
    apply(row, k, false);
  }
  function apply(row, k, user){
    const t = row.querySelector(':scope > .cr-tog'); if(!t) return;
    row.classList.add('cr');
    row.classList.add('cr-fold');                         /* measure as one line */
    const over = row.scrollWidth > row.clientWidth + 4;
    const isOpen = !!open[k];
    if(!over && !isOpen){ t.hidden = true; row.classList.remove('cr-fold'); return; }
    t.hidden = false;
    row.classList.toggle('cr-fold', !isOpen);
    t.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    t.setAttribute('aria-label', isOpen ? L({rur:'Ek line mein karein', en:'Show one line'}) : L({rur:'Sab dikhayein', en:'Show all'}));
    if(!isOpen){
      const s = sel(row);
      if(s){ const want = s.offsetLeft - 12; if(user || s.offsetLeft + s.offsetWidth > row.scrollLeft + row.clientWidth - 40 || s.offsetLeft < row.scrollLeft) row.scrollLeft = Math.max(0, want); }
    }
  }
  /* rows are built with innerHTML and filled chip by chip, so look again a frame later */
  let pend = new Set(), raf = 0;
  const queue = row=>{ pend.add(row); if(!raf) raf = requestAnimationFrame(()=>{ raf = 0; const p = [...pend]; pend.clear(); p.forEach(sync); }); };
  const scan = root=>{ if(root.nodeType !== 1) return; if(root.classList.contains('chip-row')) queue(root); root.querySelectorAll && root.querySelectorAll('.chip-row').forEach(queue); };
  new MutationObserver(ms=>{
    ms.forEach(m=>{
      if(m.target.nodeType === 1 && m.target.classList.contains('chip-row')) queue(m.target);
      m.addedNodes.forEach(scan);
    });
  }).observe(document.body, { childList:true, subtree:true });
  document.querySelectorAll('.chip-row').forEach(queue);
  window.addEventListener('resize', ()=> document.querySelectorAll('.chip-row.cr').forEach(queue));
})();
