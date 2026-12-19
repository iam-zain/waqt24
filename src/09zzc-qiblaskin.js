/* ------------------------------------------------------------
   Qibla Numa skins (state.qiblaSkin) + location source (state.qiblaLoc: shahar / GPS / khud likhein).
   Every skin keeps the same working parts: svg#qiblaDial turns with the phone, g#qiblaNeedle points to
   the Kaaba inside it, the fixed notch on top is where the phone points. Scenes are drawn in SVG (no photos,
   no faces). renderQibla() (06-tools.js) calls qiblaStageHtml() and qsWire().
   ------------------------------------------------------------ */
const QS_SERIF = "Georgia,'Times New Roman',serif";
const QS_SCRIPT = "'Segoe Script','Bradley Hand','Snell Roundhand','Brush Script MT',cursive";
const QS_MONO = "ui-monospace,'SF Mono',Menlo,Consolas,monospace";
const QS_SKINS = [
  ['saada',  {rur:'Saada', en:'Simple'},       'var(--card2)'],
  ['jadeed', {rur:'Jadeed', en:'Digital'},      'radial-gradient(circle,#0f1a17 40%,#16c27a 41% 47%,#0b0f12 48%)'],
  ['naqsh',  {rur:'Naqsh', en:'Ornate'},        'radial-gradient(circle,#123b35 45%,#d6b25e 46% 54%,#0b2622 55%)'],
  ['marmar', {rur:'Marmar', en:'Marble'},       'radial-gradient(circle,#fbfaf7 50%,#cfa955 51% 58%,#e9e4da 59%)'],
  ['manzar', {rur:'Manzar', en:'Haram view'},   'linear-gradient(180deg,#5b5b9c,#e99a8a 60%,#f6c99a)'],
  ['purana', {rur:'Purana', en:'Antique'},      'radial-gradient(circle,#efe1bd 48%,#b8893a 49% 60%,#5a3a20 61%)'],
  ['naqsha', {rur:'Naqsha', en:'Old map'},      'radial-gradient(circle,#efe0bf 55%,#7a4a2a 56% 59%,#e6d3a8 60%)'],
  ['duniya', {rur:'Duniya', en:'Globe'},        'radial-gradient(circle at 40% 35%,#2b6fb0,#0c2747 60%,#050b16)'],
  ['asli',   {rur:'Asli', en:'Analog'},         'radial-gradient(circle,#111 52%,#c9a050 53% 62%,#d9cbb0 63%)'],
  ['khaka',  {rur:'Khaka', en:'Sketch'},        'radial-gradient(circle,#f5efe3 52%,#3a2f25 53% 56%,#f5efe3 57%)'],
  ['sukoon', {rur:'Sukoon', en:'Serene'},       'linear-gradient(180deg,#1b2440,#3b3f66 55%,#e0a876)'],
];
function qsSkin(){ const s = state.qiblaSkin; return QS_SKINS.some(x=> x[0] === s) ? s : 'naqsh'; }

/* ---- location source ---- */
function qiblaLocNow(){
  const q = state.qiblaLoc;
  if(q && (q.mode === 'gps' || q.mode === 'manual') && isFinite(q.lat) && isFinite(q.lon)) return { name:q.mode === 'gps' ? L({rur:'Aapki GPS jagah', en:'Your GPS location'}) : L({rur:'Aapki likhi jagah', en:'The place you entered'}), lat:+q.lat, lon:+q.lon, mode:q.mode };
  const l = state.location; return { name:l.name, lat:l.lat, lon:l.lon, mode:'city' };
}
const qsLat = v=> Math.abs(v).toFixed(2) + '° ' + (v >= 0 ? 'N' : 'S');
const qsLon = v=> Math.abs(v).toFixed(2) + '° ' + (v >= 0 ? 'E' : 'W');
function qsDir(b){
  const ab = ['N','NE','E','SE','S','SW','W','NW'][Math.round(b / 45) % 8];
  const ur = { N:'Shumaal', NE:'Shumaal-Mashriq', E:'Mashriq', SE:'Junoob-Mashriq', S:'Junoob', SW:'Junoob-Maghrib', W:'Maghrib', NW:'Shumaal-Maghrib' }[ab];
  return { ab, ur: isEn() ? { N:'North', NE:'North-east', E:'East', SE:'South-east', S:'South', SW:'South-west', W:'West', NW:'North-west' }[ab] : ur };
}

