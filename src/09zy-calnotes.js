/* ------------------------------------------------------------
   Calendar notes + "Phone calendar mein jodein"
   - Any date in Taareekh can carry the person's own note (state.calNotes['YYYY-MM-DD'] = text); the cell shows a 📝 mark.
   - Khaas Din gets a button that saves the coming Islamic dates (and, if wanted, these notes) as an .ics file
     that Google / Samsung / Apple calendars import. Hijri dates are calculated; moon sighting can move them a day.
   ------------------------------------------------------------ */
function calNotes(){ if(!state.calNotes || typeof state.calNotes !== 'object') state.calNotes = {}; return state.calNotes; }
const cnEsc = s=> String(s || '').replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);

/* ---- calendar cell mark ---- */
(()=>{
  const orig = dayCell;
  dayCell = function(date){
    const c = orig.apply(this, arguments);
    if(calNotes()[ymd(date)]){ c.classList.add('has-note'); c.insertAdjacentHTML('beforeend', '<span class="cal-note-mark" aria-hidden="true">📝</span>'); }
    return c;
  };
})();

/* ---- note section in the day detail ---- */
function calNoteSection(date, editing){
  const det = document.getElementById('calDetail'); if(!det) return;
  let box = det.querySelector('.cal-note'); if(!box){ box = document.createElement('div'); box.className = 'cal-note'; det.appendChild(box); }
  const k = ymd(date), txt = calNotes()[k] || '';
  if(editing){
    box.innerHTML = `<div class="cn-head">📝 ${L({rur:'Note', en:'Note'})}</div><textarea id="cnText" rows="3" maxlength="600" placeholder="${L({rur:'Is din ke liye kuch likhein: koi dawat, safar, kisi ki barsi, ibadat ka iraada...', en:'Write something for this day: an invite, a trip, an anniversary, an intention...'})}">${cnEsc(txt)}</textarea>
      <div class="cn-acts">${txt ? `<button type="button" class="qz-btn danger" id="cnDel">${L({rur:'Hatayein', en:'Delete'})}</button>` : ''}<button type="button" class="qz-btn" id="cnCancel">${L({rur:'Rehne dein', en:'Cancel'})}</button><button type="button" class="qz-btn md-save" id="cnSave">${L({rur:'Save', en:'Save'})}</button></div>`;
    const ta = box.querySelector('#cnText'); setTimeout(()=>{ ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }, 30);
    const finish = ()=>{ saveState(); try{ renderCalendar(true); }catch(e){} calNoteSection(date, false); };
    box.querySelector('#cnSave').onclick = ()=>{ const v = ta.value.trim(); if(v) calNotes()[k] = v; else delete calNotes()[k]; finish(); showToast(L({rur:'Note save ho gaya', en:'Note saved'}), '📝'); };
    box.querySelector('#cnCancel').onclick = ()=> calNoteSection(date, false);
    const d = box.querySelector('#cnDel'); if(d) d.onclick = ()=>{ delete calNotes()[k]; finish(); };
    return;
  }
  box.innerHTML = txt
    ? `<div class="cn-head">📝 ${L({rur:'Note', en:'Note'})}<button type="button" class="cn-edit" id="cnEdit">✎ ${L({rur:'Badlein', en:'Edit'})}</button></div><div class="cn-text">${cnEsc(txt)}</div>`
    : `<button type="button" class="cn-add" id="cnEdit">＋ ${L({rur:'Is din ka note likhein', en:'Add a note for this day'})}</button>`;
  box.querySelector('#cnEdit').onclick = ()=> calNoteSection(date, true);
}
(()=>{
  const orig = showDayDetail;
  showDayDetail = function(date){ const r = orig.apply(this, arguments); try{ calNoteSection(date, false); }catch(e){} return r; };
})();

