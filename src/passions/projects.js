/* ---------- projects inside a passion ---------- */
let renaming=null;
const isRn=(k,id)=>renaming===k+":"+id;
const rnForm=(k,id,val,extra="")=>`<form class="rnform" id="rnForm" data-rn-kind="${k}" data-rn-id="${id}"><input id="rnIn" value="${esc(val)}" required maxlength="120" aria-label="New name" autocomplete="off">${extra}<button class="rn-ok" aria-label="Save name" title="Save"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L19 7"/></svg></button><button type="button" class="rn-x" data-rncancel aria-label="Cancel" title="Cancel">×</button></form>`;
const penBtn=(k,id,name)=>`<button class="pen" data-rn="${k}:${id}" aria-label="Rename ${esc(name)}" title="Rename"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg></button>`;
function setSubOrder(ids){ids.forEach((id,n)=>{const x=prjById(id);if(x)x.order=n});render();save()}
function flipPass(before){document.querySelectorAll(".plrow[data-id]").forEach(el=>{const r0=before[el.dataset.id];if(!r0)return;const r1=el.getBoundingClientRect(),dy=r0.top-r1.top;if(!dy)return;el.style.transition="none";el.style.transform=`translate3d(0,${dy}px,0)`;el.classList.add("relocating");requestAnimationFrame(()=>requestAnimationFrame(()=>{el.style.transition="transform 1.1s cubic-bezier(.65,0,.25,1)";el.style.transform="";setTimeout(()=>{el.style.transition="";el.classList.remove("relocating")},1150)}))})}
function applyLevel(lvl){const p=data.passions.find(x=>x.id===selP);if(!p)return;const before={};document.querySelectorAll(".plrow[data-id]").forEach(el=>before[el.dataset.id]=el.getBoundingClientRect());const nl=p.lvl===lvl?"":lvl;sortPass(data.passions).forEach((q,i)=>q.order=i);const grp=data.passions.filter(q=>q.id!==p.id&&(q.lvl||"")===nl);p.order=grp.length?Math.max(...grp.map(q=>q.order))+1:0;p.lvl=nl;render();save();flipPass(before);toast(p.lvl?p.name+" is now "+p.lvl:"Level cleared")}
let lvlHold=null;
const lvlStart=b=>{if(lvlHold)return;b.classList.add("holding");lvlHold={b,t:setTimeout(()=>{const l=b.dataset.setlvl;b.classList.remove("holding");b.classList.add("locked");lvlHold=null;setTimeout(()=>applyLevel(l),180)},1000)}};
const lvlCancel=(hint)=>{if(!lvlHold)return;clearTimeout(lvlHold.t);lvlHold.b.classList.remove("holding");lvlHold=null;if(hint)toast("Hold to change the level")};
document.addEventListener("pointerdown",e=>{const b=e.target.closest&&e.target.closest("[data-setlvl]");if(!b||e.button>0)return;e.preventDefault();lvlStart(b);const end=()=>{lvlCancel(true);document.removeEventListener("pointerup",end);document.removeEventListener("pointercancel",end)};document.addEventListener("pointerup",end);document.addEventListener("pointercancel",end)});
document.addEventListener("keydown",e=>{const b=e.target.closest&&e.target.closest("[data-setlvl]");if(b&&(e.key==="Enter"||e.key===" ")){e.preventDefault();if(!e.repeat)lvlStart(b)}});
document.addEventListener("keyup",e=>{const b=e.target.closest&&e.target.closest("[data-setlvl]");if(b&&(e.key==="Enter"||e.key===" "))lvlCancel(true)});
function setPassOrder(ids){ids.forEach((id,n)=>{const q=data.passions.find(x=>x.id===id);if(q)q.order=n});render();save()}
const sortCommit=(kind,ids)=>kind==="pass"?setPassOrder(ids):setSubOrder(ids);
const sortRows=g=>{const row=g.closest("[data-row]");return {row,rows:[...row.parentElement.querySelectorAll(`:scope > [data-row][data-group="${row.dataset.group}"]`)]}};
document.addEventListener("keydown",e=>{const g=e.target.closest&&e.target.closest("[data-sort]");if(!g||!["ArrowUp","ArrowDown"].includes(e.key))return;e.preventDefault();const {row,rows}=sortRows(g),ids=rows.map(r=>r.dataset.id),i=ids.indexOf(row.dataset.id),j=i+(e.key==="ArrowUp"?-1:1);if(j<0||j>=ids.length)return;[ids[i],ids[j]]=[ids[j],ids[i]];sortCommit(g.dataset.sort,ids);const ng=document.querySelector(`[data-sort="${g.dataset.sort}"][data-id="${row.dataset.id}"]`);ng&&ng.focus()});
document.addEventListener("pointerdown",e=>{const g=e.target.closest&&e.target.closest("[data-sort]");if(!g||e.button>0)return;e.preventDefault();e.stopPropagation();sortStart(g,e,g)});
/* passions: no grip shown — press and hold a passion row, then drag it */
let sortLive=false,sortEat=0;
document.addEventListener("touchmove",e=>{if(sortLive)e.preventDefault()},{passive:false});
document.addEventListener("click",e=>{if(Date.now()<sortEat&&e.target.closest&&e.target.closest(".plrow")){e.preventDefault();e.stopImmediatePropagation()}},true);
document.addEventListener("pointerdown",e=>{if(e.button>0||!e.target.closest)return;const row=e.target.closest(".plrow");if(!row||e.target.closest("[data-sort]"))return;const g=row.querySelector(".pl-grip[data-sort]");if(!g)return;
  const x0=e.clientX,y0=e.clientY;let t=0;const off=()=>{clearTimeout(t);row.removeEventListener("pointermove",mv);row.removeEventListener("pointerup",off);row.removeEventListener("pointercancel",off);row.classList.remove("pressing")};
  const mv=ev=>{if(Math.hypot(ev.clientX-x0,ev.clientY-y0)>8)off()};
  row.addEventListener("pointermove",mv);row.addEventListener("pointerup",off);row.addEventListener("pointercancel",off);row.classList.add("pressing");
  t=setTimeout(()=>{off();sortLive=true;try{navigator.vibrate&&navigator.vibrate(12)}catch(_){}sortStart(g,e,row)},380)});
function sortStart(g,e,cap){
  if(g.dataset.sort==="pass")return passDrag(g,e,cap);/* v1711: passions drag anywhere: into another group (label) or onto a category tab */
  const {row,rows}=sortRows(g),list=row.parentElement,from=rows.indexOf(row);if(rows.length<2){sortLive=false;row.classList.add("nomove");setTimeout(()=>row.classList.remove("nomove"),400);return}
  const R=rows.map(r=>r.getBoundingClientRect()),h=R[from].height,gap=Math.max(0,from<rows.length-1?R[from+1].top-R[from].bottom:R[from].top-R[from-1].bottom),shift=h+gap;
  const minDy=R[0].top-R[from].top-6,maxDy=R[R.length-1].bottom-R[from].bottom+6,y0=e.clientY;let dy=0,to=from,raf=0;
  try{cap.setPointerCapture(e.pointerId)}catch(_){}
  list.classList.add("sorting");row.classList.add("dragging");document.body.classList.add("grabbing");
  const paint=()=>{raf=0;row.style.transform=`translate3d(0,${dy}px,0) scale(1.02)`;const c=R[from].top+dy+h/2;let t=from;
    for(let i=0;i<rows.length;i++){if(i===from)continue;const mid=R[i].top+R[i].height/2;if(i>from&&c>mid)t=Math.max(t,i);if(i<from&&c<mid)t=Math.min(t,i)}
    to=t;rows.forEach((r,i)=>{if(i===from)return;const o=(i>from&&i<=to)?-shift:(i<from&&i>=to)?shift:0;r.style.transform=o?`translate3d(0,${o}px,0)`:""})};
  const move=ev=>{dy=Math.max(minDy,Math.min(maxDy,ev.clientY-y0));if(!raf)raf=requestAnimationFrame(paint)};
  const up=()=>{cap.removeEventListener("pointermove",move);cap.removeEventListener("pointerup",up);cap.removeEventListener("pointercancel",up);if(cap!==g){sortLive=false;sortEat=Date.now()+500}if(raf){cancelAnimationFrame(raf);paint()}
    const final=to>from?R[to].bottom-h-R[from].top:to<from?R[to].top-R[from].top:0;
    row.classList.add("settling");row.style.transform=`translate3d(0,${final}px,0) scale(1)`;document.body.classList.remove("grabbing");
    setTimeout(()=>{const ids=rows.map(r=>r.dataset.id),[m]=ids.splice(from,1);ids.splice(to,0,m);rows.forEach(r=>r.style.transform="");list.classList.remove("sorting");row.classList.remove("dragging","settling");if(to!==from){sortCommit(g.dataset.sort,ids);toast("Order saved")}},240)};
  cap.addEventListener("pointermove",move);cap.addEventListener("pointerup",up);cap.addEventListener("pointercancel",up)}
/* v1711: drag a passion to change its label (drop it in Priority / Moderate / Bonus) or its category (drop it on a category tab) */
function passDrag(g,e,cap){
  const row=g.closest(".plrow"),list=row&&row.parentElement,q=row&&data.passions.find(x=>x.id===row.dataset.id);
  if(!row||!list||!q){sortLive=false;return}
  const LV=["Priority","Moderate","Bonus"],hdrs=()=>[...list.querySelectorAll(":scope > .pl-gh")];
  /* groups with no passions get a drop header while dragging */
  const ghosts=[];LV.forEach((lv,k)=>{if(hdrs().some(h=>h.dataset.lvl===lv))return;const h=document.createElement("div");h.className="pl-gh pl-gh-ghost";h.dataset.lvl=lv;h.innerHTML=`<span>${lv}</span><b>drop here</b>`;
    const later=hdrs().find(x=>LV.indexOf(x.dataset.lvl)>k);list.insertBefore(h,later||null);ghosts.push(h)});
  const r0=row.getBoundingClientRect(),gx=e.clientX-r0.left,gy=e.clientY-r0.top;
  const ghost=row.cloneNode(true);ghost.classList.add("pl-ghost");ghost.classList.remove("on","pressing");Object.assign(ghost.style,{position:"fixed",left:r0.left+"px",top:r0.top+"px",width:r0.width+"px",height:r0.height+"px",margin:"0",zIndex:"9999",pointerEvents:"none"});list.appendChild(ghost);
  const line=document.createElement("div");line.className="pl-dropline";document.body.appendChild(line);
  row.classList.add("pl-lifted");document.body.classList.add("grabbing");window.__dragHold=true;window.__dragRedraw=0;try{cap.setPointerCapture(e.pointerId)}catch(_){}
  let tgt=null,lastTab=null,raf=0,px=e.clientX,py=e.clientY;
  const pick=()=>{raf=0;ghost.style.left=(px-gx)+"px";ghost.style.top=(py-gy)+"px";
    const el=document.elementFromPoint(px,py),tab=el&&el.closest&&el.closest(".cat-tab[data-cat]");
    if(lastTab&&lastTab!==tab)lastTab.classList.remove("pl-droptab");line.style.display="none";tgt=null;
    ghost.classList.toggle("pl-ghost-tab",!!(tab&&tab.dataset.cat!=="all"));if(tab&&tab.dataset.cat!=="all"){ghost.style.left=(px-24)+"px";ghost.style.top=(py+18)+"px";tab.classList.add("pl-droptab");lastTab=tab;tgt={cat:tab.dataset.cat,name:tab.textContent.replace(/\d+$/,"").trim()};return}
    lastTab=null;const L=list.getBoundingClientRect();if(px<L.left||px>L.right||py<L.top-30||py>L.bottom+60)return;
    const items=[...list.querySelectorAll(":scope > .pl-gh, :scope > .plrow[data-id]:not(.pl-ghost)")].filter(x=>x!==row);if(!items.length)return;
    let it=null;for(const x of items){if(x.getBoundingClientRect().top<=py)it=x;else break}it=it||items[0];
    let grp,at,ref;
    if(it.classList.contains("pl-gh")){grp=it.dataset.lvl;at=0;ref=it}
    else{grp=it.dataset.group;const mates=items.filter(x=>x.classList.contains("plrow")&&x.dataset.group===grp),k=mates.indexOf(it),b=it.getBoundingClientRect(),below=py>b.top+b.height/2;at=k+(below?1:0);ref=below?it:(k>0?mates[k-1]:items.find(x=>x.classList.contains("pl-gh")&&x.dataset.lvl===grp)||it)}
    const rb=ref.getBoundingClientRect();Object.assign(line.style,{display:"block",left:L.left+"px",width:L.width+"px",top:(rb.bottom-1)+"px"});tgt={grp,at}};
  const move=ev=>{px=ev.clientX;py=ev.clientY;if(!raf)raf=requestAnimationFrame(pick)};
  /* v1712: Safari can cancel a long press on its own; a finger drag keeps going on the touch events and only ends when the finger lifts */
  let fin=false;const tmove=ev=>{const t=ev.touches&&ev.touches[0];if(!t)return;px=t.clientX;py=t.clientY;if(!raf)raf=requestAnimationFrame(pick)};
  const cancel=ev=>{if(ev.pointerType==="touch")return;done()};
  const done=()=>{if(fin)return;fin=true;cap.removeEventListener("pointermove",move);cap.removeEventListener("pointerup",done);cap.removeEventListener("pointercancel",cancel);document.removeEventListener("pointermove",move,true);document.removeEventListener("pointerup",done,true);document.removeEventListener("touchmove",tmove,true);document.removeEventListener("touchend",done,true);document.removeEventListener("touchcancel",done,true);if(raf){cancelAnimationFrame(raf);raf=0}
    window.__dragHold=false;const owed=window.__dragRedraw;window.__dragRedraw=0;sortLive=false;sortEat=Date.now()+500;ghost.remove();line.remove();ghosts.forEach(h=>h.remove());if(lastTab)lastTab.classList.remove("pl-droptab");row.classList.remove("pl-lifted");document.body.classList.remove("grabbing");
    if(!tgt){if(owed)render();return}
    if(tgt.cat){const C=cats(),none=tgt.cat==="none";if(none?!q.cat:q.cat===tgt.cat){if(owed)render();return}if(none)delete q.cat;else q.cat=tgt.cat;render();save();toast(none?`${q.name}: no category`:`${q.name} moved to ${(C.find(c=>c.id===tgt.cat)||{}).name||tgt.name}`);return}
    const lv=tgt.grp==="none"?"":tgt.grp,old=q.lvl||"";
    const ids=data.passions.filter(x=>x.id!==q.id&&(x.lvl||"")===lv&&list.querySelector(`:scope > .plrow[data-id="${x.id}"]`)).sort((a,b)=>(a.order??1e9)-(b.order??1e9)).map(x=>x.id);
    const before=data.passions.filter(x=>(x.lvl||"")===lv).sort((a,b)=>(a.order??1e9)-(b.order??1e9)).map(x=>x.id).join();
    ids.splice(Math.min(tgt.at,ids.length),0,q.id);
    if(lv===old&&ids.join()===before){if(owed)render();return}
    if(lv)q.lvl=lv;else delete q.lvl;setPassOrder(ids);toast(lv!==old?`${q.name} is now ${lv||"unlabelled"}`:"Order saved")};
  cap.addEventListener("pointermove",move);cap.addEventListener("pointerup",done);cap.addEventListener("pointercancel",cancel);document.addEventListener("pointermove",move,true);document.addEventListener("pointerup",done,true);document.addEventListener("touchmove",tmove,true);document.addEventListener("touchend",done,true);document.addEventListener("touchcancel",done,true);pick()}
/* was: the New task form, always open beside the list:
   <form class="f addform" id="tkForm"><div class="ph" style="margin-bottom:0"><span>New task</span></div>
     <label>Task<input id="tkT" required placeholder="Describe the task" autocomplete="off"></label>
     $ {PR.length?`<label>Project (optional)<select id="tkP"><option value="">No project</option>$ {PR.map(x=>`<option value="$ {x.id}" $ {(prjFocus||tkFilter)===x.id?"selected":""}>$ {esc(prjLabel(x))}</option>`).join("")}</select></label>`:`<p class="note" style="margin:0">Tip: create a project in the Projects tab to group tasks.</p>`}
     <div class="f2"><label>Start date (optional)<input id="tkS" type="date" min="$ {today()}"></label><label>Hours to put in (optional)<input id="tkH" type="number" step="0.5" min="0" inputmode="decimal" placeholder="e.g. 5"></label></div>
     <div class="f2"><label>Due date (optional)<input id="tkD" type="date" min="$ {today()}"></label><label>Due time (optional)<input id="tkTm" type="time"></label></div>
     <label class="lockbox"><input id="tkAck" type="checkbox"><span><b>No turning back.</b> Once a deadline is set it can't be changed or removed, and the task can't be deleted. Missing it counts against your progress.</span></label>
     <button class="btn">Add task</button>
     <small class="note" style="margin:0">Hit Start when you begin, Pause when you stop, and Mark done when it's finished. Every timed session adds to your hours.</small></form>
*/
let tkMore=false,tkDoneOpen=false;
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-tkmore],[data-tkdoneopen]");if(!t)return;e.preventDefault();
  if(t.dataset.tkmore!==undefined){tkMore=!tkMore;const m=t.closest("form").querySelector(".tkq-more");if(m)m.hidden=!tkMore;t.classList.toggle("on",tkMore);t.setAttribute("aria-expanded",tkMore);return}
  tkDoneOpen=!tkDoneOpen;render()});
document.addEventListener("click",e=>{if(e.target&&e.target.matches&&e.target.matches("[data-tknewbg]")){tkNew=false;render()}},true);
/* spacing sliders: move live, save when you let go; "one slider" sets both at once */
document.addEventListener("input",e=>{const r=e.target.closest&&e.target.closest("[data-gapsl]");if(!r)return;const v=+r.value,k=r.dataset.gapsl,P=data.profile=data.profile||{};
  if(k==="in"||k==="all")P.gapIn=v;if(k==="out"||k==="all")P.gapOut=v;const lab=document.querySelector(`[data-gapval="${k}"]`);if(lab)lab.textContent=v+"px";applyLook()});
document.addEventListener("change",e=>{if(e.target.closest&&e.target.closest("[data-gapsl]"))save();const c=e.target.closest&&e.target.closest("[data-gaplink]");if(!c)return;const P=data.profile=data.profile||{};
  P.gapLink=c.checked;if(c.checked){const v=P.gapIn??18;P.gapIn=v;P.gapOut=v}save();render();applyLook()});
