/* ------------------------------------------------------------
   Gharwalon ki Namaz: a small tracker for family members (children, parents) next to your own.
   state.family = { members:[{ id, name }], log:{ [dayKey]: { [id]: { fajr:1, zuhr:1, ... } } } }
   Deegar item after Khawateen. Each member: five taps for today (or any day with ‹ ›) and a 7-day %.
   ------------------------------------------------------------ */
let famDay = 0;   /* 0 = today, -1 = yesterday ... */
function famState(){ const f = state.family || (state.family = { members:[], log:{} }); if(!Array.isArray(f.members)) f.members = []; if(!f.log) f.log = {}; return f; }
const FAM_P = [['fajr', 'F'], ['zuhr', 'Z'], ['asr', 'A'], ['maghrib', 'M'], ['isha', 'I']];
const famEsc = s=> String(s || '').replace(/[&<>"]/g, c=>({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' })[c]);
function famWeek(id){
  const F = famState(); let n = 0;
  for(let i = 0; i < 7; i++){ const d = new Date(); d.setDate(d.getDate() - i); const x = ((F.log[dayKey(d)] || {})[id]) || {}; n += FAM_P.filter(([k])=> x[k]).length; }
  return Math.round(n / 35 * 100);
}
function syncFamilyMenu(){
  if(document.querySelector('.more-item[data-open="family"]')) return;
  const after = document.querySelector('.more-item[data-open="maaf"]') || document.querySelector('.more-item[data-open="qaza"]'); if(!after) return;
  const it = document.createElement('div'); it.className = 'more-item'; it.dataset.open = 'family'; it.setAttribute('role', 'button'); it.tabIndex = 0;
  it.innerHTML = `<div class="ic">${(typeof uiIcon === 'function' && uiIcon('family')) || '🏠'}</div><div class="lbl">${L({rur:'Gharwalon ki Namaz', en:'Family prayers'})}<span class="lblSub">${L({rur:'Bachchon aur gharwalon ki namaz ka hisaab', en:'Track prayers for children and family'})}</span></div><div class="chev">›</div>`;
  it.onclick = ()=> openOverlay(()=> renderFamily());
  after.after(it);
}
function renderFamily(){
  document.getElementById('detailTitle').textContent = L({rur:'Gharwalon ki Namaz', en:'Family prayers'});
  const F = famState(), d = new Date(); d.setDate(d.getDate() + famDay); const k = dayKey(d), day = F.log[k] || {};
  const dLbl = famDay === 0 ? L({rur:'Aaj', en:'Today'}) : famDay === -1 ? L({rur:'Kal', en:'Yesterday'}) : `${DOW[d.getDay()]}, ${d.getDate()} ${MON[d.getMonth()]}`;
  const body = document.getElementById('detailBody');
  body.innerHTML = `<div class="aad-intro">${L({rur:'Gharwalon ki namaz yahan mark karein, jaise bachchon ki aadat banane ke liye. Ye sirf aapke phone mein rehta hai.', en:'Mark prayers for family members here, for example to build a habit in children. It stays on your phone only.'})}</div>
    <div class="fam-date"><button type="button" id="famPrev" aria-label="${L({rur:'Pichhla din', en:'Previous day'})}">‹</button><b>${dLbl}</b><button type="button" id="famNext" ${famDay >= 0 ? 'disabled' : ''} aria-label="${L({rur:'Agla din', en:'Next day'})}">›</button></div>
    ${F.members.length ? `<div class="fam-list">${F.members.map(m=>{ const x = day[m.id] || {}, c = FAM_P.filter(([p])=> x[p]).length;
      return `<div class="fam-row" data-id="${m.id}"><div class="fam-h"><b>${famEsc(m.name)}</b><span class="fam-st"><i>${famDay === 0 ? L({rur:'Aaj', en:'Today'}) : L({rur:'Us din', en:'That day'})}: <b>${c}/5</b></i><i>${L({rur:'Pichhle 7 din', en:'Last 7 days'})}: <b>${famWeek(m.id)}%</b> (${Math.round(famWeek(m.id) * 35 / 100)}/35)</i></span><button type="button" class="fam-x" data-del="${m.id}" aria-label="${L({rur:'Hatayein', en:'Remove'})}">✕</button></div>
        <div class="fam-ps">${FAM_P.map(([p, s])=> `<button type="button" class="${x[p] ? 'on' : ''}" data-p="${p}" aria-pressed="${!!x[p]}"><i>${x[p] ? '✓' : s}</i><small>${{ fajr:'Fajr', zuhr:'Zuhr', asr:'Asr', maghrib:'Maghrib', isha:'Isha' }[p]}</small></button>`).join('')}</div></div>`; }).join('')}</div>`
      : `<div class="empty-state">${L({rur:'Abhi koi naam nahi. Neeche se jodein.', en:'No one yet. Add a name below.'})}</div>`}
    <div class="fam-add"><input id="famName" maxlength="30" placeholder="${L({rur:'Naam, jaise: Ayaan', en:'Name, e.g. Ayaan'})}"><button type="button" class="qz-btn" id="famAdd">＋ ${L({rur:'Jodein', en:'Add'})}</button></div>`;
  const redo = ()=>{ const y = body.scrollTop; renderFamily(); body.scrollTop = y; };
  document.getElementById('famPrev').onclick = ()=>{ famDay--; redo(); };
  document.getElementById('famNext').onclick = ()=>{ if(famDay < 0){ famDay++; redo(); } };
  body.querySelectorAll('.fam-row').forEach(row=>{
    const id = row.dataset.id;
    row.querySelectorAll('[data-p]').forEach(b=> b.onclick = ()=>{
      const L0 = F.log[k] || (F.log[k] = {}), x = L0[id] || (L0[id] = {}), p = b.dataset.p;
      if(x[p]) delete x[p]; else x[p] = 1; saveState(); buzz('mark');
      if(FAM_P.every(([q])=> x[q])) showToast(L({rur:'MashaAllah! Paanchon namazein, Allah qubool kare', en:'MashaAllah! All five prayers, may Allah accept'}), '🌟');
      redo();
    });
  });
  body.querySelectorAll('[data-del]').forEach(b=> b.onclick = async ()=>{
    const i = F.members.findIndex(m=> m.id === b.dataset.del); if(i < 0) return;
    if(!(await appConfirm(L({rur:`"${famEsc(F.members[i].name)}" ko list se hata dein?`, en:`Remove "${famEsc(F.members[i].name)}" from the list?`}), L({rur:'Hatayein', en:'Remove'})))) return;
    const [gone] = F.members.splice(i, 1); saveState(); redo();
    undoToast(L({rur:'Naam hata diya', en:'Removed'}), ()=>{ F.members.splice(i, 0, gone); saveState(); redo(); });
  });
  const inp = document.getElementById('famName'), add = ()=>{ const n = inp.value.trim(); if(!n) return; F.members.push({ id:'m' + Date.now().toString(36), name:n }); saveState(); buzz('done'); famDay = 0; redo(); };
  document.getElementById('famAdd').onclick = add; inp.onkeydown = e=>{ if(e.key === 'Enter') add(); };
  /* old days drop off after 120 days */
  Object.keys(F.log).forEach(x=>{ if(hzDaysSince(x) > 120) delete F.log[x]; });
}
navWrap('renderFamily', 1);
setTimeout(()=>{ try{ syncFamilyMenu(); }catch(e){} }, 0);
(()=>{ const o = renderHome; renderHome = function(){ const r = o.apply(this, arguments); try{ syncFamilyMenu(); }catch(e){} return r; }; })();
