/* ============================================================
   MUBARAK CARD MAKER: choose an occasion (Eid, Ramzan, Muharram, Juma, Nikah, Sehat, Taziyat ...),
   a background design (13, drawn on canvas, no faces), a size, and write Kisko / Title / Paigham / Aapka naam.
   Live preview; Share (picture), Download, or text only. Nothing leaves the phone except what you share.
   ============================================================ */
const MB_OCC = [
  { id:'juma',   ic:'🕌', d:'gumbad',  t:{rur:'Juma Mubarak', en:'Jumu\u2019ah Mubarak'}, ar:'جُمُعَةٌ مُبَارَكَةٌ',
    m:{rur:'Allah is mubarak din ki barkatein aap aur aapke ghar walon par nazil farmaye aur aapki duain qabool farmaye.', en:'May Allah send the blessings of this blessed day upon you and your family, and accept your du\u2019as.'} },
  { id:'ramzan', ic:'☪️', d:'hilal',   t:{rur:'Ramzan Mubarak', en:'Ramzan Mubarak'}, ar:'رَمَضَانُ مُبَارَكٌ',
    m:{rur:'Allah is Ramzan ko aapke liye maghfirat, rehmat aur jahannam se nijaat ka zariya banaye.', en:'May Allah make this Ramzan a means of forgiveness, mercy and salvation for you.'} },
  { id:'fitr',   ic:'🌙', d:'fanoos',  t:{rur:'Eid-ul-Fitr Mubarak', en:'Eid al-Fitr Mubarak'}, ar:'تَقَبَّلَ اللّٰهُ مِنَّا وَمِنْكُمْ',
    m:{rur:'Taqabbalallahu minna wa minkum. Allah hamare aur aapke roze aur ibadaat qabool farmaye. Eid Mubarak!', en:'Taqabbalallahu minna wa minkum. May Allah accept our fasts and worship, and yours. Eid Mubarak!'} },
  { id:'adha',   ic:'🐑', d:'sahra',   t:{rur:'Eid-ul-Azha Mubarak', en:'Eid al-Azha Mubarak'}, ar:'عِيدٌ مُبَارَكٌ',
    m:{rur:'Allah hamari qurbani aur ibadaat qabool farmaye aur is Eid ko khushiyon aur barkaton wali banaye. Eid Mubarak!', en:'May Allah accept our sacrifice and worship, and fill this Eid with joy and blessings. Eid Mubarak!'} },
  { id:'hijri',  ic:'📅', d:'raat',    t:{rur:'Naya Hijri Saal Mubarak', en:'Happy Hijri New Year'}, ar:'كُلُّ عَامٍ وَأَنْتُمْ بِخَيْرٍ',
    m:{rur:'Muharram ke saath naya Islami saal aapke liye imaan, sukoon aur bhalai lekar aaye. Allah is saal ko behtar banaye.', en:'With Muharram, may the new Islamic year bring you faith, peace and goodness.'} },
  { id:'hajj',   ic:'🕋', d:'mehrab',  t:{rur:'Hajj Mubarak', en:'Hajj Mubarak'}, ar:'حَجًّا مَبْرُورًا وَذَنْبًا مَغْفُورًا',
    m:{rur:'Allah aapka Hajj qabool farmaye, gunah maaf farmaye aur aapki koshish ko qubool kare.', en:'May Allah accept your Hajj, forgive your sins and accept your efforts.'} },
  { id:'umrah',  ic:'🕋', d:'mehrab',  t:{rur:'Umrah Mubarak', en:'Umrah Mubarak'}, ar:'تَقَبَّلَ اللّٰهُ',
    m:{rur:'Allah aapka Umrah qabool farmaye aur aapko baar baar apne ghar ki ziyarat naseeb kare.', en:'May Allah accept your Umrah and bring you to His House again and again.'} },
  { id:'nikah',  ic:'💐', d:'gulkari', t:{rur:'Nikah Mubarak', en:'Nikah Mubarak'}, ar:'بَارَكَ اللّٰهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ',
    m:{rur:'Allah aap dono ko barkat de, aap par barkat nazil kare aur aap dono ko bhalai mein jama rakhe.', en:'May Allah bless you both, send blessings upon you and keep you together in goodness.'} },
  { id:'baby',   ic:'🌱', d:'sabz',    t:{rur:'Naye Mehmaan Ki Mubarakbad', en:'Congratulations on the baby'}, ar:'بَارَكَ اللّٰهُ لَكَ فِي الْمَوْهُوبِ لَكَ',
    m:{rur:'Allah is naye mehmaan ko aapke liye barkat banaye, use nek aur lambi umr de aur aapko iska shukr karne ki taufeeq de.', en:'May Allah bless you in this gift, grant the child a long and righteous life, and help you be grateful.'} },
  { id:'khatam', ic:'📖', d:'khatt',   t:{rur:'Khatam-e-Qur\u2019an Mubarak', en:'Congratulations on completing the Qur\u2019an'}, ar:'مَا شَاءَ اللّٰهُ',
    m:{rur:'MashaAllah! Allah aapka Qur\u2019an padhna qabool farmaye aur ise aapke liye noor aur shafa\u2019at banaye.', en:'MashaAllah! May Allah accept your recitation and make the Qur\u2019an a light and intercessor for you.'} },
  { id:'kamyabi',ic:'🏆', d:'sunehra', t:{rur:'Kamyabi Mubarak', en:'Congratulations'}, ar:'مَا شَاءَ اللّٰهُ تَبَارَكَ اللّٰهُ',
    m:{rur:'MashaAllah! Allah aapki is kamyabi mein barkat de aur aage bhi aasaaniyan aur bhalai ata farmaye.', en:'MashaAllah! May Allah bless this success and grant you ease and goodness ahead.'} },
  { id:'sehat',  ic:'🤲', d:'sukoon',  t:{rur:'Jald Sehatyabi', en:'Get well soon'}, ar:'لَا بَأْسَ طَهُورٌ إِنْ شَاءَ اللّٰهُ',
    m:{rur:'La ba\u2019sa, tahoorun in sha Allah. Allah aapko jald kaamil shifa ata farmaye aur is bimari ko gunahon ki maafi ka zariya banaye.', en:'La ba\u2019s, tahurun in sha Allah. May Allah grant you a quick and complete cure and make this illness a purification.'} },
  { id:'taziyat',ic:'🕊️', d:'sukoon',  t:{rur:'Taziyat', en:'Condolences'}, ar:'إِنَّا لِلّٰهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ',
    m:{rur:'Allah marhoom ki maghfirat farmaye, unke darjaat buland kare aur aap sab ko sabr-e-jameel ata farmaye.', en:'May Allah forgive the deceased, raise their rank, and grant you all beautiful patience.'} },
  { id:'shukriya',ic:'🌷', d:'girih',  t:{rur:'Shukriya', en:'Thank you'}, ar:'جَزَاكَ اللّٰهُ خَيْرًا',
    m:{rur:'JazakAllahu khairan. Allah aapko is bhalai ka behtareen badla de.', en:'JazakAllahu khairan. May Allah reward you with the best for this kindness.'} },
  { id:'hausla', ic:'✨', d:'noor', t:{rur:'Hausla', en:'Hope'}, ar:'', ayah:true, m:{rur:'', en:''} },
  { id:'salam',  ic:'🤝', d:'marmar',  t:{rur:'Assalamu Alaikum', en:'Assalamu Alaikum'}, ar:'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ',
    m:{rur:'Assalamu Alaikum wa Rahmatullahi wa Barakatuh: aap par salamti ho, aur Allah ki rehmat aur uski barkatein.', en:'Assalamu Alaikum wa Rahmatullahi wa Barakatuh: peace be upon you, and the mercy of Allah and His blessings.'} },
  { id:'jawab',  ic:'💬', d:'girih',   t:{rur:'Wa Alaikum Assalam', en:'Wa Alaikum Assalam'}, ar:'وَعَلَيْكُمُ السَّلَامُ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ',
    m:{rur:'Wa Alaikum Assalam wa Rahmatullahi wa Barakatuh: aur aap par bhi salamti ho, aur Allah ki rehmat aur uski barkatein.', en:'Wa Alaikum Assalam wa Rahmatullahi wa Barakatuh: and upon you be peace, and the mercy of Allah and His blessings.'} },
  { id:'custom', ic:'✍️', d:'marmar',  t:{rur:'Apna Paigham', en:'Your message'}, ar:'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ',
    m:{rur:'Apna paigham yahan likhein.', en:'Write your message here.'} },
];
/* more message templates per occasion (the first one is the occasion's own m); plain du'a wording, no new claims */
const MB_ALT = {
  juma:[{rur:'Juma Mubarak! Allah aapke is hafte ko khair aur barkat se bhar de, aur hum sab ko Juma ki qadr karne wala banaye.', en:'Jumu\u2019ah Mubarak! May Allah fill your week with good and blessing and make us value Friday.'},
        {rur:'Is Juma ki duaon mein aapko yaad rakha hai. Allah aapki har jaiz murad poori farmaye.', en:'You are in my du\u2019as this Friday. May Allah grant every good wish of yours.'},
        {rur:'Durood ki kasrat, Surah Kahf ki tilawat aur duaon ka din. Allah hamein in sab ki taufeeq de. Juma Mubarak!', en:'A day for salawat, Surah al-Kahf and du\u2019a. May Allah help us do them all. Jumu\u2019ah Mubarak!'}],
  ramzan:[{rur:'Ramzan ka chaand Mubarak! Allah aapko roze, taraweeh aur tilawat ki poori taufeeq de.', en:'Ramzan Mubarak! May Allah help you with the fasts, taraweeh and recitation.'},
          {rur:'Yeh Ramzan aapke ghar mein sukoon, dil mein noor aur zindagi mein barkat laaye.', en:'May this Ramzan bring peace to your home, light to your heart and blessing to your life.'},
          {rur:'Apni duaon mein mujhe bhi yaad rakhiyega. Ramzan Mubarak!', en:'Please remember me in your du\u2019as. Ramzan Mubarak!'}],
  fitr:[{rur:'Eid Mubarak! Allah aapki khushiyon ko hamesha qaim rakhe aur har din Eid jaisa roshan banaye.', en:'Eid Mubarak! May Allah keep your joy lasting and make every day bright.'},
        {rur:'Roze aap ke, ibadat aap ki, aur ab inaam ka din. Allah sab qabool farmaye. Eid Mubarak!', en:'Your fasts and worship are done; now the day of reward. May Allah accept it all. Eid Mubarak!'},
        {rur:'Aapko aur aapke poore ghar walon ko dil se Eid-ul-Fitr ki mubarakbad.', en:'Heartfelt Eid al-Fitr greetings to you and all your family.'}],
  adha:[{rur:'Eid-ul-Azha Mubarak! Allah hamein Hazrat Ibrahim (AS) ki tarah apni raah mein qurbani ka jazba de.', en:'Eid al-Azha Mubarak! May Allah give us the spirit of sacrifice of Ibrahim (AS).'},
        {rur:'Aapki qurbani qabool ho, ghar mein barkat ho, aur dil mein taqwa ho. Eid Mubarak!', en:'May your sacrifice be accepted, your home blessed and your heart full of taqwa. Eid Mubarak!'}],
  hijri:[{rur:'Naya saal, nayi niyyat: Allah hamein pichhli galtiyon se seekhne aur aage behtar banne ki taufeeq de.', en:'New year, new intention: may Allah help us learn from the past and do better ahead.'},
         {rur:'Muharram ka mahina Mubarak. Allah is saal ko aapke liye aman aur bhalai ka saal banaye.', en:'A blessed Muharram. May Allah make this a year of peace and goodness for you.'}],
  hajj:[{rur:'Mubarak ho! Allah aapko safar mein aasaani de, aur wapas aakar humare liye bhi dua kijiyega.', en:'Congratulations! May Allah make your journey easy; please pray for us too.'}],
  umrah:[{rur:'Umrah ka safar Mubarak! Allah aapki har dua qabool kare, aur humein bhi apni duaon mein yaad rakhiyega.', en:'A blessed Umrah journey! May Allah accept every du\u2019a of yours; please remember us too.'}],
  nikah:[{rur:'Nikah Mubarak! Allah aap dono ke beech mohabbat, rehmat aur sukoon hamesha qaim rakhe.', en:'Nikah Mubarak! May Allah keep love, mercy and tranquillity between you always.'},
         {rur:'Allah is rishte ko dunya aur aakhirat dono mein aap dono ke liye khair ka zariya banaye.', en:'May Allah make this bond a source of good for you both in this world and the next.'}],
  baby:[{rur:'MashaAllah! Allah is nanhe mehmaan ko nek, sehatmand aur aankhon ki thandak banaye.', en:'MashaAllah! May Allah make the little one righteous, healthy and a joy to your eyes.'},
        {rur:'Ghar mein nayi roshni Mubarak ho. Allah maa aur bachche dono ko sehat aur aafiyat de.', en:'Congratulations on the new light in your home. May Allah give health and well-being to mother and child.'}],
  khatam:[{rur:'MashaAllah, Qur\u2019an mukammal! Allah is ko aapke liye noor banaye aur baar baar khatam ki taufeeq de.', en:'MashaAllah, the Qur\u2019an completed! May Allah make it a light for you and help you complete it again and again.'}],
  kamyabi:[{rur:'Bahut bahut Mubarak! Yeh aapki mehnat aur Allah ka fazl hai. Aage bhi aisi hi kamyabiyan milti rahein.', en:'Many congratulations! Your hard work and Allah\u2019s grace. May more success follow.'},
           {rur:'MashaAllah! Allah is kamyabi ko aapke liye shukr aur aage ki bhalai ka zariya banaye.', en:'MashaAllah! May Allah make this success a means of gratitude and of more good ahead.'}],
  sehat:[{rur:'Aapki jald sehatyabi ki dua kar raha/rahi hoon. Allah aapko shifa-e-kamila ata farmaye.', en:'Praying for your quick recovery. May Allah grant you complete healing.'},
         {rur:'Fikr na kijiye, Allah behtar karne wala hai. Aaraam kijiye, hum sab aapke liye dua kar rahe hain.', en:'Do not worry, Allah is the One who makes things better. Rest well; we are all praying for you.'}],
  taziyat:[{rur:'Is dukh ki ghadi mein hum aapke saath hain. Allah marhoom ko Jannat-ul-Firdaus mein jagah de.', en:'We are with you in this sorrow. May Allah grant the deceased a place in Jannat al-Firdaus.'},
           {rur:'Allah aap sab ke dilon ko sukoon de aur is sadme ko sehne ki taqat ata farmaye.', en:'May Allah give peace to your hearts and the strength to bear this loss.'}],
  shukriya:[{rur:'Aapka bahut shukriya! Aapki madad kabhi nahi bhoolunga/bhoolungi. Allah aapko iska ajr de.', en:'Thank you so much! I will never forget your help. May Allah reward you.'},
            {rur:'Shukriya, aapne jo kiya woh dil ko chhoo gaya. Allah aapki zindagi aasaan farmaye.', en:'Thank you; what you did touched my heart. May Allah make your life easy.'}],
  salam:[{rur:'Assalamu Alaikum! Ummeed hai aap khairiyat se honge. Allah aapko hamesha salamat rakhe.', en:'Assalamu Alaikum! Hope you are well. May Allah always keep you safe.'}],
  jawab:[{rur:'Wa Alaikum Assalam! Aapke salam ka shukriya. Allah aapko bhi hamesha salamat aur khush rakhe.', en:'Wa Alaikum Assalam! Thank you for your salam. May Allah keep you safe and happy too.'}],
};
const mbAlt = {};
function mbMsgs(o){ return o.ayah ? [o.m] : [o.m].concat(MB_ALT[o.id] || []); }
function mbMsg(o){ if(o.id === 'custom') return ''; const a = mbMsgs(o); return L(a[((mbAlt[o.id] || 0) % a.length + a.length) % a.length]); }
const MB_SIZES = { status:[1080, 1920, {rur:'Status 9:16', en:'Status 9:16'}], sq:[1080, 1080, {rur:'Square 1:1', en:'Square 1:1'}], post:[1080, 1350, {rur:'Post 4:5', en:'Post 4:5'}] };