/* category color: tap a swatch (or pick any color) — saved right away */
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-catcol]");if(!b)return;e.preventDefault();e.stopPropagation();const [id,col]=b.dataset.catcol.split("|"),c=cats().find(x=>x.id===id);if(!c)return;c.color=col;save();render()},true);
document.addEventListener("change",e=>{const i=e.target.closest&&e.target.closest("[data-catcolin]");if(!i)return;const c=cats().find(x=>x.id===i.dataset.catcolin);if(!c)return;c.color=i.value;save();render()});
/* finished tasks can be opened to look back at them: read-only media, notes, and the comparison shown in the theater */
const tkDoneSet=new Set(),tkdSaved=new Set(),tkdOrig=new Set();   /* tkdOrig: tasks switched to the original, unmodified videos */   /* finished tasks show the whole video unless you pick "Saved view" */
function tkDoneView(t){const A=(t.att||[]).filter(a=>a.kind!=="aud"&&(a.kind!=="yt"||ytId(a.url))),V=A.filter(a=>a.kind!=="yt");
  /* whole video shown, never cropped (was: the saved move/zoom applied, which cut the picture off); mirror is kept */
  /* two looks: "Saved view" = exactly how you left it in compare (move, zoom, mirror); "Whole video" = the full picture, nothing cut off */
  let first=true;const pane=a=>{if(!a)return "";const v=a.view||{},sv=`translate(${(v.x||0)*100}%,${(v.y||0)*100}%) scale(${v.s||1}) scaleX(${v.m?-1:1})`,wh="none",tf=tkdOrig.has(t.id)?wh:sv;
    /* only one side keeps its sound: iPhone stops the other video if two with sound play at once */
    const mute=a.kind==="vid"&&!first;if(a.kind==="vid")first=false;
    const pa=v.pa||"";return `<div class="tkd-pane" style="aspect-ratio:${pa||"9/16"}">${a.kind==="vid"?`<video data-dvsrc="${a.id}" data-pa="${pa}" data-tfs="${sv}" data-tfw="${wh}" playsinline webkit-playsinline preload="auto" ${mute?"muted":""} style="transform:${tf}"></video>`:`<img data-dvsrc="${a.id}" data-pa="${pa}" data-tfs="${sv}" data-tfw="${wh}" alt="" style="transform:${tf}">`}</div>`};
  const hasView=V.some(a=>a.view&&(Math.abs(a.view.x||0)>.002||Math.abs(a.view.y||0)>.002||Math.abs((a.view.s||1)-1)>.01));
  const two=V.length>=2,one=!two&&A[0];
  return `<div class="tkd-view">
    ${A.length?`<div class="tkd-theater${two?" two":""}">${two?`<span class="tkd-fs" data-tkdfull="${t.id}" role="button" tabindex="0" aria-label="Full screen" title="Full screen"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></span>`:""}${two?pane(V[0])+pane(V[1]):one.kind==="yt"?`<iframe src="https://www.youtube-nocookie.com/embed/${ytId(one.url)}?playsinline=1&rel=0" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="YouTube video"></iframe>`:pane(one)}</div>
      ${V.length&&!(one&&one.kind==="yt")?`<div class="tkd-ctl"><button type="button" class="tkd-pp" data-tkdplay aria-label="Play">▶</button><button type="button" class="tkd-pp" data-tkdback aria-label="Back to start">⟲</button>${hasView?`<span class="seg2 tkd-seg" role="group" aria-label="View"><button type="button" data-tkdmode="${t.id}:saved" aria-pressed="${!tkdOrig.has(t.id)}">Saved view</button><button type="button" data-tkdmode="${t.id}:whole" aria-pressed="${tkdOrig.has(t.id)}">Original</button></span>`:""}${two?`<span class="tkd-cap">Side by side · plays together</span>`:""}</div>`:""}
      <div class="tkd-gal">${A.map(a=>`<button type="button" class="tkd-th" data-attview="${t.id}:${a.id}" aria-label="Open">${attThumb(a)}${a.t1!=null||a.view?`<span class="att-bdgs">${a.t1!=null?`<i>${ICO_CUT}</i>`:""}${a.view?`<i>${ICO_MOVE}</i>`:""}</span>`:""}</button>`).join("")}</div>`:`<p class="tkd-none">No media on this task.</p>`}
    <div class="tkd-notes"><span>Notes</span><p>${t.note?esc(t.note):"<em>No notes.</em>"}</p></div>
    <div class="tkd-ro">${ICO_LOCK} Finished · view only. Tap Undo to edit it again.</div></div>`}
function tkDoneHydrate(){document.querySelectorAll("[data-dvsrc]").forEach(el=>{if(el.dataset.dvok)return;el.dataset.dvok=1;const a=attFind(el.dataset.dvsrc);if(!a)return;
  attURL(a).then(u=>{if(!u)return;if(el.tagName==="IMG"){el.src=u;return}el.dataset.attid=a.id;attPoster(a).then(pu=>{if(pu)el.poster=pu});const so=document.createElement("source");so.src=u;so.type=a.type||"video/mp4";el.appendChild(so);
    const v=a.view||{};el.addEventListener("loadedmetadata",()=>{const pn=el.closest(".tkd-pane");if(pn&&!v.pa&&el.videoWidth)pn.style.aspectRatio=el.videoWidth+"/"+el.videoHeight;try{el.currentTime=v.at!=null?v.at:(a.t0||0)}catch(_){}el.playbackRate=v.sp||1},{once:true});el.addEventListener("play",()=>{const vw=el.closest(".tkd-view"),orig=vw&&vw.querySelector('[data-tkdmode$=":whole"][aria-pressed="true"]');el.playbackRate=orig?1:(v.sp||1)});
    if(a.t1!=null)el.addEventListener("timeupdate",()=>{if(el.currentTime>=a.t1)el.currentTime=a.t0||0});el.load()})})}
/* finished-task theater: one button plays/pauses both sides; tapping a side plays/pauses just that one */
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-tkdplay],[data-tkdback],.tkd-pane");if(!b)return;const vw=b.closest(".tkd-view");if(!vw)return;e.preventDefault();e.stopPropagation();
  const V=[...vw.querySelectorAll("video[data-dvsrc]")],pb=vw.querySelector("[data-tkdplay]");
  if(b.dataset.tkdback!==undefined)V.forEach(v=>{const a=attFind(v.dataset.dvsrc)||{};try{v.currentTime=a.view&&a.view.at!=null?a.view.at:(a.t0||0)}catch(_){}});
  else{const go=V.every(v=>v.paused);if(go){const orig=vw.querySelector('[data-tkdmode$=":whole"][aria-pressed="true"]');V.forEach(v=>{const a=attFind(v.dataset.dvsrc)||{};v.playbackRate=orig?1:((a.view&&a.view.sp)||1)});Promise.all(V.map(v=>{const p=v.play();return p&&p.catch?p.catch(()=>{}):null}))}else V.forEach(v=>v.pause())}
  setTimeout(()=>{if(pb)pb.textContent=V.some(v=>!v.paused)?"❚❚":"▶"},60)},true);
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-tkdfull]");if(!b)return;e.preventDefault();e.stopPropagation();
  const vw=b.closest(".tkd-view");vw&&vw.querySelectorAll("video").forEach(v=>v.pause());const id=b.dataset.tkdfull;cmpOpenView(id);
  if(attCmp&&tkdOrig.has(id)){attCmp.tf={L:{x:0,y:0,s:1},R:{x:0,y:0,s:1}};cmpStyle()}attHydrate()},true);
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-tkdmode]");if(!b)return;e.preventDefault();e.stopPropagation();const [id,m]=b.dataset.tkdmode.split(":");
  m==="whole"?tkdOrig.add(id):tkdOrig.delete(id);const vw=b.closest(".tkd-view");vw.querySelectorAll("[data-tfs]").forEach(el=>{el.style.transform=m==="whole"?el.dataset.tfw:el.dataset.tfs});
  vw.querySelectorAll("[data-tkdmode]").forEach(x=>x.setAttribute("aria-pressed",x===b))},true);
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-tkdview]");if(!b)return;e.preventDefault();e.stopPropagation();const id=b.dataset.tkdview;tkDoneSet.has(id)?tkDoneSet.delete(id):tkDoneSet.add(id);render()},true);
let tkNew=false,tkFilter="all",addingPrj=false,prjFocus=null,addingSub=null,tkLastOpen=null;const tkOpen=new Set();
const projOf=(d,p)=>(d.projects||[]).filter(x=>x.pid===p.id).sort((a,b)=>(a.created||0)-(b.created||0));
const PRJC=["#4cc9ff","#b38cff","#ffb648","#2ee6c5","#ff7eb6","#8fd8ff"];
const prjById=id=>(data.projects||[]).find(q=>q.id===id);
const topOf=x=>x&&x.parent&&prjById(x.parent)?prjById(x.parent):x;
const ordOf=q=>q.order!=null?q.order:(q.created||0);
const kidsOf=x=>(data.projects||[]).filter(q=>q.parent===x.id).sort((a,b)=>ordOf(a)-ordOf(b));
const topsOf=(d,p)=>projOf(d,p).filter(x=>!x.parent||!prjById(x.parent)).sort((a,b)=>ordOf(a)-ordOf(b));
const treeIds=(x,dp=0)=>dp>12?[x.id]:[x.id,...kidsOf(x).flatMap(k=>treeIds(k,dp+1))];
const prjChain=x=>{const o=[];for(let k=x,i=0;k&&i<14;k=k.parent&&prjById(k.parent),i++)o.unshift(k);return o};
const prjDepth=x=>prjChain(x).length-1;
const prjOrdered=(d,p)=>{const f=(x,dp)=>dp>12?[x]:[x,...kidsOf(x).flatMap(k=>f(k,dp+1))];return topsOf(d,p).flatMap(x=>f(x,0))};
const prjLabel=x=>{const dp=prjDepth(x);return dp?"\u00a0\u00a0".repeat(dp-1)+"↳ "+x.title:x.title};
const prjColor=(d,x)=>{x=topOf(x);const i=topsOf(d,{id:x.pid}).indexOf(x);return PRJC[(i<0?0:i)%PRJC.length]};
function prjStats(p,x){const ids=treeIds(x),T=(p.tasks||[]).filter(t=>ids.includes(t.proj)&&!t.remOnly)/* was: no remOnly filter */,done=T.filter(t=>t.doneAt).length,ms=T.reduce((a,t)=>a+taskMs(t),0),missed=T.filter(t=>["late","overdue"].includes(taskState(t))).length,started=T.some(t=>(t.runs||[]).length||t.doneAt);
  const status=T.length&&done===T.length?"done":started?"doing":"todo";return {T,done,total:T.length,ms,missed,status,next:T.filter(t=>!t.doneAt).sort((a,b)=>(a.due||9e15)-(b.due||9e15)||a.created-b.created)[0]}}
const PRJS={todo:"Not started",doing:"In progress",done:"Complete"};
function projView(d,p){
  const PR=topsOf(d,p);
  const dueTxt=x=>{if(!x.due)return `<span class="pj-due none">No due date</span>`;const days=Math.round((new Date(x.due+"T12:00")-new Date(today()+"T12:00"))/864e5);
    return `<span class="pj-due${days<0?" late":days<=3?" soon":""}">${days<0?`${-days}d overdue`:days===0?"Due today":days===1?"Due tomorrow":`Due ${fmtDate(x.due)} · ${days}d left`}</span>`};
  const subRow=(k,i,n)=>{const st=prjStats(p,k),late=k.due&&st.status!=="done"&&k.due<today(),pc=st.total?st.done/st.total:0;
    return `<div class="pj-sub pj-${st.status}" data-row data-group="sub" data-id="${k.id}" data-sub="${k.id}"><button class="pjs-grip" data-sort="sub" data-id="${k.id}" aria-label="Reorder ${esc(k.title)}. Drag, or use the arrow keys" title="Drag to reorder"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 8h14M5 12h14M5 16h14"/></svg></button>
      <div class="pjs-body"><div class="pjs-top">${isRn("prj",k.id)?rnForm("prj",k.id,k.title):`<b>${esc(k.title)}</b><span class="pjs-n">${st.total?`${st.done}/${st.total}`:"—"}</span>`}</div><div class="pjs-bar"><i style="width:${pc*100}%"></i></div>${k.due||!st.total?`<small>${!st.total?"No tasks yet":""}${k.due?`${!st.total?" · ":""}<span class="${late?"miss":""}">${late?"Overdue · ":"Due "}${fmtDate(k.due)}</span>`:""}</small>`:""}</div>
      <div class="pjs-acts">${isRn("prj",k.id)?"":`<button class="pjs-ic" data-rn="prj:${k.id}" aria-label="Rename ${esc(k.title)}" title="Rename"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg></button>`}<button class="pjs-ic" data-prjadd="${k.id}" aria-label="Add a task to ${esc(k.title)}" title="Add task"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></button><button class="pjs-ic del" data-delprj="${k.id}" aria-label="Delete sub-project ${esc(k.title)}" title="Delete">×</button></div></div>`};
  const card=x=>{const st=prjStats(p,x),c=prjColor(d,x),pc=st.total?st.done/st.total:0,late=x.due&&st.status!=="done"&&x.due<today(),K=kidsOf(x);
    return `<div class="pjcard pj-${st.status}${late?" pj-late":""}" style="--pc:${c}">
      <div class="pj-top"><span class="pj-dot"></span><div class="pj-name">${isRn("prj",x.id)?rnForm("prj",x.id,x.title):`<b>${esc(x.title)}</b><span class="pj-st">${PRJS[st.status]}</span>`}</div>${isRn("prj",x.id)?"":penBtn("prj",x.id,x.title)}</div>
      <div class="pj-prog"><div class="track"><i style="width:${pc*100}%;background:${st.status==="done"?"#3ddc84":c};box-shadow:0 0 10px ${st.status==="done"?"#3ddc84":c}"></i></div><div class="pj-pr"><small>${st.total?`${st.done} of ${st.total} task${st.total>1?"s":""} done`:"No tasks yet"}${K.length?` · ${K.length} sub-project${K.length>1?"s":""}`:""}</small>${st.total?`<b>${Math.round(pc*100)}%</b>`:""}</div></div>
      <div class="pj-meta">${dueTxt(x)}<span>${fmtH(Math.round(st.ms/6e4))} put in</span>${st.missed?`<span class="miss">${st.missed} missed</span>`:""}</div>
      ${st.next?`<div class="pj-next"><small>Up next${st.next.proj!==x.id&&prjById(st.next.proj)?" · "+esc(prjById(st.next.proj).title):""}</small><span>${esc(st.next.title)}</span></div>`:""}
      ${K.length||addingSub===x.id?`<div class="pj-subs">${K.map((k,i)=>subRow(k,i,K.length)).join("")}${addingSub===x.id?`<form class="pj-subform" id="subForm" data-parent="${x.id}"><input id="sbT" required placeholder="Sub-project name" autocomplete="off" aria-label="Sub-project name"><input id="sbD" type="date" min="${today()}" aria-label="Due date (optional)" title="Due date (optional)"><button class="btn">Add</button></form>`:""}</div>`:""}
      <div class="pj-btns"><button class="pjb" data-prjadd="${x.id}"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>Task</button><button class="pjb" data-addsub="${x.id}"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h7l2 2h7v10H4z"/><path d="M12 11v5M9.5 13.5h5"/></svg>${addingSub===x.id?"Cancel":"Sub-project"}</button>${st.total?`<button class="pjb" data-prjgo="${x.id}"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>View tasks</button>`:""}<button class="pjs-ic del pj-del" data-delprj="${x.id}" aria-label="Delete project ${esc(x.title)}" title="Delete project"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg></button></div></div>`};
  const loose=(p.tasks||[]).filter(t=>(!t.proj||!prjById(t.proj))&&!t.doneAt).length;
  return `<div class="pjhead"><div><b>Projects</b><small>${PR.length?`${PR.filter(x=>prjStats(p,x).status==="done").length} of ${PR.length} complete`:"Group related tasks under one goal"}</small></div><button class="addslot pj-new${addingPrj?" on":""}" data-addprj>${addingPrj?"Close":"+ New project"}</button></div>
   ${addingPrj?`<form class="prjform" id="prjForm"><label>Project name<input id="pjT" required placeholder="e.g. Showcase routine" autocomplete="off"></label><label>Due date (optional)<input id="pjD" type="date" min="${today()}"></label><button class="btn">Create project</button></form>`:""}
   ${PR.length?`<div class="pjgrid">${PR.map(card).join("")}</div>`:addingPrj?"":`<div class="empty" style="padding:26px 10px">No projects yet<br>Create one, then assign tasks to it</div>`}
   ${loose?`<p class="note pj-loose">${loose} open task${loose>1?"s":""} not in a project. You can assign ${loose>1?"them":"it"} from the Tasks tab.</p>`:""}`;
}
function passStats(d,p){
  const done=d.sessions.filter(s=>s.pid===p.id&&!s.planned),mo=today().slice(0,7);
  const sc=schedStats(d,p),tk=taskStats(p);
  return {tot:done.reduce((a,s)=>a+(+s.mins||0),0),month:done.filter(s=>s.d.slice(0,7)===mo).reduce((a,s)=>a+(+s.mins||0),0),n:done.length,missed:sc.missed+tk.missed};
}
const PTI={schedule:`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>`,tasks:`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11"/><path d="M3.5 6l1.5 1.5L7.5 5M3.5 12l1.5 1.5L7.5 11M3.5 18l1.5 1.5L7.5 17"/></svg>`,projects:`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H10l2 2.5h6.5A2.5 2.5 0 0 1 21 10v7.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"/></svg>`};
let delOpen=false;
let headShown="",headAt=0;
function headAttrs(key){const now=performance.now();if(key!==headShown){headShown=key;headAt=now;sfx("whoosh")}const el=now-headAt;return el<450?` class="pd-inline slide" style="animation-delay:-${Math.round(el)}ms"`:` class="pd-inline"`}
function catHead(d,id){const L=d.passions.filter(p=>id==="none"?!p.cat||!cats().some(c=>c.id===p.cat):p.cat===id);const A=L.map(p=>passStats(d,p)),sum=k=>A.reduce((a,x)=>a+(+x[k]||0),0),sc=commitScore(L),missed=sum("missed");
  const col=sc==null?"var(--muted)":sc>=85?"#3ddc84":sc>=65?"#7ddc6a":sc>=40?"var(--amber)":"#ff5d6c",word=sc==null?"Nothing logged yet":sc>=85?"Locked in":sc>=65?"On track":sc>=40?"Slipping":"Off track";
  return `<div${headAttrs("c:"+id)}><div class="pd-head"><div class="pd-title"><h2>${esc(id==="none"?"No category":catName(id))}</h2><span class="ch-score" style="color:${col}">${sc==null?"":sc+"% · "}${word}</span></div><div class="pd-modes"><span class="ch-count">${L.length} passion${L.length===1?"":"s"}</span></div></div>
    <div class="pstats"><div><b>${fmtH(sum("tot"))}</b><small>Total hours</small></div><div><b>${fmtH(sum("month"))}</b><small>This month</small></div><div><b>${sum("n")}</b><small>Sessions</small></div><div${missed?' data-missopen role="button" tabindex="0" class="ms-open" title="See what counts as missed"':""}><b class="${missed?"miss":""}">${missed}</b><small>Missed${missed?" · see why":""}</small></div></div></div>`}