/* ---- .ics export ---- */
function icsText(withNotes){
  const pad = n=> String(n).padStart(2, '0');
  const dstr = d=> d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate());
  const esc = s=> String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const ev = [];
  const add = (d, title, desc, uid)=>{ const e = new Date(d); e.setDate(e.getDate() + 1);
    ev.push(['BEGIN:VEVENT', 'UID:' + uid + '@waqt24', 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + dstr(d), 'DTEND;VALUE=DATE:' + dstr(e), 'SUMMARY:' + esc(title), 'DESCRIPTION:' + esc(desc), 'TRANSP:TRANSPARENT', 'END:VEVENT'].join('\r\n')); };
  const moon = L({rur:'Hijri tareekh hisaab se hai; chand dekhne par ek din aage-peeche ho sakti hai.', en:'Hijri date is calculated; moon sighting can move it by a day.'});
  let list = []; try{ list = islamicEventsList().filter(e=> e.tag !== 'waqia'); }catch(e){}   /* same set as Khaas Din > Sabhi */
  list.forEach((e, i)=>{
    if(e.nights) e.nights.forEach(n=> add(n.greg, `${e.ic} ${e.name} · ${n.day}`, n.hijri + '\n' + moon, 'ev' + i + 'n' + n.day + dstr(n.greg)));
    else add(e.greg, `${e.ic} ${e.name}`, e.hijri + (e.note ? '\n' + e.note : '') + '\n' + moon, 'ev' + i + dstr(e.greg));
  });
  if(withNotes) Object.entries(calNotes()).forEach(([k, v])=>{ const d = new Date(k + 'T12:00:00'); if(!isNaN(d)) add(d, '📝 ' + v.split('\n')[0].slice(0, 60), v, 'note' + k.replace(/-/g, '')); });
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Waqt24//Islami Tareekhen//UR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Waqt24', ...ev, 'END:VCALENDAR'].join('\r\n') + '\r\n';
}
async function exportIcs(withNotes){
  const name = 'waqt24-islami-tareekhen.ics';
  const blob = new Blob([icsText(withNotes)], { type:'text/calendar' });
  try{
    const f = new File([blob], name, { type:'text/calendar' });
    if(navigator.canShare && navigator.canShare({ files:[f] })){ await navigator.share({ files:[f], title:'Waqt24' }); return; }
  }catch(e){ if(e && e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  showToast(L({rur:'File save hui: ise kholein, calendar mein jud jayegi', en:'File saved: open it to add to your calendar'}), '📅');
}
(()=>{
  const add = f=> function(){
    const r = f.apply(this, arguments);
    try{
      const body = document.getElementById('detailBody'); if(!body || body.querySelector('#icsBox')) return r;
      const n = Object.keys(calNotes()).length;
      const box = document.createElement('div'); box.id = 'icsBox'; box.className = 'ics-box';
      box.innerHTML = `<button type="button" class="qz-btn full" id="icsBtn">📅 ${L({rur:'Phone calendar mein jodein', en:'Add to phone calendar'})}</button>
        ${n ? `<label class="ics-notes"><input type="checkbox" id="icsNotes" checked> ${L({rur:`Apne ${n} calendar note bhi`, en:`Include my ${n} calendar notes`})}</label>` : ''}
        <div class="ics-sub">${L({rur:'Aane wale saal ki Islami tareekhen ek file mein; kholte hi Google / Samsung calendar mein jud jaati hain.', en:'The coming year\u2019s Islamic dates in one file; open it to add them to Google / Samsung calendar.'})}</div>`;
      const aaj = body.querySelector('.kd-aaj'); if(aaj) aaj.after(box); else body.prepend(box);
      box.querySelector('#icsBtn').onclick = ()=>{ const c = box.querySelector('#icsNotes'); exportIcs(!!(c && c.checked)); };
    }catch(e){}
    return r;
  };
  if(navOrig.renderIslamicEvents) navOrig.renderIslamicEvents = add(navOrig.renderIslamicEvents);
  window.renderIslamicEvents = add(window.renderIslamicEvents);
})();
