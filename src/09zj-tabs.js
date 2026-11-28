/* ===== Quiz aur Khel: 3 tabs (Games, Quiz, More), shared settings, result review ===== */
const KH_TABS = [['games', '🎮', 'Games', ()=> renderKhel()], ['quiz', '🧠', 'Quiz', ()=> renderMoreQuiz()], ['more', '🏅', 'More', ()=> renderKhelMore()]];
function khTabsHtml(active){
  return `<div class="kh-tabs" role="tablist">${KH_TABS.map(t=> `<button type="button" role="tab" data-t="${t[0]}" aria-selected="${t[0] === active}" class="${t[0] === active ? 'on' : ''}"><span>${t[1]}</span>${t[2]}</button>`).join('')}</div>`;
}
function khQuizCardsHtml(){
  const S = khS();
  return `<div class="kh-qrow">${KH_GAMES.filter(g=> g.q).map(g=> `<button type="button" class="kh-card" data-g="${g.id}"><span class="kh-ic">${g.ic}</span><span class="kh-tx"><b>${isEn() ? g.en : g.rur}</b><small>${isEn() ? g.de : g.dr}</small></span><span class="kh-best">${S.best[g.id] != null ? L({ rur: 'Behtar', en: 'Best' }) + ': ' + S.best[g.id] : ''}</span></button>`).join('')}</div>`;
}
function khTabsBind(){
  document.querySelectorAll('.kh-qrow .kh-card[data-g]').forEach(b=>{ b.onclick = ()=> khGo(b.dataset.g); });
  document.querySelectorAll('.kh-tabs button').forEach(b=>{ b.onclick = ()=>{ if(b.classList.contains('on')) return; KH_TABS.find(t=> t[0] === b.dataset.t)[3](); }; });
}

/* ---- settings (sound / vibration / effects / colour), shared by every game ---- */
function khSetRows(p, after){
  const S = lzState();
  const row = (id, ic, t, on)=> `<button type="button" class="lz-row" data-k="${id}"><span>${ic} ${t}</span><span class="lz-sw${on ? ' on' : ''}"></span></button>`;
  const K = khS(), seg = (id, arr, cur)=> `<div class="qz-seg" id="${id}">${arr.map(([v, t])=> `<button type="button" data-v="${v}" class="${String(cur) === String(v) ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  p.innerHTML = row('snd', '🔊', L({ rur: 'Awaaz', en: 'Sound' }), S.snd) + row('vib', '📳', L({ rur: 'Vibration', en: 'Vibration' }), S.vib) + row('fx', '✨', L({ rur: 'Effects (animation)', en: 'Effects (animation)' }), S.fx)
    + `<div class="lz-row2"><span>🔢 ${L({ rur: 'Sawal/round har game mein', en: 'Questions/rounds per game' })}</span>${seg('khQnSeg', [[5, '5'], [10, '10'], [15, '15']], khRounds())}</div>`
    + `<div class="lz-row2"><span>💬 ${L({ rur: 'Jawab/wajah dikhne ka waqt', en: 'Answer and explanation time' })}</span>${seg('khAnsSeg', [[2, '2s'], [3, '3s'], [5, '5s'], [8, '8s']], khAnsSecs())}</div>`
    + `<div class="lz-row2"><span>⏭️ ${L({ rur: 'Agla sawal', en: 'Next question' })}</span>${seg('khAutoSeg', [[1, L({ rur: 'Khud khule', en: 'Automatic' })], [0, L({ rur: 'Tap par', en: 'On tap' })]], khAutoOn() ? 1 : 0)}</div>`
    + `<div class="lz-row2"><span>🎨 ${L({ rur: 'Rang (Lafz Talash)', en: 'Colours (Word Search)' })}</span><div class="qz-seg khColSeg">${LZ_COL_NAMES.map(([k, r, e])=> `<button type="button" data-k="${k}" class="${S.col === k ? 'on' : ''}">${isEn() ? e : r}</button>`).join('')}</div></div>`;
  p.querySelectorAll('.lz-row[data-k]').forEach(b=>{ b.onclick = ()=>{ S[b.dataset.k] = !S[b.dataset.k]; saveState(); b.querySelector('.lz-sw').classList.toggle('on', S[b.dataset.k]); if(b.dataset.k === 'snd' && S.snd) lzOk(); }; });
  p.querySelectorAll('#khQnSeg button').forEach(b=>{ b.onclick = ()=>{ K.qn = +b.dataset.v; saveState(); p.querySelectorAll('#khQnSeg button').forEach(x=> x.classList.toggle('on', x === b)); }; });
  p.querySelectorAll('#khAnsSeg button').forEach(b=>{ b.onclick = ()=>{ K.ans = +b.dataset.v; saveState(); p.querySelectorAll('#khAnsSeg button').forEach(x=> x.classList.toggle('on', x === b)); }; });
  p.querySelectorAll('#khAutoSeg button').forEach(b=>{ b.onclick = ()=>{ K.auto = b.dataset.v === '1'; saveState(); p.querySelectorAll('#khAutoSeg button').forEach(x=> x.classList.toggle('on', x === b)); }; });
  p.querySelectorAll('.khColSeg button').forEach(b=>{ b.onclick = ()=>{ S.col = b.dataset.k; saveState(); p.querySelectorAll('.khColSeg button').forEach(x=> x.classList.toggle('on', x === b)); }; });
}