/* theme for the picked passion: its own panel at the top of the right column, sticky so the page still scrolls */
function passThemePanel(d){if(!themeOpen)return "";const p=d.passions.find(x=>x.id===selP);if(!p)return "";
  return `<div class="panel pthemep" role="region" aria-label="Theme for ${esc(p.name)}"><div class="ph"><span>Theme <em style="font-style:normal;opacity:.45">·</em> <b style="color:var(--accent,#ffb648)">${esc(p.name)}</b></span><button class="x" data-theme aria-label="Close theme">×</button></div><div class="pthemep-in"><div class="theme-strip" role="radiogroup" aria-label="Theme for ${esc(p.name)}"><button class="tcard" role="radio" aria-checked="${!p.wall}" data-pwall=""><span class="timg none">${p.cat&&(cats().find(c=>c.id===p.cat)||{}).wall?esc(catName(p.cat))+"<br>theme":"Main<br>wallpaper"}</span></button>${stripWalls(w=>`<button class="tcard" role="radio" aria-checked="${p.wall===w.id}" data-pwall="${w.id}"><span class="timg" style="background-image:url('${thumbOf(w)}')"></span><span class="tname">${esc(w.name)}</span></button>`)}<label class="tcard wadd" title="Use your own photo"><span class="timg wadd-i"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></span><span class="tname">Add your own</span><input type="file" accept="image/*" data-wallup="passion"></label></div>${animOn()?`<p class="anim-note">Kaleidoscopes are animated. They may take a moment longer to load.</p>`:""}${(()=>{const pl=p.look||{},gl=lookOf(),gv=pl.glass??gl.glass;return `<div class="theme-look"><div class="lk-label">Boxes for ${esc(p.name)}</div><div class="lk-row sm" role="radiogroup" aria-label="Box color for ${esc(p.name)}"><button class="lk" role="radio" aria-checked="${!pl.color}" data-plook="" title="Same as your main setting"><span class="lk-sw inherit">=</span><span>Same as<br>${p.cat&&(cats().find(c=>c.id===p.cat)||{}).look?esc(catName(p.cat)):"main"}</span></button><button class="lk" role="radio" aria-checked="${pl.color==="auto"}" data-plook="auto" title="Match wallpaper"><span class="lk-sw auto"></span><span>Match<br>wallpaper</span></button>${LOOKS.map(x=>`<button class="lk" role="radio" aria-checked="${pl.color===x.id}" data-plook="${x.id}" title="${esc(x.name)}"><span class="lk-sw" style="background:hsl(${x.h} ${Math.round(x.s*100)}% ${x.l?Math.round(x.l*100+4):42}%)"></span><span>${esc(x.name)}</span></button>`).join("")}</div>
      <div class="lk-label" style="margin-top:14px">Blur ${pl.glass==null?`<i class="lk-same">same as main</i>`:`<button type="button" class="lk-reset" data-pglassreset>Reset</button>`}</div><div class="glass-row"><span>Solid</span><input type="range" id="pGlass" min="0" max="100" value="${gv}" aria-label="Blur for ${esc(p.name)}"><span>Blur</span><b id="pGlassVal">${gv}%</b><button type="button" class="slall" data-slall="pass:glass" title="Use this everywhere" aria-label="Apply Blur to all">All</button></div>
      <div class="lk-label" style="margin-top:14px">Transparency ${pl.trans==null?`<i class="lk-same">same as main</i>`:`<button type="button" class="lk-reset" data-ptransreset>Reset</button>`}</div><div class="glass-row"><span>Opaque</span><input type="range" id="pTrans" min="0" max="100" value="${pl.trans??gl.trans}" aria-label="Transparency for ${esc(p.name)}"><span>See-through</span><b id="pTransVal">${pl.trans??gl.trans}%</b><button type="button" class="slall" data-slall="pass:trans" title="Use this everywhere" aria-label="Apply Transparency to all">All</button></div><div class="lk-label" style="margin-top:14px">Color depth ${pl.tone==null?`<i class="lk-same">same as main</i>`:`<button type="button" class="lk-reset" data-ptonereset>Reset</button>`}</div><div class="glass-row"><span>Soft</span><input type="range" id="pTone" min="0" max="100" value="${pl.tone??gl.tone}" aria-label="Color depth for ${esc(p.name)}"><span>Deep</span><b id="pToneVal">${pl.tone??gl.tone}%</b><button type="button" class="slall" data-slall="pass:tone" title="Use this everywhere" aria-label="Apply Color depth to all">All</button></div></div>`})()}</div></div>`}
function passHead(d,p){const on=modesOf(p).includes("schedule"),st=passStats(d,p);
  return `<div${headAttrs("p:"+p.id)} data-noselect><div class="pd-head"><div class="pd-title"><h2>${esc(p.name)}</h2><span class="lvlsw" role="group" aria-label="Priority level">${["Priority","Moderate","Bonus"].map(l=>`<button data-setlvl="${l}" data-lvl="${l}" aria-pressed="${p.lvl===l}" title="Press and hold to ${p.lvl===l?"clear":"set "+l}"><span>${l}</span></button>`).join("")}</span></div>
      <div class="pd-modes">${cats().length?`<select id="pcatSel" class="cat-sel" aria-label="Category for ${esc(p.name)}" title="Category"><option value="">No category</option>${cats().map(c=>`<option value="${c.id}" ${p.cat===c.id?"selected":""}>${esc(c.name)}</option>`).join("")}</select>`:""}<button class="theme-btn${themeOpen?" on":""}" data-theme aria-expanded="${themeOpen}" title="Theme for this passion">${p.wall&&allWalls().find(w=>w.id===p.wall)?`<span class="theme-sw" style="background-image:url('${thumbOf(allWalls().find(w=>w.id===p.wall))}')"></span>`:`<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/></svg>`}<span>Theme</span></button><button class="fchip" data-mode="schedule" aria-pressed="${on}">${on?"Weekly schedule on":"Weekly schedule off"}</button><button class="x" data-closep aria-label="Close">×</button></div></div>
    ${/* the theme editor used to open here, inside the skinny header; it now opens as its own panel on the right (passThemePanel) */""}
    <div class="pstats"><div><b>${fmtH(st.tot)}</b><small>Total</small></div><div><b>${fmtH(st.month)}</b><small>Month</small></div><div><b>${st.n}</b><small>Sessions</small></div><div${st.missed?' data-missopen role="button" tabindex="0" class="ms-open" title="See what counts as missed"':""}><b class="${st.missed?"miss":""}">${st.missed}</b><small>Missed${st.missed?" · see why":""}</small></div></div></div>`}
