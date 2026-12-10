/* Tasks + Projects combined: one tree (folders with their tasks under them) on the left, the opened task or folder on the right */
function workView(d,p){
  const T=p.tasks||[],PRall=projOf(d,p),ids=new Set(PRall.map(x=>x.id));
  const match=t=>true;   /* no filters: every task lives in its project (done ones at the end) */
  const srt=(a,b)=>(!!a.doneAt-!!b.doneAt)||(a.doneAt&&b.doneAt?b.doneAt-a.doneAt:0)||(a.due||9e15)-(b.due||9e15)||(a.created||0)-(b.created||0);
  const mine=x=>T.filter(t=>t.proj===x.id&&match(t)).sort(srt);
  const hasAny=x=>treeIds(x).some(id=>T.some(t=>t.proj===id&&match(t)));
  const showAll=true;
  const st=x=>{const ids=treeIds(x),ts=T.filter(t=>ids.includes(t.proj)&&tkCounts(t))/* v1465: only challenge/checklist tasks */,dn=ts.reduce((a,t)=>a+tkProg(t),0)/* was: ts.filter(t=>t.doneAt).length — checklists and challenges now count part-way */;return {n:ts.length,dn,ms:T.filter(t=>ids.includes(t.proj)).reduce((a,t)=>a+taskMs(t),0)/* time still counts every task */}};
  const fm=m=>(m=Math.round(m),m>=60?Math.floor(m/60)+"h"+(m%60?" "+m%60+"m":""):m+"m");
  const cnt=x=>{const s=st(x),K=kidsOf(x);
    /* parent: one thick bar made of its children's bars (+ a segment for its own direct tasks); sub: one thin bar */
    const bar=K.length?`<span class="pjh-bar seg">${[...K.map(k=>{const q=st(k);return `<b style="flex:${Math.max(1,q.n)}"><i style="width:${q.n?q.dn/q.n*100:0}%"></i></b>`}),...(()=>{const own=T.filter(t=>t.proj===x.id&&tkCounts(t))/* v1465 */,od=own.reduce((a,t)=>a+tkProg(t),0)/* was: own.filter(t=>t.doneAt).length */;return own.length?[`<b style="flex:${own.length}"><i style="width:${od/own.length*100}%"></i></b>`]:[]})()].join("")}</span>`:`<span class="pjh-bar"><i style="width:${s.n?s.dn/s.n*100:0}%"></i></span>`;
    return bar};
  /* v1280: progress ring around the folder picture (replaces the bar). One arc per sub-folder (+ one for the folder's own tasks), each fills as its tasks get done */
  /* v1447: ONE arc from 12 o'clock, clockwise = how much of everything inside this folder (all levels) is done. It used to cut the ring into a slot per sub-folder, so arcs started anywhere and jumped around when folders were moved */
  /* v1456: folders that have a running daily challenge somewhere inside (the task's parent chain) */
  const chalFr={};T.forEach(t=>{const S=tkChal(t);if(!S)return;const r=chalFr[t.proj]=chalFr[t.proj]||{s:0,n:0};r.s+=tkChalF(S);r.n++});
  const chalAvg=x=>{let s=0,n=0;treeIds(x).forEach(id=>{const r=chalFr[id];if(r){s+=r.s;n+=r.n}});return n?s/n:null},chalIn=x=>chalAvg(x)!==null;
  /* v1457: checklist items inside a folder (its own tasks + every sub-folder's): open = unticked items of unfinished tasks, tot = all items */
  const ckBy={};T.forEach(t=>{const C=(t.checks||[]).filter(x=>x&&x.id);if(!C.length)return;const r=ckBy[t.proj]=ckBy[t.proj]||{o:0,tot:0};r.tot+=C.length;if(!t.doneAt)r.o+=C.filter(x=>!x.done).length});
  const ckIn=x=>{let o=0,tot=0;treeIds(x).forEach(id=>{const r=ckBy[id];if(r){o+=r.o;tot+=r.tot}});return {o,tot}};
  /* ACTIVE (purple, glowing) while a challenge runs inside; grey "N LEFT" while checklist items are open; green "ALL CAUGHT UP" only when nothing is left (no running challenge, items exist and all are ticked) */
  const fLab=x=>{const c=pjState(T,x),act=c.act,o=[];/* v1475: shared with the passions panel (was: chalIn(x), ckIn(x)) */if(act)o.push('<i class="pj-a">● ACTIVE</i>');if(c.o>0)o.push(`<i class="pj-l">☐ ${c.o} LEFT</i>`);/* v1557: no "ALL CAUGHT UP" label — the project's donut shows a check mark instead */return o.length?`<em class="pj-lab">${o.join("")}</em>`:""};
  const ring=(x,inner)=>{const av=pjAvg(x,T),f=av==null?0:Math.max(0,Math.min(1,av))/* v1470: the average of what is directly inside; ring and number are this one value */;
    const R=17,C=2*Math.PI*R;let arcs=`<circle cx="20" cy="20" r="${R}" class="pr-bg"/>`;
    
    return `<span class="pjr-ring">${typeof pjTierRing==="function"&&f>0?pjTierRing(x,T):""}<svg viewBox="0 0 40 40" aria-hidden="true"><g>${arcs}</g>${f>0?akAt(tkSweep(20,20,R,-90,Math.max(f,.03)*360,pcCol(Math.round(f*100)),3.4),"pw:pj:"+x.id,f):""}${chalIn(x)?akAt(tkChalAvgRing(chalAvg(x),20,20,24.25,2.2),"pw:pja:"+x.id,chalAvg(x),1):""}</svg><span class="pjr-in">${inner}</span>${(()=>{const ids=new Set(treeIds(x)),L=(T||[]).filter(t=>ids.has(t.proj)&&!t.remOnly);return L.length&&L.every(t=>typeof tkDoneish==="function"?tkDoneish(t):!!t.doneAt)})()?`<span class="pjr-pc pjr-ck" aria-label="Nothing left to do"><svg viewBox="0 0 24 24" fill="none" stroke="${av==null?"var(--accent,#5b8cff)":Math.round(av*100)>=100?"#3ddc84":pcCol(Math.round(av*100))}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 12.5l4 4 8-9"/></svg></span>`:""}</span>`};
  /* projects use the to-do design: folder rows + task rows in one tree under a "Projects" header, with the strip and branches */
  const fRow=(x,dp,pp="",last=false)=>{if(!showAll&&!hasAny(x))return "";const K=dp>12?[]:kidsOf(x),fold=pjFold.has(x.id),L=mine(x);
    return `<div class="tk2-row pjrow${typeof pjView!=="undefined"&&pjView===x.id&&!(typeof tkSel!=="undefined"&&tkSel)?" pjpick":""}${K.length?" par":" sub"}${K.length||L.length?" hk":""}${last?" lastk":""}" data-pp="${pp}" data-pjid="${x.id}" style="--dep:${dp}">${K.length||L.length?`<button type="button" class="pj2-fold" data-pjfold="${x.id}" aria-expanded="${!fold}" aria-label="${fold?"Expand":"Collapse"}">${fold?I2.chev:I2.down}</button>`:`<span class="pj2-fold"></span>`}<button type="button" class="pjr-ringbtn" data-pjdots="${x.id}" aria-label="Folder options" title="Options">${ring(x,x.img?`<img class="pjr-img" src="${x.img}" alt="">`:I2.fold)}</button>${window.pjRen===x.id?`<span class="pj2-sel pjr-renw"><input class="pjr-ren" data-pjren="${x.id}" value="${esc(x.title)}" maxlength="80" aria-label="Folder name" enterkeyhint="done"></span>`:`${(()=>{const lb=fLab(x);return `<button type="button" class="pj2-sel${lb?" act":""}" data-pjsel="${x.id}">${(a=>{const av=a==null?0:Math.round(a*100);return `<span class="tk-pcl pj-pcl" style="color:${a==null?"var(--accent,#5b8cff)":pcCol(av)}"><span data-akn="pw:pj:${x.id}:n">${av}</span>%</span>`})(pjAvg(x,T))}<span>${esc(x.title)}</span>${lb}</button>`})()}`}${typeof pjAgeHtml==="function"?pjAgeHtml(x,T):""}${typeof secEyeP==="function"?secEyeP(x):""}${starBtn("p",x.id)}<button type="button" class="pjr-del" data-pjdel="${x.id}" tabindex="-1" aria-label="Delete" title="Delete"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg></button></div>${fold?"":L.map((t,ti)=>{const tb=null;return tk2Row(p,t).replace('class="tk2-row',`data-pp="${pp} ${x.id}" style="--dep:${dp+1}${tb?`;--pjbg:url('${tb}')`:""}" class="tk2-row tkin${tb?" bgpic":""}${ti===L.length-1&&!K.length?" lastk":""}`)+(typeof tkSecRows==="function"?tkSecRows(t,dp+2):"")}).join("")+K.map((k,ki)=>fRow(k,dp+1,pp+" "+x.id,ki===K.length-1)).join("")}`};
  const pjOpen=!tkGrpOpen.has("pjclosed");
  const loose=T.filter(t=>(!t.proj||!ids.has(t.proj))&&match(t)).sort(srt);
  const done=[],dOpen=false;
  const prjRows=typeof pjSecRows==="function"?pjSecRows(p,topsOf(d,p),x=>fRow(x,0)):topsOf(d,p).map(x=>fRow(x,0)).join("");/* v1599: trees grouped under named sections */
  const tree=(prjRows?`<div class="tk2-grp g-pjs"${(data.prefs||{}).pjSplit?` style="flex:0 0 ${(+data.prefs.pjSplit*100).toFixed(2)}%"`:""}>${prjRows}</div>${(loose.length||showAll)?`<div class="tk2-split" data-tksplit role="separator" aria-orientation="horizontal" aria-label="Drag to resize folders and General tasks" title="Drag to resize"><i></i></div>`:""}`:"")
    +((loose.length||showAll)?`<div class="tk2-grp g-none"><div class="tk2-gh pjnone"><span class="pjn-t">General tasks</span></div><div class="g-none-b">${loose.map(t=>tk2Row(p,t)+(typeof tkSecRows==="function"?tkSecRows(t,1):"")).join("")}</div></div>`:"")
    +(done.length?`<div class="tk2-grp g-done"><button type="button" class="tk2-gh" data-tkgrp="done" aria-expanded="${dOpen}">${dOpen?I2.down:I2.chev}<span>Completed</span><i>${done.length}</i></button>${dOpen?done.map(t=>tk2Row(p,t)).join(""):""}</div>`:"");
  if(tkSel&&!T.some(t=>t.id===tkSel&&(tkMedia(t)||!document.documentElement.classList.contains("phone"))))tkSel=null;
  let right="";
  const curT=tkSel?T.find(t=>t.id===tkSel):null;
  if(typeof pjView!=="undefined"&&pjView&&prjById(pjView)&&!curT)right=pjOverview(p,prjById(pjView));/* v1602: a picked project shows its overview */
  else if(curT)right=tk2Theater(p,curT);

  else if(document.documentElement.classList.contains("phone")){right=""}   /* phone: nothing opens on its own above the list */
  else{const auto=T.filter(t=>!t.doneAt&&tkMedia(t)).sort(srt)[0];if(auto&&tkSel!==false)right=tk2Theater(p,auto)}
  const newPrj=addingPrj?`<div class="attv tknew-win" data-prjbg role="dialog" aria-modal="true" aria-label="New project"><div class="tknew-box"><div class="tknew-h"><b>New project · ${esc(((D().passions||[]).find(x=>x.id===selP)||{}).name||"")}</b><button type="button" class="tknew-x" data-addprj aria-label="Close">×</button></div><form class="prjform pj2-form tkw-pf" id="prjForm"><label>Project name<input id="pjT" required placeholder="e.g. Showcase routine" autocomplete="off"></label><div class="pj-term" role="radiogroup" aria-label="How long"><label><input type="radio" name="pjTerm" value="long" checked><span><b>Indefinite</b><small>No end. It earns rings and grows for as long as you keep it going</small></span></label><label><input type="radio" name="pjTerm" value="short"><span><b>Short term</b><small>Has an end date</small></span></label></div><label class="pj-due">Ends on<input id="pjD" type="date" min="${today()}"></label><button class="btn">Create project</button></form></div></div>`:"";/* v1574: Ongoing / Short term; v1218: New project opens in a window like New task */
  return `<div data-akg="pw" data-akz data-akd="600" class="tk2 two tkw${(data.prefs||{}).pjClosed?" pj-closed":""}">
    <div class="tk2-top"><div class="tk2-org"><button type="button" class="tkw-np tkw-nt" data-tknew="${p.id}">${I2.plus}<span>Task</span></button><button type="button" class="tkw-np" data-addprj aria-label="New project">${addingPrj?"Close":`${I2.fold}<span>Project</span>`}</button><button type="button" class="tkw-np tkw-ns" data-addsec aria-label="Add section"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h10M4 18h7M18 15v6M15 18h6"/></svg><span>Section</span></button></div></div>
    ${newPrj}
    <div class="tk2-body"><div class="tk2-list"><button type="button" class="tk2-new tk2-new-l" data-tknew="${p.id}" aria-label="New task" title="New task">${I2.plus}</button>${tree||`<div class="tk2-empty">No tasks yet. Tap + to add one.</div>`}</div>
    ${right||!document.documentElement.classList.contains("phone")?`<div class="tk2-side"><button type="button" class="tk2-grab" data-pjgrab aria-label="Close or open the projects panel" title="Tap or drag to close / open the projects panel"><svg viewBox="0 0 12 20" width="10" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3 3 10l5 7"/></svg></button>${right||`<div class="tk2-empty">Pick a task or a project</div>`}</div>`:""}</div></div>`}
/* tapping a folder opens the folder on the right (not a task) */
let __pjLastTap={id:null,t:0};
window.addEventListener("click",e=>{if(window.__pjSwipeOpen){return}const b=e.target.closest&&e.target.closest(".tkw [data-pjsel]");if(!b)return;e.preventDefault();e.stopPropagation();const id=b.dataset.pjsel,x=prjById(id);if(!x)return;
  const now=e.timeStamp||performance.now(),dbl=__pjLastTap.id===id&&now-__pjLastTap.t<400;__pjLastTap={id,t:now};/* v1629: event time, so the redraw after the 1st tap can't break a double tap */
  if(!dbl){clearTimeout(window.__pjFoldT);/* v1629: open right away (no 0.4s wait); a quick 2nd tap still renames */if(typeof pjView!=="undefined"){pjView=id;tkSel=null;render()}else if(kidsOf(x).length||(D().passions||[]).some(q=>(q.tasks||[]).some(t=>t.proj===id)))pjToggle(id);return}   /* v1602: single tap = show the project's overview on the right (the left bar opens / closes it)   /* single tap = open/close the folder; double tap = rename */
  clearTimeout(window.__pjFoldT);__pjLastTap={id:null,t:0};
  /* tap the folder = rename it right there; Enter/tap away saves, Esc cancels, empty name = delete */
  const inp=document.createElement("input");inp.className="pjr-in";inp.value=x.title;inp.setAttribute("aria-label","Folder name");b.replaceWith(inp);inp.focus({preventScroll:true});inp.select();let done=false;
  const fin=ok=>{if(done)return;done=true;const v=inp.value.trim();if(ok&&v&&v!==x.title){x.title=v;try{save()}catch(_){}}
    else if(ok&&!v){if(confirm("Delete \""+x.title+"\"? Its tasks and sub-folders move up one level.")){const d=document.createElement("button");d.dataset.delprj=id;d.dataset.armed="1";d.style.display="none";(document.getElementById("view")||document.body).appendChild(d);d.click();d.remove();return}}
    render()};
  inp.addEventListener("keydown",k=>{if(k.key==="Enter"){k.preventDefault();fin(true)}else if(k.key==="Escape"){fin(false)}});inp.addEventListener("blur",()=>fin(true))},true);
/* folder + menu: New task / New sub-project / Rename / Delete */
(function(){let m=null;const close=()=>{if(m){const o=m;m=null;o.classList.add("out");setTimeout(()=>o.remove(),160)}};
  const fire=(attr,id)=>{const b=document.createElement("button");b.setAttribute(attr,id);b.style.display="none";(document.getElementById("view")||document.body).appendChild(b);b.click();b.remove()};
  document.addEventListener("click",e=>{const it=m&&e.target.closest&&e.target.closest(".pjm-i");if(it){e.preventDefault();e.stopPropagation();const id=m&&m.dataset.id,k=it.dataset.k,x=id&&prjById(id);close();if(!x)return;
      if(k==="task"){fire("data-prjadd",id)}
      else if(k==="sub"){const n=(prompt("New sub-project in "+x.title)||"").trim();if(!n)return;data.projects.push({id:uid(),pid:x.pid,parent:x.id,title:n,due:"",status:"todo",created:Date.now()});pjFold.delete(x.id);try{save()}catch(_){}render()}
      else if(k==="ren"){const n=(prompt("Rename folder",x.title)||"").trim();if(!n||n===x.title)return;x.title=n;try{save()}catch(_){}render()}
      else if(k==="del"){if(!confirm("Delete \""+x.title+"\"? Its tasks and sub-folders move up one level."))return;const b=document.createElement("button");b.dataset.delprj=id;b.dataset.armed="1";b.style.display="none";(document.getElementById("view")||document.body).appendChild(b);b.click();b.remove()}
      return}
    const b=e.target.closest&&e.target.closest(".tkw [data-pjmenu]");if(!b){if(m&&!e.target.closest(".pjm"))close();return}
    e.preventDefault();e.stopPropagation();const id=b.dataset.pjmenu;if(m&&m.dataset.id===id){close();return}close();
    m=document.createElement("div");m.className="pjm";m.dataset.id=id;m.innerHTML=`<button class="pjm-i" data-k="task">New task</button><button class="pjm-i" data-k="sub">New sub-project</button><button class="pjm-i" data-k="ren">Rename</button><button class="pjm-i del" data-k="del">Delete</button>`;document.body.appendChild(m);
    const r=b.getBoundingClientRect(),w=m.offsetWidth,h=m.offsetHeight;m.style.left=Math.max(8,Math.min(innerWidth-w-8,r.right-w))+"px";m.style.top=(r.bottom+6+h>innerHeight?r.top-h-6:r.bottom+6)+"px"},true);
  addEventListener("scroll",close,true);addEventListener("resize",close)})();


