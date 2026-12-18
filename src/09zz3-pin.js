/* ------------------------------------------------------------
   PIN se chhupayein: chosen private parts (Qaza, Maaf din, Apni Duayein, Calendar notes) open only after a 4-digit PIN.
   - The PIN itself is never stored: only a PBKDF2-SHA256 hash with a random salt (state.pin = { h, salt, lock:{...} }).
   - One correct PIN keeps them open until the app is closed, or until it sat in the background for 5 minutes.
   - 5 wrong tries -> wait 30 s. Forgot PIN -> the only way out is to erase the locked parts' data (asked twice).
   This is a screen guard against someone picking up the phone, not encryption: the data is still on the phone.
   ------------------------------------------------------------ */
const PIN_PARTS = ()=>[['qaza', '🧎', L({rur:'Qaza Namaz ka hisaab', en:'Qaza count'})], ['maaf', '🌸', L({rur:'Maaf Din', en:'Excused Days'})], ['myduas', '🤲', L({rur:'Apni Duayein', en:'My Duas'})], ['calnotes', '📝', L({rur:'Calendar notes', en:'Calendar notes'})], ['sadqa', '🤲', L({rur:'Sadqa ka hisaab', en:'Sadaqah log'})], ['zakat', '💰', L({rur:'Zakat ka hisaab', en:'Zakat'})], ['fitr', '🐐', L({rur:'Fitrah aur Qurbani', en:'Fitrah and Qurbani'})]];
let pinOpenNow = false, pinHiddenAt = 0, pinFails = 0, pinWaitUntil = 0;
function pinSet(){ return !!(state.pin && state.pin.h); }
function pinLocked(part){ return pinSet() && !pinOpenNow && !!(state.pin.lock && state.pin.lock[part]); }
async function pinHash(pin, salt){
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name:'PBKDF2', salt:enc.encode(salt), iterations:150000, hash:'SHA-256' }, key, 256);
  return [...new Uint8Array(bits)].map(b=> b.toString(16).padStart(2, '0')).join('');
}
const pinOk = ()=> !!(window.crypto && crypto.subtle && window.TextEncoder);
async function pinCheck(pin){ return pinSet() && (await pinHash(pin, state.pin.salt)) === state.pin.h; }
document.addEventListener('visibilitychange', ()=>{
  if(document.hidden){ pinHiddenAt = Date.now(); return; }
  if(pinOpenNow && pinHiddenAt && Date.now() - pinHiddenAt > 5 * 60000){ pinOpenNow = false; pinRefreshOutside(); }
});
/* things outside the locked screens that would give them away */
function pinRefreshOutside(){
  try{ updateQazaBadge(); }catch(e){}
  try{ renderMaafBar(); }catch(e){}
  try{ if(document.getElementById('calGrid') || document.querySelector('.cal-cell')) renderCalendar(true); }catch(e){}
}