function passDetail(d){
  const p=d.passions.find(x=>x.id===selP);if(!p)return "";
  /* const tabs=[...modesOf(p),"tasks","projects"]; — the weekly schedule now has its own panel (passSched) */
  const tabs=["tasks"];if(!tabs.includes(pTab))pTab=tabs[0];   /* Tasks and Projects are one view now (workView) */
  const MN={schedule:"Weekly schedule",tasks:"Tasks",projects:"Projects"},on=modesOf(p).includes("schedule"),st=passStats(d,p);
  return `<div class="panel pdetail" style="margin-top:18px">
    <div class="pd-hero">
    <div class="tabs ptabs" role="tablist">${tabs.map(m=>`<button class="tab" role="tab" data-ptab="${m}" aria-selected="${pTab===m}">${PTI[m]||""}<span>${MN[m]}</span>${m==="tasks"&&(p.tasks||[]).some(t=>!t.doneAt)?` <span class="tcount">${(p.tasks||[]).filter(t=>!t.doneAt).length}</span>`:""}${m==="projects"&&topsOf(d,p).some(x=>prjStats(p,x).status!=="done")?` <span class="tcount">${topsOf(d,p).filter(x=>prjStats(p,x).status!=="done").length}</span>`:""}</button>`).join("")}</div></div>
    ${/* was: pTab==="tasks"?taskView(d,p):pTab==="projects"?projView(d,p):schedView(d,p) */""}${pTab==="tasks"?(window.workView?workView(d,p):window.taskView2?taskView2(d,p):taskView(d,p)):pTab==="projects"?(window.projView2?projView2(d,p):projView(d,p)):schedView(d,p)}
    <div class="pd-danger">${delOpen?`<form class="delform" id="delForm"><p><b>Delete ${esc(p.name)} for good?</b> This removes all of its logged hours, time slots, tasks and projects. It can't be undone.</p><label><span>Type <code>delete</code> to confirm</span><input id="delIn" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="delete"></label><div class="del-btns"><button class="btn red" id="delGo" disabled>Delete passion</button><button type="button" class="mv" data-delopen>Cancel</button></div></form>`:`<button class="del-trigger" data-delopen title="Delete this passion" aria-label="Delete ${esc(p.name)}"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg></button>`}</div>
  </div>`;
}
/* the weekly schedule, on its own panel above My passions */
/* always shown: the picked passion, or your first one when none is picked */
function passSched(d){const P=d.passions||[],p=P.find(x=>x.id===selP)||sortPass(P)[0];
  if(!p)return `<div class="panel pdetail psched"><div class="ph psched-h"><span>${PTI.schedule||""}Weekly schedule</span></div><p class="empty" style="padding:18px 4px">Add a passion below to plan your week.</p></div>`;
  /* was the full schedule inline: ${schedView(d,p)} — now seven square days; tap one to open the full week in a window */
  const SP=sortPass(P),pills="";/* was: a row of passion pills over the schedule — now a tab strip down its left side (vtabs) */
  const vtabs=false&&SP.length>1?`<div class="pvt" role="tablist" aria-orientation="vertical" aria-label="Whose week to show">${SP.map(x=>`<button type="button" role="tab" class="pvt-b" data-schedpick="${x.id}" aria-selected="${x.id===p.id}" data-lvl="${esc(x.lvl||"")}"><i aria-hidden="true"></i><span>${esc(x.name)}</span></button>`).join("")}</div>`:"";
  return `<div class="panel pdetail psched" data-schedp="${p.id}"><div class="ph psched-h"><span>${PTI.schedule||""}Weekly schedule${SP.length>1?"":` <em>·</em> <b>${esc(p.name)}</b>`}</span><button type="button" class="psq-open" data-swin aria-label="Open the schedule in a window"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg><span class="sl-t">Open</span></button></div>${pills}${vtabs?`<div class="pvt-wrap">${vtabs}<div class="pvt-main">${schedView(d,p)}</div></div>`:schedView(d,p)}</div>`}
/* the passion pills / tab strip above the schedule pick whose week is shown (strip removed: vtabs is off) */
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-schedpick]");if(!b)return;e.stopPropagation();selP=b.dataset.schedpick;themeOpen=false;render();
  requestAnimationFrame(()=>{const a=document.querySelector('.psp-b[aria-selected="true"]');a&&a.parentElement&&(a.parentElement.scrollLeft=Math.max(0,a.offsetLeft-a.parentElement.clientWidth/2+a.offsetWidth/2))})},true);
/* square-tile days were tried here and dropped: ${schedSquares(d,p)} */
let schedWin=false,schedInWin=false;
/* short time for the square days: "6–7p", "7–8:30p", or "1h" for an any-time slot */
function psqLab(sl){if(sl.dur&&!sl.start)return fmtH(sl.dur);const t=x=>{if(!x)return["",""];let[h,m]=x.split(":").map(Number);const ap=h>=12?"p":"a";h=h%12||12;return[h+(m?":"+String(m).padStart(2,"0"):""),ap]};const a=t(sl.start),b=t(sl.end);if(!b[0])return a[0]+a[1];return a[0]+(a[1]===b[1]?"":a[1])+"–"+b[0]+b[1]}
function schedSquares(d,p){const mon=monday(0),TD=today();
  return `<div class="psq" role="list">${WKO.map(i=>{const dn=DAYS[i];const dt=new Date(mon);dt.setDate(dt.getDate()+wkD(i));const ds=ymd(dt);
    const ss=(p.slots||[]).filter(sl=>!isWk(sl)&&sl.day===i&&(sl.once?sl.once===ds:!(sl.until&&ds>sl.until))).sort((a,b)=>(a.start||"99")<(b.start||"99")?-1:1);
    const ch=ss.slice(0,3).map(sl=>`<i class="st-${slotState(d,p,sl,ds)}">${psqLab(sl)}</i>`).join("")+(ss.length>3?`<i class="more">+${ss.length-3}</i>`:"");
    return `<button type="button" class="psq-d${ds===TD?" td":""}${ds<TD?" past":""}" data-swin role="listitem" aria-label="${DAYSF[i]} ${dt.getDate()}: ${ss.length?ss.length+" slot"+(ss.length>1?"s":""):"nothing scheduled"}. Open the week"><span class="psq-h"><b>${dn}</b><em>${dt.getDate()}</em></span><span class="psq-s">${ch||'<i class="none">—</i>'}</span></button>`}).join("")}</div>`}
function schedWinHtml(d){if(!schedWin)return "";const P=d.passions||[],p=P.find(x=>x.id===selP)||sortPass(P)[0];if(!p){schedWin=false;return ""}
  return `<div class="swin" data-swinbg><div class="panel pdetail swin-p" data-schedp="${p.id}" role="dialog" aria-modal="true" aria-label="Weekly schedule for ${esc(p.name)}"><div class="ph psched-h"><span>${PTI.schedule||""}Weekly schedule <em>·</em> <b>${esc(p.name)}</b></span><button type="button" class="swin-x" data-swinx aria-label="Close">×</button></div>${(()=>{schedInWin=true;try{return schedView(d,p)}finally{schedInWin=false}})()}</div></div>`}
document.addEventListener("click",e=>{const t=e.target;if(!t.closest)return;
  if(t.closest("[data-swin]")){schedWin=true;render();return}
  if(t.closest("[data-swinx]")||(t.matches&&t.matches("[data-swinbg]"))){schedWin=false;render()}});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&schedWin){schedWin=false;render()}});
/* a tapped slot opens in its own window over the page, not under the schedule */
(()=>{const lift=()=>{const v=document.getElementById("view");if(!v)return;const w=v.querySelector(".sdwin");if(w){document.querySelectorAll("body>.sdwin").forEach(x=>x.remove());document.body.appendChild(w);return}if((!selSlot&&editSlot==null)||schedWin||!v.querySelector(".psched"))document.querySelectorAll("body>.sdwin").forEach(x=>x.remove())};const go=()=>{const v=document.getElementById("view");if(!v)return setTimeout(go,200);new MutationObserver(()=>{if(v.querySelector(".sdwin")||document.querySelector("body>.sdwin"))lift()}).observe(v,{childList:true,subtree:true})};setTimeout(go,0)})();
document.addEventListener("click",e=>{const t=e.target;if(t&&t.matches&&t.matches("[data-sdbg]")){selSlot=null;editSlot=null;render()}});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!schedWin&&(selSlot||editSlot)&&document.querySelector(".sdwin")){selSlot=null;editSlot=null;render()}});
/* using the schedule when no passion is picked picks the one it shows, so its buttons and forms work */
["click","submit","input","change"].forEach(ev=>document.addEventListener(ev,e=>{const w=e.target.closest&&e.target.closest("[data-schedp]");if(w&&selP!==w.dataset.schedp&&!data.passions.some(x=>x.id===selP))selP=w.dataset.schedp},true));
let editSlot=null,addingSlot=false,manSlots=false,addDay=null,selSlot=null;
const DAYSF=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
const SDI={rep:`<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 013-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 01-3 3H3"/></svg>`,clock:`<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,hist:`<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19V5M4 19h16M8 16v-5M12 16V8M16 16v-3"/></svg>`,
  edit:`<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/></svg>`,bin:`<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 002 2h6a2 2 0 002-2l1-12M9 7V4h6v3"/></svg>`};
const hrsWord=m=>{const h=Math.floor(m/60),x=m%60;return (h?h+(h===1?" hour":" hours"):"")+(h&&x?" ":"")+(x?x+" min":"")||"0 min"};
function sdFields(sl,grp,hist){const startD=sl.once||sl.from||(sl.created?ymd(new Date(sl.created)):null),st=isMo(sl)&&startD?moOf(startD):isWk(sl)&&startD?wkOf(startD):startD,r=(k,v)=>`<div><dt>${k}</dt><dd>${v}</dd></div>`;
  return `<dl class="sd-dl">${r("Type",sl.dur?"Hours goal":"Set time")}${sl.dur?r("How long",fmtH(sl.dur)):r("From – To",fmtTime(sl.start)+" – "+fmtTime(sl.end))}${sl.dur?r("Goal is",isMo(sl)?"Per month":isWk(sl)?"Per week":sl.once?"Just once":grp?"Per day, every day":"Per day, "+DAYSF[sl.day]+"s only"):r("Repeats",sl.once?"Just once":grp?"Every day":"Every "+DAYSF[sl.day])}${r(sl.once?"Date":"Starts",st?fmtDate(st):"—")}${sl.once?"":r("Ends",sl.until?fmtDate(sl.until):"Never")}${r("History",hist)}</dl>`}
function sdShell(col,pill,p,when,body,sl,grp){const head=`${slFreq(sl,true)} · ${sl.dur?hrsWord(sl.dur):fmtTime(sl.start)+" – "+fmtTime(sl.end)}`;return `<div class="sd" id="slotDetail" style="--sc:${col}">
    <div class="sd-top"><span class="sd-pill"><i></i>${pill}</span><span class="sd-tools"><button class="sd-ic" data-editslot="${sl.id}" title="${grp?"Edit this day only":"Edit"}" aria-label="${grp?"Edit this day only":"Edit"}">${SDI.edit}</button>${grp?`<button class="sd-ic danger" data-delgrp="${sl.grp}" title="Remove from every day" aria-label="Remove from every day">${SDI.bin}</button>`:`<button class="sd-ic danger" data-delslot="${sl.id}" title="Remove" aria-label="Remove">${SDI.bin}</button>`}<button class="sd-ic" data-selslotx title="Close" aria-label="Close">×</button></span></div>
    <h3>${esc(p.name)}</h3><p class="sd-freq">${head}</p><p class="sd-when">${when}</p>${body}</div>`}
function goalDetail(d,p,sl){const W=isWk(sl),M=isMo(sl),key=W?pk(sl,selSlot.ds):selSlot.ds,st=slotState(d,p,sl,key),t=slotTimes(sl,key),lg=slotLogged(d,p,sl,key),left=Math.max(0,sl.dur-lg),grp=!W&&!!sl.grp&&p.slots.filter(q=>q.grp===sl.grp).length>1;
  const fam=grp?new Set(p.slots.filter(q=>q.grp===sl.grp).map(q=>q.id)):new Set([sl.id]),ms=schedStats(d,p).occ.filter(o=>fam.has(o.sl.id)&&o.st==="missed").length;let dn;if(W)dn=schedStats(d,p).occ.filter(o=>o.sl.id===sl.id&&o.st==="done").length;else{const sum={};d.sessions.forEach(x=>{if(x.pid===p.id&&fam.has(x.slotId)&&!x.planned)sum[x.d]=(sum[x.d]||0)+(+x.mins||0)});dn=Object.values(sum).filter(v=>v>=sl.dur).length}   // an every-day goal keeps one history across all seven days
  const cur=W?(today()>=key&&today()<=pe(sl,key)):key===today(),has=lg>0;
  const [pill,col]={done:[W?"Done this "+pw(sl):"Done","#3ddc84"],donelocked:["Done","#3ddc84"],open:[has?"In progress":"Open now","#ffb648"],upcoming:[W?"Not started":cur?"Later today":"Upcoming","#8fa3c8"],missed:["Missed","#ff5d6c"],none:["Not counted","#8fa3c8"]}[st];
  const daysLeft=M?+moEnd(today()).slice(8)-new Date().getDate()+1:7-dow(today()),side=st==="missed"?hrsWord(left)+" short":left?hrsWord(left)+" left"+(st==="open"?" · "+(W?(daysLeft===1?"last day":daysLeft+" days to go"):"closes "+clock(t.close)):""):"Goal reached",pc=Math.min(100,lg/sl.dur*100);
  const body=`<div class="sd-prog"><div class="sd-num"><b>${fmtH(lg)}</b><span>of ${fmtH(sl.dur)}</span><em>${side}</em></div><div class="wkq-bar big"><i style="width:${pc.toFixed(1)}%"></i></div></div>
    ${st==="open"?`<div class="sd-add"><span class="sd-lab">Add time</span><div class="sd-chips">${[15,30,60,120].map(m=>`<button class="sd-chip" data-wkq="${m}" data-wkid="${sl.id}">+${fmtH(m)}</button>`).join("")}<span class="sd-custom"><input id="wkAdd" inputmode="numeric" maxlength="5" autocomplete="off" aria-label="Other amount, hours and minutes like 1:30" title="Other amount, like 1:30"><button class="sd-chip solid" data-wkadd="${sl.id}">Add</button></span></div><div class="sd-links">${left?`<button data-wkrest="${sl.id}">Log the rest (+${fmtH(left)})</button>`:""}${has?`<button data-wkundo="${sl.id}">Undo last</button>`:""}</div></div>`:st==="done"&&has?`<div class="sd-links" style="margin-top:12px"><button data-wkundo="${sl.id}">Undo last</button></div>`:""}
    ${st==="missed"?`<div class="sd-act"><button class="btn" data-sdfix="done">I did it</button><button class="btn ghost" data-sdfix="skip">Doesn't count</button></div>`:""}
    ${M?"":`<div class="sd-links" style="margin-top:12px"><button data-sdconv="${W?"day":"week"}">Switch to per ${W?"day":"week"}</button></div>`}
    ${sdFields(sl,grp,`${dn} ${W?pw(sl)+(dn===1?"":"s")+" ":""}done${ms?` · <b class="miss">${ms} missed</b>`:""}`)}`;
  return sdShell(col,pill,p,W?`${cur?"This "+pw(sl)+" · ":M?"":"Week of "}${fmtDate(key)} – ${fmtDate(pe(sl,key))}`:`${cur?"Today · ":""}${DAYS[dow(key)]}, ${fmtDate(key)}`,body,sl,grp)}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-wkadd],[data-wkrest],[data-wkundo],[data-wkq]");if(!b)return;const p=data.passions.find(x=>x.id===selP),id=b.dataset.wkadd||b.dataset.wkrest||b.dataset.wkundo||b.dataset.wkid,sl=p&&(p.slots||[]).find(x=>x.id===id);if(!sl||!selSlot)return;
  const W=isWk(sl),key=W?pk(sl,selSlot.ds):selSlot.ds,dd=W?(today()>=key&&today()<=pe(sl,key)?today():pe(sl,key)):key,inP=x=>x.pid===p.id&&x.slotId===sl.id&&(W?x.d>=key&&x.d<=pe(sl,key):x.d===key);
  if(b.dataset.wkundo){const L=data.sessions.filter(inP),last=L[L.length-1];if(!last)return;data.sessions=data.sessions.filter(x=>x!==last);toast(fmtH(last.mins)+" removed")}
  else{let mins;if(b.dataset.wkq)mins=+b.dataset.wkq;else if(b.dataset.wkrest)mins=Math.max(0,sl.dur-slotLogged(data,p,sl,key));else{const v=String(($("#wkAdd")||{}).value||"").trim();mins=parseHM(v);if(mins==null&&/^\d{1,3}$/.test(v))mins=+v*60;if(mins==null&&/^\d{1,2}\.\d$/.test(v))mins=Math.round(+v*60)}
    if(!mins){toast("Type the time like 1:30, or 2 for two hours");return}if(mins>1440){toast("That's more than a day in one go");return}data.sessions.push({id:uid(),pid:p.id,d:dd,time:"",mins,slotId:sl.id});const lg=slotLogged(data,p,sl,key);toast(lg>=sl.dur?(isMo(sl)?"Month done. ":W?"Week done. ":"Done for the day. ")+fmtH(lg)+" logged":fmtH(mins)+" added · "+fmtH(sl.dur-lg)+" to go")}
  render();save()},true);
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.id==="wkAdd"){e.preventDefault();const b=$("[data-wkadd]");b&&b.click()}});
function slotDetail(d,p){if(!selSlot||editSlot)return "";const sl=(p.slots||[]).find(x=>x.id===selSlot.id);if(!sl)return "";if(sl.dur)return goalDetail(d,p,sl);
  const ds=selSlot.ds,st=slotState(d,p,sl,ds),t=slotTimes(sl,ds),grp=!!sl.grp&&p.slots.filter(q=>q.grp===sl.grp).length>1,isToday=ds===today();
  const done=d.sessions.filter(x=>x.pid===p.id&&x.slotId===sl.id&&!x.planned).length,missed=schedStats(d,p).occ.filter(o=>o.st==="missed"&&o.sl.id===sl.id).length;
  const [pill,col]={done:["Done","#3ddc84"],donelocked:["Done","#3ddc84"],open:["Open now","#ffb648"],upcoming:[isToday?"Later today":"Upcoming","#8fa3c8"],missed:["Missed","#ff5d6c"],none:["Not scheduled","#8fa3c8"]}[st];
  const tip={done:`undo until ${clock(t.close)}`,donelocked:"",open:`closes ${clock(t.close)}`,upcoming:isToday?`opens ${clock(t.open)}`:"",missed:"",none:sl.from&&ds<sl.from?`starts ${fmtDate(sl.from)}`:""}[st];
  const startD=sl.from||(sl.created?ymd(new Date(sl.created)):null),rpt=sl.once?"One time only":grp?"Repeats every day":"Repeats every "+DAYSF[sl.day];
  const body=`${st==="open"?`<div class="sd-act"><button class="btn" data-slot="${sl.id}:${ds}">Mark as done</button></div>`:st==="done"?`<div class="sd-act"><button class="btn ghost" data-slot="${sl.id}:${ds}">Undo</button></div>`:st==="missed"?`<div class="sd-act"><button class="btn" data-sdfix="done">I did it</button><button class="btn ghost" data-sdfix="skip">Doesn't count</button></div>`:""}
    ${sl.dur?`<div class="sd-links" style="margin-top:12px"><button data-sdconv="week">Switch to per week</button></div>`:""}
    ${sdFields(sl,grp,`${done} done${missed?` · <b class="miss">${missed} missed</b>`:""}`)}`;
  return sdShell(col,pill,p,`${isToday?"Today · ":""}${DAYS[dow(ds)]}, ${fmtDate(ds)}${tip?" · "+tip:""}`,body,sl,grp)}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-sdconv]");if(!b||!selSlot)return;const p=data.passions.find(x=>x.id===selP),sl=p&&(p.slots||[]).find(x=>x.id===selSlot.id);if(!sl||!sl.dur)return;const now=Date.now();
  if(b.dataset.sdconv==="week"){p.slots=p.slots.filter(x=>sl.grp?x.grp!==sl.grp:x.id!==sl.id);const n={id:uid(),per:"week",day:0,dur:sl.dur,from:wkOf(today()),created:now};p.slots.push(n);selSlot={id:n.id,ds:wkOf(today())};toast("Now "+fmtH(sl.dur)+" a week")}
  else{p.slots=p.slots.filter(x=>x.id!==sl.id);const g=uid(),dur=Math.min(sl.dur,1440);for(let dd=0;dd<7;dd++)p.slots.push({id:uid(),grp:g,day:dd,dur,from:today(),created:now});const t=p.slots.find(x=>x.grp===g&&x.day===dow(today()));selSlot={id:t.id,ds:today()};toast("Now "+fmtH(dur)+" every day")}
  editSlot=null;render();save()},true);
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-sdfix]");if(!b||!selSlot)return;const p=data.passions.find(x=>x.id===selP),sl=p&&(p.slots||[]).find(x=>x.id===selSlot.id);if(!sl)return;const ds=isWk(sl)?pk(sl,selSlot.ds):selSlot.ds;missFix({k:"s",p,sl,ds},b.dataset.sdfix);toast(b.dataset.sdfix==="done"?"Marked as done":"No longer counts");render();save()},true);
function typedTime(v,ap){v=(v||"").trim();let m=v.match(/^(\d{1,2})(?::?(\d{2}))?$/);if(!m&&/^\d{3,4}$/.test(v))m=[0,v.slice(0,-2),v.slice(-2)];if(!m)return null;let h=+m[1],mi=+(m[2]||0);if(h<1||h>12||mi>59)return null;if(ap==="PM"&&h<12)h+=12;if(ap==="AM"&&h===12)h=0;return String(h).padStart(2,"0")+":"+String(mi).padStart(2,"0")}
document.addEventListener("focusout",e=>{const t=e.target;if(t.id!=="slS1"&&t.id!=="slE1")return;const v=typedTime(t.value,"AM");if(v){const h=+v.slice(0,2)||12;t.value=h+":"+v.slice(3)}});
/* add form, frequency first: how often it repeats, then whether it's a number of hours or a set time */
function dayForm(i,ds,wide,wk){const fr=wk?wkOf(today()):ds>=today()?ds:(()=>{const x=new Date(ds+"T12:00");x.setDate(x.getDate()+7);return ymd(x)})();
  return `<form class="slotform dayform${wide?" wide":""}${wk?" wkform":""}" id="slotForm" data-inline="1" data-day="${DAYSF[i]}" data-fr="${fr}">${wide?`<div class="ef-title">${wk?"Hours per week":"Add to "+DAYSF[i]}</div>`:""}<input type="hidden" id="slD" value="${i}"><input type="hidden" id="slR" value="${wk?"weekly":"weekly"}"><input type="hidden" id="slB" value="${wk?"week":"dow"}">
    <label ${wk?"hidden":""}>Repeats<select id="slFq"><option value="daily">Every day</option><option value="weekly" selected>Every week</option><option value="monthly">Every month</option><option value="once">Just once</option></select></label>
    <label class="mo" ${wk?"hidden":""}>Type<select id="slK"><option value="dur" selected>Hours goal</option><option value="times">Set time</option></select></label>
    <div class="kt tpair" hidden><label>From<input id="slS1" inputmode="numeric" maxlength="5" autocomplete="off" aria-label="From time"><select id="slSa" aria-label="From AM or PM"><option>AM</option><option selected>PM</option></select></label><label>To<input id="slE1" inputmode="numeric" maxlength="5" autocomplete="off" aria-label="To time"><select id="slEa" aria-label="To AM or PM"><option>AM</option><option selected>PM</option></select></label></div>
    <label class="kd"><span id="slHl">Hours per week (h:mm)</span><input id="slH" inputmode="numeric" maxlength="5" autocomplete="off"></label>
    <label class="mo st" ${wk?"hidden":""}><span id="slFl">Starts</span><input id="slF" type="date" value="${fr}" min="${wk?fr:today()}"></label>
    <label class="du mo">Ends<select id="slU"><option value="">Never</option><option value="date">On a date</option></select></label>
    <label class="du dud mo" hidden>End date<input id="slUd" type="date" min="${today()}"></label>
    <p class="sf-err" id="slErr" role="alert" hidden></p><div class="df-btns"><button class="btn">Add</button><button type="button" class="mv" data-addday="${wk?"wk":i}">Cancel</button></div></form>`}
let slMore=true;   /* every input is always shown */document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-slmore]");if(!b)return;slMore=!slMore;b.textContent=slMore?"Fewer options":"More options";slotFormSync(b.closest("form"))});
const slErr=(m,sel)=>{toast(m);const e=$("#slErr");if(e){e.textContent=m;e.hidden=false}const i=sel&&$(sel);i&&i.focus()};
/* after adding, open what was just added so it is plainly there */
function slotShow(id,ds){selSlot={id,ds};editSlot=null;setTimeout(()=>{void 0},80)}
function slotFormSync(f){if(!f||f.id!=="slotForm")return;const q=x=>f.querySelector(x),fq=(q("#slFq")||{}).value||"weekly",dur=(q("#slK")||{}).value==="dur",wkForm=f.classList.contains("wkform"),day=f.dataset.day||"";
  const moOpt=q('#slFq option[value="monthly"]');if(moOpt){moOpt.disabled=!dur;if(!dur&&q("#slFq").value==="monthly")q("#slFq").value="weekly"}const fq2=(q("#slFq")||{}).value||fq,perMonth=dur&&fq2==="monthly";
  const perWeek=dur&&fq2==="weekly";q("#slR").value=fq2==="monthly"?"weekly":fq2;q("#slB").value=!dur?"dow":fq2==="daily"?"everyday":perMonth?"month":perWeek?"week":"dow";if(wkForm){f.querySelectorAll(".mo").forEach(l=>{if(!slMore)l.hidden=true;else if(l.classList.contains("du"))l.hidden=l.classList.contains("dud")&&q("#slU").value!=="date"});return}
  f.querySelectorAll(".kt").forEach(l=>l.hidden=dur);f.querySelectorAll(".kd").forEach(l=>l.hidden=!dur);const ti=q(".ef-title");if(ti)ti.textContent=perMonth?"Add hours per month":perWeek?"Add hours per week":fq==="daily"?"Add to every day":"Add to "+day;
  const hl=q("#slHl");if(hl)hl.textContent=perMonth?"Hours per month (h:mm)":fq==="daily"?"Hours per day (h:mm)":fq==="once"?"Hours (h:mm)":"Hours per week (h:mm)";
  const once=fq==="once";f.querySelectorAll(".du").forEach(l=>l.hidden=once||(l.classList.contains("dud")&&q("#slU").value!=="date"));const fl=q("#slFl");if(fl)fl.textContent=once?"Date":"Starts";
  const sf=q("#slF");if(sf&&!f.dataset.frT)sf.value=fq==="daily"||perWeek||perMonth?today():f.dataset.fr||sf.value;   /* every day starts today unless you pick another date */
  if(!slMore)f.querySelectorAll(".mo").forEach(l=>l.hidden=!(once&&l.classList.contains("st")));else f.querySelectorAll("label.mo:not(.du)").forEach(l=>l.hidden=false)}
document.addEventListener("change",e=>{const f=e.target.closest&&e.target.closest("#slotForm");if(f&&e.target.id==="slF")f.dataset.frT="1";if(f&&/^(slFq|slK|slU)$/.test(e.target.id)){const er=f.querySelector("#slErr");if(er)er.hidden=true;slotFormSync(f);if(e.target.id==="slK"&&e.target.value==="dur"&&typeof touchUI==="function"&&!touchUI()){const i=f.querySelector("#slH");i&&i.focus()}}});
/* how often first, then how much: "Every day · 8h", "Every week · 8h", "Every Tue · 8h" */
const slAmt=sl=>sl.dur?fmtH(sl.dur):slRange(sl.start,sl.end);
const slFreq=(sl,full)=>sl.once?(full?"One time":"Once"):isMo(sl)?"Every month":isWk(sl)?"Every week":sl.grp?"Every day":"Every "+(full?DAYSF:DAYS)[sl.day];
const slLabel=sl=>sl.chal?`Challenge · ${esc(sl.name)}`:sl.dur?`${slFreq(sl)} · ${fmtH(sl.dur)}`:slRange(sl.start,sl.end);
/* phone columns: start over end, e.g. "6a" / "7:30a"; or "1h" for an hours goal */
const tinyLab=sl=>{if(sl.chal)return "Chal.";if(sl.dur&&!sl.start)return fmtH(sl.dur);const t=x=>{if(!x)return "";let[h,m]=x.split(":").map(Number);const ap=h>=12?"p":"a";h=h%12||12;return h+(m?":"+String(m).padStart(2,"0"):"")+ap};return `<span>${t(sl.start)}</span>${sl.end?`<span class="tt-e">${t(sl.end)}</span>`:""}`};
const slLabelS=sl=>sl.chal?"Challenge":sl.dur?`${sl.once?"Once":isMo(sl)?"Monthly":isWk(sl)?"Weekly":sl.grp?"Daily":DAYS[sl.day]}\u202f·\u202f${fmtH(sl.dur)}`:slShort(sl.start,sl.end);
const slShort=(a,b)=>`${fmtTime(a).replace(/\s+/,"\u202f")}–${fmtTime(b).replace(/\s+/,"\u202f")}`;
const slRange=(a,b)=>{const A=fmtTime(a),B=fmtTime(b),mA=A.match(/^(.*?)\s*([AP]\.?M\.?)$/i),mB=B.match(/^(.*?)\s*([AP]\.?M\.?)$/i);return mA&&mB&&mA[2]===mB[2]?`<span class="nw">${mA[1]}–</span><wbr><span class="nw">${B}</span>`:`<span class="nw">${A} –</span><wbr> <span class="nw">${B}</span>`};
function schedView(d,p){
  wkOff=0;
  const lay=((data.profile||{}).schedView)||"cols"; /* Rows/Columns on the panel and in the window; columns by default */
  const mon=monday(wkOff),slots=slotsOf(p).slice().sort((a,b)=>a.day-b.day||((a.start||"99")<(b.start||"99")?-1:1));
  const end=new Date(mon);end.setDate(end.getDate()+6);
  let planned=0,doneM=0,doneN=0,missN=0;
  const narrow=false;   /* the add form always opens inside the day you tapped */
  const cols=WKO.map(i=>{const dn=DAYS[i];const dt=new Date(mon);dt.setDate(dt.getDate()+wkD(i));const ds=ymd(dt),fut=ds>today();
    const ss=slots.filter(sl=>!isWk(sl)&&sl.day===i&&(sl.once?sl.once===ds:!(sl.until&&ds>sl.until))).map(sl=>{const st=slotState(d,p,sl,ds),t=slotTimes(sl,ds);
      if(st!=="none"){planned+=slotMins(sl)}
      if(st==="done"||st==="donelocked"){doneM+=slotMins(sl);doneN++}else if(sl.dur&&st!=="none")doneM+=Math.min(dayLogged(d,p,sl,ds),sl.dur);
      if(st==="missed")missN++;
      const can=st==="open"||st==="done";
      const msg={done:`✓ Done · undo until ${clock(t.close)}`,donelocked:"✓ Done",open:`Log now · until ${clock(t.close)}`,upcoming:ds===today()?`Opens ${clock(t.open)}`:sl.once?"One time":"Coming up",missed:"✗ Missed",none:sl.from&&ds<sl.from?`Starts ${fmtDate(sl.from)}`:"Not scheduled yet"}[st];
      return `<div class="slot st-${st}" title="${esc(msg)}"><button class="slot-main${selSlot&&selSlot.id===sl.id&&selSlot.ds===ds?" sel":""}" data-selslot="${sl.id}:${ds}" aria-expanded="${!!(selSlot&&selSlot.id===sl.id&&selSlot.ds===ds)}" aria-label="${sl.chal?"Daily challenge, any time that day":sl.dur?fmtH(sl.dur)+" at any time":fmtTime(sl.start)+" to "+fmtTime(sl.end)}. ${esc(msg)}. Tap for details"><b class="t-full">${slLabel(sl)}</b><b class="t-short">${slLabelS(sl)}</b><b class="t-tiny">${tinyLab(sl)}</b>${sl.dur&&st!=="none"?(lg=>lg>0?`<span class="sl-pg" title="${fmtH(lg)} of ${fmtH(sl.dur)}"><i style="width:${Math.min(100,lg/sl.dur*100).toFixed(0)}%"></i></span><small class="sl-pt">${fmtH(lg)} of ${fmtH(sl.dur)}</small>`:"")(dayLogged(d,p,sl,ds)):""}</button></div>`}).join("");
    const wk1=ymd(mon),wq=slots.filter(isWk).map(sl=>{const st=slotState(d,p,sl,wk1);if(st==="none")return "";const on=selSlot&&selSlot.id===sl.id;return `<div class="slot st-${st} wkslot"><button class="slot-main${on?" sel":""}" data-selslot="${sl.id}:${wk1}" aria-label="${fmtH(sl.dur)} this ${pw(sl)}. Tap for details"><b class="t-full">${slLabel(sl)}</b><b class="t-short">${slLabelS(sl)}</b><b class="t-tiny">${tinyLab(sl)}</b></button></div>`}).join("");
    return `<div class="wday${ds===today()?" now":""}${ss||wq?"":" free"}"><div class="wdh" data-swin role="button" tabindex="0" title="Open the schedule in a window">${dn}<small>${dt.getDate()}</small></div>${wq}${ss||(wq?"":addDay===i&&!narrow?"":`<div class="wnone">Nothing scheduled</div>`)}${addDay===i&&!narrow?dayForm(i,ds):`<button class="dayadd${addDay===i?" on":""}" data-addday="${i}" aria-label="Add a time slot on ${dn}" title="Add a time slot on ${dn}">+</button>`}</div>`});
  const wk0=ymd(mon),wkRow=(()=>{const q=slots.filter(isWk).map(sl=>{const st=slotState(d,p,sl,wk0);if(st==="none")return "";const lg=wkLogged(d,p,sl,wk0),on=selSlot&&selSlot.id===sl.id;planned+=sl.dur;doneM+=Math.min(lg,sl.dur);if(st==="done"||st==="donelocked")doneN++;
      return `<button class="wkq st-${st}${on?" sel":""}" data-selslot="${sl.id}:${wk0}" aria-expanded="${!!on}" aria-label="${fmtH(sl.dur)} this ${pw(sl)}, ${fmtH(lg)} logged. Tap for details"><b>${slFreq(sl)} · ${fmtH(sl.dur)}</b><span class="wkq-bar"><i style="width:${Math.min(100,lg/sl.dur*100).toFixed(1)}%"></i></span><small>${lg>=sl.dur?"✓ Done":fmtH(lg)+" logged · "+fmtH(sl.dur-lg)+" to go"}</small></button>`}).join("");return q?`<div class="wkqs">${q}</div>`:`<div class="wkqs empty">${slots.length||addDay!=null?"":`<p class="note">No time slots yet. Tap + under a day to add one.</p>`}</div>`/* v1530: the bar row is always there, so the schedule is the same height for every passion */})();   /* progress only: every input lives inside the days */
  const label=wkOff===0?"This week":wkOff===-1?"Last week":wkOff===1?"Next week":`${fmtDate(ymd(mon))} – ${fmtDate(ymd(end))}`;
  return `<div class="wknav"><b>This week</b><small>${fmtDate(ymd(mon))} – ${fmtDate(ymd(end))}</small>
     <span class="seg2" role="group" aria-label="Layout"><button data-slay="rows" aria-pressed="${lay==="rows"}" title="Rows" aria-label="Rows"><svg class="sl-i" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg><span class="sl-t">Rows</span></button><button data-slay="cols" aria-pressed="${lay==="cols"}" title="Columns" aria-label="Columns"><svg class="sl-i" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 4v16M12 4v16M18 4v16"/></svg><span class="sl-t">Columns</span></button></span>
     <span class="wsum">${slots.length?`${doneN} done${missN?` · <b class="miss">${missN} missed</b>`:""}<span class="wsum-h"> · ${fmtH(doneM)} of ${fmtH(planned)}</span>`:"No time slots yet"}</span></div>
   <div class="week${lay==="rows"?" rows":""}">${cols.join("")}</div>${wkRow/* v1530: weekly goal progress sits below the weekly schedule as a slim bar */}${addDay!=null&&addDay!=="wk"&&narrow?(()=>{const dt=new Date(mon);dt.setDate(dt.getDate()+addDay);return dayForm(addDay,ymd(dt),true)})():""}
   ${(()=>{const _h=slotDetail(d,p)+(()=>{const sl=(p.slots||[]).find(x=>x.id===editSlot);if(!sl)return "";if(isWk(sl))return `<form class="slotform editform" id="slotEditForm"><div class="ef-title">Edit ${pw(sl)}ly goal</div><label>Hours per ${pw(sl)} (h:mm)<input id="seH" inputmode="numeric" maxlength="5" autocomplete="off" value="${String(Math.floor(sl.dur/60)).padStart(2,"0")+":"+String(sl.dur%60).padStart(2,"0")}"></label><label>Ends<input id="seU" type="date" value="${sl.until||""}" min="${today()}"></label><div class="ef-btns"><button class="btn">Save</button><button type="button" class="mv" data-editslot="${sl.id}">Cancel</button></div><p class="note" style="grid-column:1/-1;margin:0">The new amount applies to this ${pw(sl)} and every ${pw(sl)} after. Leave Ends empty to keep it going.</p></form>`;const fr=sl.once||((sl.from&&sl.from>today())?sl.from:today());
     return `<form class="slotform editform" id="slotEditForm"><div class="ef-title">Edit time slot</div>
     <label>Repeats<select id="seR"><option value="weekly" ${sl.once?"":"selected"}>Every week</option><option value="once" ${sl.once?"selected":""}>Just once</option></select></label>
     <label>Day<select id="seD">${DAYS.map((x,i)=>`<option value="${i}" ${i===sl.day?"selected":""}>${x}</option>`).join("")}</select></label>
     <label>Starting<input id="seF" type="date" value="${fr<today()?today():fr}" min="${today()}"></label>
     <label>Type<select id="seK"><option value="times" ${sl.dur?"":"selected"}>Set time</option><option value="dur" ${sl.dur?"selected":""}>Hours goal</option></select></label>
     <label class="kt" ${sl.dur?"hidden":""}>From<input id="seS" type="time" value="${sl.start||"18:00"}"></label><label class="kt" ${sl.dur?"hidden":""}>To<input id="seE" type="time" value="${sl.end||"19:00"}"></label>
     <label class="kd" ${sl.dur?"":"hidden"}>How long (h:mm)<input id="seH" inputmode="numeric" placeholder="01:00" maxlength="5" autocomplete="off" value="${sl.dur?String(Math.floor(sl.dur/60)).padStart(2,"0")+":"+String(sl.dur%60).padStart(2,"0"):""}"></label>
     <div class="ef-btns"><button class="btn">Save</button><button type="button" class="mv" data-editslot="${sl.id}">Cancel</button></div>
     <p class="note" style="grid-column:1/-1;margin:0">Changes apply from the starting date on. Past sessions stay as they were.</p></form>`})();return schedInWin||!_h.trim()?_h:`<div class="sdwin" data-sdbg><div class="panel pdetail sdwin-p" role="dialog" aria-modal="true" aria-label="Time slot">${_h}</div></div>`})()}
   ${slots.length?`<div class="slotbar"><button class="addslot ghost${manSlots?" on":""}" data-manslots>${manSlots?"Done editing":"Edit or remove slots"}</button></div>`:""}
   ${manSlots&&slots.length?`<div class="slotlist">${(()=>{const seen=new Set();return slots.filter(sl=>{if(!sl.grp)return true;if(seen.has(sl.grp))return false;seen.add(sl.grp);return true}).map(sl=>sl.grp&&slots.filter(q=>q.grp===sl.grp).length>1?`<div class="sli"><b>Every day</b><span>${slAmt(sl)}</span><small>All 7 days${(sl.from&&sl.from>today()?" · from "+fmtDate(sl.from):"")+(sl.until?" · until "+fmtDate(sl.until):"")}</small><span></span><button class="mv danger slot-x" data-delgrp="${sl.grp}">Remove</button></div>`:`<div class="sli${editSlot===sl.id?" on":""}"><b>${sl.once?fmtDate(sl.once):isMo(sl)?"Month":isWk(sl)?"Week":DAYS[sl.day]}</b><span>${slAmt(sl)}</span><small>${sl.once?"One time":isMo(sl)?"Every month":"Every week"}${(sl.from&&sl.from>today()?" · from "+fmtDate(sl.from):"")+(sl.until?" · until "+fmtDate(sl.until):"")}</small><button class="mv" data-editslot="${sl.id}">${editSlot===sl.id?"Cancel":"Edit"}</button><button class="mv danger slot-x" data-delslot="${sl.id}">Remove</button></div>`).join("")})()}</div>`:""}
   <details class="howlog"><summary>How logging works</summary><p>Log a slot from 10 minutes before it starts until 1 hour after it ends. If it isn't logged by then, it counts as missed. Logged slots add their time to your total hours and the time log.</p></details>`;
}
function logView(d,p){
  const all=d.sessions.filter(s=>s.pid===p.id);
  const up=byDate(all.filter(s=>s.planned)),hist=byDate(all.filter(s=>!s.planned)).reverse();
  const doneM=hist.reduce((a,s)=>a+(+s.mins||0),0),upM=up.reduce((a,s)=>a+(+s.mins||0),0);
  const mth=hist.filter(s=>s.d.slice(0,7)===today().slice(0,7)).reduce((a,s)=>a+(+s.mins||0),0);
  const sc=schedStats(d,p),missed=[...sc.occ.filter(o=>o.st==="missed").map(o=>({missed:true,d:o.ds,time:o.sl.start||"",mins:slotMins(o.sl),why:"Missed · weekly schedule"})),...(p.tasks||[]).filter(t=>["overdue","late"].includes(taskState(t))).map(t=>({missed:true,d:ymd(new Date(t.due)),time:hmOf(t.due),mins:Math.round(taskMs(t)/6e4),why:"Missed deadline · "+t.title}))];
  const histAll=[...hist,...missed].sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:((b.time||"")<(a.time||"")?-1:1));
  const mrow=s=>`<div class="r" style="--c:var(--red)"><span class="dot"></span><div class="m"><div>${fmtDate(s.d)}${s.time?" · "+fmtTime(s.time):""}</div><small class="miss">${esc(s.why)}</small></div><div class="v miss">${fmtH(s.mins)}</div></div>`;
  const row=(s,upc)=>`<div class="r" style="--c:var(--amber)"><span class="dot"></span><div class="m"><div>${fmtDate(s.d)}${s.time?" · "+fmtTime(s.time):""}</div><small>${s.note?esc(s.note):s.slotId?"From weekly schedule":upc?"Planned":"Logged"}</small></div><div class="v">${fmtH(s.mins)}</div>${upc?`<button class="mv" data-donesess="${s.id}">Mark done</button>`:""}<button class="x" data-del="sessions:${s.id}" aria-label="Delete">×</button></div>`;
  return `<div class="lstats"><div><b>${fmtH(doneM)}</b><small>Total committed</small></div><div><b>${fmtH(mth)}</b><small>This month</small></div><div><b>${hist.length}</b><small>Sessions done</small></div><div><b class="${missed.length?"miss":""}">${missed.length}</b><small>Missed</small></div><div><b>${fmtH(upM)}</b><small>Planned ahead</small></div></div>
   <div class="logcols">
    <div><div class="ph"><span>Coming up</span><i>${up.length}</i></div><div class="rows">${up.length?up.map(s=>row(s,true)).join(""):`<div class="empty" style="padding:16px">No planned sessions</div>`}</div>
      <div class="ph" style="margin-top:18px"><span>History</span><i>${histAll.length}</i></div><div class="rows">${histAll.length?histAll.slice(0,40).map(s=>s.missed?mrow(s):row(s,false)).join(""):`<div class="empty" style="padding:16px">Nothing logged yet</div>`}</div></div>
    <form class="f addform" id="sessForm"><div class="ph" style="margin-bottom:0"><span>Add time</span><i>Past or future</i></div>
      <div class="f2"><label>Date<input id="ssD" type="date" value="${today()}" required></label><label>Start time<input id="ssT" type="time"></label></div>
      <div class="f2"><label>Hours<input id="ssH" type="number" inputmode="numeric" min="0" value="1"></label><label>Minutes<input id="ssM" type="number" inputmode="numeric" min="0" max="59" value="0"></label></div>
      <label>Note<input id="ssN" placeholder="Optional, e.g. worked on the bridge section" autocomplete="off"></label>
      <button class="btn">Add to log</button><small class="note" style="margin:0">Future dates are saved as planned.</small></form>
   </div>`;
}
function commitPanel(d,P,wk){
  const W={Priority:3,Moderate:2,Bonus:1};let sw=0,ss=0,done=0,missed=0;
  const lv={Priority:[0,0],Moderate:[0,0],Bonus:[0,0]};
  P.forEach(p=>{const sc0=schedStats(d,p),tk=taskStats(p),dn=sc0.done+tk.done,ms=sc0.missed+tk.missed;done+=dn;missed+=ms;
    const gm=(p.goal||0)*60,tot=d.sessions.filter(s=>s.pid===p.id&&!s.planned).reduce((a,s)=>a+(+s.mins||0),0);
    const pct=dn+ms>0?dn/(dn+ms):(gm?tot/gm:null);if(pct==null)return;
    const w=W[p.lvl]||2,v=Math.min(pct,1);sw+=w;ss+=w*v;if(lv[p.lvl]){lv[p.lvl][0]+=v;lv[p.lvl][1]++}});
  /* v1474: the score is the plain average of every passion's progress (its donut). Passions with no challenge/checklist tasks aren't counted.
     (was: scheduled sessions and tasks on time ÷ on time + missed, weighted Priority 3×, Moderate 2×, Bonus 1× — score=sw?Math.round(ss/sw*100):null) */
  const PP=P.map(p=>({p,v:passDonut(p)})).filter(x=>x.v!=null),score=PP.length?Math.round(PP.reduce((a,x)=>a+x.v,0)/PP.length):null,nC=P.length-PP.length;
  const wkM=d.sessions.filter(s=>!s.planned&&weekKey(s.d)===wk).reduce((a,s)=>a+(+s.mins||0),0),stk=streak(d);
  const [lab,col]=score==null?["No score yet","var(--muted)"]:[score>75?"Locked in":score>50?"Keep going":score>25?"Slipping":"Off track",pcCol(score)]/* same colour bands as the passions */;
  const r=44,C=2*Math.PI*r,f=score==null?0:score/100;
  const ring=`<svg class="cs-ring" data-akg="cs" data-akz data-akd="600" viewBox="0 0 110 110" aria-hidden="true"><circle cx="55" cy="55" r="${r}" fill="none" stroke="rgba(76,170,255,.15)" stroke-width="10"/>${f>0?`<circle cx="55" cy="55" r="${r}" fill="none" stroke="${col}" stroke-width="10" stroke-linecap="round" data-ak="cs:ring" stroke-dasharray="${(f*C).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 55 55)" style="filter:drop-shadow(0 0 6px ${col})"/>`:""}<text x="55" y="${score==null?60:56.5}" text-anchor="middle" font-family="Inter,sans-serif" font-weight="600" font-size="${score==null?16:19}" fill="#e6eeff" data-akn="cs:n">${score==null?"–":score+"%"}</text>${score==null?"":`<text x="55" y="75" text-anchor="middle" font-family="Inter,sans-serif" font-size="10" fill="#9aaad6">score</text>`}</svg>`;
  const lvl=""/* was: Priority / Moderate / Bonus chips */;
  const bars=PP.length?`<div class="cs-pbars" style="display:grid;gap:8px;margin:14px 0 4px;padding-top:12px;border-top:1px solid rgba(255,255,255,.08)">${PP.map(x=>`<div style="display:grid;grid-template-columns:minmax(80px,140px) 1fr 46px;gap:12px;align-items:center;font-size:14px"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.p.name)}</span><span style="height:7px;border-radius:99px;background:rgba(255,255,255,.08);overflow:hidden"><i style="display:block;height:100%;width:${Math.min(x.v,100)}%;border-radius:99px;background:${pcCol(x.v)}"></i></span><b style="text-align:right;color:${pcCol(x.v)}">${x.v}%</b></div>`).join("")}${nC?`<div style="font-size:12.5px;color:var(--muted)">${nC} passion${nC>1?"s":""} with no challenge or checklist tasks — not counted</div>`:""}</div>`:"";
  return `<div class="panel cs"><div class="cs-main">${ring}<div class="cs-txt"><small>Commitment score</small><b style="color:${col}">${lab}</b>
    <p>${score==null?"Give a passion a task with a challenge or checklist to start scoring.":"Average of your passions' progress. Passions with no challenge or checklist tasks aren't counted."}</p>${lvl?`<div class="cs-lvs">${lvl}</div>`:""}</div></div>${bars}
    <div class="cs-stats"><div><b style="color:#3ddc84">${done}</b><small>On time</small></div><div${missed?' data-missopen role="button" tabindex="0" class="ms-open" title="See what counts as missed"':""}><b class="${missed?"miss":""}">${missed}</b><small>Missed${missed?" · see why":""}</small></div><div><b>${fmtH(wkM)}</b><small>This week</small></div><div><b>${stk}<span>d</span></b><small>Streak</small></div></div></div>`;
}
function figurePanel(){const fit=figFit(),noGear=tab==="fuel"/* Nutrition: no customizing — the body is male/female from the sex already set for the calorie calculator */;return `<div class="panel holopanel"><div class="ph"><span>${fit?"Your body":"Your figure"}</span>${noGear?"":`<button class="addp gear avgear${(fit?fitEdit:avEdit)?" on":""}" ${fit?"data-fitedit":"data-avedit"} aria-expanded="${fit?fitEdit:avEdit}" aria-label="Customize" title="Customize"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg></button>`}</div>${holoView()}<div class="avfoot">${fit?(fitEdit&&!noGear?`<div class="fitsex seg2" role="group" aria-label="Body"><button data-fitsex="woman" aria-pressed="${fitBody()==="woman"}">Woman</button><button data-fitsex="man" aria-pressed="${fitBody()==="man"}">Man</button></div>`:""):avEdit?avEditor()+`<div class="av-actions"><button class="btn ghost" data-avcancel>Cancel</button><button class="btn" data-avsave>Save</button></div>`:""}</div></div>`}
/* Tasks & Projects next to My passions: the picked passion, or the first one when none is picked (using it picks that one) */
/* editing categories happens here, in the panel beside My passions (it used to take over My passions itself) */
function passCatPanel(d){const ALL=sortPass(d.passions||[]);const ed=catMgr&&catThemeOpen&&cats().some(x=>x.id===passCat)&&catDelArm!==passCat;
  return `<div class="panel pcatp"><div class="pcat-top">${catTabs(ALL)}${ed?`<span class="cm-btns pcat-btns"><button class="btn ghost" data-catcancelx>Cancel</button><button class="btn" data-catsave>Save</button></span>`:""}</div>${catManager(ALL)}</div>`}
