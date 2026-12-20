/* ------------------------------------------------------------
   The Theme block (Light / Dark / Auto / Waqti, colours, start tab, contrast, motion, Home Du'a/Hadees) lives in
   Settings > Dikhawat aur awaaz now. The very same element is moved there (its buttons keep working as they are);
   "Tour dobara dekhein" is its own row under Madad aur data.
   ------------------------------------------------------------ */
/* When Settings is not open the block waits in a hidden holder, so it always stays in the page
   (applyTheme / applyPalette look its buttons up by id, e.g. when Waqti changes the theme by itself) */
const THEME_HOLD = document.createElement('div'); THEME_HOLD.id = 'themeHold'; THEME_HOLD.hidden = true; document.body.appendChild(THEME_HOLD);
/* Theme buttons + colour circles live on Deegar right under "Settings" (user's choice); the rest (display options) stays in Settings */
(()=>{
  const b = document.getElementById('themeLight'), pad = b && b.closest('.pad'), set = document.querySelector('#tab-more .more-item[data-open="settings"]');
  if(!pad || !set) return;
  const q = document.createElement('div'); q.className = 'theme-quick'; q.id = 'themeQuick';
  ['.section-title', '.theme-row', '.pal-lbl', '#palRow', '#palHint'].forEach(sel=>{ const e = pad.querySelector(sel); if(e) q.appendChild(e); });
  const tr = q.querySelector('.theme-row'), w = document.getElementById('themeWaqti'); if(tr && w) tr.prepend(w);   /* Waqti first, then Light / Dark / Auto */
  const tt = q.querySelector('.section-title');
  if(tt){ tt.insertAdjacentHTML('beforeend', `<button type="button" class="tq-i" id="tqInfo" aria-expanded="false" aria-label="${L({rur:'Theme ka matlab', en:'What the themes mean'})}">i</button>`);
    q.querySelector('.theme-row').insertAdjacentHTML('beforebegin', `<div class="tq-info" id="tqInfoBox" hidden>
      <p><b>Waqti:</b> ${L({rur:'rang aur roshni har namaz ke waqt ke saath badalte hain: Fajr ki subah, Zuhr ki dhoop, Asr, Maghrib ki shaam, Isha aur Tahajjud ki raat.', en:'colours and light follow each prayer time: Fajr dawn, Zuhr daylight, Asr, Maghrib dusk, Isha and Tahajjud night.'})}</p>
      <p><b>Light:</b> ${L({rur:'hamesha roshan (safed) screen.', en:'always a light screen.'})}</p>
      <p><b>Dark:</b> ${L({rur:'hamesha andhera (kaali) screen; raat mein aankhon ko aaraam.', en:'always a dark screen; easy on the eyes at night.'})}</p>
      <p><b>Auto:</b> ${L({rur:'Fajr khatm hone (sooraj nikalne) se Maghrib shuru hone tak Light, baaki waqt Dark. Aapke shahar ke waqt ke hisaab se.', en:'Light from the end of Fajr (sunrise) until Maghrib begins, Dark the rest. Follows your city\'s times.'})}</p></div>`);
    q.querySelector('#tqInfo').onclick = ()=>{ const bx = q.querySelector('#tqInfoBox'), b = q.querySelector('#tqInfo'); bx.hidden = !bx.hidden; b.setAttribute('aria-expanded', !bx.hidden); b.classList.toggle('on', !bx.hidden); try{ buzz('tap'); }catch(e){} }; }
  set.parentElement.after(q);
})();
const THEME_BLOCK = (()=>{ const b = document.getElementById('dispOpts'); const pad = b && b.closest('.pad'); if(pad){ pad.classList.add('theme-block'); THEME_HOLD.appendChild(pad); } return pad; })();
/* Settings' list is redrawn with innerHTML (and other screens replace it): bring the block back to the holder at once */
new MutationObserver(()=>{ if(THEME_BLOCK && !THEME_BLOCK.isConnected) THEME_HOLD.appendChild(THEME_BLOCK); }).observe(document.getElementById('detailBody'), { childList:true });
function placeThemeBlock(){
  if(!THEME_BLOCK) return;
  const grp = [...document.querySelectorAll('#detailBody .set-grp')].find(g=> g.querySelector('[data-sec="timefmt"]'));
  const list = grp && grp.querySelector('.set-list'); if(!list) return;
  if(THEME_BLOCK.parentElement !== list) list.prepend(THEME_BLOCK);
}
(()=>{
  const hook = f=> function(){ const r = f.apply(this, arguments); try{ placeThemeBlock(); }catch(e){} return r; };
  if(typeof navOrig !== 'undefined' && navOrig.renderSettingsMenu) navOrig.renderSettingsMenu = hook(navOrig.renderSettingsMenu);
  window.renderSettingsMenu = hook(window.renderSettingsMenu);
})();
try{ navWrap('renderRaabta', 1); navWrap('renderInstall', 1); }catch(e){}   /* opened from Settings > Madad: Back returns to Settings */
