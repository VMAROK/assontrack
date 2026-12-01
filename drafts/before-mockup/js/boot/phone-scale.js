/* phones: lay the page out exactly like the iPad/desktop (1180px wide, scaled to fit) — only the tabs move to the bottom */
(function(){try{var w=Math.min(screen.width,screen.height),W=Math.max(screen.width,screen.height);
  /* iPad / tablet: a touch screen that's not a phone → tabs go to a bottom bar (computers keep the side panel) */
  if(w>=700&&W<=1600&&(navigator.maxTouchPoints||0)>0&&matchMedia("(pointer:coarse)").matches)document.documentElement.classList.add('tablet');
  if(w<700){/* was: setting the viewport to width=1180 — iPhone then left a black band at the bottom */document.documentElement.classList.add('phone');
    /* the tab bar is sized for the 1180px page and zoomed down by --az; set it now, before the first paint (was only set by fit() at the end of the file, so while loading / after an update reload the bar painted 3× too big) */
    var de=document.documentElement,vw=de.clientWidth||Math.min(innerWidth||w,w);if(vw&&vw<1180)de.style.setProperty('--az',vw/1180)}
  /* launch build: hidden tabs (Reminders, Kitchen, …) are hidden from the first paint too (the class was added late, so they flashed in) */
  document.documentElement.classList.add('launch')}catch(e){}})();