/* ---- the lock screen shown in place of a locked part ---- */
function pinGate(part, title, onOpen){
  document.getElementById('detailTitle').textContent = title;
  const body = document.getElementById('detailBody');
  body.innerHTML = `<div class="pin-gate">
    <div class="pin-ic">🔒</div>
    <div class="pin-t">${L({rur:'Yeh hissa PIN se band hai', en:'This part is locked with a PIN'})}</div>
    <input type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" id="pinIn" class="pin-in" aria-label="PIN">
    <div class="pin-err" id="pinErr"></div>
    <button type="button" class="qz-btn full md-save" id="pinGo">${L({rur:'Kholein', en:'Unlock'})}</button>
    <button type="button" class="pin-forgot" id="pinForgot">${L({rur:'PIN bhool gaye?', en:'Forgot PIN?'})}</button>
  </div>`;
  const inp = body.querySelector('#pinIn'), err = body.querySelector('#pinErr');
  setTimeout(()=> inp.focus(), 80);
  const go = async ()=>{
    if(Date.now() < pinWaitUntil){ err.textContent = L({rur:`Thoda rukiye: ${Math.ceil((pinWaitUntil - Date.now()) / 1000)} sec`, en:`Please wait ${Math.ceil((pinWaitUntil - Date.now()) / 1000)} s`}); return; }
    if(!/^\d{4}$/.test(inp.value)){ err.textContent = L({rur:'4 ank ka PIN', en:'A 4-digit PIN'}); return; }
    if(await pinCheck(inp.value)){ pinOpenNow = true; pinFails = 0; buzz('done'); pinRefreshOutside(); onOpen(); return; }
    pinFails++; inp.value = ''; buzz([30, 40, 30]);
    if(pinFails >= 5){ pinWaitUntil = Date.now() + 30000; pinFails = 0; err.textContent = L({rur:'5 baar galat. 30 second baad koshish karein.', en:'5 wrong tries. Try again in 30 seconds.'}); }
    else err.textContent = L({rur:'Galat PIN', en:'Wrong PIN'});
  };
  body.querySelector('#pinGo').onclick = go;
  inp.onkeydown = e=>{ if(e.key === 'Enter') go(); };
  body.querySelector('#pinForgot').onclick = ()=> pinForgot();
}
async function pinForgot(){
  const parts = PIN_PARTS().filter(([k])=> state.pin.lock && state.pin.lock[k]).map(([, ic, l])=> ic + ' ' + l).join(', ');
  if(!await appConfirm(L({rur:`PIN wapas paane ka koi tareeqa nahi hai.\n\nPIN hatane ke liye in chhupi cheezon ka data hamesha ke liye mit jayega:\n${parts}\n\nAage badhein?`, en:`There is no way to recover the PIN.\n\nRemoving it erases the data of these locked parts for good:\n${parts}\n\nContinue?`}).replace(/\n/g, '<br>'), L({rur:'Aage badhein', en:'Continue'}))) return;
  if(!await appConfirm(L({rur:'Pakka? Yeh wapas nahi hoga. (Agar backup liya hai to baad mein restore kar sakte hain.)', en:'Sure? This cannot be undone. (If you have a backup you can restore it later.)'}), L({rur:'Haan, mita dein', en:'Yes, erase'}))) return;
  const lk = state.pin.lock || {};
  if(lk.qaza){ try{ const q = qazaState(); QAZA_KEYS.forEach(([k])=> q[k] = 0); }catch(e){} state.qazaPlan = 0; }
  if(lk.maaf && state.maaf) state.maaf.periods = [];
  if(lk.myduas) state.myDuas = [];
  if(lk.calnotes) state.calNotes = {};
  if(lk.sadqa) state.sadqa = [];
  if(lk.zakat){ delete state.zakat; }
  if(lk.fitr){ delete state.fitrQurbani; delete state.fq; }
  state.pin = null; pinOpenNow = false; saveState();
  try{ scheduledNotifDay = null; scheduleNotifications(true); if(typeof nativeSchedule === 'function') nativeSchedule(true); }catch(e){}
  pinRefreshOutside(); showToast(L({rur:'PIN aur chhupa data hata diya gaya', en:'PIN and locked data removed'}), '🔓'); closeModal();
}

/* ---- guard the screens ---- */
(()=>{
  const guard = (name, part, title)=>{
    /* after unlocking, run the screen through its whole chain again (later files add cards to it) */
    const wrap = f=> function(){ const args = arguments, self = this; if(pinLocked(part)){ pinGate(part, title(), ()=> window[name].apply(self, args)); return; } return f.apply(self, args); };
    if(typeof navOrig !== 'undefined' && navOrig[name]) navOrig[name] = wrap(navOrig[name]);
    if(typeof window[name] === 'function') window[name] = wrap(window[name]);
  };
  guard('renderQaza', 'qaza', ()=> 'Qaza Namaz');
  guard('renderMaafScreen', 'maaf', ()=> L({rur:'Maaf Din', en:'Excused Days'}));
  guard('renderMyDuas', 'myduas', ()=> L({rur:'Apni Duayein', en:'My Duas'}));
  guard('renderSadqa', 'sadqa', ()=> L({rur:'Sadqa', en:'Sadaqah'}));
  guard('renderZakat', 'zakat', ()=> L({rur:'Zakat', en:'Zakat'}));
  guard('renderFitrQurbani', 'fitr', ()=> L({rur:'Fitrah aur Qurbani', en:'Fitrah and Qurbani'}));
  /* outside hints */
  const ub = updateQazaBadge; updateQazaBadge = function(){ const r = ub.apply(this, arguments); if(pinLocked('qaza')){ const s = document.getElementById('qazaSub'); if(s) s.textContent = '🔒'; } return r; };
  const mb = renderMaafBar; renderMaafBar = function(){ if(pinLocked('maaf')){ const o = document.getElementById('maafBar'); if(o) o.remove(); return; } return mb.apply(this, arguments); };
  const dc = dayCell; dayCell = function(){ const c = dc.apply(this, arguments); if(pinLocked('calnotes')){ c.classList.remove('has-note'); const m = c.querySelector('.cal-note-mark'); if(m) m.remove(); } return c; };
  const cn = calNoteSection; calNoteSection = function(date){
    if(!pinLocked('calnotes')) return cn.apply(this, arguments);
    const det = document.getElementById('calDetail'); if(!det) return;
    let box = det.querySelector('.cal-note'); if(!box){ box = document.createElement('div'); box.className = 'cal-note'; det.appendChild(box); }
    box.innerHTML = `<button type="button" class="cn-add" id="cnUnlock">🔒 ${L({rur:'Notes PIN se band hain · kholein', en:'Notes are locked · unlock'})}</button>`;
    box.querySelector('#cnUnlock').onclick = ()=>{ openOverlay(()=> pinGate('calnotes', L({rur:'Calendar notes', en:'Calendar notes'}), ()=>{ closeModal(); renderCalendar(true); try{ showDayDetail(date); }catch(e){} })); };
  };
})();