/* ---- SVG pieces (dial viewBox 0 0 200 200, angles clockwise from north) ---- */
const qsPt = (a, r)=>{ const t = a * Math.PI / 180; return [(100 + r * Math.sin(t)).toFixed(2), (100 - r * Math.cos(t)).toFixed(2)]; };
function qsTicks(r, { step = 5, major = 30, mid = 0, len = 6, lenMaj = 11, lenMid = 8, col = '#fff', w = 1, wMaj = 2, op = 1 } = {}){
  let s = '';
  for(let a = 0; a < 360; a += step){
    const isMaj = a % major === 0, isMid = mid && a % mid === 0, l = isMaj ? lenMaj : isMid ? lenMid : len;
    const [x1, y1] = qsPt(a, r), [x2, y2] = qsPt(a, r - l);
    s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${isMaj ? wMaj : w}" opacity="${isMaj ? 1 : op}" stroke-linecap="round"/>`;
  }
  return s;
}
function qsLetters(r, { col = '#fff', nCol, font = 'inherit', size = 15, w = 700, small = 0.85 } = {}){
  return [['N', 0], ['E', 90], ['S', 180], ['W', 270]].map(([t, a])=>{ const [x, y] = qsPt(a, r);
    return `<text x="${x}" y="${y}" dy="0.36em" text-anchor="middle" font-family="${font}" font-size="${t === 'N' ? size : size * small}" font-weight="${w}" fill="${t === 'N' && nCol ? nCol : col}">${t}</text>`; }).join('');
}
function qsNums(r, { every = 30, col = '#fff', size = 7, font = 'inherit', skipCard = true } = {}){
  let s = '';
  for(let a = every; a < 360; a += every){ if(skipCard && a % 90 === 0) continue; const [x, y] = qsPt(a, r);
    s += `<text x="${x}" y="${y}" dy="0.35em" text-anchor="middle" font-family="${font}" font-size="${size}" fill="${col}" transform="rotate(${a} ${x} ${y})">${a}</text>`; }
  return s;
}
function qsStar8(r, fill, stroke, sw = 1){
  const sq = off=> [0, 90, 180, 270].map(a=> qsPt(a + off, r).join(',')).join(' ');
  return `<polygon points="${sq(0)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/><polygon points="${sq(45)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
}
function qsRose(rL, rS, cA, cB, { n = 8, wR = 0.22, stroke = 'none', sw = 0.6 } = {}){
  let s = '';
  const pts = [];
  for(let k = 0; k < n; k++){ const a = k * 360 / n; pts.push([a, k % 2 === 0 ? rL : rS]); }
  /* short points first so the long ones sit on top */
  pts.sort((p, q)=> p[1] - q[1]).forEach(([a, r])=>{
    const tip = qsPt(a, r).join(','), l = qsPt(a - 360 / n / 2, r * wR).join(','), rt = qsPt(a + 360 / n / 2, r * wR).join(',');
    s += `<polygon points="${tip} 100,100 ${l}" fill="${cA}" stroke="${stroke}" stroke-width="${sw}"/><polygon points="${tip} 100,100 ${rt}" fill="${cB}" stroke="${stroke}" stroke-width="${sw}"/>`;
  });
  return s;
}
/* Kaaba: small isometric cube, black with a gold band */
function qsKaaba(cx, cy, s = 1, { band = '#d4a94a', body = '#121212', top = '#2c2c2c', line = '#000' } = {}){
  return `<g transform="translate(${cx} ${cy}) scale(${s})">
    <path d="M-10-5 0-9 10-5 10 8 0 12-10 8Z" fill="${body}" stroke="${line}" stroke-width=".6"/>
    <path d="M-10-5 0-9 10-5 0-1Z" fill="${top}"/>
    <path d="M-10-1.6 0 2.4 10-1.6 10 .9 0 4.9-10 .9Z" fill="${band}"/>
    <path d="M0-1V12" stroke="#000" stroke-width=".5" opacity=".6"/>
    <path d="M3 5.5 6.5 4.2V9.6L3 10.9Z" fill="${band}" opacity=".85"/></g>`;
}
function qsNeedle(kind, c){
  if(kind === 'slim') return `<polygon points="100,46 95.5,100 104.5,100" fill="${c.a}"/><polygon points="100,154 95.5,100 104.5,100" fill="${c.b}"/>`;
  if(kind === 'line') return `<g fill="none" stroke="${c.a}" stroke-width="1.6" stroke-linejoin="round"><polygon points="100,46 85,82 96,77 96,104 104,104 104,77 115,82"/><path d="M92 72 103 60M90 80 107 64M97 92 104 86M97 100 104 94" stroke-width=".8"/></g>`;
  if(kind === 'ornate') return `<polygon points="100,46 85,82 96,77 96,106 104,106 104,77 115,82" fill="${c.a}" stroke="${c.edge}" stroke-width="1.3" stroke-linejoin="round"/><path d="M100 54V104" stroke="${c.edge}" stroke-width=".8" opacity=".8"/>`;
  if(kind === 'soft') return `<polygon points="100,46 85,82 96,77 96,104 104,104 104,77 115,82" fill="${c.a}" stroke-linejoin="round" style="filter:drop-shadow(0 0 6px ${c.glow})"/>`;
  /* arrow (default): head + shaft, the right half a shade darker */
  return `<polygon points="100,46 86,80 96,76 96,104 100,104 100,46" fill="${c.a}"/><polygon points="100,46 114,80 104,76 104,104 100,104" fill="${c.b || c.a}"/>`;
}

/* ---- scene pieces (stage viewBox 0 0 360 400) ---- */
function qsMinaret(x, base, h, col, w = 9){
  return `<g fill="${col}"><rect x="${x - w / 2}" y="${base - h}" width="${w}" height="${h}"/><rect x="${x - w / 2 - 2.5}" y="${base - h * .62}" width="${w + 5}" height="3"/><rect x="${x - w / 2 - 2}" y="${base - h * .86}" width="${w + 4}" height="3"/><path d="M${x - w / 2} ${base - h} L${x} ${base - h - w * 2.4} L${x + w / 2} ${base - h}Z"/><rect x="${x - .6}" y="${base - h - w * 2.4 - 6}" width="1.2" height="6"/></g>`;
}
function qsDome(x, base, r, col){ return `<path d="M${x - r} ${base} Q${x - r} ${base - r * 1.25} ${x} ${base - r * 1.45} Q${x + r} ${base - r * 1.25} ${x + r} ${base}Z" fill="${col}"/><rect x="${x - .6}" y="${base - r * 1.45 - 7}" width="1.2" height="7" fill="${col}"/>`; }
function qsSkyline(base, col, op = 1){
  return `<g opacity="${op}">${qsMinaret(40, base, 70, col)}${qsDome(78, base, 20, col)}<rect x="56" y="${base - 18}" width="46" height="18" fill="${col}"/>${qsMinaret(116, base, 54, col, 7)}
    ${qsDome(250, base, 26, col)}<rect x="220" y="${base - 22}" width="60" height="22" fill="${col}"/>${qsMinaret(206, base, 82, col)}${qsMinaret(294, base, 82, col)}${qsDome(330, base, 13, col)}
    <rect x="0" y="${base}" width="360" height="200" fill="${col}"/></g>`;
}
function qsLantern(x, y, s = 1, glow = '#ffcf6b'){
  return `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="0" cy="22" r="26" fill="${glow}" opacity=".18"/><line x1="0" y1="-40" x2="0" y2="0" stroke="#b8923e" stroke-width="1.2"/>
    <path d="M-7 0h14l-3-6h-8Z" fill="#c9a050"/><path d="M-9 2h18l-2 26h-14Z" fill="${glow}" opacity=".9" stroke="#b8923e" stroke-width="1.5"/><path d="M-3 2v26M3 2v26" stroke="#b8923e" stroke-width=".8"/><path d="M-8 30h16l-4 6h-8Z" fill="#c9a050"/></g>`;
}
function qsStars(n, seed, h, op = .8){
  let s = '', r = seed; const rnd = ()=> (r = (r * 9301 + 49297) % 233280) / 233280;
  for(let i = 0; i < n; i++) s += `<circle cx="${(rnd() * 360).toFixed(1)}" cy="${(rnd() * h).toFixed(1)}" r="${(rnd() * 1.1 + .3).toFixed(2)}" fill="#fff" opacity="${(rnd() * op).toFixed(2)}"/>`;
  return s;
}
const qsScene = (inner, defs = '')=> `<svg class="qs-scene" viewBox="0 0 360 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${defs}</defs>${inner}</svg>`;

/* ---- the skins ---- */
function qsBuild(skin){
  const K = (s, o)=> `<g class="qs-kaaba">${qsKaaba(100, 33, s, o)}</g>`;
  switch(skin){
    case 'jadeed': return {
      scene: qsScene(`<rect width="360" height="400" fill="url(#jdBg)"/>`, `<radialGradient id="jdBg" cx="50%" cy="55%" r="70%"><stop offset="0" stop-color="#132320"/><stop offset="1" stop-color="#06090c"/></radialGradient>`),
      face: `<circle cx="100" cy="100" r="97" fill="#0b1214" stroke="#1f2b2b" stroke-width="2"/><circle class="qs-ring" cx="100" cy="100" r="97" fill="none" stroke="#19d27f" stroke-width="2.5" stroke-dasharray="60 549" transform="rotate(-100 100 100)" style="filter:drop-shadow(0 0 4px #19d27f)"/>
        ${qsTicks(92, { step:5, major:30, col:'#cfe9df', w:.8, wMaj:1.8, op:.45 })}${qsLetters(74, { col:'#e6f5ee', font:'inherit', size:15 })}`,
      needle: qsNeedle('kite', { a:'#19d27f', b:'#0fa463' }) + K(1, { band:'#f0c75e' }), cap: `<circle cx="100" cy="100" r="5" fill="#0b1214" stroke="#19d27f" stroke-width="2"/>`,
      title: `<div class="qs-ttl" style="font-weight:800">Qibla <span style="color:#19d27f">Numa</span></div>`, readFont: QS_MONO };
    case 'naqsh': return {
      scene: qsScene(`<rect width="360" height="400" fill="#0c2a26"/><rect width="360" height="400" fill="url(#nqPat)" opacity=".16"/>
        <path d="M18 400V150Q18 60 180 14Q342 60 342 150V400" fill="none" stroke="#d6b25e" stroke-width="3"/><path d="M30 400V156Q30 74 180 28Q330 74 330 156V400" fill="none" stroke="#d6b25e" stroke-width="1" opacity=".6"/>
        ${qsLantern(46, 96, .9)}${qsLantern(314, 96, .9)}${qsSkyline(392, '#082019', .9)}`,
        `<pattern id="nqPat" width="36" height="36" patternUnits="userSpaceOnUse"><g fill="none" stroke="#d6b25e" stroke-width=".8"><rect x="10" y="10" width="16" height="16"/><rect x="10" y="10" width="16" height="16" transform="rotate(45 18 18)"/></g></pattern>`),
      face: `<circle cx="100" cy="100" r="97" fill="#0f332e" stroke="#d6b25e" stroke-width="4"/><circle cx="100" cy="100" r="90" fill="none" stroke="#d6b25e" stroke-width=".8"/><circle cx="100" cy="100" r="62" fill="none" stroke="#d6b25e" stroke-width=".6" opacity=".6"/>
        ${qsTicks(89, { step:10, major:30, col:'#d6b25e', len:4, lenMaj:7, w:.8, wMaj:1.4 })}${qsStar8(58, 'rgba(214,178,94,.08)', '#d6b25e', .9)}${qsRose(56, 30, '#e7c977', '#9c7a30', { n:8, wR:.2 })}
        ${qsLetters(75, { col:'#e7c977', font:QS_SERIF, size:16, w:700 })}`,
      needle: qsNeedle('ornate', { a:'#1fbf73', edge:'#e7c977' }) + K(1), cap: `${qsStar8(9, '#d6b25e', '#8a6a24', .6)}<circle cx="100" cy="100" r="3" fill="#0f332e"/>`,
      title: `<div class="qs-ttl" style="font-family:${QS_SERIF};color:#e7c977">القبلة <small>Qibla Numa</small></div>`, readFont: QS_SERIF };
    case 'marmar': return {
      scene: qsScene(`<rect width="360" height="400" fill="url(#mmBg)"/><g fill="none" stroke="#b9b2a5" opacity=".35"><path d="M-10 60C80 90 120 40 220 110S330 120 380 80" stroke-width="1.2"/><path d="M-10 300C60 260 140 330 220 280S320 250 380 300" stroke-width=".8"/><path d="M40 -10C70 80 30 160 90 240" stroke-width=".6"/><path d="M300 400C280 330 330 260 300 200" stroke-width=".7"/></g>`,
        `<linearGradient id="mmBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7f5f0"/><stop offset=".6" stop-color="#ece7dd"/><stop offset="1" stop-color="#e2dbcd"/></linearGradient><linearGradient id="mmGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9cf86"/><stop offset=".5" stop-color="#b98d34"/><stop offset="1" stop-color="#f0d995"/></linearGradient>`),
      face: `<circle cx="100" cy="100" r="96" fill="#fdfcf9" stroke="url(#mmGold)" stroke-width="6" style="filter:drop-shadow(0 6px 14px rgba(120,100,60,.25))"/>
        ${qsTicks(86, { step:90, major:90, col:'#b98d34', lenMaj:8, wMaj:1.6 })}${qsTicks(86, { step:30, major:360, col:'#cbbd9c', len:4, w:1 })}`,
      needle: qsNeedle('kite', { a:'#2e8b4e', b:'#1f6b3a' }) + K(1.05), cap: `<circle cx="100" cy="100" r="4" fill="#b98d34"/>`,
      title: `<div class="qs-ttl" style="font-family:${QS_SERIF};color:#6b5320;letter-spacing:.5px">Qibla <small style="color:#9b8550">القبلة</small></div>`, readFont: QS_SERIF };
    case 'manzar': return {
      scene: qsScene(`<rect width="360" height="400" fill="url(#mzSky)"/><circle cx="180" cy="300" r="70" fill="#ffd9a0" opacity=".35"/>
        <g fill="#3a2f3f">${qsMinaret(62, 330, 110, '#3a2f3f', 9)}${qsMinaret(298, 330, 110, '#3a2f3f', 9)}<rect x="0" y="318" width="360" height="82"/></g>
        <g fill="#f1c9a4" opacity=".75">${Array.from({ length:12 }, (_, i)=> `<path d="M${6 + i * 30} 352v-16q9-12 18 0v16z"/>`).join('')}</g>
        <rect x="0" y="360" width="360" height="40" fill="#d8c3c0"/>${qsKaaba(180, 340, 2.4, { band:'#d9a84a' })}`,
        `<linearGradient id="mzSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#55578f"/><stop offset=".45" stop-color="#b4799a"/><stop offset=".75" stop-color="#f09d86"/><stop offset="1" stop-color="#f8cf9c"/></linearGradient>`),
      face: `<circle cx="100" cy="100" r="96" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.85)" stroke-width="1.5"/>${qsTicks(94, { step:5, major:30, col:'#fff', w:.7, wMaj:1.6, op:.6 })}${qsLetters(78, { col:'#fff', font:QS_SERIF, size:15, w:600 })}`,
      needle: qsNeedle('soft', { a:'#ffffff', glow:'rgba(255,255,255,.7)' }) + K(.95), cap: `<circle cx="100" cy="100" r="4" fill="#fff"/>`,
      title: `<div class="qs-ttl" style="font-family:${QS_SERIF};font-style:italic;color:#fff">Qibla Numa</div>`, readFont: QS_SERIF };
    case 'purana': return {
      scene: qsScene(`<rect width="360" height="400" fill="url(#prWood)"/><g stroke="#3b2414" opacity=".35" fill="none">${Array.from({ length:14 }, (_, i)=> `<path d="M-10 ${i * 30 + 8}C90 ${i * 30 - 6} 200 ${i * 30 + 22} 370 ${i * 30 + 4}" stroke-width="${.6 + (i % 3) * .4}"/>`).join('')}</g>`,
        `<linearGradient id="prWood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6b4224"/><stop offset=".5" stop-color="#4d2e18"/><stop offset="1" stop-color="#3a2111"/></linearGradient>
         <radialGradient id="prBrass" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#f3d58a"/><stop offset=".55" stop-color="#b8863a"/><stop offset="1" stop-color="#6e4b1c"/></radialGradient>
         <radialGradient id="prPaper" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#f5e8c6"/><stop offset="1" stop-color="#dcc391"/></radialGradient>`),
      face: `<circle cx="100" cy="100" r="98" fill="url(#prBrass)"/><circle cx="100" cy="100" r="86" fill="url(#prPaper)" stroke="#6e4b1c" stroke-width="1.5"/>
        ${qsTicks(85, { step:5, major:30, col:'#5a3c1c', len:3, lenMaj:6, w:.6, wMaj:1.2 })}${qsNums(72, { every:30, col:'#6b4a24', size:7, font:QS_SERIF })}
        ${qsRose(58, 30, '#3d2a16', '#c9a35a', { n:16, wR:.17 })}${qsLetters(70, { col:'#2c1d0e', font:QS_SERIF, size:16, w:700 })}`,
      needle: qsNeedle('slim', { a:'#1f8c55', b:'#3d2a16' }) + K(.95), cap: `<circle cx="100" cy="100" r="6" fill="url(#prBrass)" stroke="#6e4b1c"/>`,
      title: `<div class="qs-ttl" style="font-family:${QS_SERIF};color:#f1dcae">Qibla Numa</div>`, readFont: QS_SERIF };
    case 'naqsha': return {
      scene: qsScene(`<rect width="360" height="400" fill="url(#nsPaper)"/><g stroke="#8b6a44" fill="none" opacity=".18">${Array.from({ length:9 }, (_, i)=> `<path d="M0 ${i * 48 + 10}H360"/><path d="M${i * 48 - 10} 0V400"/>`).join('')}</g>
        <g fill="none" stroke="#7a4a2a" stroke-width="1.4"><path d="M10 50V10H50M310 10H350V50M10 350V390H50M350 350V390H310"/><path d="M16 40Q16 16 40 16M320 16Q344 16 344 40M16 360Q16 384 40 384M344 360Q344 384 320 384" stroke-width=".8"/></g>
        <g fill="none" stroke="#6b4a2c" stroke-width="1" opacity=".75">${qsSkyline(392, 'none')}</g>`,
        `<radialGradient id="nsPaper" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="#f3e5c4"/><stop offset=".8" stop-color="#e2c993"/><stop offset="1" stop-color="#c9a76a"/></radialGradient>`),
      face: `<circle cx="100" cy="100" r="96" fill="rgba(255,248,230,.35)" stroke="#7a4a2a" stroke-width="2.2"/><circle cx="100" cy="100" r="90" fill="none" stroke="#7a4a2a" stroke-width=".8"/>
        ${qsTicks(89, { step:2, major:10, col:'#7a4a2a', len:2.5, lenMaj:5, w:.4, wMaj:.9 })}${qsNums(78, { every:30, col:'#6a3f22', size:6.5, font:QS_SERIF })}
        ${qsRose(60, 34, '#5a3820', '#e8d3a5', { n:16, wR:.16, stroke:'#5a3820', sw:.4 })}${qsLetters(70, { col:'#5a3820', nCol:'#a3271f', font:QS_SERIF, size:16, w:700 })}`,
      needle: qsNeedle('kite', { a:'#a3271f', b:'#7a1c16' }) + K(.95), cap: `<circle cx="100" cy="100" r="4.5" fill="#e8d3a5" stroke="#5a3820"/>`,
      title: `<div class="qs-ttl" style="font-family:${QS_SCRIPT};color:#5a3820;font-size:26px">Qibla Numa</div>`, readFont: QS_SERIF };
    case 'asli': return {
      scene: qsScene(`<rect width="360" height="400" fill="url(#asCloth)"/><g stroke="#a8946c" opacity=".25">${Array.from({ length:40 }, (_, i)=> `<path d="M${i * 10} 0L${i * 10 - 120} 400"/>`).join('')}</g>`,
        `<linearGradient id="asCloth" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dccbaa"/><stop offset="1" stop-color="#b9a47c"/></linearGradient><radialGradient id="asBrass" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#f6dc95"/><stop offset=".6" stop-color="#b98b3c"/><stop offset="1" stop-color="#6e4c1d"/></radialGradient>`),
      face: `<circle cx="100" cy="100" r="98" fill="url(#asBrass)"/><circle cx="100" cy="100" r="88" fill="#121212"/>
        ${qsTicks(87, { step:2, major:30, mid:10, col:'#e8e2d4', len:3, lenMid:5, lenMaj:8, w:.5, wMaj:1.4, op:.8 })}${qsNums(70, { every:30, col:'#e8e2d4', size:7.5 })}
        ${qsLetters(58, { col:'#f3efe6', size:15, w:700 })}`,
      needle: qsNeedle('kite', { a:'#22c56d', b:'#139a51' }) + K(.9), cap: `<circle cx="100" cy="100" r="5.5" fill="url(#asBrass)"/>`,
      title: '', readFont: QS_MONO, bow: true };
    case 'khaka': return {
      scene: qsScene(`<rect width="360" height="400" fill="#f4eee2"/><g filter="url(#ksRough)" fill="none" stroke="#3a2f25" stroke-width="1.1" opacity=".8">${qsSkyline(392, 'none')}
        <path d="M20 392Q40 340 30 300M30 300Q14 296 6 306M30 300Q44 292 54 300M30 300Q24 286 14 284M30 300Q38 284 48 282"/></g>`,
        `<filter id="ksRough"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="2.4"/></filter>`),
      face: `<g filter="url(#ksRough)"><circle cx="100" cy="100" r="95" fill="none" stroke="#3a2f25" stroke-width="1.6"/><circle cx="100" cy="100" r="91" fill="none" stroke="#3a2f25" stroke-width=".7"/>
        ${qsTicks(90, { step:10, major:30, col:'#3a2f25', len:3, lenMaj:6, w:.7, wMaj:1.1 })}${qsRose(60, 32, '#3a2f25', 'none', { n:8, wR:.2, stroke:'#3a2f25', sw:.9 })}
        ${qsLetters(74, { col:'#3a2f25', font:QS_SCRIPT, size:17, w:400 })}</g>`,
      needle: `<g filter="url(#ksRough)">${qsNeedle('line', { a:'#2b221a' })}</g>` + K(.95, { band:'#b48a3c' }), cap: `<circle cx="100" cy="100" r="3.5" fill="#3a2f25"/>`,
      title: `<div class="qs-ttl" style="font-family:${QS_SCRIPT};color:#3a2f25;font-size:27px">Qibla Numa</div>`, readFont: QS_SCRIPT };
    case 'sukoon': return {
      scene: qsScene(`<rect width="360" height="400" fill="url(#skSky)"/>${qsStars(40, 7, 210)}<path d="M286 70a22 22 0 1 0 14 38a18 18 0 1 1-14-38Z" fill="#f6e6b5"/>
        ${qsSkyline(372, '#1a1f36', .95)}<path d="M0 0H360V400H0ZM40 400V150Q40 50 180 22Q320 50 320 150V400Z" fill="#e9dcc6" fill-rule="evenodd"/><path d="M40 400V150Q40 50 180 22Q320 50 320 150V400" fill="none" stroke="#c9b69a" stroke-width="3"/>
        <circle cx="322" cy="356" r="44" fill="#ffc46b" opacity=".22"/>${qsLantern(322, 340, 1.1, '#ffc46b')}`,
        `<linearGradient id="skSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#18213d"/><stop offset=".6" stop-color="#3c4270"/><stop offset=".85" stop-color="#b98482"/><stop offset="1" stop-color="#e5ab78"/></linearGradient>`),
      face: `<circle cx="100" cy="100" r="94" fill="rgba(255,255,255,.04)" stroke="rgba(255,255,255,.7)" stroke-width="1.2"/>${qsTicks(92, { step:30, major:90, col:'rgba(255,255,255,.8)', len:4, lenMaj:7, w:.8, wMaj:1.4 })}`,
      needle: qsNeedle('soft', { a:'#fbf1da', glow:'rgba(255,236,190,.8)' }) + K(.95), cap: `<circle cx="100" cy="100" r="3.5" fill="#fbf1da"/>`,
      title: '', readFont: QS_SERIF, dialTop: true };
    case 'duniya': return {
      scene: qsScene(`<rect width="360" height="400" fill="url(#dnSp)"/>${qsStars(70, 11, 400, .7)}`, `<radialGradient id="dnSp" cx="50%" cy="30%" r="90%"><stop offset="0" stop-color="#0d2140"/><stop offset="1" stop-color="#03070f"/></radialGradient>`),
      face: `<circle cx="100" cy="100" r="96" fill="rgba(6,16,30,.85)" stroke="#3fd6c6" stroke-width="1.5"/>${qsTicks(93, { step:10, major:30, col:'#8fe8de', w:.6, wMaj:1.3, op:.6 })}${qsLetters(76, { col:'#c8f5ef', size:15 })}`,
      needle: qsNeedle('kite', { a:'#3fd6c6', b:'#22a99b' }) + K(.95), cap: `<circle cx="100" cy="100" r="4" fill="#3fd6c6"/>`,
      title: '', readFont: QS_MONO, globe: true };
    default: return {   /* saada: follows the app theme */
      scene: '', face: `<circle cx="100" cy="100" r="96" fill="var(--card2)" stroke="var(--line)" stroke-width="2"/>${qsTicks(94, { step:10, major:30, col:'var(--sub)', w:.6, wMaj:1.3, op:.5 })}${qsLetters(76, { col:'var(--sub)', size:14 })}`,
      needle: qsNeedle('kite', { a:'var(--accent)' }) + K(.9), cap: `<circle cx="100" cy="100" r="5" fill="var(--accent)"/>`, title: '', readFont: 'inherit' };
  }
}

/* globe panel: orthographic view centred between you and Makkah, great-circle path */
function qsGlobe(lat, lon){
  const R = 92, cx = 180, cy = 112, r = x=> x * Math.PI / 180, d = x=> x * 180 / Math.PI;
  const toV = (la, lo)=> [Math.cos(r(la)) * Math.cos(r(lo)), Math.cos(r(la)) * Math.sin(r(lo)), Math.sin(r(la))];
  const a = toV(lat, lon), b = toV(KAABA.lat, KAABA.lon), om = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
  const slerp = t=>{ if(om < 1e-6) return a; const s = Math.sin(om), p = Math.sin((1 - t) * om) / s, q = Math.sin(t * om) / s; return [a[0] * p + b[0] * q, a[1] * p + b[1] * q, a[2] * p + b[2] * q]; };
  const m = slerp(.5), la0 = d(Math.asin(m[2])), lo0 = d(Math.atan2(m[1], m[0]));
  const proj = (la, lo)=>{ const f = r(la), l = r(lo - lo0), f0 = r(la0);
    const cosc = Math.sin(f0) * Math.sin(f) + Math.cos(f0) * Math.cos(f) * Math.cos(l);
    return [cx + R * Math.cos(f) * Math.sin(l), cy - R * (Math.cos(f0) * Math.sin(f) - Math.sin(f0) * Math.cos(f) * Math.cos(l)), cosc > 0]; };
  const line = pts=>{ let s = '', pen = false; pts.forEach(([x, y, v])=>{ if(!v){ pen = false; return; } s += (pen ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); pen = true; }); return s; };
  let grid = '';
  for(let lo = -180; lo < 180; lo += 30) grid += `<path d="${line(Array.from({ length:61 }, (_, i)=> proj(-90 + i * 3, lo)))}"/>`;
  for(let la = -60; la <= 60; la += 30) grid += `<path d="${line(Array.from({ length:121 }, (_, i)=> proj(la, -180 + i * 3)))}"/>`;
  const path = line(Array.from({ length:41 }, (_, i)=>{ const v = slerp(i / 40); return proj(d(Math.asin(v[2])), d(Math.atan2(v[1], v[0]))); }));
  const [ux, uy] = proj(lat, lon), [kx, ky] = proj(KAABA.lat, KAABA.lon);
  return `<svg class="qs-globe" viewBox="0 0 360 224" aria-hidden="true"><defs><radialGradient id="dnG" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#2f7fc4"/><stop offset=".7" stop-color="#0e3361"/><stop offset="1" stop-color="#061a33"/></radialGradient></defs>
    <circle cx="${cx}" cy="${cy}" r="${R + 6}" fill="#3fd6c6" opacity=".12"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#dnG)"/>
    <g fill="none" stroke="#7fc8ff" stroke-width=".6" opacity=".35">${grid}</g>
    <path d="${path}" fill="none" stroke="#3fd6c6" stroke-width="2.2" stroke-dasharray="1 5" stroke-linecap="round" class="qs-arc"/>
    <circle cx="${ux}" cy="${uy}" r="5" fill="#3fd6c6"/><circle cx="${ux}" cy="${uy}" r="10" fill="none" stroke="#3fd6c6" class="qs-ping"/>
    <text x="${ux}" y="${uy + 18}" text-anchor="middle" font-size="10" fill="#c8f5ef">${L({rur:'Aap', en:'You'})}</text>
    <g transform="translate(${kx} ${ky - 14})"><rect x="-15" y="-15" width="30" height="28" rx="6" fill="rgba(6,16,30,.85)" stroke="#e7c977"/>${qsKaaba(0, -1, .9)}</g></svg>`;
}

function qiblaStageHtml(bearing, loc){
  const skin = qsSkin(), B = qsBuild(skin), dir = qsDir(bearing), km = Math.round(qiblaDistanceKm(loc.lat, loc.lon)).toLocaleString('en-US');
  const read = `<div class="qs-read" style="font-family:${B.readFont}"><b>${Math.round(bearing)}°</b> <span>${dir.ab} · ${dir.ur}</span></div>`;
  return `<div class="qs-picker chip-row" id="qsPicker">${QS_SKINS.map(([id, n, sw])=>`<button type="button" class="chip${id === skin ? ' active' : ''}" data-qs="${id}"><i class="qs-sw" style="background:${sw}"></i>${L(n)}</button>`).join('')}</div>
  <div class="qs-stage qs-${skin}">
    ${B.scene}
    ${B.title || ''}
    ${B.globe ? qsGlobe(loc.lat, loc.lon) + `<div class="qs-info"><div>📍 ${qsLat(loc.lat)}, ${qsLon(loc.lon)}</div><div>🕋 ${L({rur:'Faasla', en:'Distance'})} ${km} km</div></div>` : ''}
    <div class="qs-dialwrap${B.dialTop ? ' top' : ''}">
      ${B.bow ? '<div class="qs-bow"></div>' : ''}<div class="qs-notch"></div>
      <svg id="qiblaDial" viewBox="0 0 200 200" style="transition:transform .15s ease-out;">${B.face}<g id="qiblaNeedle" style="transform-origin:100px 100px;">${B.needle}</g>${B.cap}</svg>
    </div>
    ${read}
  </div>`;
}
function qiblaLocPanel(){
  const q = state.qiblaLoc || {}, mode = q.mode === 'gps' || q.mode === 'manual' ? q.mode : 'city';
  return `<div class="qs-loc"><div class="qs-loc-h">📍 ${L({rur:'Jagah kahan se lein?', en:'Which location?'})}</div>
    <div class="cal-toggle qs-loc-t"><button type="button" data-ql="city" class="${mode === 'city' ? 'active' : ''}">${L({rur:'Shahar', en:'City'})}</button><button type="button" data-ql="gps" class="${mode === 'gps' ? 'active' : ''}">🛰️ GPS</button><button type="button" data-ql="manual" class="${mode === 'manual' ? 'active' : ''}">✍️ ${L({rur:'Khud likhein', en:'Enter'})}</button></div>
    <div class="qs-loc-b" ${mode === 'manual' ? '' : 'hidden'} id="qsManual">
      <label>Latitude<input type="number" step="0.0001" min="-90" max="90" id="qsLatIn" value="${isFinite(q.lat) ? q.lat : state.location.lat}" inputmode="decimal"></label>
      <label>Longitude<input type="number" step="0.0001" min="-180" max="180" id="qsLonIn" value="${isFinite(q.lon) ? q.lon : state.location.lon}" inputmode="decimal"></label>
      <button type="button" class="qz-btn full" id="qsFind">🧭 ${L({rur:'Qibla dekhein', en:'Find Qibla'})}</button></div>
    <div class="qs-loc-msg" id="qsLocMsg"></div></div>`;
}
function qsRerender(){ const on = !!qiblaOrientHandler; renderQibla(); if(on){ const b = document.getElementById('qiblaCompassBtn'); if(b && !/chalu|is on/.test(b.textContent)) b.click(); } }
function qsWire(){
  const pk = document.getElementById('qsPicker');
  if(pk){ pk.querySelectorAll('[data-qs]').forEach(b=> b.onclick = ()=>{ state.qiblaSkin = b.dataset.qs; saveState(); buzz('tap'); qsRerender(); });
    const a = pk.querySelector('.active'); if(a) setTimeout(()=> a.scrollIntoView({ inline:'center', block:'nearest' }), 60); }
  const msg = document.getElementById('qsLocMsg');
  document.querySelectorAll('[data-ql]').forEach(b=> b.onclick = ()=>{
    const m = b.dataset.ql;
    if(m === 'city'){ state.qiblaLoc = null; saveState(); qsRerender(); return; }
    if(m === 'manual'){ document.querySelectorAll('[data-ql]').forEach(x=> x.classList.toggle('active', x === b)); document.getElementById('qsManual').hidden = false; return; }
    if(!navigator.geolocation){ msg.textContent = L({rur:'Is device par GPS nahi mila.', en:'GPS is not available on this device.'}); return; }
    msg.textContent = '🛰️ ' + L({rur:'GPS se jagah dhoondh rahe hain…', en:'Finding your location…'});
    navigator.geolocation.getCurrentPosition(p=>{ state.qiblaLoc = { mode:'gps', lat:+p.coords.latitude.toFixed(4), lon:+p.coords.longitude.toFixed(4), at:Date.now() }; saveState(); qsRerender(); },
      ()=>{ msg.textContent = L({rur:'Jagah nahi mil saki. Location on karke dobara koshish karein, ya khud likhein.', en:'Could not get your location. Turn location on and try again, or enter it.'}); }, { enableHighAccuracy:true, timeout:15000, maximumAge:60000 });
  });
  const f = document.getElementById('qsFind');
  if(f) f.onclick = ()=>{
    const la = parseFloat(document.getElementById('qsLatIn').value), lo = parseFloat(document.getElementById('qsLonIn').value);
    if(!(la >= -90 && la <= 90 && lo >= -180 && lo <= 180)){ msg.textContent = L({rur:'Latitude -90 se 90 aur Longitude -180 se 180 ke beech likhein.', en:'Latitude must be -90 to 90 and longitude -180 to 180.'}); return; }
    state.qiblaLoc = { mode:'manual', lat:la, lon:lo }; saveState(); qsRerender();
  };
}

/* keep the Kaaba upright whatever the needle and dial angles: total = bearing - heading */
function qsUpright(total){ document.querySelectorAll('#qiblaNeedle .qs-kaaba').forEach(g=> g.setAttribute('transform', `rotate(${-total} 100 33)`)); }

/* aligned: a short burst (two rings + "Qibla" tag); skipped in calm mode / reduced motion */
function qsAlignBurst(st){
  if(typeof motionOff === 'function' && motionOff()) return;
  const w = st.querySelector('.qs-dialwrap'); if(!w) return;
  const old = w.querySelector('.qs-burst'); if(old) old.remove();
  const b = document.createElement('div'); b.className = 'qs-burst';
  b.innerHTML = `<i></i><i></i><span>🕋 ${L({rur:'Qibla mil gaya', en:'Qibla found'})}</span>`;
  w.appendChild(b); setTimeout(()=> b.remove(), 1700);
}