/* Hausla: short Qur'an ayaat of hope, patience and forgiveness (refs from simplyislam.academy's list).
   Arabic (Indo-Pak) comes from qip/<s>.json and the meaning from the app's own translation files: nothing typed by hand. */
const MB_AYAAT = [[94,5],[94,6],[3,139],[2,153],[65,3],[39,53],[2,186],[99,7],[70,5],[42,43],[11,115],[16,128],[3,148],[9,104],[20,114],[2,286]];
const mbAy = { i:0, cache:{} };
function mbAyKey(){ const [s, a] = MB_AYAAT[((mbAy.i % MB_AYAAT.length) + MB_AYAAT.length) % MB_AYAAT.length]; return { s, a, k:s + ':' + a + ':' + (isEn() ? 'en' : 'rom') }; }
function mbAyLoad(){
  const { s, a, k } = mbAyKey(); if(mbAy.cache[k]) return Promise.resolve(mbAy.cache[k]);
  return Promise.all([qipLoad(s), trLoad(s, isEn() ? 'en' : 'rom')]).then(([q, tr])=>{
    const ar = String((q[a - 1] || [''])[0]).replace(/\s*[ۙۚۖۗۛۘ]\s*$/, '').trim(), name = (QURAN_SURAHS[s - 1] || {}).name || '';
    return (mbAy.cache[k] = { ar, mean:String(tr[a - 1] || '').trim(), ref:`Qur'an ${s}:${a}` + (name ? ' · ' + name : '') });
  });
}
/* ---------- drawing helpers ---------- */
function mbRng(seed){ let s = seed >>> 0 || 1; return ()=>{ s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 10000) / 10000; }; }
function mbGrad(c, W, H, cols, ang){
  const a = (ang || 90) * Math.PI / 180, x = Math.cos(a) * W / 2, y = Math.sin(a) * H / 2;
  const g = c.createLinearGradient(W / 2 - x, H / 2 - y, W / 2 + x, H / 2 + y); cols.forEach((col, i)=> g.addColorStop(i / (cols.length - 1), col)); c.fillStyle = g; c.fillRect(0, 0, W, H);
}
function mbStars(c, W, H, n, seed, maxY){ const r = mbRng(seed); for(let i = 0; i < n; i++){ const x = r() * W, y = r() * H * (maxY || 1), s = r() * 3 + 1; c.globalAlpha = .3 + r() * .7; c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, s, 0, 7); c.fill(); } c.globalAlpha = 1; }
function mbCrescent(c, x, y, R, col){
  const o = document.createElement('canvas'); o.width = o.height = R * 2 + 4; const k = o.getContext('2d');
  k.fillStyle = col; k.beginPath(); k.arc(R + 2, R + 2, R, 0, 7); k.fill();
  k.globalCompositeOperation = 'destination-out'; k.beginPath(); k.arc(R + 2 + R * .42, R + 2 - R * .18, R * .86, 0, 7); k.fill();
  c.save(); c.shadowColor = col; c.shadowBlur = R * .5; c.drawImage(o, x - R - 2, y - R - 2); c.restore();
}
function mbStar8(c, x, y, r, fill, stroke){
  c.beginPath(); for(let i = 0; i < 16; i++){ const a = i * Math.PI / 8 - Math.PI / 2, rr = i % 2 ? r * .62 : r; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath();
  if(fill){ c.fillStyle = fill; c.fill(); } if(stroke){ c.strokeStyle = stroke; c.stroke(); }
}
function mbArch(c, x, y, w, h){ /* pointed arch, x,y = bottom-left */
  c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h * .62); c.quadraticCurveTo(x, y - h * .9, x + w / 2, y - h); c.quadraticCurveTo(x + w, y - h * .9, x + w, y - h * .62); c.lineTo(x + w, y); c.closePath();
}
function mbMosque(c, W, H, base, col){
  c.fillStyle = col; const u = W / 1080;
  c.fillRect(0, base, W, H - base);
  const dome = (cx, r)=>{ c.beginPath(); c.moveTo(cx - r, base); c.bezierCurveTo(cx - r, base - r * 1.25, cx - r * .15, base - r * 1.5, cx, base - r * 1.75); c.bezierCurveTo(cx + r * .15, base - r * 1.5, cx + r, base - r * 1.25, cx + r, base); c.fill(); c.fillRect(cx - 3 * u, base - r * 1.75 - 30 * u, 6 * u, 30 * u); };
  c.fillRect(W * .3, base - 150 * u, W * .4, 150 * u); dome(W / 2, 150 * u); dome(W * .3, 70 * u); dome(W * .7, 70 * u);
  [W * .14, W * .86].forEach(x=>{ c.fillRect(x - 16 * u, base - 380 * u, 32 * u, 380 * u); c.beginPath(); c.moveTo(x - 24 * u, base - 380 * u); c.lineTo(x, base - 450 * u); c.lineTo(x + 24 * u, base - 380 * u); c.fill(); c.fillRect(x - 26 * u, base - 300 * u, 52 * u, 12 * u); });
}
function mbFrame(c, W, H, m, col, lw, r){ c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.roundRect ? c.roundRect(m, m, W - 2 * m, H - 2 * m, r || 0) : c.rect(m, m, W - 2 * m, H - 2 * m); c.stroke(); }
function mbCorner(c, x, y, s, rot, col){ c.save(); c.translate(x, y); c.rotate(rot); c.strokeStyle = col; c.lineWidth = s * .05;
  for(let i = 0; i < 3; i++){ c.beginPath(); c.arc(0, 0, s * (.35 + i * .25), 0, Math.PI / 2); c.stroke(); }
  mbStar8(c, s * .22, s * .22, s * .12, col); c.restore(); }
