/* ------------------------------------------------------------
   Hifz Tracker: a second tab "Ayaat" next to "Surah".
   - Qur'ani Duain: every du'a in the app whose reference is a Qur'an ayah (Rabbana and others), ready to track
   - Meri Ayaat: the person's own ranges, added by Surah, Para, Manzil, Page or search
   Each item: status ○ / ◐ / ● (like the surahs), 🎧 each ayah 3 times, 📖 open the page.
   state.hifzAyat = { [key]: { from, to, t, s, r } }   (from/to = absolute ayah numbers 1..6236)
   ------------------------------------------------------------ */
let hifzTab = 'surah', hzAddOpen = false, hzMode = 'surah', hzSearch = '';
const MANZIL_START = [[1, 1], [5, 1], [10, 1], [17, 1], [26, 1], [37, 1], [50, 1]];
const HZ_FAMOUS = [
  [{rur:'Ayat-ul-Kursi', en:'Ayat al-Kursi'}, 2, 255, 255], [{rur:'Surah Baqarah ki aakhri 2 ayaat', en:'Last 2 ayahs of al-Baqarah'}, 2, 285, 286],
  [{rur:'Surah Kahf ki pehli 10 ayaat', en:'First 10 ayahs of al-Kahf'}, 18, 1, 10], [{rur:'Surah Hashr ki aakhri 3 ayaat', en:'Last 3 ayahs of al-Hashr'}, 59, 22, 24],
  [{rur:'Surah Taubah ki aakhri 2 ayaat', en:'Last 2 ayahs of at-Tawbah'}, 9, 128, 129],
];
function hzState(){ if(!state.hifzAyat || typeof state.hifzAyat !== 'object') state.hifzAyat = {}; return state.hifzAyat; }
function hzRefTxt(from, to){
  const a = qaSurahAyah(from), b = qaSurahAyah(to), nm = s=> QURAN_SURAHS[s - 1].name;
  if(from === to) return `${nm(a.s)} ${a.s}:${a.a}`;
  return a.s === b.s ? `${nm(a.s)} ${a.s}:${a.a}–${b.a}` : `${nm(a.s)} ${a.s}:${a.a} – ${nm(b.s)} ${b.s}:${b.a}`;
}
function hzDuas(){
  return DUAS.map(d=>{ const r = qaRefRange(d.ref); return r ? { key:'d:' + r.from + '-' + r.to, from:r.from, to:r.to, t:isEn() && d.ent ? d.ent : d.title, dua:d } : null; }).filter(Boolean)
    .filter((x, i, arr)=> arr.findIndex(y=> y.key === x.key) === i);
}
function hzListen(from, to){
  try{ qaEls(); qa.rep = 3; qa.repCount = 0; qa.on = true; qa.syncPage = state.quranPage || qa.syncPage; qa.part = 'a'; qa.abs = from; qa.exact = true; qa.end = to;
    const x = qaSurahAyah(from); qa.bism = x.a === 1 && qaHasBism(x.s); qa.cur.pause(); qaPlayCurrent();
    showToast(L({rur:'Har ayat 3 baar sunai jayegi', en:'Each ayah will play 3 times'}), '🎧'); }
  catch(e){ showToast(L({rur:'Audio shuru nahi ho saka', en:'Could not start audio'})); }
}
function hzAdd(from, to, t){
  const H = hzState(), key = 'u:' + from + '-' + to;
  if(H[key]){ showToast(L({rur:'Ye ayaat pehle se list mein hain', en:'Already in your list'}), 'ℹ️'); return false; }
  H[key] = { from, to, t:t || hzRefTxt(from, to), s:1, at:Date.now() }; saveState(); buzz('done');
  showToast(L({rur:'Hifz list mein jud gayi', en:'Added to your Hifz list'}), '✅'); return true;
}
function hzRow(key, from, to, title, mine){
  const it = hzState()[key] || {}, st = it.s || 0, n = to - from + 1;
  const stLbl = st === 2 ? L({rur:'Yaad hai', en:'Memorised'}) : st === 1 ? L({rur:'Yaad ho rahi', en:'Learning'}) : L({rur:'Baaki', en:'Not yet'});
  return `<div class="hifz-row st${st}" data-key="${key}" data-from="${from}" data-to="${to}">
    <button type="button" class="hifz-st" data-hzs="${key}" aria-label="${stLbl}">${st === 2 ? '●' : st === 1 ? '◐' : '○'}</button>
    <span class="hifz-name"><b>${title}</b><small>${hzRefTxt(from, to)} · ${n} ${L({rur:'ayat', en:n === 1 ? 'ayah' : 'ayahs'})} · ${stLbl}</small></span>
    <span class="hifz-acts"><button type="button" data-hzl title="${L({rur:'Sunein (har ayat 3 baar)', en:'Listen (each ayah 3 times)'})}">🎧</button><button type="button" data-hzo title="${L({rur:'Padhein', en:'Read'})}">📖</button>${mine ? `<button type="button" data-hzx title="${L({rur:'Hatayein', en:'Remove'})}">✕</button>` : ''}</span></div>`;
}
function hzAddForm(){
  const opt = (arr, sel)=> arr.map(([v, l])=> `<option value="${v}"${v === sel ? ' selected' : ''}>${l}</option>`).join('');
  const modes = [['surah', 'Surah'], ['para', 'Para'], ['manzil', 'Manzil'], ['page', L({rur:'Safha', en:'Page'})], ['search', '🔎']];
  let f = '';
  if(hzMode === 'surah') f = `<label>Surah<select id="hzS">${opt(QURAN_SURAHS.map(s=> [s.n, s.n + '. ' + s.name]), 1)}</select></label>
    <div class="hz-two"><label>${L({rur:'Ayat se', en:'From ayah'})}<input id="hzA1" type="number" min="1" value="1" inputmode="numeric"></label><label>${L({rur:'Ayat tak', en:'To ayah'})}<input id="hzA2" type="number" min="1" value="7" inputmode="numeric"></label></div>`;
  else if(hzMode === 'para' || hzMode === 'manzil') f = `<label>${hzMode === 'para' ? 'Para' : 'Manzil'}<select id="hzP">${opt(hzMode === 'para' ? QURAN_PARAS.map(p=> [p.n, p.n + '. ' + p.name]) : MANZIL_START.map((x, i)=> [i + 1, 'Manzil ' + (i + 1) + ' · ' + QURAN_SURAHS[x[0] - 1].name]), 1)}</select></label>
    <label>${L({rur:'Shuru se kitni ayaat?', en:'How many ayahs from the start?'})}<input id="hzN" type="number" min="1" max="300" value="10" inputmode="numeric"></label>`;
  else if(hzMode === 'page') f = `<label>${L({rur:'Safha number', en:'Page number'})} (1–${QA_PAGE_FIRST.length})<input id="hzPg" type="number" min="1" max="${QA_PAGE_FIRST.length}" value="${state.quranPage || 1}" inputmode="numeric"></label>
    <div class="qzp-hint">${L({rur:'Us safhe ki saari ayaat jud jayengi.', en:'All the ayahs on that page are added.'})}</div>`;
  else f = `<input id="hzQ" type="search" autocomplete="off" placeholder="${L({rur:'Jaise: 2:255, Kursi, Kahf, Rabbana…', en:'e.g. 2:255, Kursi, Kahf, Rabbana…'})}" value="${hzSearch.replace(/"/g, '&quot;')}"><div id="hzRes" class="hz-res"></div>`;
  return `<div class="hz-add">
    <div class="cal-toggle hz-modes">${modes.map(([k, l])=> `<button type="button" data-hzm="${k}" class="${hzMode === k ? 'active' : ''}">${l}</button>`).join('')}</div>
    <div class="hz-form">${f}${hzMode !== 'search' ? `<label>${L({rur:'Naam (chahein to)', en:'Name (optional)'})}<input id="hzT" maxlength="60" placeholder="${L({rur:'Jaise: Fajr ke liye', en:'e.g. For Fajr'})}"></label><button type="button" class="qz-btn full" id="hzGo">＋ ${L({rur:'Hifz list mein jodein', en:'Add to Hifz list'})}</button>` : ''}</div></div>`;
}
function hzSearchResults(q){
  const out = [], n = String(q || '').trim().toLowerCase(); if(n.length < 1) return out;
  const m = /^(\d{1,3})\s*[:.]\s*(\d{1,3})(?:\s*-\s*(\d{1,3}))?$/.exec(n);
  if(m){ const s = +m[1], a1 = +m[2], a2 = +(m[3] || m[2]); if(s >= 1 && s <= 114 && a1 >= 1 && a2 >= a1 && a2 <= QA_COUNTS[s - 1]) out.push({ t:`${QURAN_SURAHS[s - 1].name} ${s}:${a1}${a2 > a1 ? '–' + a2 : ''}`, from:qaAbs(s, a1), to:qaAbs(s, a2) }); }
  const norm = x=> String(x).toLowerCase().replace(/[^a-z0-9]/g, ''), k = norm(n);
  if(k.length >= 2){
    HZ_FAMOUS.forEach(([t, s, a1, a2])=>{ if(norm(L(t)).includes(k)) out.push({ t:L(t), from:qaAbs(s, a1), to:qaAbs(s, a2) }); });
    hzDuas().forEach(d=>{ if(norm(d.t).includes(k) || norm(d.dua.translit || '').includes(k)) out.push({ t:d.t, from:d.from, to:d.to }); });
    QURAN_SURAHS.forEach(s=>{ if(norm(s.name).includes(k)) out.push({ t:`${s.n}. ${s.name} (${L({rur:'poori', en:'whole'})})`, from:qaAbs(s.n, 1), to:qaAbs(s.n, QA_COUNTS[s.n - 1]) }); });
  }
  return out.filter((x, i)=> out.findIndex(y=> y.from === x.from && y.to === x.to) === i).slice(0, 12);
}
function renderHifzAyaat(){
  const body = document.getElementById('detailBody'), H = hzState();
  const duas = hzDuas(), mine = Object.keys(H).filter(k=> k.startsWith('u:')).map(k=> Object.assign({ key:k }, H[k])).sort((a, b)=> (b.at || 0) - (a.at || 0));
  const all = duas.map(d=> Object.assign({}, d, H[d.key] || {})).concat(mine);
  const known = all.filter(x=> x.s === 2), learning = all.filter(x=> x.s === 1);
  const ay = known.reduce((n, x)=> n + (x.to - x.from + 1), 0);
  body.querySelector('#hzPane').innerHTML = `
    <div class="ramzan-card hifz-sum" style="margin:0 0 12px;">
      <div><b>${known.length}</b><span>${L({rur:'Yaad hain', en:'Memorised'})}</span></div>
      <div><b>${learning.length}</b><span>${L({rur:'Yaad ho rahi', en:'Learning'})}</span></div>
      <div><b>${ay}</b><span>${L({rur:'Ayat yaad', en:'Ayahs memorised'})}</span></div>
    </div>
    <button type="button" class="hz-addbtn" id="hzAddT" aria-expanded="${hzAddOpen}">＋ ${L({rur:'Apni ayaat jodein (Surah, Para, Manzil, Safha ya search se)', en:'Add your own ayahs (by Surah, Para, Manzil, Page or search)'})}<span class="aj-chev">›</span></button>
    ${hzAddOpen ? hzAddForm() : ''}
    ${mine.length ? `<div class="mf-sec">📝 ${L({rur:'Meri Ayaat', en:'My ayahs'})} <span class="gs-count">${mine.length}</span></div><div class="hifz-list">${mine.map(x=> hzRow(x.key, x.from, x.to, x.t, true)).join('')}</div>` : ''}
    <div class="mf-sec">🤲 ${L({rur:'Qur\'ani Duain', en:'Du\'as from the Qur\'an'})} <span class="gs-count">${duas.length}</span></div>
    <div class="hifz-list">${duas.map(d=> hzRow(d.key, d.from, d.to, d.t, false)).join('')}</div>
    <div class="backup-note">${L({rur:'○ Baaki → ◐ Yaad ho rahi → ● Yaad hai: gol nishaan par tap karein. 🎧 har ayat 3 baar sunata hai, 📖 Qur\'an ka safha kholta hai.', en:'○ Not yet → ◐ Learning → ● Memorised: tap the circle. 🎧 plays each ayah 3 times, 📖 opens the Qur\'an page.'})}</div>`;
  const P = body.querySelector('#hzPane'), redo = ()=>{ const y = body.scrollTop; renderHifzAyaat(); body.scrollTop = y; };
  P.querySelector('#hzAddT').onclick = ()=>{ hzAddOpen = !hzAddOpen; redo(); };
  P.querySelectorAll('[data-hzs]').forEach(b=> b.onclick = ()=>{
    const row = b.closest('.hifz-row'), k = b.dataset.hzs, cur = H[k] || { from:+row.dataset.from, to:+row.dataset.to, t:row.querySelector('b').textContent };
    cur.s = ((cur.s || 0) + 1) % 3; cur.at = cur.at || Date.now(); if(cur.s === 2) cur.r = dayKey(new Date());
    if(!cur.s && k.startsWith('d:')) delete H[k]; else H[k] = cur;
    saveState(); buzz(10); if(cur.s === 2) markLearnDay && markLearnDay(); redo();
  });
  P.querySelectorAll('[data-hzl]').forEach(b=>{ const row = b.closest('.hifz-row'); b.onclick = ()=> hzListen(+row.dataset.from, +row.dataset.to); });
  P.querySelectorAll('[data-hzo]').forEach(b=>{ const row = b.closest('.hifz-row'); b.onclick = ()=>{ try{ trp.focus = +row.dataset.from; renderQuranReader(ayatPage(+row.dataset.from)); }catch(e){} }; });
  P.querySelectorAll('[data-hzx]').forEach(b=>{ const row = b.closest('.hifz-row'), k = row.dataset.key; b.onclick = ()=>{ const old = H[k]; delete H[k]; saveState(); redo(); undoToast(L({rur:'Ayaat hata di', en:'Removed'}), ()=>{ H[k] = old; saveState(); redo(); }); }; });
  if(!hzAddOpen) return;
  P.querySelectorAll('[data-hzm]').forEach(b=> b.onclick = ()=>{ hzMode = b.dataset.hzm; redo(); });
  const go = P.querySelector('#hzGo'), msg = t=> showToast(t, 'ℹ️');
  if(hzMode === 'surah'){
    const sS = P.querySelector('#hzS'), a1 = P.querySelector('#hzA1'), a2 = P.querySelector('#hzA2');
    const fit = ()=>{ const c = QA_COUNTS[+sS.value - 1]; a1.max = a2.max = c; a2.value = Math.min(c, Math.max(+a1.value || 1, Math.min(+a2.value || 1, c))); };
    sS.onchange = ()=>{ a1.value = 1; a2.value = Math.min(QA_COUNTS[+sS.value - 1], 7); fit(); }; fit();
    go.onclick = ()=>{ const s = +sS.value, c = QA_COUNTS[s - 1], x = +a1.value, y = +a2.value;
      if(!(x >= 1 && y >= x && y <= c)) return msg(L({rur:`Ayat 1 se ${c} ke beech likhein`, en:`Enter ayahs between 1 and ${c}`}));
      if(hzAdd(qaAbs(s, x), qaAbs(s, y), P.querySelector('#hzT').value.trim())){ hzAddOpen = false; redo(); } };
  } else if(hzMode === 'para' || hzMode === 'manzil'){
    go.onclick = ()=>{ const i = +P.querySelector('#hzP').value, n = Math.max(1, Math.min(300, +P.querySelector('#hzN').value || 1));
      const from = hzMode === 'para' ? QA_JUZ[i - 1] : qaAbs(MANZIL_START[i - 1][0], MANZIL_START[i - 1][1]);
      const end = hzMode === 'para' ? (i < 30 ? QA_JUZ[i] - 1 : QA_TOTAL) : (i < 7 ? qaAbs(MANZIL_START[i][0], 1) - 1 : QA_TOTAL);
      if(hzAdd(from, Math.min(end, from + n - 1), P.querySelector('#hzT').value.trim())){ hzAddOpen = false; redo(); } };
  } else if(hzMode === 'page'){
    go.onclick = ()=>{ const p = +P.querySelector('#hzPg').value, N = QA_PAGE_FIRST.length;
      if(!(p >= 1 && p <= N)) return msg(L({rur:`Safha 1 se ${N} ke beech`, en:`Page between 1 and ${N}`}));
      const from = QA_PAGE_FIRST[p - 1], to = p < N ? Math.max(from, QA_PAGE_FIRST[p] - 1) : QA_TOTAL;
      if(hzAdd(from, to, P.querySelector('#hzT').value.trim() || L({rur:'Safha ', en:'Page '}) + p)){ hzAddOpen = false; redo(); } };
  } else {
    const qi = P.querySelector('#hzQ'), res = P.querySelector('#hzRes');
    const draw = ()=>{ const r = hzSearchResults(qi.value); res.innerHTML = r.length ? r.map((x, i)=> `<button type="button" data-hzr="${i}"><b>${x.t}</b><small>${hzRefTxt(x.from, x.to)}</small><span>＋</span></button>`).join('') : (qi.value.trim() ? `<div class="empty-state">${L({rur:'Kuch nahi mila. "2:255" jaisa likh kar dekhein.', en:'Nothing found. Try something like "2:255".'})}</div>` : '');
      res.querySelectorAll('[data-hzr]').forEach(b=> b.onclick = ()=>{ const x = r[+b.dataset.hzr]; if(hzAdd(x.from, x.to, x.t)){ hzAddOpen = false; hzSearch = ''; redo(); } }); };
    qi.oninput = ()=>{ hzSearch = qi.value; draw(); }; draw(); setTimeout(()=> qi.focus(), 50);
  }
}
(()=>{
  const wrap = orig=> function(){
    const r = orig.apply(this, arguments);
    try{
      const body = document.getElementById('detailBody');
      const tabs = `<div class="cal-toggle hz-tabs" id="hzTabs"><button type="button" data-ht="surah" class="${hifzTab === 'surah' ? 'active' : ''}">📖 Surah</button><button type="button" data-ht="ayat" class="${hifzTab === 'ayat' ? 'active' : ''}">🤲 ${L({rur:'Ayaat aur Duain', en:'Ayahs and du\'as'})}</button></div>`;
      if(hifzTab === 'ayat'){ body.innerHTML = tabs + '<div id="hzPane"></div>'; renderHifzAyaat(); }
      else body.insertAdjacentHTML('afterbegin', tabs);
      body.querySelectorAll('[data-ht]').forEach(b=> b.onclick = ()=>{ if(hifzTab === b.dataset.ht) return; hifzTab = b.dataset.ht; renderHifz(); });
    }catch(e){}
    return r;
  };
  if(typeof navOrig !== 'undefined' && navOrig.renderHifz) navOrig.renderHifz = wrap(navOrig.renderHifz); else renderHifz = wrap(renderHifz);
})();