/* ---- settings screen ---- */
function renderPinSettings(step){
  document.getElementById('detailTitle').textContent = L({rur:'PIN Lock', en:'PIN Lock'});
  const body = document.getElementById('detailBody');
  if(!pinOk()){ body.innerHTML = `<div class="backup-note">${L({rur:'Is browser mein PIN nahi lag sakta.', en:'A PIN is not available in this browser.'})}</div>`; return; }
  if(!pinSet() || step === 'new'){
    body.innerHTML = `<div class="pin-gate"><div class="pin-ic">🔐</div>
      <div class="pin-t">${pinSet() ? L({rur:'Naya PIN', en:'New PIN'}) : L({rur:'PIN banayein', en:'Create a PIN'})}</div>
      ${pinSet() ? '' : `<div class="pin-why sm">${L({rur:'Apne amal ko dikhawe (riyakari) se bachane ke liye', en:'To keep your deeds free of showing off (riya)'})}</div>`}
      <input type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="new-password" id="pinA" class="pin-in" placeholder="${L({rur:'4 ank', en:'4 digits'})}">
      <input type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="new-password" id="pinB" class="pin-in" placeholder="${L({rur:'Dobara likhein', en:'Repeat'})}">
      <div class="pin-err" id="pinErr"></div>
      <button type="button" class="qz-btn full md-save" id="pinSave">${L({rur:'PIN save karein', en:'Save PIN'})}</button>
      <div class="backup-note">⚠️ ${L({rur:'PIN yaad rakhein: bhoolne par use wapas paane ka koi tareeqa nahi, sirf chhupa data mita kar PIN hata sakte hain.', en:'Remember the PIN: it cannot be recovered; forgetting it means erasing the locked data to remove it.'})}</div></div>`;
    setTimeout(()=> body.querySelector('#pinA').focus(), 80);
    body.querySelector('#pinSave').onclick = async ()=>{
      const a = body.querySelector('#pinA').value, b = body.querySelector('#pinB').value, err = body.querySelector('#pinErr');
      if(!/^\d{4}$/.test(a)){ err.textContent = L({rur:'4 ank ka PIN chunein', en:'Choose a 4-digit PIN'}); return; }
      if(a !== b){ err.textContent = L({rur:'Dono PIN alag hain', en:'The PINs do not match'}); return; }
      const salt = [...crypto.getRandomValues(new Uint8Array(16))].map(x=> x.toString(16).padStart(2, '0')).join('');
      const lock = (state.pin && state.pin.lock) || { qaza:true, maaf:true, myduas:true, calnotes:true, sadqa:true, zakat:false, fitr:false };
      state.pin = { h:await pinHash(a, salt), salt, lock }; pinOpenNow = true; saveState();
      showToast(L({rur:'PIN lag gaya', en:'PIN set'}), '🔒'); renderPinSettings();
    };
    return;
  }
  const lk = state.pin.lock || (state.pin.lock = {});
  body.innerHTML = `<div class="pin-why">🤍 ${L({rur:'Ibadat Allah aur bande ke beech ka raaz hai. Apne amal ko dikhawe aur riyakari se bachane ke liye, jo cheezein sirf aapki hain unhein PIN ke peeche rakhein.', en:'Worship is between you and Allah. To keep your deeds free of showing off (riya), keep what is only yours behind a PIN.'})}</div>
    <div class="backup-note" style="margin-top:0;">${L({rur:'Jo cheezein chunein, woh PIN ke baad hi khulengi. Ek baar khulne par app band hone tak (ya 5 minute background ke baad tak) khuli rehti hain.', en:'Chosen parts open only after the PIN, then stay open until the app is closed (or 5 minutes in the background).'})}</div>
    <div class="ramzan-card" style="margin:0 0 12px;">${PIN_PARTS().map(([k, ic, l])=> xRow(ic + ' ' + l, '', xSw('pinP_' + k, !!lk[k]))).join('')}</div>
    <div class="ramzan-card" style="margin:0 0 12px; display:flex; flex-direction:column; gap:8px;">
      <button type="button" class="qz-btn full" id="pinLockNow">🔒 ${L({rur:'Abhi band karein', en:'Lock now'})}</button>
      <button type="button" class="qz-btn full" id="pinChange">${L({rur:'PIN badlein', en:'Change PIN'})}</button>
      <button type="button" class="qz-btn full danger" id="pinRemove">${L({rur:'PIN hatayein', en:'Remove PIN'})}</button>
    </div>
    <div class="backup-note">${L({rur:'Yeh parda hai, tijori nahi: data isi phone mein rehta hai aur backup file mein bhi jaata hai.', en:'This is a screen guard, not a safe: the data stays on this phone and is included in backups.'})}</div>`;
  PIN_PARTS().forEach(([k])=>{ body.querySelector('#pinP_' + k).onclick = e=>{ lk[k] = !lk[k]; saveState(); e.currentTarget.classList.toggle('on', lk[k]); pinRefreshOutside(); }; });
  body.querySelector('#pinLockNow').onclick = ()=>{ pinOpenNow = false; pinRefreshOutside(); showToast(L({rur:'Band kar diya', en:'Locked'}), '🔒'); closeModal(); };
  body.querySelector('#pinChange').onclick = ()=> renderPinSettings('new');
  body.querySelector('#pinRemove').onclick = async ()=>{ if(!await appConfirm(L({rur:'PIN hata dein? Chhupi cheezein sab ke liye khul jayengi.', en:'Remove the PIN? Locked parts will be open to anyone.'}), L({rur:'PIN hatayein', en:'Remove PIN'}))) return; state.pin = null; saveState(); pinRefreshOutside(); renderPinSettings(); };
}
navWrap('renderPinSettings', 2);
/* the settings themselves sit behind the PIN too, otherwise anyone could switch the locks off */
(()=>{
  const f = window.renderPinSettings, wrap = g=> function(step){ if(pinSet() && !pinOpenNow){ pinGate('settings', L({rur:'PIN Lock', en:'PIN Lock'}), ()=> g.call(this, step)); return; } return g.apply(this, arguments); };
  if(navOrig.renderPinSettings) navOrig.renderPinSettings = wrap(navOrig.renderPinSettings);
  window.renderPinSettings = wrap(f);
})();
/* entry: Settings > Privacy aur Mazeed > PIN Lock (05-learn.js) */
try{ updateQazaBadge(); }catch(e){}
/* PIN boxes take digits 0-9 only: anything else (letters, spaces, symbols, pasted text) is dropped as it is typed */
document.addEventListener('beforeinput', e=>{
  const t = e.target; if(!t || !t.classList || !t.classList.contains('pin-in')) return;
  if(!e.data || !/\D/.test(e.data)) return;
  e.preventDefault();                                   /* keep only the digits of what was typed or pasted */
  const d = e.data.replace(/\D/g, ''); if(!d) return;
  const a = t.selectionStart ?? t.value.length, b = t.selectionEnd ?? a;
  t.value = (t.value.slice(0, a) + d + t.value.slice(b)).slice(0, 4);
}, true);
document.addEventListener('input', e=>{
  const t = e.target; if(!t || !t.classList || !t.classList.contains('pin-in')) return;
  const v = t.value.replace(/\D/g, '').slice(0, 4); if(v !== t.value) t.value = v;
}, true);
