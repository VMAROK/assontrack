/* v1620: a task's media sections also show in the Projects panel, as rows under the task (no donut: a section icon and its photo count).
   They are the same sections, not copies: tap one to open the task's Media at that section; double-tap to rename (renames it in Media too). */
const SEC_IC=`<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="5" rx="1.5"/><rect x="3" y="11" width="18" height="9" rx="1.5"/></svg>`;
const SEC_PIC=`<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-8 8"/></svg>`;
let secHere=null,secRen=null;
function tkSecRows(t,dep){if(t.secRowsHide)return "";const S=(t.secs||[]).filter(x=>x&&x.id);if(!S.length)return "";const A=t.att||[];
  return S.map(x=>{const n=A.filter(a=>a.sec===x.id).length,here=typeof tkSel!=="undefined"&&tkSel===t.id&&secHere===x.id;
    return `<div class="tk2-row tkin tksec${here?" here":""}" style="--dep:${dep}" data-tksec="${t.id}:${x.id}"${here?' aria-current="true"':""}><span class="tks-cnt" aria-label="${n} items">${n}</span><span class="tks-ic">${SEC_IC}</span>${secRen===x.id?`<span class="tks-renw"><input class="tks-ren" data-tksecren="${t.id}:${x.id}" value="${esc(x.name||"")}" maxlength="40" aria-label="Section name" enterkeyhint="done"></span>`:`<button type="button" class="tks-name" data-tksecgo="${t.id}:${x.id}">${esc(x.name||"Section")}</button>`}</div>`}).join("")}
function secJump(tid,sid){const t=findTaskAny(tid);if(!t)return;
  const same=typeof tkSel!=="undefined"&&tkSel===t.id&&!(typeof pjView!=="undefined"&&pjView)&&document.querySelector(`.att-sec-h[data-secid="${sid}"]`);
  tkSel=t.id;if(typeof pjView!=="undefined")pjView=null;secHere=sid;
  const go=()=>{/* the real header, not the pinned copy at the top of the list */const h=[...document.querySelectorAll(`.att-sec-h[data-secid="${sid}"]`)].find(e=>!e.closest(".att-pin"));if(!h)return;
    /* scroll only a box that is meant to scroll (the media list, the task panel, or the page). Never scrollIntoView: it also shifts boxes that are meant to stay put (overflow hidden), which jumbles the panel */
    /* bring it to the top of each box that is meant to scroll, innermost first (the media list, then the task panel); the page only if it's still off screen */
    /* v1623: smooth. Work out where each box must end up (by moving them instantly), put them back, then glide each one there */const plan=[];
    /* v1640: only the Media list itself scrolls; the task panel and the page stay put, so the player never slides out of view */for(let e=h.parentElement;e&&e!==document.body&&!e.classList.contains("tk2-thr")&&e.id!=="view";e=e.parentElement){const o=getComputedStyle(e).overflowY;if(!/(auto|scroll)/.test(o)||e.scrollHeight<=e.clientHeight+2)continue;
      const d=h.getBoundingClientRect().top-e.getBoundingClientRect().top-8;if(e.id==="view"){const r=h.getBoundingClientRect();if(r.top>=60&&r.bottom<=innerHeight)break}const from=e.scrollTop;e.scrollTop=Math.max(0,Math.min(e.scrollHeight-e.clientHeight,e.scrollTop+d));plan.push([e,from,e.scrollTop]);if(e.id==="view")break}
    plan.forEach(([e,from])=>{e.scrollTop=from});window.__glide=Date.now();secGlide(plan.filter(([e,,to])=>Math.abs(to-e.scrollTop)>1));
    /* undo any shift of a box that should never scroll */for(let e=h.parentElement;e&&e.id!=="view";e=e.parentElement){if(e.scrollTop&&!/(auto|scroll)/.test(getComputedStyle(e).overflowY))e.scrollTop=0;if(e.scrollLeft&&!/(auto|scroll)/.test(getComputedStyle(e).overflowX))e.scrollLeft=0}
    h.classList.add("sec-here")};
  /* v1622: same task already open: no redraw at all, just move the highlight and scroll (the page doesn't refresh) */
  if(same&&!(t.secClosed||[]).includes(sid)){document.querySelectorAll(".tksec.here").forEach(r=>{r.classList.remove("here");r.removeAttribute("aria-current")});
    const row=document.querySelector(`.tksec[data-tksec="${tid}:${sid}"]`);if(row){row.classList.add("here");row.setAttribute("aria-current","true")}
    document.querySelectorAll(".att-sec-h.sec-here").forEach(e=>e.classList.remove("sec-here"));go();return}
  if((t.secClosed||[]).includes(sid))t.secClosed=t.secClosed.filter(k=>k!==sid);
  /* another task: one redraw, with that section's first photo on the player */
  const T=t.att||[],first=T.find(a=>a.sec===sid);if(first&&typeof attSel!=="undefined")attSel[t.id]=first.id;
  paneRender();setTimeout(go,120)}
