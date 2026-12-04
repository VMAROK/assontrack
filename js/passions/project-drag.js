/* Projects: drag a project onto a project (it becomes its sub-project) or a task onto a project (moves it there); drop on the "Projects" heading = top level / unassigned. Mouse: drag. Touch: press and hold, then drag. */
(function(){let st=null,swallow=false;
  const SRC=".pj2 .pj2-r [data-pjsel],.pj2 .pj2-tr[data-pjsel],.pj2 .tk2-row .tk2-main[data-tk2],.tkw .tk2-gh [data-pjsel],.tkw .pjrow [data-pjsel],.tkw .tk2-row .tk2-main[data-tk2]";
  const tgtAt=(x,y)=>{if(!st)return null;if(st.ghost)st.ghost.style.display="none";const e=document.elementFromPoint(x,y);if(st.ghost)st.ghost.style.display="";const r=e&&e.closest(".pj2-r,.pj2-tr,.pj2-lh,.tkw .pjrow,.tkw .tk2-gh.pjh,.tkw .tk2-gh.pjnone,.tkw .g-pjs>.tk2-gh");return r&&r.closest(".pj2,.tkw")?r:null};
  const tidOf=r=>{if(!r||r.classList.contains("pj2-lh")||r.classList.contains("pjnone")||(r.parentElement&&r.parentElement.classList.contains("g-pjs")&&r.classList.contains("tk2-gh")))return null;const b=r.matches("[data-pjsel]")?r:r.querySelector("[data-pjsel]");return b?b.dataset.pjsel:null};
  function ok(r){if(!r||!st)return false;const tid=tidOf(r);if(st.kind==="task")return true;const A=prjById(st.id);if(!A)return false;if(!tid)return !!A.parent;const B=prjById(tid);if(!B||A.parent===B.id)return false;return !treeIds(A).includes(B.id)}   /* not into itself or anything inside it */
  function begin(){const src=st.el.closest(".pj2-r,.pj2-tr,.tk2-row,.tk2-gh")||st.el,b=src.getBoundingClientRect(),g=src.cloneNode(true);g.querySelectorAll(".pjr-del,.pjh-bar,.pj2-fold").forEach(x=>x.remove());g.className+=" pj-ghost";if(st.pt!=="mouse")g.style.visibility="hidden";g.style.width=b.width+"px";g.style.left=b.left+"px";g.style.top=b.top+"px";document.body.appendChild(g);st.ghost=g;st.dx=st.x0-b.left;st.dy=st.y0-b.top;st.on=true;src.classList.add("pj-src");st.srcEl=src;document.documentElement.classList.add("pj-dragging");try{navigator.vibrate&&navigator.vibrate(12)}catch(_){}}
  /* v1209: while dragging, hold near the top or bottom edge (of the screen, or of a scrolling list under the finger) and it scrolls that way, faster the closer you are */
  const canScroll=el=>{const cs=getComputedStyle(el);return /(auto|scroll)/.test(cs.overflowY)&&el.scrollHeight>el.clientHeight+1};
  const pageScroller=()=>{const v=document.getElementById("view");return v&&canScroll(v)?v:null};
  function edgeTick(){if(!st||!st.on){if(st)st.raf=0;return}const x=st.lx,y=st.ly,E=80;let did=false;
    if(st.ghost)st.ghost.style.display="none";let el=document.elementFromPoint(x,y);if(st.ghost)st.ghost.style.display="";
    for(;el&&el!==document.body;el=el.parentElement){if(el.id==="view")break;if(canScroll(el)){const r=el.getBoundingClientRect(),e2=Math.min(E,r.height/4);let v=0;if(y<r.top+e2&&el.scrollTop>0)v=-(r.top+e2-y);else if(y>r.bottom-e2&&el.scrollTop<el.scrollHeight-el.clientHeight)v=y-(r.bottom-e2);if(v){el.scrollTop+=Math.sign(v)*Math.min(22,2+Math.abs(v)*.35);did=true}break}}
    if(!did){const top=Math.max(0,(document.querySelector(".topbar")||{getBoundingClientRect:()=>({bottom:0})}).getBoundingClientRect().bottom),bot=innerHeight-((document.documentElement.classList.contains("phone")&&document.querySelector("aside"))?document.querySelector("aside").getBoundingClientRect().height:0);let v=0;if(y<top+E)v=-(top+E-y);else if(y>bot-E)v=y-(bot-E);if(v){const sp=Math.sign(v)*Math.min(24,2+Math.abs(v)*.35),pv=pageScroller();if(pv)pv.scrollTop+=sp;else window.scrollBy(0,sp);did=true}}
    if(did)move(x,y,true);st.raf=requestAnimationFrame(edgeTick)}
  function move(x,y,fromTick){if(!st||!st.on)return;st.lx=x;st.ly=y;if(!fromTick&&!st.raf)st.raf=requestAnimationFrame(edgeTick);if(Math.hypot(x-st.x0,y-st.y0)>10){st.moved=true;if(st.ghost)st.ghost.style.visibility=""}st.ghost.style.left=(x-st.dx)+"px";st.ghost.style.top=(y-st.dy)+"px";const r=tgtAt(x,y);let v=null,dr=null;
    if(st.kind==="prj"&&r&&r.matches(".tkw .pjrow")){dr=zone(r,y);if(dr&&dr.mode==="nest"){if(ok(r))v=r;else dr=null}}else v=ok(r)?r:null;
    if(st.over!==v){st.over&&st.over.classList.remove("pj-drop-on");v&&v.classList.add("pj-drop-on");st.over=v}
    st.drop=dr&&dr.mode!=="nest"?dr:null;showLine(st.drop)}
  /* v1448: reorder like cloud storage: near the top / bottom edge of a folder row a gold line shows where it will land; the middle of the row still means "put it inside" */
  function zone(r,y){const A=prjById(st.id),B=prjById(tidOf(r));if(!A||!B||B.id===A.id||treeIds(A).includes(B.id))return null;
    const b=r.getBoundingClientRect(),f=(y-b.top)/b.height;
    if(f<.3)return{mode:"before",B,row:r};
    if(f>.7){const open=!!r.querySelector('.pj2-fold[aria-expanded="true"]')&&kidsOf(B).length>0;return{mode:open?"first":"after",B,row:r}}
    return{mode:"nest",B,row:r}}
  let line=null;
  function showLine(d){if(!d){if(line){line.remove();line=null}return}
    const b=d.row.getBoundingClientRect(),rb=d.row.querySelector(".pjr-ringbtn"),l0=(rb?rb.getBoundingClientRect().left:b.left+10);let left=l0-4;
    if(d.mode==="first"){const k=[...document.querySelectorAll(".tkw .pjrow")].find(q=>(q.dataset.pp||"").trim().split(/\s+/).pop()===d.B.id),kr=k&&k.querySelector(".pjr-ringbtn");left=(kr?kr.getBoundingClientRect().left:l0+44)-4}
    if(!line){line=document.createElement("div");line.className="pj-dropline";document.body.appendChild(line)}
    const y=d.mode==="before"?b.top:b.bottom;line.style.left=left+"px";line.style.top=(y-1.5)+"px";line.style.width=Math.max(40,b.right-left-8)+"px"}
  function reorder(id,d){const A=prjById(id),B=d.B;if(!A||!B)return;
    const par=d.mode==="first"?B:(B.parent?prjById(B.parent):null);
    const grp=q=>q.pid===A.pid&&q.id!==A.id&&(par?q.parent===par.id:(!q.parent||!prjById(q.parent)));
    const sib=(data.projects||[]).filter(grp).sort((a,b)=>ordOf(a)-ordOf(b));
    let i=d.mode==="first"?0:sib.findIndex(q=>q.id===B.id)+(d.mode==="after"?1:0);if(i<0)i=sib.length;
    sib.splice(i,0,A);A.parent=par?par.id:null;if(par)A.pid=par.pid;sib.forEach((q,n)=>{q.order=n});
    if(par)try{pjFold.delete(par.id)}catch(_){}
    try{save()}catch(_){}render()}
  function end(apply){if(!st)return;clearTimeout(st.timer);if(st.raf)cancelAnimationFrame(st.raf);const drop=st.drop,was=st.on,over=st.over,kind=st.kind,id=st.id,held=st.on&&!st.moved&&st.pt!=="mouse",hEl=st.srcEl;if(st.ghost)st.ghost.remove();st.srcEl&&st.srcEl.classList.remove("pj-src");over&&over.classList.remove("pj-drop-on");document.documentElement.classList.remove("pj-dragging");if(line){line.remove();line=null}st=null;
    if(!was)return;swallow=true;setTimeout(()=>swallow=false,400);if(held&&kind==="prj"&&window.pjHoldMenu){pjHoldMenu(id,hEl);return}if(line){line.remove();line=null}if(apply&&kind==="prj"&&drop){reorder(id,drop);return}if(!apply||!over)return;const tid=tidOf(over);
    if(kind==="task"){const t=findTaskAny(id);if(!t)return;if(tid)t.proj=tid;else delete t.proj}
    else{const A=prjById(id);if(!A)return;if(!tid){A.parent=null}else{const B=prjById(tid);if(!B||treeIds(A).includes(B.id))return;A.parent=B.id;A.pid=B.pid;try{pjFold.delete(B.id)}catch(_){}}}   /* the dragged project keeps everything inside it */
    try{save()}catch(_){}render()}
  addEventListener("pointerdown",e=>{if(e.button>0||st)return;const h=e.target.closest&&e.target.closest(SRC);if(!h)return;st={el:h,kind:h.dataset.pjsel?"prj":"task",id:h.dataset.pjsel||h.dataset.tk2,x0:e.clientX,y0:e.clientY,pt:e.pointerType,on:false};
    if(e.pointerType!=="mouse")st.timer=setTimeout(()=>{if(st&&!st.on){begin();move(st.x0,st.y0)}},520)},true);
  addEventListener("pointermove",e=>{if(!st)return;const d=Math.hypot(e.clientX-st.x0,e.clientY-st.y0);if(!st.on){if(st.pt==="mouse"){if(d>6){begin()}else return}else{if(d>8){clearTimeout(st.timer);st=null}return}}move(e.clientX,e.clientY)},true);
  addEventListener("touchmove",e=>{if(st&&st.on)e.preventDefault()},{passive:false,capture:true});
  addEventListener("pointerup",e=>{if(st)end(true)},true);
  addEventListener("pointercancel",()=>{if(st&&st.on)return;end(false)},true);
  addEventListener("touchend",e=>{if(st&&st.on){const t=e.changedTouches[0];move(t.clientX,t.clientY);end(true)}},true);
  addEventListener("contextmenu",e=>{if(st)e.preventDefault()},true);
  addEventListener("click",e=>{if(swallow){e.preventDefault();e.stopImmediatePropagation();swallow=false}},true);
})();