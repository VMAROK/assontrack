/* smooth folder open/close */
window.pjToggle=function(id){const list=document.querySelector(".tkw .tk2-list");const closing=!pjFold.has(id);
  if(closing){const rows=list?[...list.querySelectorAll(".tk2-row[data-pp]")].filter(r=>(" "+r.dataset.pp+" ").includes(" "+id+" ")):[];
    if(!rows.length){pjFold.add(id);render();return}
    rows.forEach(r=>{r.style.height=r.offsetHeight+"px";r.style.overflow="hidden"});void list.offsetHeight;
    rows.forEach(r=>{r.classList.add("pj-anim");r.style.height="0px";r.style.opacity="0";r.style.paddingTop="0px";r.style.paddingBottom="0px"});
    setTimeout(()=>{pjFold.add(id);render()},200)}
  else{pjFold.delete(id);const before=new Set(list?[...list.querySelectorAll(".tk2-row")].map(r=>r.dataset.pjid||(r.querySelector("[data-tk2]")||{}).dataset?.tk2):[]);render();
    const l2=document.querySelector(".tkw .tk2-list");if(!l2)return;const fresh=[...l2.querySelectorAll(".tk2-row[data-pp]")].filter(r=>(" "+r.dataset.pp+" ").includes(" "+id+" "));
    fresh.forEach(r=>{const h=r.offsetHeight;r.style.height="0px";r.style.opacity="0";r.style.overflow="hidden";r.dataset.h=h});void l2.offsetHeight;
    fresh.forEach(r=>{r.classList.add("pj-anim");r.style.height=r.dataset.h+"px";r.style.opacity="1"});
    setTimeout(()=>fresh.forEach(r=>{r.classList.remove("pj-anim");r.style.height="";r.style.opacity="";r.style.overflow=""}),230)}};
/* the little arrow uses the same smooth toggle */
addEventListener("click",e=>{const b=e.target.closest&&e.target.closest(".tkw [data-pjfold]");if(!b)return;e.preventDefault();e.stopImmediatePropagation();pjToggle(b.dataset.pjfold)},true);
