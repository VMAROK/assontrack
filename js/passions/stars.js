/* v1450: stars. A star sits at the right end of every project / task row, and to the left of the title of the open task.
   Starring a project stars everything inside it (sub-projects and tasks, every level); un-starring clears them all again. */
const STAR_SVG='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.2 6.1L12 17l-5.5 2.9 1.2-6.1-4.5-4.2 6.1-.8z" stroke-linejoin="round"/></svg>';
/* v1558: a project shows its star when it, or anything inside it (sub-project or task, any level), is starred */
function starOn(kind,id){if(kind==="p"){const x=prjById(id);if(!x)return false;if(x.star)return true;const ids=new Set(treeIds(x));return (data.projects||[]).some(q=>ids.has(q.id)&&q.star)||(data.passions||[]).some(p=>(p.tasks||[]).some(t=>t&&t.star&&ids.has(t.proj)))}const t=findTaskAny(id);return !!(t&&t.star)}
function starBtn(kind,id){const on=starOn(kind,id);return `<button type="button" class="tk-star${on?" on":""}" data-tkstar="${kind}:${id}" aria-pressed="${on}" aria-label="${on?"Remove star":"Star"}" title="${on?"Remove star":"Star"}">${STAR_SVG}</button>`}
function starSet(kind,id,on){
  if(kind==="t"){const t=findTaskAny(id);if(t){if(on)t.star=true;else delete t.star}return}
  const x=prjById(id);if(!x)return;const ids=new Set(treeIds(x));
  (data.projects||[]).forEach(q=>{if(ids.has(q.id)){if(on)q.star=true;else delete q.star}});
  (data.passions||[]).forEach(p=>(p.tasks||[]).forEach(t=>{if(ids.has(t.proj)){if(on)t.star=true;else delete t.star}}))}
/* repaint every star on screen without redrawing the page (so nothing flickers or restarts) */
function starSync(){document.querySelectorAll("[data-tkstar]").forEach(b=>{const [k,id]=b.dataset.tkstar.split(":"),on=starOn(k,id);b.classList.toggle("on",on);b.setAttribute("aria-pressed",on?"true":"false");b.title=b.ariaLabel=on?"Remove star":"Star"})}
addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-tkstar]");if(!b)return;e.preventDefault();e.stopImmediatePropagation();
  const [k,id]=b.dataset.tkstar.split(":"),on=!starOn(k,id);starSet(k,id,on);try{save()}catch(_){}starSync();
  if(b.animate)b.animate([{transform:"scale(.7)"},{transform:"scale(1.25)",offset:.55},{transform:"scale(1)"}],{duration:360,easing:"cubic-bezier(.3,.7,.3,1)"})},true);
/* a press on a star must not start a drag, a swipe or open the row */
["pointerdown","touchstart","mousedown"].forEach(k=>addEventListener(k,e=>{if(e.target.closest&&e.target.closest("[data-tkstar]"))e.stopPropagation()},{capture:true,passive:true}));