/* ---- "Kaise khelein" for every game: a button next to the settings and shown once the first time a game is opened ---- */
let khCurG = null;
const KH_HELP = {
  lafz: { rur: ['Grid mein kuch lafz chhupe hain, neeche unki list hai.', 'Pehle harf par ungli rakhein aur aakhri harf tak seedhi ya tirchi line mein ghumayein.', 'Sahi lafz mil jaye to rang bhar jata hai aur list mein kat jata hai.', 'Atak jayein to 💡 se hint lein. Saare lafz milne par agla level khulta hai.'], en: ['Some words are hidden in the grid; the list is below.', 'Put your finger on the first letter and drag to the last, straight or diagonal.', 'A correct word gets coloured and crossed off.', 'Use 💡 if you are stuck. Find all words to unlock the next level.'] },
  clue: { rur: ['Ek cheez ke baare mein suraag (clues) milte hain, pehla sabse mushkil.', 'Suraag ek ek karke khulte hain; jitne kam suraag mein sahi jawab dein, utne zyada points.', 'Har sawal mein 4 options aur sirf 2 attempts hain.', 'Natije par har jawab ki wajah (explanation) dekh sakte hain.'], en: ['You get clues about one thing, the first is the hardest.', 'The fewer clues you need, the more points.', 'Each question has 4 options; wrong answers use up attempts.', 'See an explanation for every answer on the result screen.'] },
  jodi: { rur: ['Lafz aur unke matlab ke cards hain (3 boards).', 'Pehle ek card dabayein, phir uska sahi jodi wala card.', 'Sahi jodi ban jaye to dono hat jate hain, ghalat par ✖ ginti badhti hai.', 'Saari jodiyan milne par board khatam; kam ghaltiyon par zyada stars.'], en: ['Cards of words and their meanings (3 boards).', 'Tap one card, then its matching card.', 'A right pair disappears; a wrong tap adds a mistake.', 'Match all pairs to finish; fewer mistakes, more stars.'] },
  tarteeb: { rur: ['Kuch cheezein bikhri hui hain (jaise surah ya waqiyat).', 'Unhein sahi tarteeb mein tap karke lagayein.', 'Ghalat jagah par ✖ ginti badhti hai.', 'Natije mein sahi tarteeb aur wajah dekhein.'], en: ['Some items are shuffled (surahs or events).', 'Tap them in the correct order.', 'A wrong tap adds a mistake.', 'See the right order and reason on the result screen.'] },
  jodo: { rur: ['Bikhre hue harf dikhte hain, matlab ya clue upar hota hai.', 'Harf tap karke sahi tarteeb mein lafz banayein.', 'Har lafz par 3 mauqe (❤️) hain. Ghalat lafz par mauqa jata hai; teeno khatam hone par game khatam ho jata hai.', 'Atakne par ⌫ se mita kar dobara koshish karein ya 💡 se agla harf lein.', 'Zyada round jeetne par stars milte hain.'], en: ['Scrambled letters are shown with a clue.', 'Tap the letters in order to build the word.', 'You get 3 chances (❤️) per word; when all 3 are used the game ends.', 'Use ⌫ to undo, or 💡 for the next letter.', 'Win more rounds for more stars.'] },
  surahpic: { rur: ['4 tasveerein ek Surah se judi hain; shuru mein sirf 2 dikhti hain.', 'Neeche 4 naamon mein se sahi Surah chunein. Aapke 2 mauqe hain.', 'Agla clue dabane par agli tasveer khulti hai (point 1 kam). 4 tasveerein khulne ke baad dobara dabane par 📝 text clue aata hai (point 1 kam). Neeche 💡 se hint (2 hint, har ek par 1 point kam).', 'Hint: Makki/Madani aur lambai, phir Para aur Manzil. Kam tasveer mein sahi jawab par zyada points.'], en: ['4 pictures connect to one surah; only 2 show at first.', 'Pick the right surah from 4 names. You have 2 chances.', 'The clue button reveals the next picture (-1 point); after all 4, it shows a 📝 text clue (-1 point). 💡 below gives a hint (2 hints, -1 each).', 'Hints: Makki/Madani and length, then Para and Manzil. Fewer pictures means more points.'] },
  chitra: { rur: ['Ek tasveer aur uske upar ek sawal aata hai.', 'Category chunein (phal, janwar, masjid, dua, khat wagairah) ya "Mixed".', '4 options mein se sahi jawab dabayein.', 'Tasveerein representative hain, asli nahi. Jawab ke saath hawala aur jankari bhi dikhti hai.'], en: ['A picture comes with a question.', 'Pick a category or "Mixed".', 'Tap the right one of 4 options.', 'Pictures are representative, not real photos. The answer comes with a reference and context.'] },
  surah: { rur: ['Surah ki tarteeb, number ya para ke sawal aate hain.', '4 options mein se sahi jawab chunein.', 'Natije par har jawab ki wajah dekhein.'], en: ['Questions on the order, numbers and paras of surahs.', 'Pick the right one of 4 options.', 'See the reason for every answer at the end.'] },
  sahi: { rur: ['Ek baat dikhayi jati hai: sahi hai ya ghalat?', '60 second aur 3 jaan hain; ghalat jawab par ek jaan jati hai.', 'Jitne zyada sahi jawab, utna behtar score.', 'Natije par wajah (explanation) dekhein.'], en: ['A statement is shown: true or false?', 'You have 60 seconds and 3 lives; a wrong answer costs a life.', 'More correct answers, better score.', 'See the explanation at the end.'] }
};
function khHelpShow(id){
  id = id || khCurG; const H = KH_HELP[id]; if(!H) return;
  const box = document.getElementById('khHelpBox'); if(box){ box.remove(); return; }
  const g = KH_GAMES.find(x=> x.id === id), el = document.createElement('div'); el.id = 'khHelpBox'; el.className = 'kh-helpbox';
  el.innerHTML = `<b>❓ ${L({ rur: 'Kaise khelein', en: 'How to play' })}: ${g ? khName(g) : ''}</b><ol>${(isEn() ? H.en : H.rur).map(t=> `<li>${t}</li>`).join('')}</ol><button type="button" class="kh-act" id="khHelpOk">${L({ rur: 'Samajh gaya, khelein', en: 'Got it, play' })}</button>`;
  const host = khBody(); host.insertBefore(el, host.firstChild); el.querySelector('#khHelpOk').onclick = ()=> el.remove();
  const S = khS(); S.helpSeen = S.helpSeen || {}; S.helpSeen[id] = 1; saveState();
}
function khGo(id){
  const g = KH_GAMES.find(x=> x.id === id); khCurG = id; g.go();
  const S = khS(); if(!(S.helpSeen && S.helpSeen[id])) setTimeout(()=> khHelpShow(id), 60);
}
document.addEventListener('click', e=>{ if(e.target.closest && e.target.closest('#khHelp')) khHelpShow(); });
document.addEventListener('click', e=>{
  const b = e.target.closest && e.target.closest('#khSet'); if(!b) return;
  const p = document.getElementById('khPanel'); if(!p) return;
  if(!p.hidden){ p.hidden = true; return; }
  khSetRows(p); p.hidden = false;
});

