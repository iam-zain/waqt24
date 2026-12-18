/* ------------------------------------------------------------
   The Theme block (Light / Dark / Auto / Waqti, colours, start tab, contrast, motion, Home Du'a/Hadees) lives in
   Settings > Dikhawat aur awaaz now. The very same element is moved there (its buttons keep working as they are);
   "Tour dobara dekhein" is its own row under Madad aur data.
   ------------------------------------------------------------ */
const THEME_BLOCK = (()=>{ const b = document.getElementById('themeLight'); const pad = b && b.closest('.pad'); if(pad){ pad.classList.add('theme-block'); pad.remove(); } return pad; })();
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
