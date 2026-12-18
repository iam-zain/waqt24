/* ------------------------------------------------------------
   Apni Duayein: the person's own duas (family, exams, someone ill ...), with an optional reminder:
   off / daily at a time / Friday in the last hour after Asr / Tahajjud time.
   state.myDuas = [{ id, t, b, rem:'off'|'daily'|'juma'|'tahajjud', time:'HH:MM' }]
   Reminders go through extraNotifPlan, so both the web timers and the Android schedule get them.
   ------------------------------------------------------------ */
function myDuas(){ if(!Array.isArray(state.myDuas)) state.myDuas = []; return state.myDuas; }
const MD_REM = ()=>[['off', L({rur:'Band', en:'Off'})], ['daily', L({rur:'Roz', en:'Daily'})], ['juma', L({rur:'Juma, Asr ke baad', en:'Friday after Asr'})], ['tahajjud', L({rur:'Tahajjud', en:'Tahajjud'})]];
const mdEsc = s=> String(s || '').replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
function mdResched(){ try{ scheduledNotifDay = null; scheduleNotifications(true); }catch(e){} try{ if(typeof nativeSchedule === 'function') nativeSchedule(true); }catch(e){} }

/* ---- reminders ---- */
(()=>{
  if(typeof extraNotifPlan !== 'function') return;
  const orig = extraNotifPlan;
  extraNotifPlan = function(day){
    const out = orig.apply(this, arguments);
    const list = myDuas().filter(d=> d.rem && d.rem !== 'off'); if(!list.length) return out;
    let sched = null; try{ sched = buildSchedule(day); }catch(e){}
    const by = {}; (sched || []).forEach(p=> by[p.key] = p);
    const dk = dayKey(day);
    list.forEach(d=>{
      let at = null;
      if(d.rem === 'daily'){ const [h, m] = String(d.time || '21:00').split(':').map(Number); at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), h || 0, m || 0); }
      else if(d.rem === 'juma' && day.getDay() === 5 && by.maghrib) at = new Date(by.maghrib.start.getTime() - 45 * 60000);
      else if(d.rem === 'tahajjud' && by.tahajjud) at = new Date(by.tahajjud.start.getTime() + 10 * 60000);
      if(at) out.push({ at, key:dk + 'md' + d.id, title:'🤲 ' + L({rur:'Apni dua', en:'Your dua'}) + ': ' + d.t, body:String(d.b || '').slice(0, 140) });
    });
    return out;
  };
})();