/* ---- "Next" button that fills up while it waits (same look as the quiz) ---- */
function khNext(ms, isLast, fn){
  clearTimeout(khNT); const w = document.getElementById('khNextWrap'); if(!w) return;
  w.innerHTML = `<button type="button" class="quiz-next kh-nx" id="khNxBtn"><span class="qn-fill" id="khNxFill"></span><span class="qn-txt">${isLast ? L({ rur: 'Result dekhiye', en: 'See result' }) : L({ rur: 'Agla sawal', en: 'Next question' })} ›</span></button>`;
  const btn = document.getElementById('khNxBtn'), fill = document.getElementById('khNxFill');
  const go = ()=>{ clearTimeout(khNT); if(!document.getElementById('khNxBtn')) return; fn(); };
  btn.onclick = go;
  if(khAutoOn()){
    fill.style.transition = `width ${ms / 1000}s linear`; requestAnimationFrame(()=> requestAnimationFrame(()=>{ fill.style.width = '100%'; }));
    khNT = setTimeout(go, ms);
  }
}

/* ---- review of answers with explanations, shown on result screens ---- */
let khRevData = null;
function khReviewHtml(items){
  khRevData = items && items.length ? items : null; if(!khRevData) return '';
  return `<button type="button" class="kh-act kh-revbtn" id="khRevBtn">📋 ${L({ rur: 'Jawab aur wajah dekhein', en: 'Show answers and explanations' })} (${items.length})</button><div class="kh-rev" id="khRev" hidden></div>`;
}
function khReviewBind(){
  const b = document.getElementById('khRevBtn'); if(!b || !khRevData) return;
  b.onclick = ()=>{
    const box = document.getElementById('khRev');
    if(!box.hidden){ box.hidden = true; return; }
    box.innerHTML = khRevData.map((x, i)=> `<div class="kh-ri ${x.ok ? 'ok' : 'no'}"><div class="kh-rq"><em>${i + 1}</em><span>${x.q}</span><b>${x.tag || (x.ok ? '✔' : '✘')}</b></div><div class="kh-ra">${L({ rur: 'Jawab', en: 'Answer' })}: <b>${x.a || ''}</b></div>${x.why ? `<div class="kh-rw">${x.why}</div>` : ''}</div>`).join('');
    box.hidden = false; box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };
}

