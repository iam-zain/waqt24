/* ------------------------------------------------------------
   Global search also finds the app's own screens and settings ("📍 App mein"), e.g. qaza, sadqa, safar, pin,
   khawateen, theme. Screens come from the Deegar / Ma'rifat menus as they are; settings from a small list.
   ------------------------------------------------------------ */
const GS_SCREEN_KW = {
  aaj:'aaj sabaq daily roz ayat hadees dua lafz sawal sunnat naam', qaza:'qaza namaz roze roza fast missed', maaf:'khawateen aurat women maaf haiz nifaas periods mahwari', sadqa:'sadqa sadaqah charity khairat chanda',
  stats:'safar-e-taraqqi report mahina progress hisaab', safar:'safar musafir travel qasr', tasbeeh:'tasbeeh tasbih zikr counter mala',
  azaan:'azaan azan adhan', hifz:'hifz yaad surah memorise', zakat:'zakat fitrah fitra qurbani nisab', ramzan:'ramzan ramadan roza sehri iftar',
  islamicEvents:'khaas din eid shab events', islamicMonths:'islami mahine hijri months', monthTable:'timetable mahina auqaat', hijriConv:'tareekh hijri convert',
  masjid:'masjid mosque qareeb nearby map', mubarak:'mubarak cards eid juma greeting card ramzan muharram nikah sehat taziyat shukriya hajj umrah hausla motivation ayat quote', bookmarks:'pasandeeda bookmarks saved', quiz:'quiz khel game',
};
const GS_SETTINGS = ()=>[
  ['location', L({rur:'Apna Shahar Chunein', en:'Choose your city'}), 'shahar city location gps'],
  ['calc', L({rur:'Namaz ka Hisaab', en:'Prayer calculation'}), 'method hanafi shafi asr fajr isha hijri'],
  ['iqamah', L({rur:'Jamaat ka Waqt', en:'Jamaat times'}), 'jamaat iqamah masjid'],
  ['nafil', L({rur:'Nafil Namaz Mark Karein', en:'Mark nafil prayers'}), 'nafil ishraq chasht tahajjud awwabin'],
  ['notif', L({rur:'Yaad-dahaniyan', en:'Reminders'}), 'reminder notification yaad alert'],
  ['silent', L({rur:'Namaz mein Phone Silent', en:'Silence phone for prayer'}), 'silent vibrate dnd'],
  ['qibla', L({rur:'Qibla ka Rukh', en:'Qibla direction'}), 'qibla compass rukh'],
  ['lang', L({rur:'Zubaan', en:'Language'}), 'language zubaan english hinglish'],
  ['timefmt', L({rur:'Waqt ka Andaaz (12/24)', en:'Time format (12/24)'}), '12 24 ghante clock'],
  ['textsize', L({rur:'Text ka Size', en:'Text size'}), 'font size bada chhota arabic'],
  ['easy', L({rur:'Aasaan Mode', en:'Easy Mode'}), 'aasaan easy simple buzurg'],
  ['homecard', L({rur:'Home Card', en:'Home card'}), 'home card strip patti'],
  ['feedback', L({rur:'Vibration aur Awaaz', en:'Vibration and sound'}), 'vibration sound awaaz haptic'],
  ['theme', L({rur:'Theme aur Rang', en:'Theme and colour'}), 'theme dark light rang colour waqti contrast animation'],
  ['pinlock', L({rur:'PIN Lock', en:'PIN Lock'}), 'pin lock chhupayein privacy riyakari password'],
  ['extras', L({rur:'Mazeed Features', en:'More features'}), 'extra mazeed nafil roze notification bar azkaar'],
  ['backup', L({rur:'Data Backup (Drive)', en:'Data backup (Drive)'}), 'backup restore drive data'],
  ['tour', L({rur:'Tour dobara dekhein', en:'Show the tour again'}), 'tour madad help guide'],
];
function gsOpenSetting(k){
  closeModal();
  setTimeout(()=>{
    openOverlay(renderSettingsMenu);
    const target = k === 'theme' ? 'timefmt' : k;
    const row = document.querySelector(`#detailBody [data-sec="${target}"]`); if(!row) return;
    const g = row.closest('.set-grp'); if(g && g.classList.contains('closed')){ g.classList.remove('closed'); try{ setGrpOpen.add(g.dataset.g); }catch(e){} }
    if(k === 'theme'){ setTimeout(()=>{ const t = document.getElementById('themeLight'); if(t) t.scrollIntoView({ block:'center', behavior:'smooth' }); }, 120); return; }
    row.click();
  }, 260);
}
function gsOpenScreen(k){
  const it = document.querySelector(`#tab-more .more-item[data-open="${k}"], #tab-explore .more-item[data-open="${k}"]`); if(!it) return;
  closeModal(); setTimeout(()=> it.click(), 260);
}
(()=>{
  const orig = drawGlobalSearch;
  drawGlobalSearch = function(){
    const r = orig.apply(this, arguments);
    try{
      const out = document.getElementById('gsResults'); if(!out) return r;
      const q = gsNorm((gsQuery || '').trim()); if(q.length < 2 || gsFav) return r;
      const hit = (...f)=> f.some(x=> gsNorm(x || '').includes(q));
      const screens = [...document.querySelectorAll('#tab-more .more-item[data-open], #tab-explore .more-item[data-open]')]
        .filter(it=> !it.hidden && it.dataset.open !== 'settings' && it.dataset.open !== 'install')
        .map(it=>({ k:it.dataset.open, t:(it.querySelector('.lbl') ? it.querySelector('.lbl').firstChild.textContent : it.textContent).trim(), s:(it.querySelector('.lblSub') || {}).textContent || '', ic:(it.querySelector('.ic') || {}).innerHTML || '' }))
        .filter(x=> hit(x.t, x.s, GS_SCREEN_KW[x.k]));
      const sets = GS_SETTINGS().filter(([k, t, kw])=> hit(t, kw));
      if(!screens.length && !sets.length) return r;
      const emptyNow = !out.querySelector('.gs-item');
      if(emptyNow) out.innerHTML = '';
      const box = document.createElement('div'); box.id = 'gsApp';
      box.innerHTML = `<div class="section-title" style="margin:6px 14px 8px;">📍 ${L({rur:'App mein', en:'In the app'})} <span class="gs-count">${screens.length + sets.length}</span></div>
        <div class="more-list" style="padding-top:0;">${screens.map(x=>`<div class="more-item gs-app" data-scr="${x.k}" role="button" tabindex="0"><div class="ic">${x.ic}</div><div class="lbl">${x.t}${x.s ? `<span class="lblSub">${x.s}</span>` : ''}</div><div class="chev">›</div></div>`).join('')}
        ${sets.map(([k, t])=>`<div class="more-item gs-app" data-set="${k}" role="button" tabindex="0"><div class="ic">${uiIcon('settings') || '⚙️'}</div><div class="lbl">${t}<span class="lblSub">${L({rur:'Settings', en:'Settings'})}</span></div><div class="chev">›</div></div>`).join('')}</div>`;
      out.prepend(box);
      box.querySelectorAll('[data-scr]').forEach(el=> el.onclick = ()=> gsOpenScreen(el.dataset.scr));
      box.querySelectorAll('[data-set]').forEach(el=> el.onclick = ()=> gsOpenSetting(el.dataset.set));
    }catch(e){}
    return r;
  };
})();
