/* ------------------------------------------------------------
   Show Cards: one switch for every Home card (Safar strip, prayer card/strip, Juma, missed prayers).
   ON by default. The round cards button on Home flips it; Settings > Home Card has the same switch.
   OFF only hides them; their own settings and "hide for today" stay as they were.
   ------------------------------------------------------------ */
function applyShowCards(){
  const on = state.showCards !== false;
  document.body.classList.toggle('cards-off', !on);
  const b = document.getElementById('cardsBtn');
  if(b){ b.setAttribute('aria-checked', on ? 'true' : 'false'); b.title = on ? L({rur:'Cards chhupayein', en:'Hide cards'}) : L({rur:'Cards dikhayein', en:'Show cards'}); b.classList.toggle('on', on); }
  const r = document.getElementById('cardsRow'); if(r){ const t = r.querySelector('.bulkLabel'); if(t) t.textContent = L({rur:'Show Cards', en:'Show Cards'}); }
}
function setShowCards(on, toast){
  state.showCards = !!on; saveState(); applyShowCards();
  if(toast) showToast(on ? L({rur:'Cards ON', en:'Cards ON'}) : L({rur:'Cards OFF: Settings > Home Card se bhi badal sakte hain', en:'Cards OFF: also in Settings > Home Card'}), on ? '🗂️' : '🙈');
  if(on){ try{ renderHome(); }catch(e){} }
}
(()=>{
  const b = document.getElementById('cardsBtn');
  const flip = ()=>{ setShowCards(state.showCards === false, true); try{ buzz(10); }catch(e){} };
  const row = document.getElementById('cardsRow');
  if(row) row.onclick = flip;   /* the label is part of the tap area too */
  if(b) b.onkeydown = e=>{ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); flip(); } };
  applyShowCards();
})();

/* The Home control bar (Namaz Mode | Show Cards | 5 Farz Namaz) folds away behind its chevron, so only the prayer times show.
   Remembered in state.ctrlFold (open by default). */
function applyCtrlFold(){
  const f = !!state.ctrlFold, t = document.getElementById('ctrlTog');
  document.body.classList.toggle('ctrl-fold', f);
  if(t){ t.setAttribute('aria-expanded', f ? 'false' : 'true'); t.setAttribute('aria-label', f ? L({rur:'Upar ke buttons dikhayein', en:'Show the top controls'}) : L({rur:'Upar ke buttons chhupayein', en:'Hide the top controls'})); }
}
(()=>{
  const t = document.getElementById('ctrlTog');
  if(t) t.onclick = e=>{ e.stopPropagation(); state.ctrlFold = !state.ctrlFold; saveState(); applyCtrlFold(); try{ buzz(8); }catch(err){} };
  applyCtrlFold();
})();
