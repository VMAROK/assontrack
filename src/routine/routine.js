/* v2070: Routine - a small daily list you carry around: a flat card you can drag anywhere, on every tab, that shrinks to a tag.
   Items -> points (a dash) and checkboxes inside them + notes (just text). Starts over every day.
   data.routine = {items:[{id,t,n:"notes",s:[{id,t}]}]}; data.routineDone = {"2026-12-28":{<id>:1}} - kept per day, so an old day from another device can never check today's.
   An item with checkboxes holds no check of its own: it is done when all of them are. Place + open/shrunk belong to the device */
const RT=()=>{const r=(data.routine=data.routine&&typeof data.routine==="object"?data.routine:{});if(!Array.isArray(r.items))r.items=[];r.items.forEach(it=>{if(!it.at){it.at="2026-12-28";/* v2073: made before the date was kept = the day Routine came out */if(it.t==="Untitled"&&(it.n||(it.s||[]).length))it.t=""/* never a made-up name */}});return r.items};
const RTCOL=["#b99cff","#5a9cff","#2dd4bf","#3ddc84","#ffd54a","#ff9f43","#ff8a95","#e9eefb"];/* the line next to every item (its name, note and points together): lavender unless you pick another */
/* v2082: an item can belong to a passion (p = its id): it follows that passion's color, also when that color is changed later. A passion without a category has no color of its own: lavender */
const rtPass=it=>it.p?(data.passions||[]).find(x=>x.id===it.p)||null:null;
const rtPCol=p=>{try{return passCatColor(p)||RTCOL[0]}catch(_){return RTCOL[0]}};
/* v2120: where the color of an item comes from, in this order:
   1. a spectrum over the whole list (data.routine.sp = {on:1, up:1 = starts at the bottom, a, b = from / to; no a and b = rainbow}): the color follows from the place in the list
   2. its own color (oc:1 = picked although it has a passion)   3. its passion's color   4. lavender */
const rtSp=()=>{const p=(data.routine||{}).sp;return p&&p.on?p:null};
const rtHex=(h,s,l)=>{const a=s*Math.min(l,1-l),f=n=>{const k=(n+h/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,"0")};return "#"+f(0)+f(8)+f(4)};
const rtHsl=x=>{const [r,g,b]=[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)/255),M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m,l=(M+m)/2;return [d?((M===r?(g-b)/d+6:M===g?(b-r)/d+2:(r-g)/d+4)*60)%360:null,d?d/(1-Math.abs(2*l-1)):0,l]};
const RTRB=[352,266];/* rainbow: from red through yellow, green and blue to violet */
const rtSpEnd=(p,w)=>w==="a"?p.a||rtHex(RTRB[0],.95,.75):p.b||rtHex(RTRB[1],.95,.79);
function rtSpec(p,i,n){let t=n>1?i/(n-1):0;if(p.up)t=1-t;if(!p.a&&!p.b)return rtHex((RTRB[0]+t*(360-RTRB[0]+RTRB[1]))%360,.9,.72+.05*t);
  const A=rtHsl(rtSpEnd(p,"a")),B=rtHsl(rtSpEnd(p,"b")),h0=A[0]==null?B[0]||0:A[0],h1=B[0]==null?h0:B[0],d=((h1-h0+540)%360)-180;return rtHex((h0+d*t+360)%360,A[1]+(B[1]-A[1])*t,A[2]+(B[2]-A[2])*t)}