let secTap=0,secTapK="";
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-tksec]");if(!b||e.target.closest(".tks-renw"))return;e.preventDefault();e.stopPropagation();const k=b.dataset.tksec,[tid,sid]=k.split(":");
  /* event time (when the finger touched), so a slow redraw after the 1st tap can't break the double tap */const now=e.timeStamp||performance.now();if(secTapK===k&&now-secTap<450){secTap=0;secRen=sid;render();setTimeout(()=>{const i=document.querySelector(".tks-ren");if(i){i.focus();i.select()}},30);return}secTap=now;secTapK=k;secJump(tid,sid)},true);
const secRenDone=(i,keep)=>{if(!i||!i.isConnected)return;const [tid,sid]=i.dataset.tksecren.split(":"),t=findTaskAny(tid),x=t&&(t.secs||[]).find(q=>q.id===sid),v=i.value.trim();secRen=null;if(keep&&x&&v&&v!==x.name){x.name=v;save()}render()};
document.addEventListener("keydown",e=>{const i=e.target;if(!i.matches||!i.matches("[data-tksecren]"))return;if(e.key==="Enter"){e.preventDefault();secRenDone(i,true)}else if(e.key==="Escape"){e.preventDefault();secRenDone(i,false)}});
document.addEventListener("focusout",e=>{const i=e.target;if(i.matches&&i.matches("[data-tksecren]"))setTimeout(()=>secRenDone(i,true),80)});
/* opening another task, or tapping the task row itself, clears the "you are here" mark */
document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("[data-tksec]"))return;
  /* v1627: tapping the task itself while one of its sections is picked just goes back to the whole task (it used to close the task: blank panel) */
  const b=secHere&&e.target.closest&&e.target.closest("[data-tk2]");
  if(b&&typeof tkSel!=="undefined"&&b.dataset.tk2===tkSel&&!b.classList.contains("tk2-btn")){e.preventDefault();e.stopImmediatePropagation();secHere=null;
    document.querySelectorAll(".tksec.here").forEach(r=>{r.classList.remove("here");r.removeAttribute("aria-current")});document.querySelectorAll(".att-sec-h.sec-here").forEach(x=>x.classList.remove("sec-here"));
    const P=[];for(const sel of [".att-strip",".tk2-thr"]){const el=document.querySelector("#view "+sel);if(el&&el.scrollTop>0)P.push([el,el.scrollTop,0])}secGlide(P);return}
  if(secHere&&e.target.closest&&e.target.closest(".tk2-row:not(.tksec)"))secHere=null},true);

/* our own glide (same feel on every device, and a redraw or tap can't cancel it halfway) */
function secGlide(plan){if(!plan.length)return;const t0=performance.now(),D=420,ease=x=>1-Math.pow(1-x,3),st=plan.map(([e,from,to])=>[e,e.scrollTop,to]);
  const step=now=>{const k=Math.min(1,(now-t0)/D),f=ease(k);st.forEach(([e,a,b])=>{e.scrollTop=a+(b-a)*f});window.__glide=Date.now();if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)}

/* v1623: eye button in the Media header: show or hide this task's sections in the Projects panel */
var SEC_EYE=`<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>`;
var SEC_EYE_OFF=`<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 5.1A10.4 10.4 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>`;
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-secvis]");if(!b)return;e.preventDefault();e.stopPropagation();const t=findTaskAny(b.dataset.secvis);if(!t)return;
  if(t.secRowsHide)delete t.secRowsHide;else{t.secRowsHide=1;if(secHere)secHere=null}save();render();toast(t.secRowsHide?"Sections hidden from the Projects panel":"Sections shown in the Projects panel")},true);

/* v1625: the eye sits on the task / project rows in the Projects panel. A task's eye shows or hides its own sections; a project's eye does it for every task inside it (sub-projects too) */
const secAllTasks=()=>(data.passions||[]).flatMap(p=>p.tasks||[]);
const secHas=t=>(t.secs||[]).some(x=>x&&x.id);
function secEyeBtn(k,id,shown){return `<button type="button" class="sec-eye${shown?" on":""}" data-seceye="${k}:${id}" aria-pressed="${shown}" aria-label="${shown?"Hide":"Show"} sections in the Projects panel" title="${shown?"Hide":"Show"} sections">${shown?SEC_EYE:SEC_EYE_OFF}</button>`}
function secEyeT(t){return t&&secHas(t)?secEyeBtn("t",t.id,!t.secRowsHide):""}
function secInProj(x){const ids=new Set(typeof treeIds==="function"?treeIds(x):[x.id]);return secAllTasks().filter(t=>ids.has(t.proj)&&secHas(t))}
function secEyeP(x){const L=secInProj(x);return L.length?secEyeBtn("p",x.id,L.some(t=>!t.secRowsHide)):""}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-seceye]");if(!b)return;e.preventDefault();e.stopPropagation();const [k,id]=b.dataset.seceye.split(":");
  let L=[];if(k==="t"){const t=findTaskAny(id);if(t)L=[t]}else{const x=typeof prjById==="function"?prjById(id):null;if(x)L=secInProj(x)}if(!L.length)return;
  const show=L.every(t=>t.secRowsHide);L.forEach(t=>{if(show)delete t.secRowsHide;else t.secRowsHide=1});if(!show)secHere=null;save();render();toast(show?"Sections shown":"Sections hidden")},true);