function mbFlower(c, x, y, r, petal, mid){ for(let i = 0; i < 6; i++){ const a = i * Math.PI / 3; c.fillStyle = petal; c.beginPath(); c.ellipse(x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55, r * .5, r * .28, a, 0, 7); c.fill(); } c.fillStyle = mid; c.beginPath(); c.arc(x, y, r * .25, 0, 7); c.fill(); }
function mbLeaf(c, x, y, s, a, col){ c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(s * .5, -s * .35, s, 0); c.quadraticCurveTo(s * .5, s * .35, 0, 0); c.fill(); c.restore(); }

/* ---------- designs: pal = text colours; box = text area [x, y, w, h] as fractions ---------- */
const MB_DESIGNS = [
  { id:'hilal', n:'Hilal', pal:{ text:'#fff8e6', accent:'#f4cf6a', sub:'#c9d3f0' }, tf:'serif', box:[.1, .34, .8, .58],
    draw(c, W, H){ mbGrad(c, W, H, ['#0b1433', '#1b2a5c', '#2b3f7a'], 90); mbStars(c, W, H, 140, 7, .55); mbCrescent(c, W * .5, H * .16, W * .11, '#f4cf6a'); mbStar8(c, W * .64, H * .12, W * .018, '#f4cf6a'); } },
  { id:'fanoos', n:'Fanoos', pal:{ text:'#fffaf0', accent:'#ffd27a', sub:'#bfe6e0' }, tf:'serif', box:[.1, .36, .8, .56],
    draw(c, W, H){ mbGrad(c, W, H, ['#063b3f', '#0d5c5c', '#0a4648'], 90); mbStars(c, W, H, 60, 3, .5);
      [[.18, .2, 1], [.5, .27, 1.25], [.82, .18, .95]].forEach(([fx, fy, k])=>{ const x = W * fx, y = H * fy, s = W * .06 * k;
        c.strokeStyle = '#e8c27a'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, y - s * 1.3); c.stroke();
        const g = c.createRadialGradient(x, y, 0, x, y, s * 2.6); g.addColorStop(0, 'rgba(255,200,90,.55)'); g.addColorStop(1, 'rgba(255,200,90,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, s * 2.6, 0, 7); c.fill();
        c.fillStyle = '#e8b04a'; c.beginPath(); c.moveTo(x, y - s * 1.3); c.lineTo(x + s * .5, y - s * .8); c.lineTo(x - s * .5, y - s * .8); c.fill();
        c.fillStyle = '#ffe6a6'; c.beginPath(); c.moveTo(x - s * .5, y - s * .8); c.lineTo(x + s * .5, y - s * .8); c.lineTo(x + s * .6, y + s * .6); c.lineTo(x, y + s * 1.1); c.lineTo(x - s * .6, y + s * .6); c.closePath(); c.fill();
        c.strokeStyle = '#b07a22'; c.lineWidth = 2; c.stroke(); c.beginPath(); c.moveTo(x, y - s * .8); c.lineTo(x, y + s * 1.1); c.moveTo(x - s * .55, y); c.lineTo(x + s * .55, y); c.stroke(); }); } },
  { id:'mehrab', n:'Mehrab', pal:{ text:'#fdf6e3', accent:'#e9c46a', sub:'#cfe3d2' }, tf:'serif', box:[.17, .3, .66, .58],
    draw(c, W, H){ mbGrad(c, W, H, ['#0f3d2e', '#155a43', '#0f3d2e'], 0); c.globalAlpha = .07; for(let y = 0; y < H; y += W * .09) for(let x = 0; x < W; x += W * .09) mbStar8(c, x, y, W * .03, '#fff'); c.globalAlpha = 1;
      c.lineWidth = W * .012; c.strokeStyle = '#e9c46a'; mbArch(c, W * .1, H * .94, W * .8, H * .84); c.stroke(); c.lineWidth = W * .004; mbArch(c, W * .135, H * .92, W * .73, H * .79); c.stroke(); mbStar8(c, W / 2, H * .17, W * .03, '#e9c46a'); } },
  { id:'girih', n:'Girih', pal:{ text:'#2a2116', accent:'#8a5a17', sub:'#5c4a34' }, tf:'serif', box:[.14, .2, .72, .6],
    draw(c, W, H){ c.fillStyle = '#f5ecd7'; c.fillRect(0, 0, W, H); c.lineWidth = 2; const s = W / 8; for(let y = -s; y < H + s; y += s) for(let x = 0; x < W + s; x += s){ mbStar8(c, x, y, s * .42, null, 'rgba(138,90,23,.35)'); c.strokeStyle = 'rgba(138,90,23,.2)'; c.strokeRect(x - s / 2, y - s / 2, s, s); }
      c.fillStyle = 'rgba(255,250,238,.93)'; c.beginPath(); c.roundRect(W * .08, H * .12, W * .84, H * .76, 40); c.fill(); mbFrame(c, W, H, W * .1, '#b08436', 4, 30); } },
  { id:'gumbad', n:'Gumbad', pal:{ text:'#fffaf2', accent:'#ffe1a8', sub:'#ffe9d6' }, tf:'serif', box:[.1, .1, .8, .5],
    draw(c, W, H){ mbGrad(c, W, H, ['#3a1c4d', '#a0446b', '#f08a5d', '#f9c98b'], 90); const g = c.createRadialGradient(W / 2, H * .7, 0, W / 2, H * .7, W * .3); g.addColorStop(0, 'rgba(255,230,170,.9)'); g.addColorStop(1, 'rgba(255,230,170,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      mbMosque(c, W, H, H * .86, 'rgba(40,16,48,.92)'); } },
  { id:'gulkari', n:'Gulkari', pal:{ text:'#4a1630', accent:'#b23a6a', sub:'#7a3a55' }, tf:'serif', box:[.14, .2, .72, .6],
    draw(c, W, H){ mbGrad(c, W, H, ['#fff0f4', '#fde1ea'], 45); const r = mbRng(11);
      [[0, 0], [W, 0], [0, H], [W, H]].forEach(([x, y])=>{ for(let i = 0; i < 9; i++){ const a = r() * 6.28, d = r() * W * .22, fx = x + Math.cos(a) * d, fy = y + Math.sin(a) * d; mbLeaf(c, fx, fy, W * .08, r() * 6.28, '#7fae7a'); mbFlower(c, fx + 20, fy + 10, W * (.04 + r() * .03), ['#e86f97', '#f2a5bd', '#d94c7d'][i % 3], '#f9d36b'); } });
      mbFrame(c, W, H, W * .06, '#d98aa6', 3, 26); } },
  { id:'sunehra', n:'Sunehra', pal:{ text:'#f8e7b4', accent:'#e2b74f', sub:'#cfc2a0' }, tf:'serif', box:[.14, .16, .72, .68],
    draw(c, W, H){ mbGrad(c, W, H, ['#0d0d0d', '#1d1a14', '#0d0d0d'], 45); mbFrame(c, W, H, W * .05, '#c9a24a', 6, 0); mbFrame(c, W, H, W * .07, '#c9a24a', 2, 0);
      const m = W * .07; [[m, m, 0], [W - m, m, Math.PI / 2], [W - m, H - m, Math.PI], [m, H - m, -Math.PI / 2]].forEach(([x, y, a])=> mbCorner(c, x, y, W * .14, a, '#c9a24a')); } },
  { id:'marmar', n:'Marmar', pal:{ text:'#2b2b2b', accent:'#9c7a2b', sub:'#555' }, tf:'serif', box:[.14, .16, .72, .68],
    draw(c, W, H){ mbGrad(c, W, H, ['#fbfaf7', '#ecebe6'], 30); const r = mbRng(5); c.lineCap = 'round';
      for(let i = 0; i < 14; i++){ c.strokeStyle = `rgba(120,120,130,${.08 + r() * .14})`; c.lineWidth = 1 + r() * 3; c.beginPath(); let x = r() * W, y = r() * H; c.moveTo(x, y); for(let k = 0; k < 6; k++){ x += (r() - .3) * W * .25; y += (r() - .5) * H * .2; c.lineTo(x, y); } c.stroke(); }
      mbFrame(c, W, H, W * .06, '#b8953f', 5, 0); mbFrame(c, W, H, W * .075, '#b8953f', 1.5, 0); } },
  { id:'sahra', n:'Sahra', pal:{ text:'#fffaf0', accent:'#fff0c2', sub:'#fde8cf' }, tf:'serif', box:[.1, .1, .8, .5],
    draw(c, W, H){ mbGrad(c, W, H, ['#e7834a', '#f2b267', '#f7d49b'], 90); c.fillStyle = 'rgba(255,248,220,.9)'; c.beginPath(); c.arc(W * .72, H * .62, W * .09, 0, 7); c.fill();
      [['#d58a4e', .7], ['#c4733c', .78], ['#a95c2d', .87]].forEach(([col, b], i)=>{ c.fillStyle = col; c.beginPath(); c.moveTo(0, H); c.lineTo(0, H * b); c.bezierCurveTo(W * .3, H * (b - .06), W * .6, H * (b + .05), W, H * (b - .03 + i * .01)); c.lineTo(W, H); c.fill(); });
      [[.16, .74, 1], [.24, .76, .8]].forEach(([fx, fy, k])=>{ const x = W * fx, y = H * fy; c.strokeStyle = '#5b3a1d'; c.lineWidth = W * .012 * k; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 10, y - H * .08 * k, x + 4, y - H * .16 * k); c.stroke(); for(let i = 0; i < 6; i++) mbLeaf(c, x + 4, y - H * .16 * k, W * .1 * k, i * 1.05 + .3, '#4d6b2c'); }); } },
  { id:'sabz', n:'Sabz', pal:{ text:'#163b22', accent:'#2f7d46', sub:'#3d5c45' }, tf:'serif', box:[.14, .18, .72, .64],
    draw(c, W, H){ mbGrad(c, W, H, ['#eef8ee', '#d9f0dc'], 60); const r = mbRng(21);
      for(let i = 0; i < 40; i++){ const edge = i % 4, x = edge === 0 ? r() * W * .15 : edge === 1 ? W - r() * W * .15 : r() * W, y = edge === 2 ? r() * H * .1 : edge === 3 ? H - r() * H * .1 : r() * H; mbLeaf(c, x, y, W * (.06 + r() * .06), r() * 6.28, ['#5fae6a', '#3f8f52', '#8cc98f'][i % 3]); } } },
  { id:'sukoon', n:'Sukoon', pal:{ text:'#e9eef2', accent:'#bcd0dc', sub:'#a9b7c2' }, tf:'serif', box:[.12, .2, .76, .62],
    draw(c, W, H){ mbGrad(c, W, H, ['#25313d', '#3a4a58', '#2b3946'], 90); c.globalAlpha = .12; c.fillStyle = '#fff'; for(let i = 0; i < 5; i++){ c.beginPath(); c.arc(W * (.2 + i * .15), H * (.15 + (i % 2) * .7), W * (.12 + i * .02), 0, 7); c.fill(); } c.globalAlpha = 1; mbFrame(c, W, H, W * .06, 'rgba(188,208,220,.5)', 2, 30); } },
  { id:'raat', n:'Raat', pal:{ text:'#f6efff', accent:'#e7c6ff', sub:'#cfc0e6' }, tf:'serif', box:[.1, .3, .8, .6],
    draw(c, W, H){ mbGrad(c, W, H, ['#1a0f33', '#3a1f66', '#24124a'], 90); c.save(); c.globalAlpha = .1; c.fillStyle = '#fff'; for(let i = -3; i <= 3; i++){ c.beginPath(); c.moveTo(W / 2, -H * .1); c.lineTo(W / 2 + i * W * .18 - W * .04, H); c.lineTo(W / 2 + i * W * .18 + W * .04, H); c.fill(); } c.restore();
      const r = mbRng(9); for(let i = 0; i < 26; i++){ const x = r() * W, y = r() * H, s = W * (.01 + r() * .03); c.globalAlpha = .15 + r() * .25; c.fillStyle = '#e7c6ff'; c.beginPath(); c.arc(x, y, s, 0, 7); c.fill(); } c.globalAlpha = 1; mbCrescent(c, W * .5, H * .15, W * .08, '#f2e2ff'); } },
  { id:'noor', n:'Noor', pal:{ text:'#fffaf0', accent:'#ffe7a3', sub:'#f3dcc0' }, tf:'serif', box:[.1, .16, .8, .7],
    draw(c, W, H){ mbGrad(c, W, H, ['#2a1b4d', '#5b2d6e', '#c0607a', '#f3a26b'], 90); const g = c.createRadialGradient(W / 2, H * 1.05, 0, W / 2, H * 1.05, W * .9); g.addColorStop(0, 'rgba(255,214,150,.75)'); g.addColorStop(1, 'rgba(255,214,150,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      mbStars(c, W, H, 70, 17, .45); c.save(); c.globalAlpha = .18; c.strokeStyle = '#ffe7a3'; c.lineWidth = 2; for(let i = 0; i < 18; i++){ const a = Math.PI * (1.05 + i * .05); c.beginPath(); c.moveTo(W / 2, H * 1.02); c.lineTo(W / 2 + Math.cos(a) * W * 1.2, H * 1.02 + Math.sin(a) * W * 1.2); c.stroke(); } c.restore(); } },
  { id:'khatt', n:'Khatt', pal:{ text:'#fdf1e6', accent:'#f0c98a', sub:'#e5cfc0' }, tf:'serif', box:[.12, .22, .76, .6],
    draw(c, W, H, occ){ mbGrad(c, W, H, ['#4a0f1c', '#6e1a2b', '#4a0f1c'], 45); c.save(); c.globalAlpha = .08; c.fillStyle = '#f0c98a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'rtl';
      c.font = `700 ${W * .42}px "Scheherazade New", serif`; c.fillText('الله', W / 2, H * .5); c.restore(); mbFrame(c, W, H, W * .05, '#c99a4a', 3, 0); } },
];

/* ---------- state ---------- */
const mbDraft = {};
function mbS(){
  const s = state.mubarak || (state.mubarak = { occ:'', design:'', size:'status', ar:true, wm:true });
  if(s.from == null) s.from = state.mubarakName || '';
  return s;
}
function mbAutoOcc(){
  try{ const h = gregorianToHijri(new Date());
    if(h.month === 9) return 'ramzan'; if(h.month === 10 && h.day <= 3) return 'fitr'; if(h.month === 12 && h.day >= 8 && h.day <= 13) return 'adha'; if(h.month === 1 && h.day <= 10) return 'hijri';
    if(new Date().getDay() === 5) return 'juma'; }catch(e){}
  return null;
}
const mbOcc = id=> MB_OCC.find(o=> o.id === id) || MB_OCC[0];
const mbDes = id=> MB_DESIGNS.find(d=> d.id === id) || MB_DESIGNS[0];
function mbCur(){ const S = mbS(); let o = mbOcc(S.occ);
  if(o.ayah){ const x = mbAy.cache[mbAyKey().k]; o = Object.assign({}, o, { ar:x ? x.ar : '', m:{ rur:x ? x.mean : '', en:x ? x.mean : '' }, ref:x ? x.ref : '' }); }
  const dk = o.ayah ? 'hausla:' + mbAyKey().k : o.id;
  const fresh = { title:L(o.t), msg:mbMsg(o), to:'' };
  const d = (o.ayah && !o.ref) ? fresh : (mbDraft[dk] || (mbDraft[dk] = fresh));   /* ayah not loaded yet: don't keep an empty draft */
  return { S, o, d, des:mbDes(S.design || o.d) }; }

/* ---------- text layout ---------- */
function mbWrap(c, txt, maxW){ const out = []; String(txt).split('\n').forEach(par=>{ let line = ''; par.split(/\s+/).filter(Boolean).forEach(w=>{ const t = line ? line + ' ' + w : w; if(c.measureText(t).width > maxW && line){ out.push(line); line = w; } else line = t; }); out.push(line); }); return out; }
function mbDraw(cv, W, H, thumb){
  const { S, o, d, des } = mbCur(), c = cv.getContext('2d'); cv.width = W; cv.height = H;
  c.save(); des.draw(c, W, H, o); c.restore();
  /* optional theme colour: recolour the design (keeps its light and shade), and the accent text follows */
  const tint = S.tint && typeof PALETTES !== 'undefined' && PALETTES.find(p=> p.k === S.tint);
  let P = des.pal;
  if(tint){
    const h = des.pal.text.replace('#', ''), tl = (.2126 * parseInt(h.slice(0, 2), 16) + .7152 * parseInt(h.slice(2, 4), 16) + .0722 * parseInt(h.slice(4, 6), 16)) / 255;
    const lum = tl > .5 ? 0 : 1;   /* light text on the design: use the deep shade under it; dark text: the bright shade */
    c.save(); c.globalCompositeOperation = 'color'; c.fillStyle = lum < .5 ? tint.sw[1] : tint.sw[0]; c.fillRect(0, 0, W, H); c.restore();
    if(!lum){ /* light text: keep the background dark enough to read on */
      try{ const px = c.getImageData(0, 0, W, H).data; let t = 0, n = 0; for(let i = 0; i < px.length; i += 4 * 211){ t += .2126 * px[i] + .7152 * px[i + 1] + .0722 * px[i + 2]; n++; } const m = t / n / 255;
        if(m > .3){ c.save(); c.globalCompositeOperation = 'multiply'; const k = Math.round(255 * .3 / m), g = k.toString(16).padStart(2, '0'); c.fillStyle = '#' + g + g + g; c.fillRect(0, 0, W, H); c.restore(); } }catch(e){}
    }
    P = Object.assign({}, P, { accent: lum < .5 ? tint.sw[0] : tint.sw[1] });
  }
  if(thumb) return;
  const [bx, by, bw, bh] = des.box, X = W * bx, Y = H * by, BW = W * bw, BH = H * bh, u = W / 1080;
  const en = isEn(), lines = [];
  if(S.ar !== false && o.ar) lines.push({ t:o.ar, f:o.ayah ? '400 {s}px Lateef, "Scheherazade New", serif' : '700 {s}px "Scheherazade New", serif', s:o.ayah ? 74 : 66, col:P.accent, ar:true, gap:22 });
  if(d.title) lines.push({ t:d.title, f:'800 {s}px Inter, sans-serif', s:72, col:P.text, gap:30 });
  if(d.to) lines.push({ t:(en ? 'Dear ' : 'Pyare ') + d.to + ',', f:'italic 600 {s}px Inter, sans-serif', s:40, col:P.sub, gap:14 });
  if(d.msg) lines.push({ t:d.msg, f:'500 {s}px Inter, sans-serif', s:40, col:P.text, gap:26, lh:1.4 });
  if(o.ayah && o.ref) lines.push({ t:o.ref, f:'600 {s}px Inter, sans-serif', s:30, col:P.sub, gap:18 });
  if(S.from) lines.push({ t:'— ' + S.from, f:'700 {s}px Inter, sans-serif', s:42, col:P.accent, gap:0 });
  let k = 1, blocks;
  for(k = 1.3; k >= .45; k -= .05){
    let tot = 0; blocks = lines.map(l=>{ const sz = l.s * k * u; c.font = l.f.replace('{s}', sz); c.direction = l.ar ? 'rtl' : 'ltr'; const w = mbWrap(c, l.t, BW), lh = sz * (l.lh || (l.ar ? 1.6 : 1.22)); const h = w.length * lh; tot += h + l.gap * k * u; return { l, w, sz, lh, h }; });
    if(tot <= BH) break;
  }
  const total = blocks.reduce((a, b)=> a + b.h + b.l.gap * k * u, 0); let y = Y + Math.max(0, (BH - total) / 2);
  c.textAlign = 'center'; c.textBaseline = 'top';
  blocks.forEach(b=>{ c.font = b.l.f.replace('{s}', b.sz); c.fillStyle = b.l.col; c.direction = b.l.ar ? 'rtl' : 'ltr';
    c.shadowColor = 'rgba(0,0,0,.18)'; c.shadowBlur = 6 * u;
    b.w.forEach(t=>{ c.fillText(t, X + BW / 2, y + (b.lh - b.sz) / 2); y += b.lh; }); y += b.l.gap * k * u; c.shadowBlur = 0; });
  if(S.wm !== false){ c.direction = 'ltr'; c.font = `600 ${24 * u}px Inter, sans-serif`; c.fillStyle = P.sub; c.globalAlpha = .7; c.fillText('Waqt24', W / 2, H - 52 * u); c.globalAlpha = 1; }
}
let mbFontsP = null;
function mbFonts(){ if(!mbFontsP) mbFontsP = Promise.all(['700 40px "Scheherazade New"', '800 40px Inter', '500 40px Inter', 'italic 600 40px Inter', '400 40px Lateef'].map(f=> document.fonts ? document.fonts.load(f).catch(()=>{}) : 0)); return mbFontsP; }

/* ---------- share ---------- */
function mbText(){ const { S, o, d } = mbCur(); return [o.ar, d.title, o.ref, d.to ? (isEn() ? 'Dear ' : 'Pyare ') + d.to + ',' : '', d.msg, S.from ? '— ' + S.from : ''].filter(Boolean).join('\n\n'); }
function mbBlob(){ return new Promise(res=>{ const { S } = mbCur(), [W, H] = MB_SIZES[S.size] || MB_SIZES.status, cv = document.createElement('canvas'); mbDraw(cv, W, H); cv.toBlob(res, 'image/png'); }); }
async function mbShare(dl){
  await mbFonts(); const b = await mbBlob(); if(!b){ showToast(L({rur:'Card ban nahi saka', en:'Could not make the card'})); return; }
  const name = 'waqt24-' + mbCur().o.id + '.png', file = new File([b], name, { type:'image/png' });
  if(!dl && navigator.canShare && navigator.canShare({ files:[file] })){ try{ await navigator.share({ files:[file], title:'Waqt24' }); return; }catch(e){ if(e && e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=> URL.revokeObjectURL(a.href), 4000);
  showToast(L({rur:'Card download ho gaya', en:'Card downloaded'}), '✅');
}

/* ---------- screen ---------- */
let mbTimer = 0, mbHzAll = false;
function mbRedraw(now){ clearTimeout(mbTimer); const f = ()=>{ const cv = document.getElementById('mbkCv'); if(!cv) return; const { S } = mbCur(), [W, H] = MB_SIZES[S.size] || MB_SIZES.status; mbDraw(cv, W, H); }; if(now) f(); else mbTimer = setTimeout(f, 150); }
function mbThumbs(){ document.querySelectorAll('.mbk-des canvas').forEach(cv=>{ const S = mbS(), keep = S.design; S.design = cv.dataset.d; mbDraw(cv, 120, 150, true); S.design = keep; }); }
function renderMubarak(){
  const S = mbS(); if(!S.occ){ S.occ = mbAutoOcc() || 'juma'; }
  const { o, d, des } = mbCur(), esc = v=> String(v || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  document.getElementById('detailTitle').textContent = L({ rur:'Mubarak Cards', en:'Greeting Cards' });
  const body = document.getElementById('detailBody');
  body.innerHTML = `
    <div class="mbk-prev"><canvas id="mbkCv" aria-label="${L({rur:'Card ka preview', en:'Card preview'})}"></canvas></div>
    <div class="mbk-sec">${L({rur:'Mauqa', en:'Occasion'})}</div>
    <div class="mbk-chips">${MB_OCC.map(x=> `<button type="button" data-o="${x.id}" class="${x.id === o.id ? 'on' : ''}">${x.ic} ${L(x.t).replace(/ Mubarak$/, '')}</button>`).join('')}</div>
    <div class="mbk-sec">${L({rur:'Design', en:'Design'})}</div>
    <div class="mbk-des">${MB_DESIGNS.map(x=> `<button type="button" data-d="${x.id}" class="${x.id === des.id ? 'on' : ''}"><canvas data-d="${x.id}" width="120" height="150"></canvas><span>${x.n}</span></button>`).join('')}</div>
    ${(()=>{ /* every message / ayah of this occasion as a small card, like Mauqa and Design */
      const short = t=> { t = String(t || '').trim(); return t.length > 64 ? t.slice(0, 62).replace(/\s+\S*$/, '') + '…' : t; };
      if(o.ayah){ const cur = ((mbAy.i % MB_AYAAT.length) + MB_AYAAT.length) % MB_AYAAT.length;
        return `<div class="mbk-sec">${L({rur:'Ayat', en:'Ayah'})} <small>${MB_AYAAT.length}</small></div><div class="mbk-msg">${MB_AYAAT.map(([s2, a2], i)=>{ const x = mbAy.cache[s2 + ':' + a2 + ':' + (isEn() ? 'en' : 'rom')]; return `<button type="button" data-ay="${i}" class="${i === cur ? 'on' : ''}"><b>${s2}:${a2}</b><span>${x ? short(x.mean) : '…'}</span></button>`; }).join('')}</div>`; }
      if(o.id === 'custom') return '';
      const ms = mbMsgs(o), cur = ((mbAlt[o.id] || 0) % ms.length + ms.length) % ms.length;
      return ms.length > 1 ? `<div class="mbk-sec">${L({rur:'Paigham', en:'Message'})} <small>${ms.length}</small></div><div class="mbk-msg">${ms.map((m, i)=> `<button type="button" data-mi="${i}" class="${i === cur ? 'on' : ''}"><b>${i + 1}</b><span>${short(L(m))}</span></button>`).join('')}</div>` : ''; })()}
    <div class="mbk-sec">${L({rur:'Rang', en:'Colour'})}</div>
    <div class="mbk-col"><button type="button" data-t="" class="asli${!S.tint ? ' on' : ''}">${L({rur:'Asli', en:'Original'})}</button>${(typeof PALETTES !== 'undefined' ? PALETTES : []).map(p=> `<button type="button" data-t="${p.k}" class="${S.tint === p.k ? 'on' : ''}" style="--sw:${p.sw[0]};--sw2:${p.sw[1]}" aria-label="${p.n}" title="${p.n}"></button>`).join('')}</div>
    <div class="mbk-sec">${L({rur:'Size', en:'Size'})}</div>
    <div class="mbk-seg">${Object.keys(MB_SIZES).map(k=> `<button type="button" data-z="${k}" class="${k === (S.size || 'post') ? 'on' : ''}">${L(MB_SIZES[k][2])}</button>`).join('')}</div>
    <div class="mbk-form">
      <label>${L({rur:'Kisko (zaroori nahi)', en:'To (optional)'})}<input id="mbkTo" maxlength="40" value="${esc(d.to)}" placeholder="${L({rur:'Jaise: Ammi, Ahmed Bhai', en:'e.g. Mum, Ahmed'})}"></label>
      <label>${L({rur:'Title', en:'Title'})}<input id="mbkTitle" maxlength="60" value="${esc(d.title)}"></label>
      <label>${L({rur:'Paigham', en:'Message'})}<textarea id="mbkMsg" rows="4" maxlength="400">${esc(d.msg)}</textarea></label>
      ${o.ayah ? `<div class="mbk-ay"><span>📖 ${o.ref || L({rur:'Ayat load ho rahi hai…', en:'Loading the ayah…'})}</span><button type="button" id="mbkAyPrev" aria-label="${L({rur:'Pichhli ayat', en:'Previous ayah'})}">‹</button><button type="button" id="mbkAyNext">${L({rur:'Doosri ayat', en:'Another ayah'})} ›</button></div>` : ''}
      <div class="mbk-msgbtns">${!o.ayah && mbMsgs(o).length > 1 ? `<button type="button" class="mbk-reset" id="mbkNext">${L({rur:'Doosra paigham', en:'Another message'})} (${((mbAlt[o.id] || 0) % mbMsgs(o).length) + 1}/${mbMsgs(o).length}) ›</button>` : ''}<button type="button" class="mbk-reset" id="mbkReset">↺ ${L({rur:'Asal paigham', en:'Original text'})}</button></div>
      <label>${L({rur:'Aapka naam', en:'Your name'})}<input id="mbkFrom" maxlength="40" value="${esc(S.from)}" placeholder="${L({rur:'Zaroori nahi', en:'Optional'})}"></label>
      <div class="mbk-tg"><label><input type="checkbox" id="mbkAr" ${S.ar !== false ? 'checked' : ''}> ${L({rur:'Arabi dua dikhayein', en:'Show Arabic'})}</label><label><input type="checkbox" id="mbkWm" ${S.wm !== false ? 'checked' : ''}> ${L({rur:'"Waqt24" naam', en:'"Waqt24" mark'})}</label></div>
    </div>
    <div class="mbk-btns"><button type="button" class="backup-btn" id="mbkShare">${SHARE_SVG} ${L({rur:'Share', en:'Share'})}</button><button type="button" class="backup-btn" id="mbkDl">⬇️ ${L({rur:'Download', en:'Download'})}</button><button type="button" class="backup-btn" id="mbkTxt">📝 ${L({rur:'Sirf text', en:'Text only'})}</button></div>
    ${o.id === 'taziyat' || o.id === 'sehat' ? `<div class="backup-note">${o.id === 'sehat' ? L({rur:'Arabi dua: Sahih al-Bukhari 3616 (Nabi ﷺ bimar ki iyadat par kehte).', en:'Arabic du\u2019a: Sahih al-Bukhari 3616 (said by the Prophet ﷺ when visiting the sick).'}) : L({rur:'Arabi: Qur\u2019an 2:156.', en:'Arabic: Qur\u2019an 2:156.'})}</div>` : ''}
    <div class="backup-note">${L({rur:'Card sirf aapke phone par banta hai.', en:'The card is made on your phone only.'})}</div>`;
  const redo = ()=>{ const y = body.scrollTop; renderMubarak(); body.scrollTop = y; };
  body.querySelectorAll('[data-o]').forEach(b=> b.onclick = ()=>{ S.occ = b.dataset.o; S.design = ''; saveState(); buzz('tap'); redo(); });
  body.querySelectorAll('.mbk-des [data-d]').forEach(b=> b.onclick = ()=>{ if(b.tagName !== 'BUTTON') return; S.design = b.dataset.d; saveState(); buzz('tap'); body.querySelectorAll('.mbk-des button').forEach(x=> x.classList.toggle('on', x === b)); mbRedraw(true); });
  body.querySelectorAll('[data-t]').forEach(b=> b.onclick = ()=>{ S.tint = b.dataset.t; saveState(); buzz('tap'); body.querySelectorAll('[data-t]').forEach(x=> x.classList.toggle('on', x === b)); mbThumbs(); mbRedraw(true); });
  body.querySelectorAll('[data-z]').forEach(b=> b.onclick = ()=>{ S.size = b.dataset.z; saveState(); buzz('tap'); body.querySelectorAll('[data-z]').forEach(x=> x.classList.toggle('on', x === b)); mbRedraw(true); });
  const bind = (id, fn)=>{ const e = document.getElementById(id); e.oninput = ()=>{ fn(e.value); mbRedraw(); }; };
  bind('mbkTo', v=> d.to = v.trim()); bind('mbkTitle', v=> d.title = v); bind('mbkMsg', v=> d.msg = v);
  bind('mbkFrom', v=>{ S.from = v.trim(); state.mubarakName = S.from; saveState(); });
  if(o.ayah){
    const go = n=>{ mbAy.i += n; buzz('tap'); mbAyLoad().then(redo).catch(()=> showToast(L({rur:'Ayat load nahi hui; internet check karein', en:'Could not load the ayah; check the internet'}))); };
    document.getElementById('mbkAyNext').onclick = ()=> go(1); document.getElementById('mbkAyPrev').onclick = ()=> go(-1);
    if(!mbAy.cache[mbAyKey().k]) mbAyLoad().then(()=>{ if(document.getElementById('mbkCv')) redo(); }).catch(()=>{});
  }
  document.getElementById('mbkReset').onclick = ()=>{ d.title = L(o.t); d.msg = mbMsg(o); redo(); };
  const nx = document.getElementById('mbkNext'); if(nx) nx.onclick = ()=>{ mbAlt[o.id] = (mbAlt[o.id] || 0) + 1; d.msg = mbMsg(o); buzz('tap'); redo(); };
  document.getElementById('mbkAr').onchange = e=>{ S.ar = e.target.checked; saveState(); mbRedraw(true); };
  document.getElementById('mbkWm').onchange = e=>{ S.wm = e.target.checked; saveState(); mbRedraw(true); };
  document.getElementById('mbkShare').onclick = ()=> mbShare(false);
  document.getElementById('mbkDl').onclick = ()=> mbShare(true);
  document.getElementById('mbkTxt').onclick = ()=> shareText(mbText());
  /* side chevrons on the scrolling rows (Mauqa, Design, Rang) so it is clear there is more */
  body.querySelectorAll('[data-mi]').forEach(b=> b.onclick = ()=>{ mbAlt[o.id] = +b.dataset.mi; d.msg = mbMsg(o); buzz('tap'); redo(); });
  body.querySelectorAll('[data-ay]').forEach(b=> b.onclick = ()=>{ mbAy.i = +b.dataset.ay; buzz('tap'); mbAyLoad().then(redo).catch(()=> showToast(L({rur:'Ayat load nahi hui; internet check karein', en:'Could not load the ayah; check the internet'}))); });
  if(o.ayah && !mbHzAll){ mbHzAll = true; const keep = mbAy.i; Promise.all(MB_AYAAT.map((_, i)=>{ mbAy.i = i; return mbAyLoad().catch(()=>{}); })).then(()=>{ mbAy.i = keep; if(document.getElementById('mbkCv')) redo(); }); mbAy.i = keep; }
  body.querySelectorAll('.mbk-chips, .mbk-des, .mbk-msg, .mbk-col').forEach(row=>{
    const w = document.createElement('div'); w.className = 'mbk-scr'; row.before(w); w.appendChild(row);
    const mk = (d, t)=>{ const b = document.createElement('button'); b.type = 'button'; b.className = 'mbk-arr ' + d; b.textContent = t; b.setAttribute('aria-label', d === 'l' ? L({rur:'Peeche', en:'Back'}) : L({rur:'Aage', en:'More'})); b.onclick = ()=>{ row.scrollBy({ left:(d === 'l' ? -1 : 1) * row.clientWidth * .7, behavior:'smooth' }); try{ buzz('tap'); }catch(e){} }; w.appendChild(b); return b; };
    const l = mk('l', '‹'), r = mk('r', '›');
    const sync = ()=>{ l.hidden = row.scrollLeft < 4; r.hidden = row.scrollLeft + row.clientWidth >= row.scrollWidth - 4; };
    row.addEventListener('scroll', sync, { passive:true }); setTimeout(sync, 60); sync();
  });
  mbThumbs(); mbRedraw(true);
  mbFonts().then(()=>{ if(document.getElementById('mbkCv')) mbRedraw(true); });
  try{ const on = body.querySelector('.mbk-chips .on'); if(on) on.scrollIntoView({ block:'nearest', inline:'center' }); const dn = body.querySelector('.mbk-des .on'); if(dn) dn.scrollIntoView({ block:'nearest', inline:'center' }); const mn = body.querySelector('.mbk-msg .on'); if(mn) mn.scrollIntoView({ block:'nearest', inline:'center' }); }catch(e){}
}
