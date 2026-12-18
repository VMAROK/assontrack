/* swipe a project folder OR a task left -> red trash button (the universal way); tap the trash to delete, tap anywhere else to close.
   v1706: tasks swipe too (the trash button is added to a task row the first time it is swiped); both ask "Hold to delete" */
(function(){let sw=null,openRow=null;
  const TRASH='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>';
  const ROW=".tkw .pjrow,.tkw .tk2-list .tk2-row.tkin";
  /* a swipeable row: a project folder, or a real task row (not a checklist-section row) */
  const rowOf=t=>{const r=t&&t.closest&&t.closest(ROW);if(!r)return null;if(r.classList.contains("pjrow"))return r;return r.querySelector("[data-tk2]")?r:null};
  const close=()=>{if(openRow){openRow.classList.remove("swiped");openRow=null}window.__pjSwipeOpen=false};
  const ensureTrash=r=>{if(r.classList.contains("pjrow")||r.querySelector(".pjr-del"))return;const m=r.querySelector("[data-tk2]");if(!m)return;r.classList.add("tkswp");r.insertAdjacentHTML("beforeend",'<button type="button" class="pjr-del" data-tkswdel="'+m.dataset.tk2+'" tabindex="-1" aria-label="Delete task" title="Delete task">'+TRASH+'</button>')};
  const press=(attr,id)=>{const b=document.createElement("button");b.dataset[attr]=id;if(attr==="delprj")b.dataset.armed="1";b.style.display="none";(document.getElementById("view")||document.body).appendChild(b);b.click();b.remove()};
  addEventListener("pointerdown",e=>{const r=rowOf(e.target);if(openRow&&(!r||r!==openRow)&&!(e.target.closest&&e.target.closest(".pjr-del"))){close()}
    if(!r||e.pointerType==="mouse"||e.target.closest(".pjr-in,.pjr-del,.tk2-rn,input,textarea,select,[contenteditable]"))return;ensureTrash(r);sw={r,x:e.clientX,y:e.clientY,dx:0,lock:null}},true);
  addEventListener("pointermove",e=>{if(!sw)return;const dx=e.clientX-sw.x,dy=e.clientY-sw.y;if(!sw.lock){if(Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)*1.3)sw.lock="x";else if(Math.abs(dy)>10){sw=null;return}}if(sw&&sw.lock==="x"){sw.dx=dx;sw.r.style.setProperty("--swx",Math.max(-96,Math.min(0,dx+(sw.r.classList.contains("swiped")?-84:0)))+"px");sw.r.classList.add("swiping")}},true);
  const up=()=>{if(!sw)return;const r=sw.r,dx=sw.dx,was=r.classList.contains("swiped");r.classList.remove("swiping");r.style.removeProperty("--swx");if(sw.lock==="x"){window.__pjSwipeOpen=true;setTimeout(()=>{window.__pjSwipeOpen=!!openRow},350);if((!was&&dx<-40)||(was&&dx<20)){close();r.classList.add("swiped");openRow=r;window.__pjSwipeOpen=true}else close()}sw=null};
  addEventListener("pointerup",up,true);addEventListener("pointercancel",up,true);
  addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-tkswdel]"),d=e.target.closest&&e.target.closest("[data-pjdel]");
    if(!t&&!d){if(openRow&&!e.target.closest(".tk2-row.swiped")){close()}else if(openRow&&e.target.closest(".tk2-row.swiped")){e.preventDefault();e.stopPropagation();close()}return}
    e.preventDefault();e.stopPropagation();
    if(t){const id=t.dataset.tkswdel;close();press("tkdel",id);return}/* the normal task delete: deadline check, then "Hold to delete" */
    const id=d.dataset.pjdel,x=prjById(id);close();if(!x)return;
    const go=()=>press("delprj",id),msg="Delete \u201c"+x.title+"\u201d? Its tasks and sub-folders move up one level.";
    if(typeof aotConfirm==="function")aotConfirm({title:"Delete this project?",text:msg,ok:"Hold to delete",danger:true,hold:true}).then(y=>{if(y)go()});else if(confirm(msg))go()},true);
  /* mouse / trackpad users: right-click a folder for the same Delete */
  addEventListener("contextmenu",e=>{const r=e.target.closest&&e.target.closest(".tkw .pjrow");if(!r)return;e.preventDefault();close();const b=r.querySelector("[data-pjsel]");b&&window.pjHoldMenu&&pjHoldMenu(b.dataset.pjsel,r)},true);
})();