/* progress summary for the selected passion: hours vs goal, task counts, each project, and where time goes by category */
function passSummary(d){const P=d.passions||[];if(!P.length)return "";const p=P.find(x=>x.id===selP)||sortPass(P)[0],wk=weekKey(today()),now=Date.now(),wkStart=+new Date(wk+"T00:00");
  const minsWk=q=>d.sessions.filter(s=>s.pid===q.id&&!s.planned&&weekKey(s.d)===wk).reduce((a,s)=>a+(+s.mins||0),0);
  const hm=m=>{m=Math.round(m);const h=Math.floor(m/60),r=m%60;return h?(r?h+"h "+r+"m":h+"h"):r+"m"};
  const wm=minsWk(p),gm=(p.goal||0)*60,pc=gm?Math.min(wm/gm,1):0,T=p.tasks||[];
  const nProg=T.filter(t=>!t.doneAt).length,nDone=T.filter(t=>t.doneAt&&t.doneAt>=wkStart).length,soon=T.filter(t=>!t.doneAt&&t.due&&t.due-now<3*864e5),late=soon.filter(t=>t.due<now).length;
  const PR=prjOrdered(d,p),leaves=PR.filter(x=>!kidsOf(x).length);
  const prow=x=>{const ids=treeIds(x),ts=T.filter(t=>ids.includes(t.proj)),dn=ts.filter(t=>t.doneAt).length,ms=ts.reduce((a,t)=>a+taskMs(t),0),par=x.parent&&PR.find(q=>q.id===x.parent);
    return `<div class="psm-pr"><div class="psm-prh"><span>${esc(prjChain(x).map(q=>q.title).join(" › "))}</span><small>${dn}/${ts.length} tasks · ${hm(ms/6e4)}</small></div><div class="psm-bar"><i style="width:${ts.length?dn/ts.length*100:0}%;background:#3ddc84"></i></div></div>`};
  const C=cats(),COL=["#ff6b8a","#5b8cff","#3ddc84","#ffb547","#a77bff","#2fd4d4"],byC=C.map((c,i)=>({n:c.name,c:catColor(c)||COL[i%COL.length],m:P.filter(q=>q.cat===c.id).reduce((a,q)=>a+minsWk(q),0)})),other=P.filter(q=>!q.cat||!C.some(c=>c.id===q.cat)).reduce((a,q)=>a+minsWk(q),0);
  if(other)byC.push({n:"Other",c:"#8a93a6",m:other});const allM=byC.reduce((a,x)=>a+x.m,0);
  /* the plan: weekly goal hours per category, to set against what was actually logged */
  /* the plan = the time you set aside this week: your schedule's slots (each slot's length on the days it falls this week,
     plus weekly / monthly amounts) — or the passion's weekly hours goal if that's bigger */
  const planM=q=>{let m=0;if(modesOf(q).includes("schedule"))(q.slots||[]).forEach(sl=>{
      if(isMo(sl)){if(slotState(d,q,sl,wk)!=="none")m+=(+sl.dur||0)/4.35;return}
      if(isWk(sl)){if(slotState(d,q,sl,wk)!=="none")m+=+sl.dur||0;return}
      for(let i=0;i<7;i++){const x=new Date(wk+"T12:00");x.setDate(x.getDate()+i);const ds=ymd(x);if(dow(ds)!==sl.day||slotState(d,q,sl,ds)==="none")continue;
        if(sl.dur)m+=+sl.dur;else{const a=toMin(sl.start),b=toMin(sl.end);m+=b>a?b-a:60}}});
    return Math.max(m,(+q.goal||0)*60)};
  const inC=x=>{const c=C.find(q=>q.name===x.n);return c?P.filter(q=>q.cat===c.id):P.filter(q=>!q.cat||!C.some(k=>k.id===q.cat))};
  byC.forEach(x=>{x.g=inC(x).reduce((a,q)=>a+planM(q),0)});
  if(!other){const og=P.filter(q=>!q.cat||!C.some(k=>k.id===q.cat)).reduce((a,q)=>a+planM(q),0);if(og)byC.push({n:"Other",c:"#8a93a6",m:0,g:og})}
  const allG=byC.reduce((a,x)=>a+(x.g||0),0);
  const split=(k,tot)=>`<div class="psm-split">${byC.filter(x=>x[k]).map(x=>`<i style="width:${x[k]/tot*100}%;background:${x.c}"></i>`).join("")}</div>`;
  const key=(k,tot)=>`<div class="psm-key">${byC.filter(x=>x[k]).map(x=>`<span><b style="color:${x.c}">●</b> ${esc(x.n)} ${Math.round(x[k]/tot*100)}% <em>${hm(x[k])}${k==="g"?` · ${inC(x).filter(q=>planM(q)).map(q=>esc(q.name)).join(", ")}`:""}${k==="m"?` · ${P.filter(q=>(C.find(c=>c.name===x.n)?q.cat===C.find(c=>c.name===x.n).id:(!q.cat||!C.some(c=>c.id===q.cat)))&&minsWk(q)).map(q=>esc(q.name)).join(", ")}`:""}</em></span>`).join("")}</div>`;
  const R=50,CIRC=2*Math.PI*R;
  /* progress content (ring, counts, projects) now lives at the top of the passion's tasks panel — see passProg */
  window.__passProg=`<div class="ptp-prog"><div class="psm-top"><div class="psm-ring" data-akg="psm" data-akz data-akd="600">${typeof passRingImg==="function"?passRingImg(p):""}<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="${R}" fill="none" stroke="rgba(var(--lr),.1)" stroke-width="11"/>${(()=>{const dp=passDonut(p),f=dp==null?0:Math.min(dp,100)/100,col=dp==null?"var(--cyan)":pcCol(dp);/* v1462: the passion's task progress — the same donut as next to it in the passions list (was: this week's hours ÷ weekly goal) */return `<circle cx="60" cy="60" r="${R}" fill="none" stroke="${col}" data-ak="psm:${p.id}" stroke-width="11" stroke-linecap="round" stroke-dasharray="${(f*CIRC).toFixed(1)} ${CIRC.toFixed(1)}" transform="rotate(-90 60 60)"/></svg><div><b data-akn="psm:${p.id}:n">${dp==null?"–":dp+"%"}</b><small>${dp==null?"no tasks yet":"tasks done"}</small></div></div>`})()}
      <div class="psm-n">${""/* v1462: the "Tasks done" card moved into the donut */}${""/* v1537: three new cards on the top row — contents to be decided */}${typeof passCards==="function"?passCards(p):'<div class="psm-new"></div><div class="psm-new"></div><div class="psm-new"></div>'}<div><b>${nProg}</b><small>In progress</small></div><div><b style="color:#3ddc84">${nDone}</b><small>Done this week</small></div><div><b style="color:${late?"var(--red)":"#ffb547"}">${soon.length}</b><small>${late?"Due / overdue":"Due in 3 days"}</small></div></div></div>
    </div>`;   /* per-project bars now live on each folder in the tree */
  /* the panel: a month calendar for this passion — each day a donut of planned sessions done; on top, where this week's planned time goes (donut) and this week's hours (bar) */
  const T0=today(),base=new Date(T0+"T12:00");base.setDate(1);base.setMonth(base.getMonth()+pcalOff);const Y=base.getFullYear(),Mo=base.getMonth(),nD=new Date(Y,Mo+1,0).getDate(),lead=new Date(Y,Mo,1).getDay();
  const dayCnt=ds=>{let pl=0,dn=0,miss=0;(modesOf(p).includes("schedule")?slotsOf(p):chalSlots(p)).forEach(sl=>{if(isWk(sl))return;if(sl.once?sl.once!==ds:dow(ds)!==sl.day)return;const st=slotState(d,p,sl,ds);if(st==="none")return;pl++;if(st==="done"||st==="donelocked")dn++;else if(st==="missed")miss++});return {pl,dn,miss}};
  const dn=(c,ds)=>{if(!c.pl)return "";const r=15,C2=2*Math.PI*r,f=c.dn/c.pl,pcp=Math.round(f*100),col=c.dn===c.pl?"#3ddc84":c.dn?pcCol(pcp)/* v1565: part-done day = its % in the usual colour bands */:(c.miss&&ds<T0?"var(--red)":"var(--cyan)");return `<span class="pc-dn"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="${r}" fill="none" stroke="rgba(var(--lr),.12)" stroke-width="5"/>${c.dn?`<circle cx="20" cy="20" r="${r}" fill="none" stroke="${col}" stroke-width="5" data-ak="pc:${ds}" stroke-dasharray="${(f*C2).toFixed(2)} ${C2.toFixed(2)}" transform="rotate(-90 20 20)"/>`:(ds<T0&&c.miss?`<circle cx="20" cy="20" r="${r}" fill="none" stroke="var(--red)" stroke-opacity=".55" stroke-width="5"/>`:"")}</svg><b>${c.dn===c.pl?'<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#3ddc84" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 12.5l4 4 8-9"/></svg>':c.dn?pcp+"%":c.dn+"/"+c.pl}</b></span>`};
  let cells="";for(let k=0;k<lead;k++)cells+=`<i class="pc-c pc-x"></i>`;for(let n=1;n<=nD;n++){const ds=ymd(new Date(Y,Mo,n,12));cells+=`<div class="pc-c${ds===T0?" now":""}${ds>T0?" fut":""}"><em>${n}</em>${dn(dayCnt(ds),ds)}</div>`}
  const gTot=allG,C3=2*Math.PI*30;let acc=0;const pd=gTot?byC.filter(x=>x.g).map(x=>{const f=x.g/gTot,sg=`<circle cx="40" cy="40" r="30" fill="none" stroke="${x.c}" stroke-width="12" stroke-dasharray="${(f*C3).toFixed(2)} ${C3.toFixed(2)}" stroke-dashoffset="${(-acc*C3).toFixed(2)}" transform="rotate(-90 40 40)"><title>${esc(x.n)} ${Math.round(f*100)}%</title></circle>`;acc+=f;return sg}).join(""):"";
  const MN=base.toLocaleDateString("en-US",{month:"long",year:"numeric"});
  /* Passions list panel donut: under All, where this week's planned time goes by category; with a category tab picked, by the passions in it. Scrollable list beside it */
  {const PAL=["#ff6b8a","#5b8cff","#3ddc84","#ffb547","#a77bff","#2fd4d4","#ff8a4c","#c9d34a"];const cSel=(typeof passCat!=="undefined"&&passCat!=="all")?C.find(c=>c.id===passCat):null;
   const rows=(cSel?P.filter(q=>q.cat===cSel.id):P).map((q,i)=>({n:q.name,c:PAL[i%PAL.length],g:planM(q)}));/* v1207: the donut lists every passion (was: categories), the list scrolls */const RT=rows.filter(x=>x.g).sort((a,b)=>b.g-a.g),tot=RT.reduce((a,x)=>a+x.g,0),C4=2*Math.PI*30;let ac=0;
   const segs=RT.map(x=>{const f=x.g/tot,sg=`<circle cx="40" cy="40" r="30" fill="none" stroke="${x.c}" data-ak="pm:${esc(x.n)}" stroke-width="12" stroke-dasharray="${(f*C4).toFixed(2)} ${C4.toFixed(2)}" stroke-dashoffset="${(-ac*C4).toFixed(2)}" transform="rotate(-90 40 40)"/>`;ac+=f;return sg}).join("");
   window.__passPlan=`<div class="pm-plan"><div class="pc-pl" data-akg="pm" data-akz data-akd="600"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="30" fill="none" stroke="rgba(var(--lr),.12)" stroke-width="12"/>${segs}</svg><div><b${tot%60?' class="hm2"':""}>${tot?hm(tot):"0h"}</b><small>planned</small></div></div><ul class="pm-pl">${RT.length?RT.map(x=>`<li><i style="background:${x.c}"></i><span>${esc(x.n)}</span><em>${Math.round(x.g/tot*100)}%</em><b>${hm(x.g)}</b></li>`).join(""):`<li class="none">Nothing planned this week</li>`}</ul></div>`}
  return `<div class="panel psum pcal" data-akg="pc" data-akz data-akd="600"><div class="psm-band pc-top"><div class="pc-hr"><div class="pc-hr-h"><b>${esc(p.name)}</b><span>${hm(wm)}${gm?` <i>of ${p.goal}h this week</i>`:` <i>this week</i>`}</span></div><div class="pc-bar"><i style="width:${(gm?pc:(wm?1:0))*100}%"></i></div></div></div>
    <div class="pc-nav"><button type="button" data-pcal="-1" aria-label="Previous month">‹</button><b>${MN}</b><button type="button" data-pcal="1" aria-label="Next month">›</button></div>
    <div class="pc-grid">${["Su","Mo","Tu","We","Th","Fr","Sa"].map(x=>`<span class="pc-w">${x}</span>`).join("")}${cells}</div>
  </div>`}
