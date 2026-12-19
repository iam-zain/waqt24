/* QUIZ from the Anbiya duas: show the dua and ask which prophet made it, and in which situation. Built from DUAS, so new Anbiya duas join the quiz automatically. */
queueQuizGen(function generateAnbiyaDuaQuiz(){
  const list = DUAS.filter(d=> d.cat === 'Anbiya (Mushkil Waqt)' && /: /.test(d.title)).map(d=>{
    const i = d.title.indexOf(': ');
    const et = String(d.ent || ''), j = et.indexOf(': ');
    return { d, who:d.title.slice(0, i).replace('(AS)', 'AS'), when:d.title.slice(i + 2), whoEn:j > 0 ? et.slice(0, j).replace('(AS)', 'AS') : d.title.slice(0, i).replace('(AS)', 'AS'), whenEn:j > 0 ? et.slice(j + 2) : d.title.slice(i + 2) };
  });
  if(list.length < 4) return;
  const CAT = 'Ambiya-e-Kiram AS';   /* joins the existing Ambiya quiz category */
  const body = (head, d)=> `${head}\n\n${d.translit}\n\n${d.arabic}\n\nHawala: ${d.ref}`;
  const bodyEn = (head, d)=> `${head}\n\n${d.translit}\n\n${d.arabic}\n\nSource: ${d.ref}`;
  const mk = (head, x, key, headEn)=>{
    const objs = shuffleArr([x, ...shuffleArr(list.filter(y=> y[key] !== x[key])).slice(0, 3)]);
    const opts = objs.map(y=> y[key]), kEn = key === 'who' ? 'whoEn' : 'whenEn';
    QUIZ_BANK.push([body(head, x.d), opts, objs.indexOf(x), CAT, { q:bodyEn(headEn, x.d), o:objs.map(y=> y[kEn]) }, { u:`${x.who}: ${x.when}. Hawala: ${x.d.ref}`, e:`${x.who}: ${x.d.ent || x.when}. Source: ${x.d.ref}` }]);
  };
  /* "Ye dua kis Nabi ki hai?" (the Hasbunallah verse is left out: it is also reported from Hazrat Ibrahim AS in the fire) */
  list.filter(x=> !/Muhammad/.test(x.who)).forEach(x=> mk('Ye dua kis Nabi ki hai?', x, 'who', 'Which prophet made this du\'a?'));
  /* "Ye dua kis halat mein ki?" */
  list.forEach(x=> mk(`${x.who} ne ye dua kis halat mein ki?`, x, 'when', `In what situation did ${x.whoEn} make this du'a?`));
});