const rtCol=it=>{const p=rtSp();if(p){const L=RT(),i=L.indexOf(it);if(i>=0)return rtSpec(p,i,L.length)}return rtPass(it)&&!it.oc?rtPCol(rtPass(it)):/^#[0-9a-f]{6}$/i.test(it.c||"")?it.c:RTCOL[0]};
const rtAdded=it=>{const d=it.ts?new Date(it.ts):new Date(it.at+"T12:00");return isNaN(d)?"":"Added "+d.toLocaleDateString(undefined,Object.assign({month:"short",day:"numeric"},d.getFullYear()!==new Date().getFullYear()?{year:"numeric"}:{}))+(it.ts?", "+new Date(it.ts).toLocaleTimeString(undefined,{hour:"numeric",minute:"2-digit"}):""/* v2080: the time too; items from before it was kept only have their day */)};
const rtDone=()=>((data.routineDone||{})[today()])||{};
const rtPts=it=>Array.isArray(it.s)?it.s:[];
/* v2079: a line under an item is a point (a dash, just text) or a checkbox (k:1). Only checkboxes count */
const rtCks=it=>rtPts(it).filter(x=>x.k);
const rtFrac=(it,D)=>{const S=rtCks(it);return S.length?S.filter(x=>D[x.id]).length/S.length:D[it.id]?1:0};
let rtP={open:false,x:1,y:0};try{Object.assign(rtP,JSON.parse(localStorage.getItem("aot-rtn")||"{}"))}catch(_){}
/* v2071: it lives in one of the four corners: x 0 left / 1 right, y 0 top / 1 bottom. Let go anywhere and it glides to the nearest one */
const rtCorner=()=>{rtP.x=rtP.x>=.5?1:0;rtP.y=rtP.y>=.5?1:0};rtCorner();
const rtKeep=()=>{try{localStorage.setItem("aot-rtn",JSON.stringify(rtP))}catch(_){}};
let rtC=null,rtPa=null,rtNm=null,rtEd=false,rtUndo=null,rtDay=today(),rtSvT=0;
const rtSave=now=>{clearTimeout(rtSvT);if(now)save();else rtSvT=setTimeout(save,900)};
const rtI=(p,w=16)=>`<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">${p}</svg>`;
const RTCK=rtI('<path d="M4 12.5l5 5L20 6.5"/>',"100%").replace('stroke-width="1.7"','stroke-width="2"'),RTX=rtI('<path d="M6 6l12 12M18 6L6 18"/>',14);
/* v2086: done = a bold ring with a check in the center of the whole item (halfway between its top and its bottom), the item dims behind it */
const RTOK=`<u class="rtn-ok" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none" stroke="#3ddc84" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="24" r="20.5" fill="#0a1020" stroke-width="5.5"/><path d="M15 24.6l6.4 6.4 12-13" stroke-width="5.5"/></svg></u>`;
/* v2118: an item folds down to just its name (cl:1): tap its number / arrow. Folded and done: the check stands where its box is */
const RTFO='<svg class="rtn-fo" viewBox="0 0 10 10" width="9" height="9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3.5l3 3 3-3"/></svg>';
const rtFold=it=>{if(it.cl)delete it.cl;else it.cl=1;rtSave(1);rtPaint(1)};
/* v2119: one button for all of them: anything open = collapse all, everything folded = expand all */
const rtAllB=L=>{const o=L.some(it=>!it.cl),l=o?"Collapse all":"Expand all";return `<button type="button" class="rtn-all" data-rt="all" aria-label="${l}" title="${l}">${rtI(o?'<path d="M7 4l5 5 5-5M7 20l5-5 5 5"/>':'<path d="M7 9l5-5 5 5M7 15l5 5 5-5"/>',18)}</button>`};
/* the colors of the whole list */
const rtSpH=()=>{const p=rtSp(),q=(data.routine||{}).sp||{},B=(d,l,on)=>`<button type="button" data-rt="sp" data-d="${d}" aria-pressed="${on}">${l}</button>`,C=(w,l)=>`<label style="--nc:${rtSpEnd(q,w)}">${l}<i></i><input type="color" data-rtsp="${w}" value="${rtSpEnd(q,w)}" aria-label="${l}"></label>`;
  return `<div class="rtn-co" role="group" aria-label="Colors">${B("","Own colors",!p)}${B("0","Spectrum ↓",!!p&&!p.up)}${B("1","Spectrum ↑",!!p&&!!p.up)}${p?`<hr><button type="button" data-rt="sprb" aria-pressed="${!p.a&&!p.b}">Rainbow</button>${C("a","From")}${C("b","To")}`:""}</div>`};
const rtSeg=D=>`<div class="rtn-sg">${RT().map(it=>`<u><i style="width:${Math.round(rtFrac(it,D)*100)}%"></i></u>`).join("")}</div>`;
function rtHTML(){const L=RT(),D=rtDone(),n=L.filter(it=>rtFrac(it,D)===1).length;
  if(!rtP.open)return `<button type="button" class="rtn-tag" data-rt="open" aria-label="Open routine${L.length?`, ${n} of ${L.length} done`:""}"><span>Routine</span><b>${L.length?n+"/"+L.length:"+"}</b>${L.length?rtSeg(D):""}</button>`;
  const nw=new Date(),day=nw.toLocaleDateString(undefined,{weekday:"short"})+" "+nw.getDate();
  /* v2083: editing looks exactly like not editing - same head, same numbers, same rows; the words just become boxes you can type in, and the options stand under each item */
  const head=`<div class="rtn-h" data-rtdrag><span>Routine</span><em>${esc(day)}<u data-rtclk></u></em>${L.length?`<button type="button" data-rt="${rtEd?"done":"edit"}" aria-pressed="${rtEd}" aria-label="${rtEd?"Done editing":"Edit routine"}" title="${rtEd?"Done":"Edit"}">${rtI('<path d="M4 20h4L19 9l-4-4L4 16z"/>')}</button>`:""}<button type="button" data-rt="shrink" aria-label="Shrink" title="Shrink">${rtI('<path d="M5 12h14"/>')}</button></div>`;
  if(!L.length)return head+`<div class="rtn-0"><p>Things you do every day. The checks clear at midnight.</p><button type="button" data-rt="add">+ Add item</button></div>`;
  const E=rtEd,box=(f,v,ph,lb,mx)=>`<textarea rows="1" data-rtf="${f}" placeholder="${ph}" aria-label="${lb}" maxlength="${mx}" autocomplete="off"${f==="n"?"":' enterkeyhint="next"'}>${esc(v||"")}</textarea>`,
    no=(a,l)=>E?`<button type="button" class="rtn-x" data-rt="${a}" aria-label="Delete ${l}" title="Delete">${RTX}</button>`:"",
    NT=it=>`<em class="rtn-nt">${E?box("n",it.n,"Note","Note",2000):esc(it.n)}</em>`,
    opt=(it,NN)=>`<div class="rtn-ad"><button type="button" data-rt="addp">+ Point</button><button type="button" data-rt="addc">+ Checkbox</button>${it.n==null?'<button type="button" data-rt="addn">+ Note</button>':NN?'<button type="button" data-rt="name">+ Name</button>':""}<hr>${(data.passions||[]).length?`<button type="button" data-rt="pas" class="${rtPass(it)?"cl":""}"${rtPass(it)?` style="--nc:${rtPCol(rtPass(it))}"`:""} aria-expanded="${rtPa===it.id}">${rtPass(it)?esc(rtPass(it).name):"+ Passion"}</button>`:""}${rtSp()?"":`<button type="button" data-rt="col" class="cl" aria-expanded="${rtC===it.id}">Color</button>`}<button type="button" data-rt="del" class="de">Delete</button></div>${rtPa===it.id?`<div class="rtn-ps" role="group" aria-label="Passion">${data.passions.map(q=>`<button type="button" data-rt="setp" data-p="${esc(q.id)}" style="--nc:${rtPCol(q)}" aria-pressed="${it.p===q.id}">${esc(q.name)}</button>`).join("")}${rtPass(it)?`<button type="button" data-rt="setp" data-p="" class="no">None</button>`:""}</div>`:""}${rtC===it.id&&!rtSp()?`<div class="rtn-sw">${rtPass(it)?`<button type="button" data-rt="setc" data-c="" class="pa" style="--nc:${rtPCol(rtPass(it))}" aria-pressed="${!it.oc}">Color of ${esc(rtPass(it).name)}</button>`:""}${RTCOL.map(c=>`<button type="button" data-rt="setc" data-c="${c}" style="--nc:${c}" aria-label="Color ${c}" aria-pressed="${(!rtPass(it)||!!it.oc)&&c===rtCol(it).toLowerCase()}"></button>`).join("")}<label title="Any color"><input type="color" value="${rtCol(it)}" data-rtc aria-label="Any color"><span>+</span></label></div>`:""}`,
    row=(it,i)=>{const S=rtPts(it),d=rtFrac(it,D)===1,hasN=E?it.n!=null:!!it.n,NN=!it.t&&hasN&&rtNm!==it.id/* no name: the note stands in its place */,K=hasN&&!NN,ck=`role="checkbox" aria-checked="${d}" data-rtck="${it.id}"`,w=NN?NT(it):E?box("t",it.t,hasN?"Name (optional)":"What do you do every day?","Name",200):esc(it.t);
      const cl=!!it.cl,F=l=>`<b data-rtfo${E?" data-rtgrip":""} title="${E?"Drag to reorder, tap to ":""}${cl?(E?"open":"Open"):(E?"fold":"Fold")}"><s>${l}</s>${RTFO}</b>`;
      return `<div class="rtn-i${d?" d":""}${it.t?"":" nn"}${cl?" cl":""}" data-rtit="${it.id}" style="--nc:${rtCol(it)}">${E?`<div class="rtn-r">${F(i+1)}<span>${w}</span><i ${ck} tabindex="0" aria-label="Done today"></i></div>`:`<button type="button" class="rtn-r" ${ck}>${F(i+1)}<span>${w}</span><i></i></button>`}${!cl&&(K||S.length)?`<div class="rtn-k">${K?`<div class="rtn-no">${NT(it)}${no("deln","note")}</div>`:""}${S.map(x=>{const c=!!D[x.id],cl=`rtn-r pt${x.k?" ck"+(c?" d":""):""}`,bx=x.k?`<i>${c?RTCK:""}</i>`:"";
        return E?`<div class="${cl}" data-rtpt="${x.id}">${bx}<span>${box("p",x.t,x.k?"Checkbox":"Point",x.k?"Checkbox":"Point",200)}</span><button type="button" class="rtn-m" data-rt="kind" aria-label="${x.k?"Checkbox, tap for a point":"Point, tap for a checkbox"}" title="${x.k?"Make it a point":"Make it a checkbox"}"></button>${no("delp","line")}</div>`:x.k?`<button type="button" class="${cl}" role="checkbox" aria-checked="${c}" data-rtck="${x.id}">${bx}<span>${esc(x.t)}</span></button>`:`<div class="${cl}"><span>${esc(x.t)}</span></div>`}).join("")}</div>`:""}${cl?"":`<small>${rtPass(it)?`<b>${esc(rtPass(it).name)}</b>`:""}<span>${esc(rtAdded(it))}</span></small>`}${d?RTOK:""}${E&&!cl?opt(it,NN):""}</div>`};
  return head+`<div class="rtn-n">${n}<s>/${L.length}</s>${rtAllB(L)}</div>${rtSeg(D)}<div class="rtn-b">${L.map(row).join("")}</div>${E?`${rtUndo?`<div class="rtn-u"><span>Deleted</span><button type="button" data-rt="undo">Undo</button></div>`:""}${rtSpH()}<div class="rtn-f"><button type="button" data-rt="add">+ Add item</button><button type="button" class="ok" data-rt="done">Done</button></div>`:""}`}
/* the room it may use: inside the screen, above the bar at the bottom, above the keyboard */
function rtRoom(free){const V=window.visualViewport,W=document.documentElement.clientWidth,H=innerHeight,vh=V&&V.scale<1.01?V.height:H,key=H-vh>120;let b=key?vh+V.offsetTop:H;
  if(!key){const nb=document.querySelector(".navbtn"),nv=nb&&nb.parentElement,r=nv&&nv.getBoundingClientRect();if(r&&r.width>W*.6&&r.top>H/2)b=Math.min(b,r.top);
    /* bottom right: above the round buttons that are already there */
    if(!free&&rtP.y===1&&(rtP.x===1||rtP.open&&W<480))["bxFab","bPinFab","bPriv"].forEach(id=>{const f=document.getElementById(id),q=f&&f.getBoundingClientRect();if(q&&q.height&&q.right>W-120&&q.bottom>H-300&&getComputedStyle(f).visibility!=="hidden")b=Math.min(b,q.top)})}
  const cs=getComputedStyle(document.documentElement),st=parseFloat(cs.getPropertyValue("--rtsafe"))||0;return {l:10,t:(key?V.offsetTop:0)+10+st,r:W-10,b:b-10}}
function rtPlace(){const el=document.getElementById("rtn");if(!el||el.hidden)return;const R=rtRoom();el.style.maxHeight=Math.max(160,R.b-R.t)+"px";const w=el.offsetWidth,h=el.offsetHeight;
  el.style.left=Math.round(R.l+Math.max(0,R.r-R.l-w)*rtP.x)+"px";el.style.top=Math.round(R.t+Math.max(0,R.b-R.t-h)*rtP.y)+"px"}
let rtStay=()=>{};
/* with a spectrum: the colors follow the places on the screen, also while an item is dragged */
function rtTint(){const p=rtSp();if(!p)return;const S=[...document.querySelectorAll("#rtn [data-rtit]")];S.forEach((r,i)=>r.style.setProperty("--nc",rtSpec(p,i,S.length)))}
/* top of the item -> its bottom, halve it. While editing, the options under it don't count: the check stays where it is */
function rtMid(){document.querySelectorAll("#rtn .rtn-i>.rtn-ok").forEach(o=>{const r=o.parentElement,t=r.getBoundingClientRect().top;if(r.classList.contains("cl")){const q=r.querySelector(".rtn-r>i").getBoundingClientRect(),z=r.getBoundingClientRect();o.style.top=(q.top+q.height/2-t).toFixed(2)+"px";o.style.left=(q.left+q.width/2-z.left).toFixed(2)+"px";return}const m=r.querySelector(":scope>small"),c=getComputedStyle(r),h=m.getBoundingClientRect().bottom-t+(parseFloat(getComputedStyle(m).marginBottom)||0)+parseFloat(c.paddingBottom)+(r===r.parentElement.lastElementChild?0:1);o.style.top=(h/2).toFixed(2)+"px"})}
const rtGrow=t=>{const b=t.closest(".rtn-b"),y=b?b.scrollTop:0;const z=parseFloat(getComputedStyle(t).getPropertyValue("--z"))||1;t.style.height="auto";const h=t.scrollHeight;t.style.height=h+"px";t.style.marginBottom=z<1?-(h*(1-z))+"px":"";/* small text is a 16px box drawn smaller: iPhone and iPad zoom the page into anything under 16px */if(b&&b.scrollTop!==y)b.scrollTop=y};
/* v2117: the time stands next to the date by itself and keeps going; only its text changes, nothing is redrawn */
function rtClk(){const u=document.querySelector("#rtn [data-rtclk]"),t=" · "+new Date().toLocaleTimeString(undefined,{hour:"numeric",minute:"2-digit"});if(u&&u.textContent!==t)u.textContent=t}
function rtPaint(force){let el=document.getElementById("rtn");if(!el){el=document.createElement("section");el.id="rtn";el.setAttribute("aria-label","Routine");document.body.append(el);rtWire(el)}
  const a=document.activeElement;if(!force&&rtEd&&a&&el.contains(a)&&/INPUT|TEXTAREA/.test(a.tagName))return;/* never redraw under someone typing */
  const hide=(!RT().length&&!rtP.open&&tab!=="dash")||document.body.classList.contains("authing");if(el.hidden!==hide)el.hidden=hide;if(hide)return;
  el.className=(rtP.open?"open":"tag")+(rtEd&&rtP.open?" ed":"")+(el.classList.contains("rtsnap")?" rtsnap":"")+(el.classList.contains("rtmv")?" rtmv":"");const h=rtHTML();if(force||el.__h!==h){const b=el.querySelector(".rtn-b"),y=b?b.scrollTop:0,bt=b?b.getBoundingClientRect().top:0,an=y?[...b.querySelectorAll("[data-rtit]")].find(r=>r.getBoundingClientRect().bottom>bt+1):null,ai=an&&an.dataset.rtit,ao=an?an.getBoundingClientRect().top:0;
    el.innerHTML=h;el.__h=h;rtClk();el.querySelectorAll("textarea").forEach(rtGrow);rtMid();rtPlace();const c=el.querySelector(".rtn-b");if(c&&y){c.scrollTop=y;const n=ai&&[...c.querySelectorAll("[data-rtit]")].find(r=>r.dataset.rtit===ai);if(n)c.scrollTop+=n.getBoundingClientRect().top-ao;rtStay(c,n,ao)}else if(c)rtStay(c,null)}rtPlace()}
function rtClean(){const L=RT();L.forEach(it=>{it.t=(it.t||"").trim();if(it.n!=null){it.n=it.n.trim();if(!it.n)delete it.n}it.s=rtPts(it).filter(x=>(x.t=(x.t||"").trim()))});data.routine.items=L.filter(it=>it.t||it.n||it.s.length)/* a name is not required */}
function rtCheck(id){const T=today(),A=data.routineDone=data.routineDone||{},K=rtDay;Object.keys(A).forEach(k=>{if(k<T&&k!==hbAgo(1))delete A[k]});const D=A[T]=A[T]||{},it=RT().find(x=>x.id===id);
  const set=(k,v)=>{if(v)D[k]=1;else delete D[k]};
  if(it&&rtCks(it).length){const v=rtFrac(it,D)<1;rtCks(it).forEach(x=>set(x.id,v))}else set(id,!D[id]);rtSave(1);rtPaint(1);try{navigator.vibrate&&navigator.vibrate(8)}catch(_){}}
/* v2082: Routine never scrolls anything: not the page, not its own list */
function rtFocus(q){const i=document.querySelector("#rtn "+q);if(i)i.focus({preventScroll:true})}
function rtAct(a,t){const L=RT(),row=t.closest("[data-rtit]"),it=row&&L.find(x=>x.id===row.dataset.rtit);let f="";if(a!=="undo"&&a!=="del"&&a!=="delp"&&a!=="deln")rtUndo=null;
  if(a==="open"){rtP.open=true;rtKeep()}
  else if(a==="shrink"){if(rtEd){rtClean();rtEd=false;rtSave(1)}rtP.open=false;rtKeep()}
  else if(a==="edit"){rtEd=true;rtC=rtPa=rtNm=null}
  else if(a==="done"){rtNm=null;rtClean();rtEd=false;rtSave(1)}
  else if(a==="add"){const n={id:uid(),t:"",s:[],at:today(),ts:Date.now()};L.push(n);rtEd=true;f=`[data-rtit="${n.id}"] [data-rtf=t]`}
  else if(a==="kind"&&it){const x=rtPts(it).find(x=>x.id===t.closest("[data-rtpt]").dataset.rtpt);if(x){if(x.k)delete x.k;else x.k=1;rtSave(1)}}
  else if((a==="addp"||a==="addc")&&it){it.s=rtPts(it);const n={id:uid(),t:""},P=t.closest("[data-rtpt]"),i=P?it.s.findIndex(x=>x.id===P.dataset.rtpt):-1;if(P&&i>=0?it.s[i].k:a==="addc")n.k=1;/* Enter makes another of the same kind */it.s.splice(i<0?it.s.length:i+1,0,n);f=`[data-rtpt="${n.id}"] textarea`}
  else if(a==="addn"&&it){it.n="";f=`[data-rtit="${it.id}"] [data-rtf=n]`}
  else if(a==="deln"&&it){rtUndo={n:it.n,p:it.id,note:1};delete it.n;rtSave(1)}
  else if(a==="all"){const o=L.some(x=>!x.cl);L.forEach(x=>{if(o)x.cl=1;else delete x.cl});rtSave(1)}
  else if(a==="name"&&it){rtNm=it.id;f=`[data-rtit="${it.id}"] [data-rtf=t]`}
  else if(a==="col"&&it){rtC=rtC===it.id?null:it.id;rtPa=null}
  else if(a==="pas"&&it){rtPa=rtPa===it.id?null:it.id;rtC=null}
  else if(a==="setp"&&it){if(t.dataset.p)it.p=t.dataset.p;else delete it.p;delete it.oc;/* a new passion brings its color */rtPa=null;rtSave(1)}
  else if(a==="setc"&&it){if(t.dataset.c){it.c=t.dataset.c;if(rtPass(it))it.oc=1}else delete it.oc;rtC=null;rtSave(1)}
  else if(a==="sp"){const R0=data.routine,d=t.dataset.d;R0.sp=Object.assign({},R0.sp,{on:d===""?0:1,up:d==="1"?1:0});rtC=null;rtSave(1)}
  else if(a==="sprb"){const q=Object.assign({},data.routine.sp);delete q.a;delete q.b;data.routine.sp=q;rtSave(1)}
  else if(a==="del"&&it){rtUndo={i:L.indexOf(it),o:it};L.splice(rtUndo.i,1);rtSave(1)}
  else if(a==="delp"&&it){const p=t.closest("[data-rtpt]").dataset.rtpt,i=rtPts(it).findIndex(x=>x.id===p);if(i>=0){rtUndo={i,o:it.s[i],p:it.id};it.s.splice(i,1);rtSave(1)}}
  else if(a==="undo"&&rtUndo){const U=rtUndo,P=U.p&&L.find(x=>x.id===U.p);if(U.note){if(P)P.n=U.n}else if(U.p){if(P)(P.s=rtPts(P)).splice(U.i,0,U.o)}else L.splice(U.i,0,U.o);rtUndo=null;rtSave(1)}
  rtPaint(1);if(f)rtFocus(f)}
function rtWire(el){
  let drag=null,skip=0;
  el.addEventListener("click",e=>{if(Date.now()<skip){e.preventDefault();e.stopPropagation();return}const fo=e.target.closest("[data-rtfo]");if(fo){if(!rtEd)rtFold(RT().find(x=>x.id===fo.closest("[data-rtit]").dataset.rtit));return}const c=e.target.closest("[data-rtck]"),a=e.target.closest("[data-rt]");if(c)rtCheck(c.dataset.rtck);else if(a)rtAct(a.dataset.rt,a)});
  el.addEventListener("input",e=>{if("rtc" in e.target.dataset){const row=e.target.closest("[data-rtit]"),it=RT().find(x=>x.id===row.dataset.rtit);if(it){it.c=e.target.value;if(rtPass(it))it.oc=1;row.style.setProperty("--nc",it.c);rtSave()}return}if(e.target.dataset.rtsp){const q=data.routine.sp;if(q){const o=e.target.dataset.rtsp==="a"?"b":"a",ov=rtSpEnd(q,o);q[e.target.dataset.rtsp]=e.target.value;q[o]=ov;e.target.parentElement.style.setProperty("--nc",e.target.value);const rb=el.querySelector("[data-rt=sprb]");if(rb)rb.setAttribute("aria-pressed","false");rtTint();rtSave()}return}const k=e.target.dataset.rtf;if(!k)return;/* v2071: every box grows with its words; an item or a point stays one paragraph */if(k!=="n"&&/[\r\n]/.test(e.target.value))e.target.value=e.target.value.replace(/\s*[\r\n]+\s*/g," ");const it=RT().find(x=>x.id===e.target.closest("[data-rtit]").dataset.rtit);if(!it)return;if(k==="p"){const p=rtPts(it).find(x=>x.id===e.target.closest("[data-rtpt]").dataset.rtpt);if(p)p.t=e.target.value}else{it[k]=e.target.value;if(k==="t")e.target.closest("[data-rtit]").classList.toggle("nn",!it.t)}rtGrow(e.target);rtMid();rtPlace();rtSave()});
  el.addEventListener("keydown",e=>{if(e.isComposing)return;if(e.key==="Enter"&&e.target.matches("[data-rtf=t],[data-rtf=p]")){e.preventDefault();if(!e.target.value.trim())rtAct("done",e.target);else rtAct(e.target.dataset.rtf==="p"?"addp":"add",e.target)}else if(e.key==="Escape"){e.stopPropagation();rtAct(rtEd?"done":"shrink",e.target)}});
  /* drag by the head (or the whole tag); a short tap stays a tap. The number of an item drags the item up or down */
  el.addEventListener("pointerdown",e=>{if(e.button)return;skip=0;/* only the click that ends a drag is swallowed, never a new tap */const g=e.target.closest("[data-rtgrip]"),h=e.target.closest(".rtn-tag,[data-rtdrag]");if(g){e.preventDefault();const row=g.closest("[data-rtit]");drag={row,id:e.pointerId,y:e.clientY,t:Date.now(),o:[...el.querySelectorAll("[data-rtit]")].indexOf(row)};row.classList.add("rtmv")}else if(h){const r=el.getBoundingClientRect();drag={id:e.pointerId,x0:e.clientX,y0:e.clientY,dx:e.clientX-r.left,dy:e.clientY-r.top,on:false,tag:e.target.closest(".rtn-tag")}}});
  addEventListener("pointermove",e=>{if(!drag||e.pointerId!==drag.id)return;
    if(drag.row){const S=[...el.querySelectorAll("[data-rtit]")],i=S.indexOf(drag.row),up=S[i-1],dn=S[i+1],mid=x=>{const r=x.getBoundingClientRect();return r.top+r.height/2};if(up&&e.clientY<mid(up))up.before(drag.row);else if(dn&&e.clientY>mid(dn))dn.after(drag.row);[...el.querySelectorAll("[data-rtgrip]")].forEach((x,n)=>{x.firstChild.textContent=n+1});rtTint();return}
    if(!drag.on&&Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)<6)return;drag.on=true;el.classList.remove("rtsnap");el.classList.add("rtmv");const R=rtRoom(1),fw=R.r-R.l-el.offsetWidth,fh=R.b-R.t-el.offsetHeight,cl=v=>Math.min(1,Math.max(0,v));rtP.x=fw>0?cl((e.clientX-drag.dx-R.l)/fw):0;rtP.y=fh>0?cl((e.clientY-drag.dy-R.t)/fh):0;el.style.left=Math.round(R.l+Math.max(0,fw)*rtP.x)+"px";el.style.top=Math.round(R.t+Math.max(0,fh)*rtP.y)+"px"});
  const end=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;el.classList.remove("rtmv");if(d.row){d.row.classList.remove("rtmv");const O=[...el.querySelectorAll("[data-rtit]")].map(x=>x.dataset.rtit);RT().sort((a,b)=>O.indexOf(a.id)-O.indexOf(b.id));/* not moved = a tap: fold or open it */if(e.type==="pointerup"&&O.indexOf(d.row.dataset.rtit)===d.o&&Math.abs(e.clientY-d.y)<6)rtFold(RT()[d.o]);else{rtSave(1);rtPaint(1)}}else if(d.on){skip=Date.now()+350;/* the corner the card is nearest to */rtCorner();rtKeep();el.classList.add("rtsnap");rtPlace();setTimeout(()=>el.classList.remove("rtsnap"),320)}else if(d.tag&&e.type==="pointerup"){skip=Date.now()+350;/* opens on the finger up itself: right after a drag the browser may send no click */rtAct("open",d.tag)}};
  addEventListener("pointerup",end);addEventListener("pointercancel",end)}
{const r0=render;render=function(){const r=r0.apply(this,arguments);try{rtPaint()}catch(e){console.error(e)}return r};Object.assign(render,r0)}
new MutationObserver(()=>{try{rtPaint()}catch(e){console.error(e)}}).observe(document.body,{attributes:true,attributeFilter:["class"]});
/* midnight, or the app opened again the next day: everything is unchecked */
const rtTick=()=>{const t=today();if(t!==rtDay){rtDay=t;rtPaint(1)}};
setInterval(rtTick,15000);setInterval(rtClk,2000);document.addEventListener("visibilitychange",()=>{if(!document.hidden){rtTick();rtClk()}});
addEventListener("resize",()=>{document.querySelectorAll("#rtn textarea").forEach(rtGrow);rtMid();rtPlace()});
if(window.visualViewport)visualViewport.addEventListener("resize",()=>rtPlace());/* the keyboard: the card only stays above it */

