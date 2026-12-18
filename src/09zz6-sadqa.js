/* ------------------------------------------------------------
   Sadqa ka hisaab: a private log of charity (what, when, and an amount if wanted), with this month's count and
   total and a month-by-month history. Lives in Deegar, right after Zakat; can sit behind the PIN (riyakari se bachao).
   state.sadqa = [{ id, d:'YYYY-MM-DD', n:'text', a:number|null }]
   ------------------------------------------------------------ */
function sadqaList(){ if(!Array.isArray(state.sadqa)) state.sadqa = []; return state.sadqa; }
const sqEsc = s=> String(s || '').replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const sqMoney = n=> '₹' + Math.round(n).toLocaleString('en-IN');
function syncSadqaMenu(){
  if(document.querySelector('.more-item[data-open="sadqa"]')) return;
  const after = document.querySelector('.more-item[data-open="zakat"]') || document.querySelector('.more-item[data-open="qaza"]'); if(!after) return;   /* right after Zakat */
  const it = document.createElement('div'); it.className = 'more-item'; it.dataset.open = 'sadqa'; it.setAttribute('role', 'button'); it.tabIndex = 0;
  it.innerHTML = `<div class="ic">${(typeof uiIcon === 'function' && uiIcon('sadqa')) || '🤲'}</div><div class="lbl">${L({rur:'Sadqa', en:'Sadaqah'})}<span class="lblSub">${L({rur:'Apne sadqe ka chhupa hisaab', en:'A private log of your charity'})}</span></div><div class="chev">›</div>`;
  it.onclick = ()=> openOverlay(()=> renderSadqa());
  after.after(it);
}
function renderSadqa(){
  const list = sadqaList(), today = ymd(new Date()), mk = today.slice(0, 7);
  document.getElementById('detailTitle').textContent = L({rur:'Sadqa', en:'Sadaqah'});
  const thisM = list.filter(x=> x.d.slice(0, 7) === mk), sum = arr=> arr.reduce((n, x)=> n + (+x.a || 0), 0);
  const byMonth = {}; list.slice().sort((a, b)=> b.d.localeCompare(a.d) || b.id.localeCompare(a.id)).forEach(x=>{ (byMonth[x.d.slice(0, 7)] = byMonth[x.d.slice(0, 7)] || []).push(x); });
  const mName = k=>{ const [y, m] = k.split('-').map(Number); return MON[m - 1] + ' ' + y; };
  document.getElementById('detailBody').innerHTML = `
    <div class="pin-why">🤍 ${L({rur:'Chhupa kar diya gaya sadqa ka bada ajr hai. Yeh hisaab sirf aapke liye hai; chahein to PIN Lock se ise chhupa lein.', en:'Charity given in secret carries great reward. This log is only for you; you can hide it with PIN Lock.'})}</div>
    <div class="ramzan-card sq-month" style="margin:0 0 12px;">
      <div class="sq-mh">${L({rur:'Is mahine', en:'This month'})} · ${mName(mk)}</div>
      <div class="sq-stats"><div><b>${thisM.length}</b><span>${L({rur:'baar', en:'times'})}</span></div><div><b>${sum(thisM) ? sqMoney(sum(thisM)) : '–'}</b><span>${L({rur:'kul raqam', en:'total'})}</span></div></div>
    </div>
    <div class="ramzan-card md-form" style="margin:0 0 12px;">
      <div class="md-lbl">${L({rur:'Naya sadqa likhein', en:'Add a sadaqah'})}</div>
      <input id="sqN" maxlength="80" placeholder="${L({rur:'Kya diya? jaise: masjid mein, kisi zaroorat-mand ko khana...', en:'What? e.g. at the masjid, food for someone in need...'})}">
      <div class="sq-row"><input type="number" id="sqA" min="0" step="1" inputmode="numeric" placeholder="${L({rur:'₹ (agar chahein)', en:'₹ (optional)'})}"><input type="date" id="sqD" value="${today}" max="${today}"></div>
      <button type="button" class="qz-btn full md-save" id="sqAdd">＋ ${L({rur:'Jodein', en:'Add'})}</button>
    </div>
    ${Object.keys(byMonth).length ? Object.keys(byMonth).map(k=>`<div class="mf-yr">${mName(k)} · ${byMonth[k].length} ${L({rur:'baar', en:'times'})}${sum(byMonth[k]) ? ' · ' + sqMoney(sum(byMonth[k])) : ''}</div>
      <div class="ramzan-card sq-list" style="margin:0 0 10px;">${byMonth[k].map(x=>`<div class="stats-row"><span class="sq-n"><small>${+x.d.slice(8)} ${MON[+x.d.slice(5, 7) - 1].slice(0, 3)}</small> ${sqEsc(x.n) || L({rur:'Sadqa', en:'Sadaqah'})}</span><span style="display:flex; align-items:center; gap:10px;">${x.a ? `<b>${sqMoney(x.a)}</b>` : ''}<button type="button" class="mf-del" data-id="${x.id}" aria-label="${L({rur:'Hatayein', en:'Remove'})}">✕</button></span></div>`).join('')}</div>`).join('')
      : `<div class="mf-empty" style="text-align:center; padding:16px 0;">${L({rur:'Abhi koi sadqa nahi likha.', en:'Nothing logged yet.'})}</div>`}`;
  const b = document.getElementById('detailBody');
  b.querySelector('#sqAdd').onclick = ()=>{
    const n = b.querySelector('#sqN').value.trim(), a = Math.max(0, Math.round(+b.querySelector('#sqA').value || 0)), d = b.querySelector('#sqD').value || today;
    if(!n && !a){ showToast(L({rur:'Kya diya ya kitna, kuch to likhiye', en:'Write what or how much'})); return; }
    list.push({ id:Date.now().toString(36), d:d > today ? today : d, n, a:a || null }); saveState(); buzz('mark');
    showToast(L({rur:'Allah qubool farmaye', en:'May Allah accept it'}), '🤲'); renderSadqa();
  };
  b.querySelectorAll('.mf-del').forEach(x=> x.onclick = ()=>{ const i = list.findIndex(e=> e.id === x.dataset.id); if(i < 0) return; const [gone] = list.splice(i, 1); saveState(); renderSadqa(); undoToast(L({rur:'Entry hata di', en:'Entry removed'}), ()=>{ list.splice(i, 0, gone); saveState(); renderSadqa(); }); });
}
try{ syncSadqaMenu(); }catch(e){}
