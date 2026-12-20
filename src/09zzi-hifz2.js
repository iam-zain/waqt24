/* ------------------------------------------------------------
   Hifz, part 2 (Ayaat tab):
   - Dohraana: a memorised item (●) comes back after 1, 3, 7, 15, 30 days; "Aaj dohraayein" list on top
   - Tap a row's name: Arabic (Indo-Pak, qip/<surah>.json), talaffuz and Roman Urdu meaning
   - "🙈 Khud sunayein": the Arabic is hidden word by word; tap a word to show it
   - ⬇️ Offline: the ayahs' audio is saved in the cache 'waqt24-hifz-audio' (sw.js serves it from there)
   - Memorised: a short glow and a MashaAllah toast (Surah tab too)
   qip/*.json: quran.com Indo-Pak text (alfurqan dataset) + Tanzil transliteration in Roman Urdu style.
   Checked letter by letter against the Uthmani text (quran-json): 6234/6236 identical; 21:88 and 72:16
   differ only by the written noon of the Indo-Pak rasm.
   ------------------------------------------------------------ */
const HZ_GAPS = [1, 3, 7, 15, 30];
const HZ_AUDIO_CACHE = 'waqt24-hifz-audio';
let hzOpenKey = '', hzTest = false, hzReveal = new Set();
const hzDaysSince = k=>{ if(!k) return 999; const [y, m, d] = k.split('-').map(Number); return Math.round((new Date().setHours(12, 0, 0, 0) - new Date(y, m - 1, d, 12).getTime()) / 86400000); };
function hzDue(it){ return it && it.s === 2 && hzDaysSince(it.r) >= HZ_GAPS[Math.min(it.lv || 0, HZ_GAPS.length - 1)]; }
const QIP = {};
function qipLoad(s){ if(!QIP[s]) QIP[s] = fetch('qip/' + s + '.json').then(r=>{ if(!r.ok) throw 0; return r.json(); }).catch(e=>{ delete QIP[s]; throw e; }); return QIP[s]; }
async function hzTexts(from, to){
  const out = [];
  for(let ab = from; ab <= to && out.length < 60; ab++){
    const x = qaSurahAyah(ab); const [ip, mean] = await Promise.all([qipLoad(x.s), trLoad(x.s, isEn() ? 'en' : 'rom').catch(()=> [])]);
    const row = ip[x.a - 1] || ['', '']; out.push({ s:x.s, a:x.a, ar:row[0], tr:row[1], m:mean[x.a - 1] || '' });
  }
  return out;
}
function hzDetailHtml(rows, key){
  let w = 0;
  return `<div class="hz-det">
    <div class="hz-det-bar"><button type="button" data-hzt class="${hzTest ? 'on' : ''}">🙈 ${L({rur:'Khud sunayein', en:'Test yourself'})}</button>${hzTest ? `<button type="button" data-hzall>${L({rur:'Sab dikhayein', en:'Show all'})}</button>` : ''}</div>
    ${rows.map(r=> `<div class="hz-ay"><div class="aj-ar ip hz-ar" dir="rtl" lang="ar">${hzTest ? r.ar.split(/\s+/).map(t=>{ const i = w++; return `<span class="hz-w${hzReveal.has(key + i) ? ' on' : ''}" data-w="${i}">${t}</span>`; }).join(' ') : r.ar} <span class="aj-no">﴿${r.a.toLocaleString('ar-EG')}﴾</span></div>
      ${hzTest ? '' : `<div class="aj-tr">${r.tr}</div><div class="aj-m">${r.m}</div>`}</div>`).join('')}
    ${rows.length >= 60 ? `<div class="qzp-hint">${L({rur:'Pehli 60 ayaat dikhayi gayi hain.', en:'The first 60 ayahs are shown.'})}</div>` : ''}</div>`;
}
async function hzDownload(key, from, to, btn){
  if(!('caches' in window)){ showToast(L({rur:'Is browser mein offline save nahi ho sakta', en:'This browser cannot save offline'})); return; }
  const c = await caches.open(HZ_AUDIO_CACHE), n = to - from + 1; let ok = 0;
  for(let ab = from; ab <= to; ab++){
    const url = qaFile(ab, false, 'a');
    try{
      if(await c.match(url)){ ok++; continue; }
      let res; try{ res = await fetch(url, { mode:'cors' }); }catch(e){ res = await fetch(url, { mode:'no-cors' }); }
      if(res && (res.ok || res.type === 'opaque')){ await c.put(url, res); ok++; }
    }catch(e){}
    if(btn) btn.textContent = `${ok}/${n}`;
  }
  const H = hzState(), it = H[key] || (H[key] = { from, to, t:hzRefTxt(from, to), s:0 }); it.off = ok === n; saveState();
  showToast(ok === n ? L({rur:'Audio offline save ho gaya', en:'Audio saved for offline'}) : L({rur:`${ok}/${n} ayaat save hui; internet check karke dobara koshish karein`, en:`${ok}/${n} saved; check the internet and try again`}), ok === n ? '✅' : '⚠️');
  renderHifz();
}
/* Ayaat tab: due list on top, tap-to-open rows, offline button */
(()=>{
  const orig = renderHifzAyaat;
  renderHifzAyaat = function(){
    orig.apply(this, arguments);
    const P = document.getElementById('hzPane'); if(!P) return;
    const H = hzState(), due = Object.keys(H).filter(k=> hzDue(H[k]));
    if(due.length){
      const box = document.createElement('div'); box.className = 'hz-due';
      box.innerHTML = `<div class="mf-sec">🔁 ${L({rur:'Aaj dohraayein', en:'Revise today'})} <span class="gs-count">${due.length}</span></div>` + due.map(k=> `<div class="hz-due-row"><span><b>${H[k].t}</b><small>${hzRefTxt(H[k].from, H[k].to)}</small></span><button type="button" data-hzd="${k}">✓ ${L({rur:'Dohra liya', en:'Revised'})}</button></div>`).join('');
      P.querySelector('.hifz-sum').after(box);
      box.querySelectorAll('[data-hzd]').forEach(b=> b.onclick = ()=>{ const it = H[b.dataset.hzd]; it.r = dayKey(new Date()); it.lv = Math.min((it.lv || 0) + 1, HZ_GAPS.length - 1); saveState(); buzz('done'); showToast(L({rur:`MashaAllah! Agla dohraana ${HZ_GAPS[it.lv]} din baad`, en:`MashaAllah! Next revision in ${HZ_GAPS[it.lv]} days`}), '🔁'); renderHifz(); });
    }
    P.querySelectorAll('.hifz-row').forEach(row=>{
      const key = row.dataset.key, from = +row.dataset.from, to = +row.dataset.to, it = H[key] || {};
      const acts = row.querySelector('.hifz-acts');
      const dl = document.createElement('button'); dl.type = 'button'; dl.textContent = it.off ? '✅' : '⬇️'; dl.title = it.off ? L({rur:'Offline save hai', en:'Saved offline'}) : L({rur:'Audio offline rakhein', en:'Save audio offline'});
      dl.onclick = e=>{ e.stopPropagation(); if(it.off){ showToast(dl.title, '✅'); return; } dl.disabled = true; hzDownload(key, from, to, dl); };
      acts.prepend(dl);
      const chv = document.createElement('button'); chv.type = 'button'; chv.className = 'hz-chev' + (hzOpenKey === key ? ' up' : '');
      chv.setAttribute('aria-label', hzOpenKey === key ? L({rur:'Band karein', en:'Close'}) : L({rur:'Kholein', en:'Open'})); chv.textContent = '›';
      chv.onclick = e=>{ e.stopPropagation(); hzOpenKey = hzOpenKey === key ? '' : key; hzTest = false; hzReveal.clear(); buzz('tap'); renderHifz(); };
      acts.append(chv);
      if(hzDue(it)) row.classList.add('due');
      const nm = row.querySelector('.hifz-name'); nm.setAttribute('role', 'button'); nm.tabIndex = 0;
      nm.onclick = ()=>{ hzOpenKey = hzOpenKey === key ? '' : key; hzTest = false; hzReveal.clear(); renderHifz(); };
      if(hzOpenKey === key){
        row.classList.add('open');
        const det = document.createElement('div'); det.className = 'hz-det-wrap'; det.innerHTML = `<div class="hz-det"><div class="qzp-hint">${L({rur:'Load ho raha hai…', en:'Loading…'})}</div></div>`;
        row.after(det);
        const draw = rows=>{ det.innerHTML = hzDetailHtml(rows, key);
          det.querySelector('[data-hzt]').onclick = ()=>{ hzTest = !hzTest; hzReveal.clear(); draw(rows); };
          const all = det.querySelector('[data-hzall]'); if(all) all.onclick = ()=>{ det.querySelectorAll('.hz-w').forEach(w=>{ w.classList.add('on'); hzReveal.add(key + w.dataset.w); }); };
          det.querySelectorAll('.hz-w').forEach(w=> w.onclick = ()=>{ w.classList.add('on'); hzReveal.add(key + w.dataset.w); buzz(8); });
          det.onclick = e=>{ if(e.target === det || e.target.classList.contains('hz-ay') || e.target.classList.contains('aj-m') || e.target.classList.contains('aj-tr')){ hzOpenKey = ''; renderHifz(); } };
        };
        hzTexts(from, to).then(draw).catch(()=>{ det.innerHTML = `<div class="hz-det"><div class="empty-state">${L({rur:'Arabi matan load nahi ho saka. Internet check karein.', en:'Could not load the Arabic text. Check the internet.'})}</div></div>`; });
      }
    });
  };
})();
/* status change to ● (both tabs): set the revision start, glow + toast */
document.addEventListener('click', e=>{
  const b = e.target.closest && e.target.closest('#detailBody .hifz-st'); if(!b) return;
  const row = b.closest('.hifz-row'), key = row && row.dataset.key, wasDone = row && row.classList.contains('st2');
  requestAnimationFrame(()=> requestAnimationFrame(()=>{
    if(key){ const it = hzState()[key]; if(it && it.s === 2 && !wasDone){ it.r = dayKey(new Date()); it.lv = 0; saveState(); } }
    const now = key ? document.querySelector(`#detailBody .hifz-row[data-key="${key}"]`) : (b.dataset.hs ? (document.querySelector(`#detailBody .hifz-st[data-hs="${b.dataset.hs}"]`) || {}).parentElement : null);
    const done = !!(now && now.classList.contains('st2'));
    if(!wasDone && done){
      showToast(L({rur:'MashaAllah! Yaad ho gayi', en:'MashaAllah! Memorised'}), '🌟');
      const r2 = now; if(r2 && !motionOff()) r2.animate([{ boxShadow:'0 0 0 0 rgba(255,214,110,0)' }, { boxShadow:'0 0 0 6px rgba(255,214,110,.45)' }, { boxShadow:'0 0 0 0 rgba(255,214,110,0)' }], { duration:900, easing:'ease-out' });
    }
  }));
}, true);