function khBestStr(g){
  const S = khS(), Z = lzState(), C = clS();
  if(g.id === 'lafz') return `${L({ rur: 'Behtar', en: 'Best' })}: Level ${Math.max(Z.max || 1, Z.lvl || 1)}`;
  if(g.id === 'clue'){ const a = [C.best.quick != null ? 'Quick ' + C.best.quick : '', C.best.marathon != null ? 'Marathon ' + C.best.marathon : ''].filter(Boolean).join(' · '); return a ? L({ rur: 'Behtar', en: 'Best' }) + ': ' + a : ''; }
  return S.best[g.id] != null ? `${L({ rur: 'Behtar', en: 'Best' })}: ${S.best[g.id]}` : '';
}

/* ---- More tab: achievements, stats, settings ---- */
function khDailyStreak(S){
  const keys = Object.keys(S.daily || {}).map(Number), has = new Set(keys); let n = 0; const d = new Date();
  const k = x=> x.getFullYear() * 10000 + (x.getMonth() + 1) * 100 + x.getDate();
  if(!has.has(k(d))) d.setDate(d.getDate() - 1);
  while(has.has(k(d))){ n++; d.setDate(d.getDate() - 1); }
  return n;
}
function khBadges(){
  const S = khS(), Z = lzState(), C = (typeof clS === 'function') ? clS() : { best: {}, daily: {} };
  const stars = Object.values(Z.stars || {}).reduce((a, b)=> a + b, 0), ds = khDailyStreak(C);
  const played = id=> id === 'lafz' ? (Z.done || 0) > 0 : (S.plays[id] || 0) > 0;
  return [
    { ic: '🎮', n: L({ rur: 'Sab Khel', en: 'All Games' }), d: L({ rur: 'Har game kam az kam ek baar khelein', en: 'Play every game once' }), ok: KH_GAMES.every(g=> played(g.id)) },
    { ic: '🔤', n: L({ rur: 'Lafz Khoji', en: 'Word Hunter' }), d: L({ rur: 'Lafz Talash mein 25 lafz dhoondhein', en: 'Find 25 words in Word Search' }), ok: (Z.wordsFound || 0) >= 25 },
    { ic: '🧱', n: L({ rur: 'Level 10', en: 'Level 10' }), d: L({ rur: 'Lafz Talash ke Level 10 tak pahunchein', en: 'Reach Word Search level 10' }), ok: Math.max(Z.max || 1, Z.lvl || 1) >= 10 },
    { ic: '⭐', n: L({ rur: '10 Sitare', en: '10 Stars' }), d: L({ rur: 'Lafz Talash mein kul 10 sitare', en: '10 stars in Word Search' }), ok: stars >= 10 },
    { ic: '⚡', n: L({ rur: 'Tez Jawab', en: 'Quick Answers' }), d: L({ rur: 'Sahi ya Ghalat mein 20 sahi', en: '20 correct in True or False' }), ok: (S.best.sahi || 0) >= 20 },
    { ic: '🕵️', n: L({ rur: 'Pehla Suraag', en: 'First Clue' }), d: L({ rur: 'Deen Detective mein pehle suraag par sahi jawab', en: 'Correct on clue 1 in Deen Detective' }), ok: (C.c1 || 0) >= 1 },
    { ic: '🎯', n: L({ rur: '10 Tez Nishane', en: '10 Sharp Guesses' }), d: L({ rur: 'Pehle suraag par 10 sahi jawab', en: '10 correct answers on clue 1' }), ok: (C.c1 || 0) >= 10 },
    { ic: '💯', n: L({ rur: 'Perfect Detective', en: 'Perfect Detective' }), d: L({ rur: 'Ek round mein poore number', en: 'Full marks in one round' }), ok: !!C.perfect },
    { ic: '📅', n: L({ rur: 'Aaj ka Challenge', en: 'Daily Challenge' }), d: L({ rur: 'Daily Challenge poora karein', en: 'Finish a Daily Challenge' }), ok: Object.keys(C.daily || {}).length > 0 },
    { ic: '🔥', n: L({ rur: '3 Din Daily', en: '3-day Daily' }), d: L({ rur: '3 din lagataar Daily Challenge', en: 'Daily Challenge 3 days in a row' }), ok: ds >= 3 }
  ];
}
function renderKhelMore(){
  quizState = null; if(typeof quizTimerStop === 'function') quizTimerStop(); khClear();
  khTitle(L({ rur: 'Games aur Quiz', en: 'Games and Quiz' }));
  const S = khS(), Z = lzState(), C = clS(), bd = khBadges(), got = bd.filter(b=> b.ok).length;
  const plays = Object.values(S.plays).reduce((a, b)=> a + b, 0) + (Z.done || 0);
  const best = KH_GAMES.map(g=>{
    const v = khBestStr(g).replace(/^[^:]*:\s*/, '');
    return `<div class="kh-stat"><span>${g.ic} ${khName(g)}</span><b>${v || '–'}</b></div>`;
  }).join('');
  khBody().innerHTML = `${khTabsHtml('more')}<div class="lz">
    <h3 class="kh-h">🏅 ${L({ rur: 'Achievements', en: 'Achievements' })}</h3>
    ${quizProfileHtml()}
    <h3 class="kh-h">🎮 ${L({ rur: 'Game badges', en: 'Game badges' })} <small>${got}/${bd.length}</small></h3>
    <div class="ql-badges kh-badges">${bd.map(b=> `<div class="ql-b${b.ok ? ' on' : ''}" title="${b.d}"><span>${b.ic}</span><em>${b.n}</em></div>`).join('')}</div>
    <p class="lz-note" id="khBadgeNote" style="margin:6px 0 0;">${L({ rur: 'Badge par dabane se shart dikhti hai.', en: 'Tap a badge to see how to earn it.' })}</p>
    <h3 class="kh-h">📊 ${L({ rur: 'Aapke nateeje', en: 'Your results' })} <small>${plays} ${L({ rur: 'game khele', en: 'games played' })}</small></h3>
    <div class="kh-stats">${best}${C.daily && khDailyStreak(C) ? `<div class="kh-stat"><span>🔥 ${L({ rur: 'Daily lagataar', en: 'Daily streak' })}</span><b>${khDailyStreak(C)}</b></div>` : ''}</div>
    <h3 class="kh-h">⚙️ ${L({ rur: 'Settings', en: 'Settings' })}</h3><div class="lz-panel" id="khMoreSet" style="display:block;"></div>
    <p class="lz-note">${L({ rur: 'Ye settings saare games par lagu hoti hain.', en: 'These settings apply to every game.' })}</p>
    <h3 class="kh-h">🔤 ${L({ rur: 'Lafz Talash levels', en: 'Word Search levels' })}</h3><div class="lz-panel" id="khLvPanel" style="display:block;">${lzProgressHtml(false)}</div></div>`;
  khTabsBind(); khSetRows(document.getElementById('khMoreSet')); lzProgressBind(document.getElementById('khLvPanel'), false);
  khBody().querySelectorAll('.kh-badges .ql-b').forEach(b=>{ b.onclick = ()=>{ const n = document.getElementById('khBadgeNote'); const t = b.getAttribute('title'); n.textContent = b.querySelector('em').textContent + ': ' + t; }; });
}