/* ---- the screen ---- */
function renderMyDuas(editId){
  const list = myDuas();
  document.getElementById('detailTitle').textContent = L({rur:'Apni Duayein', en:'My Duas'});
  const ed = editId === 'new' ? { id:'new', t:'', b:'', rem:'off', time:'21:00' } : list.find(d=> d.id === editId);
  const remLbl = d=> d.rem === 'daily' ? '🔔 ' + L({rur:'Roz', en:'Daily'}) + ' ' + (d.time || '21:00') : d.rem === 'juma' ? '🔔 ' + L({rur:'Juma, Asr ke baad', en:'Friday after Asr'}) : d.rem === 'tahajjud' ? '🔔 Tahajjud' : '';
  document.getElementById('detailBody').innerHTML = `
    <div class="backup-note" style="margin-top:0;">${L({rur:'Apni zaati duayein yahan likh lein: ghar walon ke liye, imtihaan, kisi bimar ke liye... Chahein to yaad-dahani bhi lagayein. Yeh sirf isi phone mein rehti hain.', en:'Write your own duas here: for family, exams, someone who is ill... Add a reminder if you like. They stay on this phone only.'})}</div>
    ${ed ? `<div class="ramzan-card md-form">
      <input id="mdT" maxlength="60" placeholder="${L({rur:'Unwan, jaise: Ammi ki sehat', en:'Title, e.g. Mum\u2019s health'})}" value="${mdEsc(ed.t)}">
      <textarea id="mdB" rows="5" placeholder="${L({rur:'Dua ke alfaaz...', en:'Words of the dua...'})}">${mdEsc(ed.b)}</textarea>
      <div class="md-lbl">${L({rur:'Yaad-dahani', en:'Reminder'})}</div>
      <div class="cal-toggle md-rem">${MD_REM().map(([k, l])=>`<button type="button" data-r="${k}" class="${ed.rem === k ? 'active' : ''}">${l}</button>`).join('')}</div>
      <input type="time" id="mdTime" value="${ed.time || '21:00'}" ${ed.rem === 'daily' ? '' : 'hidden'}>
      <div class="md-acts">${ed.id !== 'new' ? `<button type="button" class="qz-btn danger" id="mdDel">${L({rur:'Hatayein', en:'Delete'})}</button>` : ''}<button type="button" class="qz-btn" id="mdCancel">${L({rur:'Rehne dein', en:'Cancel'})}</button><button type="button" class="qz-btn md-save" id="mdSave">${L({rur:'Save karein', en:'Save'})}</button></div>
    </div>` : `<button type="button" class="qz-btn full md-new" id="mdNew">＋ ${L({rur:'Nayi dua likhein', en:'Write a new dua'})}</button>`}
    ${list.length ? list.map(d=>`<div class="aad-card md-item" data-id="${d.id}" role="button" tabindex="0" style="--aad-c:#c58fd6;">
        <div class="aad-ic">🤲</div><div class="aad-info"><div class="aad-title">${mdEsc(d.t)}</div><div class="md-body">${mdEsc(d.b)}</div>${remLbl(d) ? `<div class="aad-cat-lbl">${remLbl(d)}</div>` : ''}</div><div class="chev">✎</div></div>`).join('')
      : (ed ? '' : `<div class="empty-state" style="padding:30px 10px; text-align:center; color:var(--sub); font-size:14px;">${L({rur:'Abhi koi dua nahi likhi.', en:'No duas written yet.'})}</div>`)}`;
  const b = document.getElementById('detailBody');
  const nb = b.querySelector('#mdNew'); if(nb) nb.onclick = ()=> renderMyDuas('new');
  b.querySelectorAll('.md-item').forEach(c=> c.onclick = ()=> renderMyDuas(c.dataset.id));
  if(!ed) return;
  let rem = ed.rem;
  b.querySelectorAll('.md-rem button').forEach(x=> x.onclick = ()=>{ rem = x.dataset.r; b.querySelectorAll('.md-rem button').forEach(y=> y.classList.toggle('active', y === x)); b.querySelector('#mdTime').hidden = rem !== 'daily'; });
  b.querySelector('#mdCancel').onclick = ()=> renderMyDuas();
  const del = b.querySelector('#mdDel'); if(del) del.onclick = ()=>{ const i = list.findIndex(d=> d.id === ed.id); if(i < 0) return; const [gone] = list.splice(i, 1); saveState(); mdResched(); renderMyDuas(); undoToast(L({rur:'Dua hata di', en:'Dua deleted'}), ()=>{ list.splice(i, 0, gone); saveState(); mdResched(); if(document.querySelector('#detailBody .md-item, #detailBody .md-form, #detailBody .md-empty, #mdAdd')) renderMyDuas(); }); };
  b.querySelector('#mdSave').onclick = async ()=>{
    const t = b.querySelector('#mdT').value.trim(), body = b.querySelector('#mdB').value.trim();
    if(!t && !body){ showToast(L({rur:'Kuch to likhiye', en:'Write something first'})); return; }
    const rec = { id:ed.id === 'new' ? Date.now().toString(36) : ed.id, t:t || body.slice(0, 40), b:body, rem, time:b.querySelector('#mdTime').value || '21:00' };
    if(ed.id === 'new') list.unshift(rec); else Object.assign(ed, rec);
    saveState();
    if(rem !== 'off' && 'Notification' in window && Notification.permission === 'default'){ try{ await Notification.requestPermission(); }catch(e){} }
    mdResched(); showToast(L({rur:'Save ho gayi', en:'Saved'}), '🤲'); renderMyDuas();
  };
  setTimeout(()=>{ const i = b.querySelector('#mdT'); if(i && !i.value) i.focus(); }, 50);
}
navWrap('renderMyDuas', 1);

/* ---- entry card at the top of the Dua screen ---- */
function mdEntryCard(){
  const body = document.getElementById('detailBody'); if(!body || body.querySelector('#mdEntry')) return;
  const n = myDuas().length;
  const el = document.createElement('div'); el.className = 'more-item md-entry'; el.id = 'mdEntry'; el.setAttribute('role', 'button'); el.tabIndex = 0;
  el.innerHTML = `<div class="ic">${uiIcon('mydua') || '📝'}</div><div class="lbl">${L({rur:'Apni Duayein', en:'My Duas'})}<span class="lblSub">${n ? L({rur:`${n} likhi hui`, en:`${n} written`}) : L({rur:'Apni zaati duayein likhein, yaad-dahani ke saath', en:'Write your own duas, with reminders'})}</span></div><div class="chev">›</div>`;
  el.onclick = ()=> renderMyDuas();
  const sw = body.querySelector('.search-bar-wrap'); if(sw) sw.before(el); else body.prepend(el);
}
(()=>{
  const hook = f=> function(){ const r = f.apply(this, arguments); try{ mdEntryCard(); }catch(e){} return r; };
  if(navOrig.renderMoreDua) navOrig.renderMoreDua = hook(navOrig.renderMoreDua);   /* the Back button calls this one */
  window.renderMoreDua = hook(window.renderMoreDua);
})();