let pcalOff=0;document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-pcal]");if(!b)return;pcalOff+=+b.dataset.pcal;render()});
/* v1505: the passion picture's bottom edge lines up exactly with the bottom of the name / donut / stats block beside it (measured on each device, kept in step when the screen size changes) */
function ppFit(){const P=document.querySelector(".panel.ptp2");if(!P)return;const hd=P.querySelector(".ptp-head"),pc=P.querySelector(".ptp-pic");/* v1520: no measuring any more - the picture is a fixed square in CSS (236px, same as the Dancing block), so clear any old measured sizes */if(pc)pc.style.removeProperty("height");if(hd)hd.style.removeProperty("min-height")}
[300,1000,2500].forEach(ms=>setTimeout(()=>{try{ppFit()}catch(_){}},ms));if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{try{ppFit()}catch(_){}});
{const _r=render;render=function(){const x=_r.apply(this,arguments);try{ppFit()}catch(_){}return x}}
addEventListener("resize",()=>{try{ppFit()}catch(_){}});
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-ppic]");if(!b)return;e.preventDefault();e.stopPropagation();if(window.passPickPic)passPickPic(b.dataset.ppic)},true);
function passTP(d){const P=d.passions||[];if(!P.length)return "";const cur=P.find(x=>x.id===selP);
  /* the passion's name on top of the panel (shown on phones) */
  const nm=p=>`<div class="ptp-name"><b>${esc(p.name)}</b>${p.lvl?`<span class="plvl" data-lvl="${esc(p.lvl)}">${esc(p.lvl)}</span>`:""}</div>`;
  const PJ=p=>{try{if(!p||!window.projView2||!projOf(d,p).length)return "";const h=projView2(d,p),i=h.indexOf('<div class="pj2-rt">');return i<0?"":`<div class="ptp-pj"><div class="pj2 solo">${h.slice(i,h.length-6)}</div></div>`}catch(_){return ""}};   /* old Projects tab content (folder progress, sub-projects, next tasks) under the donut */
  const PG=p=>(window.__passProg||"");   /* folder block removed - the tree shows progress; + menu handles add/rename/delete */
  /* v1504 (iPad / computer): the passion's picture sits on top of the projects (with New task / New project under it), and the name, donut and stats sit on top of the task panel */
  /* v1699: the progress bar + four-stat strip, shared by the iPad and phone layouts */
  const strip=q=>{try{const t=document.createElement("div");t.innerHTML=PG(q);const n=t.querySelector(".psm-n");if(!n)return "";[...n.children].forEach(c=>{if(/Total time|Due in/i.test(c.textContent))c.remove()});
      /* v1681: "Going for" now shows the date the passion started; the day count stays */
      [...n.children].forEach(c=>{const lb=c.querySelector("small");if(!lb||!/Going for/i.test(lb.textContent))return;let st=null;try{st=q.created||passFirstAt(q)}catch(_){}if(!st)return;
        if(q.created){const dd=Math.max(0,Math.floor((Date.now()-q.created)/864e5)),v=c.querySelector("b");if(v)v.textContent=dd+(dd===1?" day":" days")}
        lb.textContent=new Date(st).toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"})});
      /* v1681: totals for the passion, counted over every task (projects are just folders of tasks).
         Completed = nothing left to do: marked done, or its challenge is over and its checklist is all ticked (same rule as the check mark).
         Active = has had progress and isn't completed. Challenges = every task that has or had a challenge. */
      {const T=q.tasks||[],had=t=>{try{return tkHadProg(t)}catch(_){return false}},fin=t=>{if(t.doneAt)return true;let SK=null,ck={n:0,d:0};try{SK=tkStreak(t)}catch(_){}try{ck=tkCk(t)}catch(_){}const has=!!SK||ck.n>0;return has&&(!SK||SK.over)&&(!ck.n||ck.d>=ck.n)};
       const nCh=T.filter(t=>t.streak).length,nDone=T.filter(t=>had(t)&&fin(t)).length,nAct=T.filter(t=>had(t)&&!fin(t)).length;
       const set=(re,label,val,col)=>{[...n.children].forEach(c=>{const lb=c.querySelector("small"),v=c.querySelector("b");if(lb&&re.test(lb.textContent)){lb.textContent=label;if(v){v.textContent=val;if(col)v.style.color=col}}})};
       set(/^Challenges/i,"Total Challenges",nCh,"#ffd60a");set(/^In progress/i,"Total Active",nAct,"#4cc3ff")/* same cyan as "● Active" in the passions list */;set(/Done this week/i,"Total Completed",nDone)}/* v1681: Total time and Due in 3 days removed from the strip */let dp=null;try{dp=passDonut(q)}catch(_){}const pc=dp==null?0:Math.max(0,Math.min(100,Math.round(dp))),col=dp==null?"var(--acc,#8b7cf6)":pcCol(pc);return '<div class="ptp-pbar"><div class="ptp-pbar-h"><small>Passion progress</small><b style="color:'+col+'">'+(dp==null?"–":pc+"%")+'</b></div><i class="ptp-pbar-t"><i style="width:'+pc+'%;background:'+col+'"></i></i></div>'+n.outerHTML}catch(e){console.error("passion stats",e);return ""}};
  /* v1699: + Task / + Project as icons under the section tabs, shared by the iPad and phone layouts */
  const moveAdds=(root,top)=>{try{const tb=root.querySelector(".pjsec-tabs");top=top||[...root.querySelectorAll(".tk2-top")].find(x=>x.querySelector(".tk2-org"));if(tb&&top){top.classList.add("ptp-adds");tb.after(top);
      /* v1682: icon-only buttons, right-aligned: a task with a plus, a folder with a plus */
      const sv=d=>'<svg viewBox="0.8 1.95 23 23" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
      const bT=top.querySelector("[data-tknew]"),bP=top.querySelector("[data-addprj]");
      if(bT){bT.innerHTML=sv('<rect x="2" y="5" width="13" height="12.5" rx="2.5"/><path d="M5.5 11.2l2.2 2.2 4-4.4"/><path d="M18.5 14v8M14.5 18h8"/>');bT.setAttribute("aria-label","New task");bT.title="New task"}
      if(bP){const cl=/Close/.test(bP.textContent);bP.innerHTML=cl?sv('<path d="M6 6l12 12M18 6L6 18"/>'):sv('<path d="M2 6.5A1.5 1.5 0 0 1 3.5 5H8l2 2h5.5A1.5 1.5 0 0 1 17 8.5V11"/><path d="M2 6.5V16a1.5 1.5 0 0 0 1.5 1.5H12"/><path d="M18.5 14v8M14.5 18h8"/>');bP.setAttribute("aria-label",cl?"Close new project":"New project");bP.title=cl?"Close":"New project"}}}catch(e){console.error("move add buttons",e)}};
  const lay=(h,q,top)=>{if(document.documentElement.classList.contains("phone")||h.indexOf('<div class="tk2-side">')<0||h.indexOf('<div class="tk2-body"><div class="tk2-list">')<0){/* v1699: phones get the same progress bar, four stats and icon buttons as the iPad */
      if(!document.documentElement.classList.contains("phone"))return h.replace('class="panel pdetail" style="margin-top:18px">','class="panel pdetail ptp"'+(top||"")+'>'+nm(q)+PG(q));
      /* v1702: the passion's picture on top, with its name over it, like the iPad */
      const pic=`<div class="ptp-pic${q.img?"":" none"}">${q.img?`<img src="${q.img}" alt="">`:`<button type="button" data-ppic="${q.id}"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-8 8"/></svg><span>Add picture</span></button>`}</div>`;
      const st=strip(q),T2=document.createElement("template");T2.innerHTML=h.replace('class="panel pdetail" style="margin-top:18px">','class="panel pdetail ptp ptp-phone"'+(top||"")+'><div class="ptp-phpic">'+pic+nm(q)+'</div>'+(st?'<div class="ptp-bars">'+st+'</div>':''));moveAdds(T2.content);
      return T2.innerHTML}
    const a=h.indexOf('<div class="tk2-top">'),b=a<0?-1:h.indexOf("</div></div>",a);const bt=a<0||b<0?"":h.slice(a,b+12);if(bt)h=h.slice(0,a)+h.slice(b+12);
    const pic=`<div class="ptp-pic${q.img?"":" none"}" style="overflow:hidden;box-sizing:border-box">${q.img?`<img src="${q.img}" alt="" style="display:block;width:100%;height:100%;object-fit:cover">`:`<button type="button" data-ppic="${q.id}"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-8 8"/></svg><span>Add picture</span></button>`}</div>`;
    /* v1524: Bootstrap layout. One row on top: the picture column (col-3) and the Dancing column (col-9) — a Bootstrap row makes both columns the same height, so they always end on one line. The projects and the task sit underneath in the same 3 : 9 split. */
    /* v1529: two Bootstrap columns, each holding two rows. Column 1 (col-3) = picture row + projects row, and it opens / closes as one. Column 2 (col-9) = Dancing row + task row. */
    h=h.replace('class="panel pdetail" style="margin-top:18px">','class="panel pdetail ptp ptp2 ptp3 bs"'+(top||"")+'>');
    const T=document.createElement("template");T.innerHTML=h;const body=T.content.querySelector(".tk2-body"),L=body&&body.querySelector(":scope>.tk2-list"),S=body&&body.querySelector(":scope>.tk2-side");
    if(!body||!L||!S)return h;
    body.classList.add("row","g-0");const c1=document.createElement("div"),c2=document.createElement("div");c1.className="col-3 ptp-c1";c2.className="col-9 ptp-c2";
    body.insertBefore(c1,L);body.insertBefore(c2,S);
    const cards=strip(q);/* v1675: the six stats sit as slim bars under the + Task / + Project / + Section buttons */
    c1.insertAdjacentHTML("beforeend",'<div class="row g-0 ptp-pcol">'+pic+'</div>');L.classList.add("row","g-0");if(bt||cards)L.insertAdjacentHTML("afterbegin",(bt||"")+(cards?'<div class="ptp-bars">'+cards+'</div>':''));
    /* v1682: + Task / + Project sit between the section tabs and the Projects list */
    {const bx=L.querySelector(".ptp-bars");moveAdds(L,bx&&bx.previousElementSibling&&bx.previousElementSibling.querySelector(".tk2-org")?bx.previousElementSibling:null)}c1.appendChild(L);
    c2.insertAdjacentHTML("beforeend",'<div class="row g-0 ptp-hcol"><div class="ptp-head">'+nm(q)+'</div></div>');/* v1673: the big tasks-done ring and the six cards beside it are gone; the name still moves onto the picture */S.classList.add("row","g-0");c2.appendChild(S);
    return T.innerHTML};
  if(cur)return lay(passDetail(d),cur);
  const f=sortPass(P)[0],keep=selP;selP=f.id;let h="",pg="";try{h=passDetail(d);pg=PG(f)}finally{selP=keep}
  window.__passProg=pg;return lay(h,f,` data-schedp="${f.id}"`)}
function vPass(){
  const d=D(),S=scoreAll(d),st=streak(d),wk=weekKey(today()),P=d.passions;
  const pn=id=>(P.find(p=>p.id===id)||{name:"Removed"}).name;
  const fk=(data.profile&&data.profile.figure)||"woman";
  /* 2×2 grid: figure | score + schedule on the first row (same height), My passions | (free spot) on the second.
     was: <div class="stack pleft">figure + My passions</div><div class="stack">theme + score/schedule</div> */
  /* v1525: the whole Passions page is laid out with Bootstrap rows and columns (css/bootstrap-grid.scoped.min.css) */
  return banner()+`<div class="passtop pgrid row g-3">
    <div class="col-12 col-md-auto pcol pcol-l"><div class="pg-cell pg-fig">${figurePanel()}</div><div class="stack pleft">${passList(d,P,wk)}</div>${addingP?`<button type="button" class="addp-fab is-ok${(()=>{const n=document.getElementById("pName");return n&&n.value.trim()?"":" is-hidden is-init"})()}" data-addok aria-label="Add this passion" title="Add"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>`:""}${addingP?`<button type="button" class="addp-fab is-cancel" data-addp aria-label="Cancel new passion" title="Cancel"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`:`<button type="button" class="addp-fab" data-addp aria-label="Add a passion" title="Add a passion"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>`}</div>
    <div class="col-12 col-md pcol pcol-r"><div class="pg-cell pg-right">${passThemePanel(d)}<div class="panel cs-combo">${commitPanel(d,P,wk).replace('<div class="panel cs">','<div class="cs">')}<div class="cs-split"></div>${passSched(d).replace('class="panel pdetail psched"','class="psched panel"')}</div></div>
    <div class="pg-cell pg-next">${catMgr?passCatPanel(d):passSummary(d)}</div></div>
  </div>
  <!-- panel 10 (tasks & projects) moved below, full width; was in .pg-next. New task was an inline panel under My passions (.tknewp) -->
  <div class="ptp-below row g-0"><div class="col-12">${passTP(d)}</div></div>
  ${(()=>{const cp=P.find(x=>x.id===selP);return tkNew&&!catMgr&&cp?`<div class="attv tknew-win" data-tknewbg role="dialog" aria-modal="true" aria-label="New task"><div class="tknew-box"><div class="tknew-h"><b>New task · ${esc(cp.name)}</b><button type="button" class="tknew-x" data-tknew aria-label="Close">×</button></div>${tkFormHtml(d,cp).replace(/<div class="ph tkn-h">[\s\S]*?<\/div>/,"")}</div></div>`:""})()}
  ${/* Tasks & Projects used to sit here, full width under everything: passDetail(d) */""}${schedWinHtml(d)}
`;
}
const WALLS=[
  {id:"alpine",name:"Alpine",src:"ramsau.jpg",pos:"42% 55%",shade:.1},
  {id:"serenity",name:"Serenity",src:"wp/serenity.jpg",pos:"62% 50%",shade:.32},
  {id:"snow",name:"Snow",src:"wp/snow.jpg",pos:"55% 45%",shade:.12},
  {id:"hyperspace",name:"Hyperspace",src:"wp/hyperspace.jpg",pos:"50% 50%",shade:.12},
  {id:"portal",name:"Portal",src:"wp/portal.jpg",pos:"50% 50%",shade:.12},
  {id:"liminal",name:"Liminal",src:"wp/liminal.jpg",pos:"50% 46%",shade:.12},
  {id:"royalgold",name:"Royal gold",src:"wp/royalgold.jpg",pos:"50% 50%",shade:.15},
  {id:"gilded",name:"Gilded",src:"wp/gilded.jpg",pos:"50% 50%",shade:.15},
  {id:"moonlit",name:"Moonlit",src:"wp/moonlit.jpg",pos:"62% 40%",shade:0},
  {id:"fire",name:"Fire",src:"wp/fire.jpg",pos:"50% 50%",shade:0},{id:"serpent",name:"Kundalini",src:"wp/serpent.jpg",pos:"50% 50%",shade:0},{id:"deepdub",name:"Deep dub",src:"wp/deepdub.jpg",pos:"50% 50%",shade:0},{id:"inferno",name:"Inferno",src:"wp/inferno.jpg",pos:"50% 50%",shade:.1},{id:"pearl",name:"White silver",src:"wp/pearl.jpg",pos:"50% 50%",shade:0},{id:"chrome",name:"Black silver",src:"wp/chrome.jpg",pos:"50% 50%",shade:.15},
  {id:"aurora",name:"Aurora",src:"wp/aurora.jpg",pos:"50% 40%",shade:0},
  {id:"nebula",name:"Nebula",src:"wp/nebula.jpg",pos:"50% 50%",shade:0},
  {id:"sunset",name:"Sunset",src:"wp/sunset.jpg",pos:"50% 62%",shade:.15},
  {id:"ocean",name:"Deep ocean",src:"wp/ocean.jpg",pos:"50% 30%",shade:0},
  {id:"forest",name:"Misty forest",src:"wp/forest.jpg",pos:"50% 55%",shade:.3},
  {id:"dunes",name:"Desert",src:"wp/dunes.jpg",pos:"60% 55%",shade:.25},
  {id:"sakura",name:"Sakura",src:"wp/sakura.jpg",pos:"50% 50%",shade:.3},
  {id:"midnight",name:"Midnight",src:"wp/midnight.jpg",pos:"50% 50%",shade:0},
  {id:"liveaqua",name:"Aquarium",live:"aqua",src:"wp/m/liveaqua.jpg",pos:"50% 50%",shade:0},
  {id:"livesky",name:"Sky flight",live:"sky",src:"wp/m/livesky.jpg",pos:"50% 50%",shade:.12},
  {id:"liveember",name:"Embers",live:"ember",src:"wp/m/liveember.jpg",pos:"50% 50%",shade:0},
  {id:"livefire",name:"Live inferno",live:"inferno",src:"wp/m/inferno.jpg",pos:"50% 50%",shade:.05},
  {id:"liveportal",name:"Live portal",live:"portal",src:"wp/m/portal.jpg",pos:"50% 50%",shade:.1},
  {id:"livedub",name:"Live dub",live:"dub",src:"wp/m/deepdub.jpg",pos:"50% 50%",shade:0},
  {id:"livechrome",name:"Live silver",live:"chrome",src:"wp/m/pearl.jpg",pos:"50% 50%",shade:0},
  {id:"fracseahorse",name:"Neon seahorse",live:"fseahorse",src:"wp/m/fracseahorse.jpg",pos:"50% 50%",shade:0},
  {id:"fracswirl",name:"Ember swirl",live:"fswirl",src:"wp/m/fracswirl.jpg",pos:"50% 50%",shade:0},
  {id:"fracspiral",name:"Ice spiral",live:"fspiral",src:"wp/m/fracspiral.jpg",pos:"50% 50%",shade:0},
  {id:"fracbolt",name:"Neon lightning",live:"fbolt",src:"wp/m/fracbolt.jpg",pos:"50% 50%",shade:0}];
const WGROUPS=[["Live · animated",["liveaqua","livesky","liveember","livefire","liveportal","livedub","livechrome"]],["Fractal zoom",["fracseahorse","fracswirl","fracspiral","fracbolt"]],["Landscape",["alpine","serenity","snow","moonlit","aurora","sunset","ocean","forest","dunes","sakura"]],["Kaleidoscope",["hyperspace","portal","royalgold","gilded","inferno","deepdub","pearl","chrome"]],["Fire",["fire","serpent"]],["Dream & space",["liminal","nebula","midnight"]]];
const wallGroups=()=>{const A=allWalls(),out=WGROUPS.map(([n,ids])=>[n,ids.map(i=>A.find(w=>w.id===i)).filter(Boolean)]);const seen=new Set(WGROUPS.flatMap(g=>g[1]));const rest=A.filter(w=>!w.custom&&!seen.has(w.id));if(rest.length)out[out.length-1][1].push(...rest);const mine=A.filter(w=>w.custom);if(mine.length)out.push(["Yours",mine]);return out.filter(g=>g[1].length)};
const stripWalls=f=>wallGroups().map(([n,ws])=>`<span class="tgroup">${esc(n)}</span>`+ws.map(f).join("")).join("");
const allWalls=()=>[...WALLS,...((D().customWalls)||[]).map(c=>({id:c.id,name:c.name||"My wallpaper",src:c.src,thumb:c.thumb,pos:"50% 50%",shade:.15,custom:true}))];
const thumbOf=w=>w.thumb||`wp/t/${w.id}.jpg`;
const wallOf=()=>allWalls().find(w=>w.id===((data.profile||{}).wallpaper))||WALLS[0];
const ctxPass=()=>tab==="pass"&&selP&&D().passions.find(x=>x.id===selP)||null;
const ctxCat=()=>{if(tab!=="pass")return null;const p=ctxPass(),cid=p?p.cat:(passCat!=="all"&&passCat!=="none"?passCat:null);return cid&&(D().categories||[]).find(c=>c.id===cid)||null};
const mainOnly=()=>!!(data.profile||{}).mainOnly;   // use the main theme everywhere; category and passion themes are kept but ignored
const passWall=()=>{if(mainOnly())return null;const p=ctxPass(),c=ctxCat(),id=(p&&p.wall)||(c&&c.wall);return id&&allWalls().find(w=>w.id===id)||null};
let themeOpen=false;
let wallShown=null;
const KALEI=new Set(["hyperspace","portal","royalgold","gilded","inferno","deepdub","pearl","chrome"]);
const HDW=new Set(["pearl","chrome","deepdub","gilded","hyperspace","inferno","liminal","portal","royalgold","serpent"]);
const animOn=()=>!!(data.profile||{}).animWall;
const imgP=new Map(),loaded=new Set();
function loadImg(src){if(!imgP.has(src))imgP.set(src,new Promise((ok,no)=>{const i=new Image();i.decoding="async";i.onload=()=>{(i.decode?i.decode():Promise.resolve()).catch(()=>{}).then(()=>{loaded.add(src);ok(src)})};i.onerror=()=>{imgP.delete(src);no()};i.src=src}));return imgP.get(src)}
function bestSrc(w,spin){if(w.custom||!HDW.has(w.id))return w.src;const need=Math.max(innerWidth,innerHeight)*(devicePixelRatio||1);return need>2700?w.src:`wp/m/${w.id}.jpg`}
const spinner=on=>{const e=$("#bgspin");if(e)e.classList.toggle("show",on)};
/* live kaleidoscope: one shader, three palettes */
/* fractal zoom: an endless dive into the Mandelbrot set, glowing along its edges */
const FRAC_PAL={fseahorse:{tint:[1,1,1],a:[.5,.5,.5],b:[.5,.5,.5],c:[1,1,1],d:[0,.33,.67],sh:1,ctr:[-0.743643887037151,0.131825904205330],s0:1.6,s1:2e-4},fswirl:{tint:[1,1,1],a:[.5,.25,.12],b:[.5,.3,.15],c:[1,.9,.6],d:[0,.12,.25],sh:2,ctr:[0,0],jc:[-0.8,0.156],s0:1.8,s1:.003},
  fspiral:{tint:[1,1,1],a:[.35,.5,.65],b:[.3,.35,.3],c:[1,1,1],d:[.55,.6,.68],sh:2,ctr:[0,0],jc:[-0.7269,0.1889],s0:1.6,s1:.004},fbolt:{tint:[1,1,1],a:[.5,.5,.5],b:[.5,.5,.5],c:[1,1,1],d:[0,.33,.67],sh:2,ctr:[0,0],jc:[0,1],s0:1.6,s1:.003}};
const FRAC_FS=`precision highp float;uniform vec2 R;uniform float T;uniform vec2 Ctr,Jc;uniform float P,S0,S1,RO,SH;uniform vec3 TINT,A,B,C,Dd;float f(vec2 c){vec2 z=SH>1.5&&SH<2.5?c:vec2(0.);vec2 k=SH>1.5&&SH<2.5?Jc:c;float n=0.,m2=0.;for(int i=0;i<170;i++){if(SH>2.5&&SH<3.5)z=abs(z);if(SH>3.5)z.y=-z.y;z=vec2(z.x*z.x-z.y*z.y,2.*z.x*z.y)+k;m2=dot(z,z);if(m2>1e4)break;n+=1.;}return n>=169.?-1.:n-log2(log2(m2));}void main(){vec2 uv=(gl_FragCoord.xy-.5*R)/min(R.x,R.y);float ph=fract(T/P);float sc=S0*exp(-ph*log(S0/S1));float an=T*RO;mat2 rot=mat2(cos(an),-sin(an),sin(an),cos(an));uv=rot*uv;vec2 c=Ctr+uv*sc;float px=sc/min(R.x,R.y)*1.5;float h=f(c);vec3 col=vec3(.01);if(h>=0.){float hx=f(c+vec2(px,0.)),hy=f(c+vec2(0.,px));if(hx<0.)hx=h;if(hy<0.)hy=h;vec3 nrm=normalize(vec3((h-hx)*1.6,(h-hy)*1.6,1.));vec3 L=normalize(vec3(-.5,.6,.65));vec3 V=vec3(0.,0.,1.);vec3 Hh=normalize(L+V);float dif=max(dot(nrm,L),0.);float spe=pow(max(dot(nrm,Hh),0.),60.);vec3 rf=reflect(-V,nrm);float env=.5+.5*cos(rf.y*6.+rf.x*2.+h*.06);float band=.55+.45*cos(h*.18+T*.05);vec3 pal=A+B*cos(6.2831853*(C*(h*.03+T*.025)+Dd));vec3 base=pal*(.35+.65*env)*(.6+.4*band);col=base*(.25+.9*dif)+vec3(1.)*spe*1.1+TINT*.04;}float fade=smoothstep(0.,.04,ph)*smoothstep(1.,.96,ph);float vig=1.-.45*dot(uv,uv);gl_FragColor=vec4(clamp(col*vig*fade,0.,1.),1.);}`;
/* live aquarium: deep water, light rays, caustics and rising bubbles */
const AQUA_FS=`precision highp float;uniform vec2 R;uniform float T;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float n=i.x+i.y*57.;return mix(mix(h1(n),h1(n+1.),f.x),mix(h1(n+57.),h1(n+58.),f.x),f.y);}
float caus(vec2 uv,float tm){vec2 p=mod(uv*6.2831853,6.2831853)-250.;vec2 i=p;float c=1.,k=.005;for(int n=0;n<4;n++){float t=tm*(1.-3.5/float(n+1));i=p+vec2(cos(t-i.x)+sin(t+i.y),sin(t-i.y)+cos(t+i.x));c+=1./length(vec2(p.x/(sin(i.x+t)/k),p.y/(cos(i.y+t)/k)));}c/=4.;c=1.17-pow(c,1.4);return pow(abs(c),8.);}
void main(){vec2 uv=gl_FragCoord.xy/R;float asp=R.x/R.y;vec2 p=vec2(uv.x*asp,uv.y);float t=T*.45;
  vec3 deep=vec3(.005,.05,.11),mid=vec3(.01,.22,.36),top=vec3(.1,.55,.72);
  vec3 col=mix(deep,mid,smoothstep(0.,.62,uv.y));col=mix(col,top,smoothstep(.58,1.05,uv.y));
  float sw=.18*sin(t*.13);float rays=pow(max(0.,sin(p.x*6.5+(1.-uv.y)*(2.2+sw)+t*.31)),9.)+.7*pow(max(0.,sin(p.x*10.3-(1.-uv.y)*(1.6-sw)-t*.23+1.7)),12.)+.5*pow(max(0.,sin(p.x*3.7+(1.-uv.y)*1.1+t*.17+4.)),14.);
  col+=vec3(.32,.72,.82)*rays*smoothstep(.05,1.,uv.y)*.3;
  col+=vec3(.22,.52,.58)*caus(p*.8+vec2(0.,t*.015),t*.55)*(.04+.1*uv.y);
  for(int a=0;a<4;a++){float i=float(a),bx=(.1+.8*h1(i*8.83+1.))*asp;for(int b=0;b<7;b++){float k=float(b),ph=fract(t*.07*(1.+.6*h1(i+k*1.3))+h1(k*3.31+i*1.7)),by=ph*1.12-.06,bw=bx+sin(ph*14.+k)*.012,r=.0045+.0055*h1(i*3.+k);
    float d=length(p-vec2(bw,by));float ring=smoothstep(r,r*.72,d)-smoothstep(r*.72,r*.45,d)*.7;float hi=smoothstep(r*.35,0.,length(p-vec2(bw-r*.35,by+r*.35)));col+=vec3(.75,.92,1.)*(ring*.45+hi*.6)*smoothstep(.0,.1,ph);}}
  float sp=step(.9965,h1(floor(p.x*260.)+floor((p.y+t*.006)*260.)*311.7));col+=vec3(.6,.8,.85)*sp*.12*uv.y;
  col*=1.-.38*pow(length((uv-.5)*vec2(1.,1.1)),1.6);gl_FragColor=vec4(col,1.);}
`;
/* live sky: flying forward through soft clouds toward the sun */
const SKY_FS=`precision highp float;uniform vec2 R;uniform float T;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){v+=a*nz(p);p=m*p;a*=.5;}return v;}
void main(){vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;float t=T*.5;float bank=.045*sin(t*.08);uv=mat2(cos(bank),-sin(bank),sin(bank),cos(bank))*uv;uv.y+=.025*sin(t*.11);
  float hy=uv.y+.06;vec3 zen=vec3(.1,.3,.64),sky=vec3(.36,.56,.84),hor=vec3(.72,.82,.93),warm=vec3(1.,.84,.62);
  vec3 col=mix(hor,sky,smoothstep(0.,.25,hy));col=mix(col,zen,smoothstep(.2,.75,hy));
  vec2 sun=vec2(.38,.26);float sd=length(uv-sun);col+=warm*(.22*exp(-sd*7.)+.12*exp(-sd*2.2));col+=vec3(1.,.98,.92)*exp(-sd*40.)*.55;
  /* sea of clouds below, rushing toward you */
  if(hy<.012){float dd=.12/(max(-hy,0.)+.012);vec2 pc=vec2(uv.x*dd,dd+t*.75)*.9;float d=fbm(pc)*.8+fbm(pc*2.3+5.)*.3;
    float lit=clamp((d-fbm(pc+vec2(.0,.18)))*4.+.55,0.,1.);vec3 cs=mix(vec3(.6,.68,.82),vec3(1.,.99,.97),lit);cs=mix(cs,cs*warm,.25);
    float cov=smoothstep(.44,.64,d);vec3 sea=mix(vec3(.4,.52,.72),cs,cov);float fog=smoothstep(1.6,5.5,dd);sea=mix(sea,hor,fog);col=mix(col,sea,smoothstep(.012,-.004,hy));}
  /* wisps and puffs flying past */
  const float N=6.;float sp=.12,base=fract(t*sp),cyc=floor(t*sp);
  for(int j=0;j<6;j++){float k=float(j),z=(N-k-base)/N,seed=cyc-k;float zz=.12+z*1.4;
    vec2 q=uv*zz*2.2+vec2(h2(vec2(seed,1.7))*40.,h2(vec2(seed,8.3))*40.);
    float d=fbm(q)*.72+fbm(q*2.1+3.1)*.36;float c=smoothstep(.62,.84,d);c*=smoothstep(0.,.28,z)*smoothstep(1.,.75,z)*(.55+.45*smoothstep(-.3,.25,uv.y+.2));if(c<.002)continue;
    vec2 ld=normalize(sun-uv+1e-4);float lit=clamp((d-(fbm(q+ld*.2)*.72+fbm((q+ld*.2)*2.1+3.1)*.36))*5.+.6,0.,1.);
    vec3 cc=mix(vec3(.74,.8,.9),vec3(1.,1.,.99),lit);cc=mix(cc,cc*warm,.3*exp(-length(uv-sun)*2.5));cc=mix(cc,col,z*.5);col=mix(col,cc,c*.92);}
  col*=1.-.18*pow(length(uv*vec2(.75,1.)),2.2);gl_FragColor=vec4(col,1.);}
`;
/* live embers: dim, flickering firelight with sparks drifting up through the dark */
const EMBER_FS=`precision highp float;uniform vec2 R;uniform float T;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*nz(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
vec3 ramp(float x){return mix(mix(vec3(.25,.02,0.),vec3(.85,.22,.02),smoothstep(0.,.5,x)),vec3(1.,.62,.22),smoothstep(.5,1.,x));}
void main(){vec2 uv=gl_FragCoord.xy/R;float asp=R.x/R.y;vec2 p=vec2((uv.x-.5)*asp,uv.y);float t=T*.5;
  float fl=.82+.1*sin(t*2.3)+.06*sin(t*5.7+1.3)+.05*(nz(vec2(t*3.,0.))-.5);
  vec3 col=vec3(.018,.009,.006);
  float g=exp(-pow(length(vec2(p.x*.85,uv.y+.15)),2.)*2.2);col+=vec3(.55,.17,.04)*g*.55*fl;
  float hz=fbm(vec2(p.x*2.2,uv.y*2.6-t*.55))*.9+fbm(vec2(p.x*4.5+3.,uv.y*5.-t*1.1))*.35;float fh=hz-uv.y*2.1-.05+.18*exp(-p.x*p.x*1.8);float fv=smoothstep(.0,.55,fh)*smoothstep(.55,0.,uv.y);
  col+=ramp(clamp(fh*1.4,0.,1.))*fv*.45*fl;
  float sm=fbm(vec2(p.x*1.3-t*.03,uv.y*1.1-t*.12));col*=1.-.35*smoothstep(.45,.8,sm)*smoothstep(.2,.9,uv.y);
  for(int j=0;j<46;j++){float i=float(j),sp=.035+.06*h1(i*3.7),ph=h1(i*1.31),life=fract(ph+t*sp);float x0=(h1(i*7.9)-.5)*asp*.9;
    float y=life*1.15-.05,x=x0*(.35+.65*life)+sin(life*9.+i)*.04*life+(nz(vec2(i,t*.4))-.5)*.08*life;
    float r=.0022+.0034*h1(i*5.1);vec2 d=p-vec2(x,y);float e=exp(-dot(d,d)/(r*r));float hal=exp(-dot(d,d)/(r*r*14.))*.18;
    float tw=.6+.4*sin(t*(6.+5.*h1(i))+i*3.);float a=smoothstep(0.,.08,life)*smoothstep(1.,.45,life)*tw;
    col+=mix(vec3(1.,.42,.08),vec3(1.,.8,.45),h1(i*2.2))*(e+hal)*a*.9;}
  col*=1.-.55*pow(length((uv-vec2(.5,.35))*vec2(1.,.9)),1.8);col=max(col,vec3(0.));col=pow(col,vec3(1.05));gl_FragColor=vec4(col,1.);}
`;
const LIVE_PAL={
  inferno:{ramp:[[.6,.03,.02],[1,.36,.05],[1,.8,.32]],gain:1.15,n:8,cx:-.55,cy:-.6},
  portal:{a:[.5,.5,.5],b:[.5,.5,.5],c:[1,1,1],d:[0,.33,.67],gain:1,n:12,cx:-.62,cy:-.48},
  chrome:{a:[.46,.47,.5],b:[.5,.5,.52],c:[1,1,1],d:[.5,.5,.51],gain:1.1,n:12,cx:-.62,cy:-.5,inv:1},
  dub:{a:[.3,.33,.45],b:[.15,.22,.2],c:[1,1,1],d:[.5,.15,.65],gain:.6,n:10,cx:-.62,cy:-.48}};
const LIVE_FS=`precision highp float;uniform vec2 R;uniform float T;uniform vec3 A,B,C,Dd;uniform float G,N;uniform vec2 K;uniform float M,W;uniform vec3 Q0,Q1,Q2;
void main(){vec2 uv=(gl_FragCoord.xy-.5*R)/min(R.x,R.y)*2.;float r=length(uv);float a=atan(uv.y,uv.x)+T*.025;
float seg=6.2831853/N;a=mod(a,seg);a=abs(a-seg*.5);float rr=pow(r,.85)*1.35*(1.+.06*sin(T*.21));vec2 p=rr*vec2(cos(a),sin(a));
vec2 c=K+vec2(.05*sin(T*.071),.045*cos(T*.053));float acc=0.,mn=1e9;
for(int k=0;k<11;k++){p=abs(p);float m=dot(p,p)+1e-4;p=p/m+c;acc+=exp(-length(p)*2.2);mn=min(mn,abs(p.x*p.y));}
float t=acc*.12+r*.55-T*.035;vec3 col;if(M>.5){float u=fract(t)*3.;float f=smoothstep(0.,1.,fract(u));col=u<1.?mix(Q0,Q1,f):u<2.?mix(Q1,Q2,f):mix(Q2,Q0,f);}else col=A+B*cos(6.2831853*(C*t+Dd));
float g0=acc*.07+exp(-mn*160.)*1.1;float glow=1.-exp(-pow(g0,1.6)*1.6);float vig=max(0.,1.-pow(r*.78,2.6));
float core=exp(-r*r*60.)*.22;vec3 o=clamp(col*glow*(.18+.95*vig)*G+core*vec3(1.,.95,.85)*G,0.,1.);if(W>.5)o=vec3(.955,.965,.99)-o*.93;gl_FragColor=vec4(o,1.);}`;
function liveStart(cv,pal){const gl=cv.getContext("webgl",{antialias:false,alpha:false,powerPreference:"low-power",preserveDrawingBuffer:false});if(!gl)return null;
  const sh=(t,src)=>{const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);return s};const pr=gl.createProgram();
  gl.attachShader(pr,sh(gl.VERTEX_SHADER,"attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,LIVE_FS));gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return null;gl.useProgram(pr);
  const bf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const loc=gl.getAttribLocation(pr,"p");gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  const U=n=>gl.getUniformLocation(pr,n);const setPal=k=>{const P=LIVE_PAL[k];if(P.ramp){gl.uniform1f(U("M"),1);gl.uniform3fv(U("Q0"),P.ramp[0]);gl.uniform3fv(U("Q1"),P.ramp[1]);gl.uniform3fv(U("Q2"),P.ramp[2])}else{gl.uniform1f(U("M"),0);gl.uniform3fv(U("A"),P.a);gl.uniform3fv(U("B"),P.b);gl.uniform3fv(U("C"),P.c);gl.uniform3fv(U("Dd"),P.d)}gl.uniform1f(U("W"),P.inv?1:0);gl.uniform1f(U("G"),P.gain);gl.uniform1f(U("N"),P.n);gl.uniform2f(U("K"),P.cx,P.cy)};if(LIVE_PAL[pal])setPal(pal);
  const uR=U("R"),uT=U("T");
  const fp=gl.createProgram();gl.attachShader(fp,sh(gl.VERTEX_SHADER,"attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"));gl.attachShader(fp,sh(gl.FRAGMENT_SHADER,FRAC_FS));gl.bindAttribLocation(fp,loc,"p");gl.linkProgram(fp);const fOK=gl.getProgramParameter(fp,gl.LINK_STATUS);
  const FU=n=>gl.getUniformLocation(fp,n);let cur=pr,uR2=uR,uT2=uT;
  const XFS={aqua:AQUA_FS,sky:SKY_FS,ember:EMBER_FS},XP={};const xp=k=>{if(XP[k]!==undefined)return XP[k];const q=gl.createProgram();gl.attachShader(q,sh(gl.VERTEX_SHADER,"attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"));gl.attachShader(q,sh(gl.FRAGMENT_SHADER,XFS[k]));gl.bindAttribLocation(q,loc,"p");gl.linkProgram(q);return XP[k]=gl.getProgramParameter(q,gl.LINK_STATUS)?q:null};
  const set=k=>{const X=XFS[k]&&xp(k);if(X){gl.useProgram(X);cur=X;uR2=gl.getUniformLocation(X,"R");uT2=gl.getUniformLocation(X,"T")}else if(FRAC_PAL[k]&&fOK){const q=FRAC_PAL[k];gl.useProgram(fp);cur=fp;gl.uniform2fv(FU("Ctr"),q.ctr);gl.uniform2fv(FU("Jc"),q.jc||[0,0]);gl.uniform1f(FU("SH"),q.sh);gl.uniform3fv(FU("TINT"),q.tint);gl.uniform3fv(FU("A"),q.a);gl.uniform3fv(FU("B"),q.b);gl.uniform3fv(FU("C"),q.c);gl.uniform3fv(FU("Dd"),q.d);gl.uniform1f(FU("P"),75);gl.uniform1f(FU("S0"),q.s0);gl.uniform1f(FU("S1"),q.s1);gl.uniform1f(FU("RO"),.008);uR2=FU("R");uT2=FU("T")}else{gl.useProgram(pr);cur=pr;uR2=uR;uT2=uT;if(LIVE_PAL[k])setPal(k)}};
  return {setPal:set,draw(t){gl.viewport(0,0,cv.width,cv.height);gl.uniform2f(uR2,cv.width,cv.height);gl.uniform1f(uT2,t);gl.drawArrays(gl.TRIANGLES,0,3)},gl}}

let liveEng=null,liveRAF=0,liveKey=null,liveFail=false,liveLast=0;const liveT0=performance.now()-Math.random()*6e5;
function liveSize(){const c=$("#bglive");if(!c)return;const k=Math.min(devicePixelRatio||1,2)*.6;c.width=Math.round(innerWidth*k);c.height=Math.round(innerHeight*k)}
function liveOn(key){const c=$("#bglive");if(!c||liveFail)return false;if(!liveEng){liveSize();liveEng=liveStart(c,key);if(!liveEng){liveFail=true;return false}addEventListener("resize",()=>{if(liveEng)liveSize()})}
  if(liveKey!==key){liveEng.setPal(key);liveKey=key}cancelAnimationFrame(liveRAF);const loop=now=>{liveRAF=requestAnimationFrame(loop);if(now-liveLast<32)return;liveLast=now;liveEng.draw((now-liveT0)/1000*1.4)};liveRAF=requestAnimationFrame(loop);c.classList.add("on");return true}
/* while typing (and on the sign-in screen) pause the live wallpaper and the 3D figure, so the phone has room for its keyboard */
let heavyPaused=false;const isField=el=>el&&el.matches&&el.matches("input:not([type=range]):not([type=file]):not([type=checkbox]):not([type=radio]),textarea,select");
function pauseHeavy(on){if(on===heavyPaused)return;heavyPaused=on;if(on){cancelAnimationFrame(liveRAF);liveRAF=0;if(typeof H3!=="undefined"&&H3)H3.stop();if(typeof H3F!=="undefined"&&H3F)H3F.stop()}else{const c=$("#bglive");if(liveKey&&c&&c.classList.contains("on"))liveOn(liveKey);if(typeof holoMount==="function")holoMount()}}
document.addEventListener("focusin",e=>{if(isField(e.target))pauseHeavy(true)});
document.addEventListener("focusout",()=>{setTimeout(()=>{if(!isField(document.activeElement)&&!document.body.classList.contains("authing"))pauseHeavy(false)},150)});
function liveOff(){const c=$("#bglive");if(c)c.classList.remove("on");const k=liveRAF;setTimeout(()=>{if(liveRAF===k)cancelAnimationFrame(k)},450)}
let wallTok=0,bgFront=0;
const mainBlur=()=>Math.max(0,Math.min(3,+((data.profile||{}).wallBlur)||0));
/* v1712: no Safari press-and-hold menu or text selection on a passion row (it would cut a drag short) */
document.addEventListener("contextmenu",e=>{if(e.target.closest&&e.target.closest(".plrow"))e.preventDefault()},true);
document.addEventListener("selectstart",e=>{if(e.target.closest&&e.target.closest(".plrow")&&!e.target.closest("input,textarea"))e.preventDefault()},true);
/* v1714: the orange x cancels: keep the name box from saving on the way out */
["pointerdown","mousedown"].forEach(t=>document.addEventListener(t,e=>{if(e.target.closest&&e.target.closest(".addp-fab.is-cancel,.addp-fab.is-ok"))e.preventDefault()},true));
/* v1716: the check adds the passion (an empty name just keeps the box open) */
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-addok]");if(!b)return;e.preventDefault();e.stopPropagation();const n=document.getElementById("pName"),f=n&&n.form;if(!f)return;if(!n.value.trim()){n.focus();return}if(f.requestSubmit)f.requestSubmit();else f.dispatchEvent(new Event("submit",{bubbles:true,cancelable:true}))},true);
/* v1717: the check only shows once the new passion has a name */
{const sync=e=>{if(!e.target||e.target.id!=="pName")return;const ok=document.querySelector("#view .addp-fab.is-ok");if(ok){const h=!e.target.value.trim();if(h===ok.classList.contains("is-hidden"))return;ok.classList.remove("is-init");ok.classList.toggle("is-hidden",h)}};["input","keyup","compositionupdate","compositionend"].forEach(t=>document.addEventListener(t,sync,true))}/* v1719: also on keyup/composition, in case the iPad keyboard holds back the input event */
