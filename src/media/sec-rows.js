/* v1620: a task's media sections also show in the Projects panel, as rows under the task (no donut: a section icon and its photo count).
   They are the same sections, not copies: tap one to open the task's Media at that section; double-tap to rename (renames it in Media too). */
const SEC_IC=`<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="5" rx="1.5"/><rect x="3" y="11" width="18" height="9" rx="1.5"/></svg>`;
const SEC_PIC=`<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-8 8"/></svg>`;
let secHere=null,secRen=null;
function tkSecRows(t,dep){const S=(t.secs||[]).filter(x=>x&&x.id);if(!S.length)return "";const A=t.att||[];
  return S.map(x=>{const n=A.filter(a=>a.sec===x.id).length,here=typeof tkSel!=="undefined"&&tkSel===t.id&&secHere===x.id;
    return `<div class="tk2-row tkin tksec${here?" here":""}" style="--dep:${dep}" data-tksec="${t.id}:${x.id}"${here?' aria-current="true"':""}><span class="tks-ic">${SEC_IC}</span>${secRen===x.id?`<span class="tks-renw"><input class="tks-ren" data-tksecren="${t.id}:${x.id}" value="${esc(x.name||"")}" maxlength="40" aria-label="Section name" enterkeyhint="done"></span>`:`<button type="button" class="tks-name" data-tksecgo="${t.id}:${x.id}">${esc(x.name||"Section")}</button>`}<span class="tks-n" aria-label="${n} items">${SEC_PIC}${n}</span></div>`}).join("")}
function secJump(tid,sid){const t=findTaskAny(tid);if(!t)return;tkSel=t.id;if(typeof pjView!=="undefined")pjView=null;secHere=sid;
  if((t.secClosed||[]).includes(sid))t.secClosed=t.secClosed.filter(k=>k!==sid);
  const first=(t.att||[]).find(a=>a.sec===sid);if(first&&typeof attSel!=="undefined")attSel[t.id]=first.id;
  render();
  const go=()=>{const h=document.querySelector(`.att-sec-h[data-secid="${sid}"]`);if(!h)return;
    /* scroll whichever box actually scrolls (the media list in landscape, the page in portrait) */let sc=h.parentElement;while(sc&&sc!==document.body){const cs=getComputedStyle(sc);if(/(auto|scroll)/.test(cs.overflowY)&&sc.scrollHeight>sc.clientHeight+2)break;sc=sc.parentElement}
    if(sc&&sc!==document.body){const top=sc.scrollTop+h.getBoundingClientRect().top-sc.getBoundingClientRect().top-8;sc.scrollTop=Math.max(0,top)}else h.scrollIntoView({block:"start"});
    h.classList.add("sec-here")};
  setTimeout(()=>{/* put the section's first photo (as the list shows it) on the player */const T=findTaskAny(tid),ids=new Set((T&&T.att||[]).filter(a=>a.sec===sid).map(a=>a.id)),el=[...document.querySelectorAll(".att-strip [data-attsel]")].find(e=>ids.has(e.dataset.attsel.split(":")[1])),aid=el&&el.dataset.attsel.split(":")[1];
    if(aid&&T&&attSel[T.id]!==aid){attSel[T.id]=aid;render()}setTimeout(go,120)},40)}
let secTap=0,secTapK="";
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-tksec]");if(!b||e.target.closest(".tks-renw"))return;e.preventDefault();e.stopPropagation();const k=b.dataset.tksec,[tid,sid]=k.split(":");
  /* event time (when the finger touched), so a slow redraw after the 1st tap can't break the double tap */const now=e.timeStamp||performance.now();if(secTapK===k&&now-secTap<450){secTap=0;secRen=sid;render();setTimeout(()=>{const i=document.querySelector(".tks-ren");if(i){i.focus();i.select()}},30);return}secTap=now;secTapK=k;secJump(tid,sid)},true);
const secRenDone=(i,keep)=>{if(!i||!i.isConnected)return;const [tid,sid]=i.dataset.tksecren.split(":"),t=findTaskAny(tid),x=t&&(t.secs||[]).find(q=>q.id===sid),v=i.value.trim();secRen=null;if(keep&&x&&v&&v!==x.name){x.name=v;save()}render()};
document.addEventListener("keydown",e=>{const i=e.target;if(!i.matches||!i.matches("[data-tksecren]"))return;if(e.key==="Enter"){e.preventDefault();secRenDone(i,true)}else if(e.key==="Escape"){e.preventDefault();secRenDone(i,false)}});
document.addEventListener("focusout",e=>{const i=e.target;if(i.matches&&i.matches("[data-tksecren]"))setTimeout(()=>secRenDone(i,true),80)});
/* opening another task, or tapping the task row itself, clears the "you are here" mark */
document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("[data-tksec]"))return;if(secHere&&e.target.closest&&e.target.closest(".tk2-row:not(.tksec)"))secHere=null},true);
