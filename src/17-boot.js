/* App code has run: let the loading screen finish its fill and fade (index.html #bootSplash) */
requestAnimationFrame(()=>{ try{ window.__bootDone && window.__bootDone(); }catch(e){} });