/* v2085: ONE rule: when an item's height changes, it slides from the height it had to the new one. The change starts it, nothing calls it: this watches the panel itself (options showing up or going away, a line added, deleted, wrapping while you type...).
   The item you look at keeps its place on the screen the whole way */
(function(){const MS=280;let known=null,list=null,run=null,obs=null;/* known: id -> height on the screen now */
  const items=c=>[...c.children].filter(r=>r.dataset.rtit),hOf=r=>r.getBoundingClientRect().height,EASE={duration:MS,easing:"cubic-bezier(.3,.7,.2,1)"},still=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,OPT=".rtn-ad,.rtn-ps,.rtn-sw";
  const drop=()=>obs.takeRecords();/* our own touches are not changes */
  const calm=c=>{(run?run.an:[]).forEach(a=>{a.onfinish=null;a.cancel()});c.querySelectorAll("[data-gh]").forEach(x=>x.remove());items(c).forEach(r=>{r.style.clipPath=""})};
  function look(recs){const el=document.getElementById("rtn"),c=el&&el.querySelector(".rtn-b");if(!c){known=list=run=null;return}
    if(!recs.some(r=>r.type==="childList"||r.target.tagName==="TEXTAREA"))return;
    calm(c);const L=items(c),now={},foot=el.querySelector(".rtn-f");L.forEach(r=>now[r.dataset.rtit]=hOf(r));now.__f=foot?hOf(foot):0;const was=known;known=now;run=null;list=c;
    if(!was||still()||!c.animate){drop();return}
    const old={};recs.forEach(r=>r.removedNodes.forEach(n=>{if(n.nodeType===1&&n.matches(".rtn-b"))items(n).forEach(q=>old[q.dataset.rtit]=[...q.children].filter(x=>x.matches(OPT)&&!x.dataset.gh))}));
    const an=[],go=(x,k)=>{const a=x.animate(k,EASE);an.push(a);return a},moved=[];
    L.forEach(r=>{const id=r.dataset.rtit,a=was[id]||0,b=now[id];if(Math.abs(a-b)<2)return;moved.push(r);const opts=[...r.children].filter(x=>x.matches(OPT)),o=old[id]||[];
      if(!was[id])go(r,[{opacity:0},{opacity:1}]);else if(opts.length&&old[id]&&!o.length)opts.forEach(x=>go(x,[{opacity:0},{opacity:1}]));else if(!opts.length)o.forEach(x=>{x.dataset.gh=1;x.inert=true;r.append(x);go(x,[{opacity:1},{opacity:0}])});
      r.style.clipPath="inset(0 -20px)";go(r,[{height:a+"px"},{height:b+"px"}])});
    let gap=0,pos=0;Object.keys(was).filter(k=>k!=="__f").forEach(id=>{const n=L.findIndex(r=>r.dataset.rtit===id);if(n<0)gap+=was[id];else{if(gap)go(L[n],[{marginTop:gap+"px"},{marginTop:0}]);gap=0;pos=n+1}});if(gap)go(c,[{paddingBottom:gap+"px"},{paddingBottom:0}]);
    if(foot&&!was.__f)go(foot,[{height:0,opacity:0,paddingTop:0,paddingBottom:0},{height:now.__f+"px",opacity:1}]);else if(!foot&&was.__f)go(c,[{marginBottom:was.__f+"px"},{marginBottom:0}]);
    if(!an.length){drop();return}
    const top=c.getBoundingClientRect().top,sy=c.scrollTop,at=keep&&keep.c===c?keep:null,me=run={an},t0=performance.now();
    (function step(){if(run!==me||!c.isConnected)return;rtPlace();if(at&&!at.off){const d=at.r.getBoundingClientRect().top-at.y;if(Math.abs(d)>.5)c.scrollTop+=d}
      L.forEach(r=>known[r.dataset.rtit]=hOf(r));
      if(an.some(a=>a.playState!=="finished")&&performance.now()-t0<MS*4){drop();requestAnimationFrame(step);return}
      calm(c);L.forEach(r=>known[r.dataset.rtit]=hOf(r));run=null;rtPlace();if(at&&!at.off){const d=at.r.getBoundingClientRect().top-at.y;if(Math.abs(d)>.5)c.scrollTop+=d}drop()})()}
  let keep=null;rtStay=(c,r,y)=>{keep=r?{c,r,y,off:false}:null};
  ["touchmove","wheel"].forEach(k=>addEventListener(k,()=>{if(keep)keep.off=true},{passive:true,capture:true}));/* your finger wins */
  obs=new MutationObserver(r=>{try{look(r)}catch(e){console.error(e)}});
  const start=()=>{const el=document.getElementById("rtn");if(!el){requestAnimationFrame(start);return}obs.observe(el,{childList:true,subtree:true,attributes:true,attributeFilter:["style"]});look([{type:"childList",removedNodes:[]}])};start()})();