/* v1634: the highlight fades in only when a different row is picked; a redraw that keeps the same row keeps it still (no flash) */
const hlKey=()=>{const r=document.querySelector("#view .tk2-list .tk2-row:is(.pjpick,.tksec.here)")||document.querySelector("#view .tk2-list .tk2-row.pick");return !r?"":r.classList.contains("pick")?"t:"+tkSel:r.dataset.pjid||(r.querySelector("[data-tksecgo]")||{}).dataset?.tksecgo||""};
{const _r=render;render=function(){const k=hlKey(),sel0=typeof tkSel!=="undefined"?tkSel:null,tab0=typeof tab!=="undefined"?tab:null,open0=typeof tkOpen!=="undefined"?[...tkOpen].join():"",x=_r.apply(this,arguments);/* v1662: the task panel fades in only when a different task opens; any other redraw keeps it still (it used to blink on every tap) */if(sel0&&sel0===(typeof tkSel!=="undefined"?tkSel:null)&&tab0===(typeof tab!=="undefined"?tab:null))document.querySelectorAll("#view .tk2-thr").forEach(e=>e.classList.add("same"));if(open0&&open0===(typeof tkOpen!=="undefined"?[...tkOpen].join():""))document.querySelectorAll("#view .tk2-in").forEach(e=>e.classList.add("same"));if(k&&k===hlKey())document.querySelectorAll("#view .tk2-list .tk2-row:is(.pick,.pjpick,.tksec.here)").forEach(r=>r.classList.add("hl-still"));return x}}
/* v1634: a tap on the bare row (e.g. through the "23 days" label) counts as a tap on the row's own button */
window.addEventListener("click",e=>{const r=e.target;if(!r.classList||!r.classList.contains("tk2-row")||!r.closest(".tkw"))return;/* v1662: a tap in a task's left gutter (left of its ring) folds its section rows, like a project's */if(r.classList.contains("tkin")&&!r.classList.contains("tksec")){const m=r.querySelector(":scope>.tk2-main"),t=m&&findTaskAny(m.dataset.tk2),bx=parseFloat(r.style.getPropertyValue("--bx"))||0;if(t&&(t.secs||[]).some(x=>x&&x.id)&&bx&&e.clientX-r.getBoundingClientRect().left<bx+2){e.preventDefault();e.stopImmediatePropagation();t.secRowsHide=!t.secRowsHide;save();render();return}}const b=r.querySelector(":scope>[data-pjsel],:scope>.tk2-main,:scope>[data-tksecgo]");if(b){e.preventDefault();e.stopImmediatePropagation();b.click()}},true);/* on window and first in line, so the panel's own row handlers never see the bare-row tap */
/* v1663: picking a project, task or section redraws only the right side (.ptp-c2). Everything else on the page, the Projects list included, stays the same nodes: only its row highlight is updated. Falls back to the normal full redraw whenever the layout itself changes */
function paneRender(){const v=document.getElementById("view");if(!v||!v.querySelector(".ptp-c2")||!v.querySelector(".ptp-c1")){render();return}
  const keep=[...v.querySelectorAll("*")].filter(e=>e.scrollTop||e.scrollLeft).map(e=>[e,e.scrollTop,e.scrollLeft]),vs=v.scrollTop,ws=(document.scrollingElement||document.documentElement).scrollTop;
  const old=document.createDocumentFragment();while(v.firstChild)old.appendChild(v.firstChild);
  render();
  const nc2=v.querySelector(".ptp-c2"),nc1=v.querySelector(".ptp-c1"),oc2=old.querySelector(".ptp-c2"),oc1=old.querySelector(".ptp-c1");
  if(!nc2||!nc1||!oc2||!oc1)return/* the layout changed: keep the full redraw */
  const nR=[...nc1.querySelectorAll(".tk2-row")],oR=[...oc1.querySelectorAll(".tk2-row")];
  if(nR.length!==oR.length||nR.some((r,i)=>r.dataset.pjid!==oR[i].dataset.pjid))return/* rows were added or removed: keep the full redraw */
  [...v.childNodes].forEach(n=>n.remove());v.appendChild(old);oc2.replaceWith(nc2);
  oR.forEach((r,i)=>{const n=nR[i];if(r.className!==n.className)r.className=n.className;["aria-current"].forEach(a=>{const x=n.getAttribute(a);if(x==null)r.removeAttribute(a);else r.setAttribute(a,x)})});
  keep.forEach(([e,t,l])=>{if(e.isConnected){if(Math.abs(e.scrollTop-t)>1)e.scrollTop=t;if(Math.abs(e.scrollLeft-l)>1)e.scrollLeft=l}});if(Math.abs(v.scrollTop-vs)>1)v.scrollTop=vs;const se=document.scrollingElement||document.documentElement;if(Math.abs(se.scrollTop-ws)>1)se.scrollTop=ws;
  try{attHydrate()}catch(_){}}
