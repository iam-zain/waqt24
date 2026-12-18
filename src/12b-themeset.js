/* ------------------------------------------------------------
   The Theme block (Light / Dark / Auto / Waqti, colours, start tab, contrast, motion, Home Du'a/Hadees) lives in
   Settings > Dikhawat aur awaaz now. The very same element is moved there (its buttons keep working as they are);
   "Tour dobara dekhein" is its own row under Madad aur data.
   ------------------------------------------------------------ */
/* When Settings is not open the block waits in a hidden holder, so it always stays in the page
   (applyTheme / applyPalette look its buttons up by id, e.g. when Waqti changes the theme by itself) */
const THEME_HOLD = document.createElement('div'); THEME_HOLD.id = 'themeHold'; THEME_HOLD.hidden = true; document.body.appendChild(THEME_HOLD);
const THEME_BLOCK = (()=>{ const b = document.getElementById('themeLight'); const pad = b && b.closest('.pad'); if(pad){ pad.classList.add('theme-block'); THEME_HOLD.appendChild(pad); } return pad; })();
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
