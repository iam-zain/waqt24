/* ------------------------------------------------------------
   Aasaan mode (Settings > Dikhawat aur awaaz): a calm Home for elders and first-time users —
   only the five farz rows, bigger text and bigger buttons, the next-prayer card, and none of the extra
   controls and cards. The rest of the app is unchanged.
   ------------------------------------------------------------ */
function applyEasy(){ document.body.classList.toggle('easy', !!state.easy); if(state.easy && typeof setHeroSession === 'function'){ try{ setHeroSession('full'); }catch(e){} } }
function setEasy(on){ state.easy = !!on; saveState(); applyEasy(); try{ renderHome(); }catch(e){} }
try{ applyEasy(); }catch(e){}
