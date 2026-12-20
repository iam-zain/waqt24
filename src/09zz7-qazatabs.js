/* ------------------------------------------------------------
   "Qaza Namaz aur Roze": one screen with two tabs (like Safar's Manual / Automatic): Namaz (the whole qaza-namaz
   hisaab, plan included) and Roze (the qaza-roze card). The Deegar item shows both counts when there are any.
   ------------------------------------------------------------ */
let qzTab = 'namaz';
function qazaTabs(){
  const body = document.getElementById('detailBody'); if(!body || body.querySelector('#qzTabs') || !body.querySelector('.qz-total')) return;
  document.getElementById('detailTitle').textContent = L({rur:'Qaza Namaz aur Roze', en:'Qaza Prayers and Fasts'});
  const roza = body.querySelector('#qrCard');
  const nPane = document.createElement('div'); nPane.id = 'qzNamazPane';
  [...body.childNodes].forEach(n=>{ if(n !== roza) nPane.appendChild(n); });
  const rPane = document.createElement('div'); rPane.id = 'qzRozePane'; if(roza) rPane.appendChild(roza);
  const nq = qazaTotal(), nr = typeof qrLeft === 'function' ? qrLeft() : 0;
  const tabs = document.createElement('div'); tabs.className = 'cal-toggle'; tabs.id = 'qzTabs'; tabs.style.padding = '0 0 12px';
  tabs.innerHTML = `<button type="button" data-qt="namaz">🧎 ${L({rur:'Namaz', en:'Prayers'})}${nq ? ` · ${nq}` : ''}</button><button type="button" data-qt="roze">🌙 ${L({rur:'Roze', en:'Fasts'})}${nr ? ` · ${nr}` : ''}</button>`;
  body.append(tabs, nPane, rPane);
  const show = ()=>{ tabs.querySelectorAll('[data-qt]').forEach(b=> b.classList.toggle('active', b.dataset.qt === qzTab)); nPane.hidden = qzTab !== 'namaz'; rPane.hidden = qzTab !== 'roze'; };
  tabs.onclick = e=>{ const b = e.target.closest('[data-qt]'); if(!b || b.dataset.qt === qzTab) return; qzTab = b.dataset.qt; show(); body.scrollTop = 0; };
  show();
}
(()=>{
  const hook = f=> function(){ const r = f.apply(this, arguments); try{ qazaTabs(); }catch(e){} return r; };
  if(typeof navOrig !== 'undefined' && navOrig.renderQaza) navOrig.renderQaza = hook(navOrig.renderQaza);
  window.renderQaza = hook(window.renderQaza);
  /* Deegar: both counts under the name, only the ones that are not zero */
  const ub = updateQazaBadge;
  updateQazaBadge = function(){
    const r = ub.apply(this, arguments);
    if(typeof pinLocked === 'function' && pinLocked('qaza')) return r;
    const s = document.getElementById('qazaSub'); if(!s) return r;
    const nq = qazaTotal(), nr = typeof qrLeft === 'function' ? qrLeft() : 0, parts = [];
    if(nq) parts.push(L({rur:`Namaz ${nq}`, en:`Prayers ${nq}`})); if(nr) parts.push(L({rur:`Roze ${nr}`, en:`Fasts ${nr}`}));
    s.textContent = parts.length ? parts.join(' · ') + ' ' + L({rur:'baaki', en:'left'}) : L({rur:'Chhooti namaz aur roze ka hisaab', en:'Track missed prayers and fasts'});
    return r;
  };
  try{ updateQazaBadge(); }catch(e){}
})();
