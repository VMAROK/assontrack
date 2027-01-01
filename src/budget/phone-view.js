/* ---------- phone only (v2150): the look picked from the demos.
   1 Income & expenses (B): one amount "of" the goal, a bar that fills up, a check when it's done   2 Transactions (A): two lines, in the group's color
   3 Calendar (A): light X's, the day's money easy to read   4 Bottom tabs (A): 5 of them, + in the middle; nothing floats over the page any more.
   The rows are drawn from what the list already worked out, so every rule (xN, paid ahead, extras, totals) stays in one place. iPad and computer: unchanged ---------- */
const pvOn=()=>document.documentElement.classList.contains("phone");
const PVI=(d,s=20,w=2)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const PVP={plus:'<path d="M12 5v14M5 12h14"/>',more:'<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',ck:'<path d="M5 12.5l4.600 4.600L19 7.500"/>',filt:'<path d="M4 6h16M7 12h10M10 18h4"/>',eye:'<path d="M2 12s3.600-7 10-7 10 7 10 7-3.600 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',pin:'<path d="M9 3h6l-1 7 3.500 3.500h-11L10 10z"/><path d="M12 13.500V21"/>',card:'<rect x="3" y="5" width="18" height="14" rx="2.500"/><path d="M3 10h18"/>',bag:'<path d="M6 7h12l-1 13H7L6 7z"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/>',file:'<path d="M7 3h7l5 5v13H7zM14 3v5h5M12 17v-6M9.500 13.500L12 11l2.500 2.500"/>'};
const pvNum=s=>parseFloat(String(s||"").replace(/[^0-9.]/g,""))||0,pvPct={};
/* 1 */
/* v2178: an item's dates are numbers with the year, 01/05/2027 instead of January 5 */
const bMD=d=>`${d.slice(5,7)}/${d.slice(8,10)}/${d.slice(0,4)}`;
{const p0=bPPInfo;bPPInfo=function(){const I=p0.apply(this,arguments);if(I)[I,...(I.x||[])].forEach(o=>{if(o.d&&!o.win)o.t=(o.t.startsWith("~")?"~":"")+bMD(o.d)});return I}}
/* v2176: the day of the next payment. Paid = the one after the month you're looking at; paying \u00d73 = the first one after those 3 */
function pvNext(it,W,done){try{if(it.paused||it.cyc==="none"||it.endMode==="total"&&+it.total>0&&bTotLeft(it)<=0)return "";const [a,z]=bSelRange(),T=today(),I=bPPInfo(it);let f=W?W.W.e:done?ymd(bAddD(bDate(z),1)):"";
  if(!f){if(I&&I.c==="next"&&I.d)return I.d;if(!it.start||it.cyc==="cus"||bMockLive())return "";f=a>T||z<T?a:T;const x=bDate(f);x.setDate(x.getDate()+800);return bDueL(it,f,ymd(x))[0]||""}if(f<T)f=T;if(!it.start)return f.slice(8)==="01"?f:bAddM(f.slice(0,8)+"01",1);if(it.cyc==="cus")return I&&I.d||"";const x=bDate(f);x.setDate(x.getDate()+800);return bDueL(it,f,ymd(x))[0]||""}catch(e){console.error(e);return ""}}
/* the numbers in the bar stay clear of the marker and shrink only when they don't fit; the amounts share one width so the lines run straight */
function pvFit(){const R=document.createRange(),tw=n=>{R.selectNodeContents(n);return R.getBoundingClientRect().width},E=[...document.querySelectorAll("#view .pvr>.pv")].filter(e=>e.offsetWidth);if(!E.length)return;
  const A=Math.ceil(Math.max(...E.map(e=>tw(e.lastElementChild))))+19+"px",st=document.documentElement.style;if(st.getPropertyValue("--pva")!==A){st.setProperty("--pva",A);E.forEach(e=>e.__f=0)}
  E.forEach(e=>{const B=e.querySelector(".pvq-b"),w=B.clientWidth;if(!w||e.__f===w)return;e.__f=w;const L=[...B.querySelectorAll(".pvq-t")],M=B.querySelector(".btb-m"),set=(k,v)=>L.forEach(x=>x.style[k]=v);set("fontSize","");set("padding","");const T=e.__t||(e.__t=L[0].textContent),put=t=>L.forEach(x=>{if(x.textContent!==t)x.textContent=t});put(T);let n=tw(L[0]),f=11;const short=()=>{put(T.replace(/\d[\d,]*(\.\d+)?/g,q=>{const v=parseFloat(q.replace(/,/g,""));return v>=1e4?(v/1000).toFixed(1).replace(/\.0$/,"")+"k":q}));n=tw(L[0])};const k=M?parseFloat(M.style.left)/100*w:-9;
    const fit=r=>{if(n>r){f=Math.max(8.5,Math.floor(f*r/n*10)/10);set("fontSize",f+"px");n=tw(L[0])}};if(n*.78>w-6)short();fit(w-6);if(!M||k<(w-n)/2-3||k>(w+n)/2+3)return;const l=k-5,r=w-k-5,S=Math.max(l,r);if(S-2<n*8.5/f)short();if(S-2<n*8.5/f)return;fit(S-2);set("padding",r>=l?`0 0 0 ${k+2}px`:`0 ${w-k+2}px 0 0`)})}
addEventListener("resize",()=>{if(pvOn()&&tab==="budget")pvFit()});
function pvRows(){if(!pvOn()||tab!=="budget")return;const by=new Map(B().items.map(i=>[String(i.id),i])),mv=[];
  document.querySelectorAll("#view .panel.bpx .bpx-r[data-bedit]").forEach(r=>{const it=by.get(r.dataset.bedit),q=s=>r.querySelector(s),N=q(".bpx-t>b"),A=q(".bpx-a .bpa.act b"),G=q(".bpx-a .bpa.plan b");if(!it||!N)return;
    const inc=it.kind==="inc",done=r.classList.contains("bgoal"),at=A?A.textContent.trim():"",none=!A||/none/i.test(at)||!pvNum(at),a=none?0:pvNum(at),g=G?pvNum(G.textContent):0,over=!inc&&g>0&&a>g+.004,
      z=G?G.textContent.replace(/[\d.,]+/,"0"):"$0",pl=q(".bpx-t>.bpl"),nx=pl&&pl.querySelector(".bpl-next"),cal=q(":scope>.bcalc-b"),x=q(".bpa-x"),tot=q(".btotw .btb");
    /* v2179, from the notebook drawing: due date | item, bar with paid/owed inside, calculator \u00d73 | goal. All on one line; ! = Priority */
    const W=bWinInfo(it),nd=pvNext(it,W,done||!!(W&&W.full)),m=v=>bMoney(v,Math.abs(v-Math.round(v))<.005?0:undefined),B0=tot&&tot.querySelector(".btb-b>i"),M=tot&&tot.querySelector(".btb-m"),tl=it.endMode==="total"&&+it.total>0&&!bMockLive(),T=tot&&tot.querySelector(".btb-n"),two=W&&!tl,
      p=two?Math.min(100,W.paid/W.total*100).toFixed(1):B0?B0.dataset.p:"0",t=two?m(W.paid)+"/"+m(W.total):T?T.textContent.replace(/^(Paid off|All received).*/,"$1").replace(" of ","/"):"",
      D=nd?`<span class="pvq-d" role="button" tabindex="0" data-bpgo="${nd}" aria-label="${it.lvl==="Priority"?"Priority, ":""}next ${bMD(nd)}">`:`<span class="pvq-d">`,pr=it.lvl==="Priority"?'<i class="pvq-p" aria-hidden="true">!</i>':"",$=G&&g?G.textContent.trim():none?"\u2013":at;
    const h=`${D}${pr}${nd?`<b>${nd.slice(5,7)}/${nd.slice(8,10)}<small>${nd.slice(0,4)}</small></b>`:`<b>\u2013</b>`}</span><span class="pvq-m"><span class="pvq-n"><b class="pv-n">${N.innerHTML}</b>${done?`<i class="pv-ck" role="img" aria-label="${inc?"Received":"Paid"}">${PVI(PVP.ck,14,3.4)}</i>`:""}</span><span class="pvq-b btb" style="--p:${p}%;--ic:${bItCol(it)}" role="img" aria-label="${esc(t)} ${inc?"received":"paid"}"><i class="btb-b"><i data-p="${p}"></i></i>${M?M.outerHTML:""}<b class="pvq-t">${esc(t)}</b><b class="pvq-t in" aria-hidden="true">${esc(t)}</b></span><span class="pvq-c">${cal?cal.outerHTML:""}${W?`<i>\u00d7${W.W.n}</i>`:""}</span></span><span class="pvq-a" data-pvact>${esc($)}</span>`;
    let e=q(":scope>.pv");if(!e){e=document.createElement("span");e.className="pv";r.append(e);r.classList.add("pvr")}if(e.__h!==h){e.__h=h;e.innerHTML=h;e.__t="";const b=e.querySelector(".btb-b>i");if(b){const p=+b.dataset.p,o=pvPct[it.id];b.style.width=(o==null?p:o)+"%";if(o!=null&&Math.abs(o-p)>.05)mv.push([b,p]);pvPct[it.id]=p}e.__f=0}});pvFit();
  if(mv.length)requestAnimationFrame(()=>requestAnimationFrame(()=>mv.forEach(([b,p])=>b.style.width=p+"%")))}
/* 2: Sort, Names, Hide, the month and the full list sit behind one button */
let pvFl=false,pvSv=0;
function pvLed(){const L=document.getElementById("bLedger");if(!L)return;const on=pvOn();L.classList.toggle("pvl",on);L.classList.toggle("pvl-o",on&&pvFl);if(!on)return;const h=L.querySelector(".blg-h");if(!h)return;let t=h.querySelector(".pv-lt");
  if(!t){t=document.createElement("span");t.className="pv-lt";t.innerHTML=`<button type="button" data-pvfl aria-label="Sort and filter" title="Sort and filter">${PVI(PVP.filt)}</button><button type="button" data-pvadd="tx" aria-label="Add a transaction" title="Add a transaction">${PVI(PVP.plus,20,2.4)}</button>`;h.append(t)}t.firstChild.setAttribute("aria-pressed",pvFl);
  /* adding one = its own window on a phone, wherever you are on the page */
  let n=L.querySelector(".blg-new");if(n&&Date.now()-pvSv<1500){/* saved: the window closes (the list keeps an empty line open for the next one, a phone doesn't) */pvSv=0;bLgForm=null;toast("Saved");setTimeout(bLgRe,0);n.style.display="none";n=null}
  if(n&&!n.querySelector(".pv-fh")){n.insertAdjacentHTML("afterbegin",'<div class="pv-fh"><b>New transaction</b></div>');n.insertAdjacentHTML("beforeend",'<button type="submit" form="bLgForm" class="pv-save">Save</button>')}document.documentElement.classList.toggle("pv-form",!!n)}
/* 3 */
function pvCal(){if(!pvOn()||tab!=="budget")return;const C=[...document.querySelectorAll("#view .bc-grid .bc-d[data-bday]")];if(!C.length)return;const S={},put=(d,v)=>{S[d]=(S[d]||0)+v};
  (data.txns||[]).forEach(t=>{if(t.date&&(t.kind==="exp"||t.kind==="inc")&&!(typeof bLgHidden==="function"&&bLgHidden(t)))put(t.date,(t.kind==="inc"?1:-1)*Math.abs(+t.amt||0))});(B().spends||[]).forEach(s=>{if(s.d)put(s.d,-bSpAmt(s))});
  C.forEach(c=>{const v=Math.round(S[c.dataset.bday]||0),has=S[c.dataset.bday]!=null&&v!==0;let e=c.querySelector(".pv-am");c.classList.toggle("pv-has",has);if(!has){e&&e.remove();return}if(!e){e=document.createElement("span");c.append(e)}
    const f=Math.abs(v)>=10000?(Math.abs(v)/1000).toFixed(Math.abs(v)>=1e5?0:1)+"k":Math.abs(v).toLocaleString("en-US");e.className="pv-am "+(v>0?"in":"out");const tx=(v>0?"+":"\u2212")+((typeof bSym==="string"&&bSym)||"$")+f;if(e.textContent!==tx)e.textContent=tx})}
/* 4 */
const PVT=["dash","budget","+","habit","more"];
const pvBtn=k=>document.querySelector(`aside .navbtn[data-tab="${k}"]`),pvLab=b=>{const n=[...b.childNodes].filter(x=>x.nodeType===3).map(x=>x.textContent).join("").trim();return n||b.dataset.tab};
const pvIc=b=>{const s=b.querySelector("svg");return s?`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${s.innerHTML}</svg>`:""};
const pvRest=()=>["fuel","pass","rem","set"].map(pvBtn).filter(Boolean);
function pvNav(){const A=document.querySelector("aside");if(!A)return;let n=document.getElementById("pNav");const on=pvOn();A.classList.toggle("pvn",on);if(!on){n&&n.remove();return}
  if(!n){n=document.createElement("nav");n.id="pNav";n.setAttribute("aria-label","Sections");document.body.append(n)}
  const R=pvRest(),cur=R.find(b=>b.dataset.tab===tab),bg=document.querySelector('aside .navbtn[data-tab="rem"] .nbadge'),nb=bg&&bg.textContent.trim();
  const h=PVT.map(k=>{if(k==="+")return `<button type="button" class="pn-p" data-pvsheet="add" aria-label="Add"><i>${PVI(PVP.plus,26,2.6)}</i></button>`;
    if(k==="more")return `<button type="button" data-pvsheet="more" class="${cur?"on":""}" style="--c:${cur?cur.style.getPropertyValue("--c"):"#93a0c0"}">${cur?pvIc(cur):PVI(PVP.more,24,2.6)}<span>${cur?esc(pvLab(cur)):"More"}</span>${nb&&nb!=="0"&&!(cur&&cur.dataset.tab==="rem")?`<em>${esc(nb)}</em>`:""}</button>`;
    const b=pvBtn(k);return b?`<button type="button" data-pvtab="${k}" class="${tab===k?"on":""}" ${tab===k?'aria-current="page"':""} style="--c:${b.style.getPropertyValue("--c")}">${pvIc(b)}<span>${esc(pvLab(b))}</span></button>`:""}).join("");
  if(n.__h!==h){n.__h=h;n.innerHTML=h}const r=A.getBoundingClientRect(),H=Math.round(r.height)+"px";if(r.height&&n.style.height!==H)n.style.height=H}
function pvSheet(k){pvClose();if(!k)return;const w=document.createElement("div"),row=(a,ic,n,s,c)=>`<button type="button" ${a}>${`<i style="color:${c||"#cfdaf3"}">${ic}</i>`}<span><b>${n}</b>${s?`<small>${s}</small>`:""}</span></button>`;w.id="pvSh";
  const bud=tab==="budget",priv=document.documentElement.classList.contains("bpriv");
  w.innerHTML=`<div class="pvs-bg" data-pvx></div><div class="pvs" role="dialog" aria-label="${k==="add"?"Add":"More"}"><div class="pvs-h"><b>${k==="add"?"Add":"More"}</b><button type="button" data-pvx aria-label="Close">\u2715</button></div>${k==="add"
    ?row('data-pvadd="tx"',PVI(PVP.card,23),"Transaction","Money in or out","#5b8cff")+row('data-pvadd="imp"',PVI(PVP.file,23),"Bank statement","Import a PDF, screenshot or photo","#5b8cff")+row('data-pvadd="ext"',PVI(PVP.bag,23),"Extra","Something you bought","#ff8a95")+row('data-pvadd="meal"',pvIc(pvBtn("fuel")),"Meal","","#2f7bff")+row('data-pvadd="pass"',pvIc(pvBtn("pass")),"Passion","","#b99cff")
    :pvRest().map(b=>row(`data-pvtab="${b.dataset.tab}"`,pvIc(b),esc(pvLab(b)),"",b.style.getPropertyValue("--c"))).join("")+(bud?`<hr>`+row('data-pvset="priv"',PVI(PVP.eye,23),priv?"Show names and amounts":"Hide names and amounts"):"")}${row("data-forceupd",'<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 6"/><path d="M20 4v7h-7"/></svg>',"Get the newest version","You have v"+APPV)}</div>`;
  document.body.append(w);requestAnimationFrame(()=>w.classList.add("in"))}
function pvClose(){const w=document.getElementById("pvSh");if(w)w.remove()}
function pvAdd(k){pvClose();if(k==="meal")return go("fuel");if(k==="pass")return go("pass");const was=tab;if(was!=="budget")go("budget");
  setTimeout(()=>{if(k==="tx"){bLgForm={kind:"exp",date:bLgLastDate()};bLgRe();setTimeout(()=>{const i=document.getElementById("lgN");i&&i.focus({preventScroll:true})},30)}else if(k==="imp"){bLgImp={bank:"auto",rows:[]};bLgImpWin()}else if(k==="ext"){const f=document.getElementById("bxFab");if(f)f.click()}},was==="budget"?0:350)}
window.addEventListener("click",e=>{if(!pvOn())return;const t=e.target.closest&&e.target.closest("[data-pvact],[data-pvfl],[data-pvadd],[data-pvtab],[data-pvsheet],[data-pvset],[data-pvx]");if(!t)return;const d=t.dataset;
  if(d.pvact!=null){const r=t.closest(".bpx-r"),a=r&&r.querySelector(".bpx-a .bpa.act");if(!a)return;e.preventDefault();e.stopImmediatePropagation();a.click();return}
  e.preventDefault();e.stopImmediatePropagation();if(d.pvfl!=null){pvFl=!pvFl;pvLed()}else if(d.pvadd)pvAdd(d.pvadd);else if(d.pvtab){pvClose();const b=pvBtn(d.pvtab);if(b)b.click()}else if(d.pvsheet)pvSheet(document.getElementById("pvSh")?null:d.pvsheet);else if(d.pvset){pvClose();const f=document.getElementById(d.pvset==="priv"?"bPriv":"bPinFab");if(f)f.click()}else pvClose()},true);
window.addEventListener("keydown",e=>{if(e.key==="Escape")pvClose()});
window.addEventListener("submit",e=>{if(pvOn()&&e.target.id==="bLgForm"&&e.target.closest(".blg-new")){const a=document.getElementById("lgA");if(a&&+a.value>0)pvSv=Date.now()}},true);
function pvAll(){try{if(tab!=="budget"||!document.querySelector("#bLedger .blg-new"))document.documentElement.classList.remove("pv-form");pvNav();pvRows();pvLed();pvCal()}catch(e){console.error(e)}}
setTimeout(()=>{const r0=render;render=function(){const r=r0.apply(this,arguments);pvAll();return r};const l0=bLgRe;bLgRe=function(){const r=l0.apply(this,arguments);try{pvLed();pvCal()}catch(e){console.error(e)}return r};pvAll()},0);
{const p0=bLvPaint;bLvPaint=function(){const r=p0.apply(this,arguments);try{pvRows()}catch(e){console.error(e)}return r};const s0=bSelRe;bSelRe=function(){const r=s0.apply(this,arguments);pvAll();return r}}
addEventListener("resize",()=>setTimeout(pvAll,60));addEventListener("load",()=>setTimeout(pvNav,400));
/* v2151: phone - the month bar under the stuck cards is measured again once they have settled; the group box in Extras says what it is */
{let z=0;const c0=bMtChk;bMtChk=function(){const r=c0.apply(this,arguments);if(pvOn()){clearTimeout(z);z=setTimeout(()=>{try{c0()}catch(e){console.error(e)}},160)}return r};
new MutationObserver(()=>{if(!pvOn())return;const o=document.querySelector("#bxPop #bsCat option[value='']");if(o&&!o.textContent)o.textContent="Group (optional)"}).observe(document.body,{childList:true,subtree:true})}
/* v2153: 5 the top (A with the bars from C): one big number for what's left, the last months as bars, Income / Expenses / Spent under it.
   Tap one of the three and the big number and the bars are that one; tap it again to go back. The four cards are still there: they are what stays on top while scrolling */
let pvTk=null,pvTh=[];
function pvTopBars(W,yr){const t=today(),ym=(y,m)=>{const d=new Date(y,m,1);return ymd(d).slice(0,7)},mon=(k,w)=>bFmtD(new Date(+k.slice(0,4),+k.slice(5,7)-1,1),{month:w||"short"});
  if(yr){const y=W.k.slice(0,4);return Array.from({length:12},(_,i)=>{const k=y+"-"+String(i+1).padStart(2,"0");return {k,go:k,l:mon(k,"narrow"),n:mon(k,"long")+" "+y,on:k===t.slice(0,7),fut:k>t.slice(0,7)}})}
  if(W.rg){const mv=(d,n)=>ymd(bAddD(bDate(d),7*n)),now=bWeekOf(t)[0];let e=now;if(W.rg[0]>now||W.rg[0]<mv(now,-5))e=W.rg[0];return Array.from({length:6},(_,i)=>{const a=mv(e,i-5);return {k:[a,ymd(bAddD(bDate(a),6))],go:a,l:bFmtD(bDate(a),{month:"short",day:"numeric"}),n:"Week of "+bFmtD(bDate(a),{month:"long",day:"numeric"}),on:a===W.rg[0]}})}
  const mk=(k,n)=>ym(+k.slice(0,4),+k.slice(5,7)-1+n),now=t.slice(0,7);let e=now;if(W.k>now||W.k<mk(now,-5))e=W.k;
  return Array.from({length:6},(_,i)=>{const k=mk(e,i-5);return {k,go:k,l:mon(k),n:mon(k,"long")+" "+k.slice(0,4),on:k===W.k}})}
function pvTop(){const S=document.getElementById("bStick");if(!S)return;let e=S.querySelector(":scope>.pvz");
  if(!pvOn()||tab!=="budget"){if(e)e.remove();pvSeg();return}
  const W=bTopSel(),yr=W.y||bSavI%2!==0,Y=W.k.slice(0,4),t=today(),per=yr?(Y===t.slice(0,4)?"this year":"in "+Y):W.ph,T=bOrgTot(yr?Y:W.rg||W.k),Z=bOrgTot(yr?String(+Y-1):W.prg||W.prev),pl=yr?String(+Y-1):W.pl,
    ge=Math.round(bGoalNow(false)),Gi=Math.round(yr&&!W.y?bGoalYr(true):bGoalNow(true)),Ge=Math.round(yr&&!W.y?bGoalYr(false):ge),sp=Math.max(0,Math.round(bOrgTot(W.rg||W.k).exp)-ge),L=T.inc-T.exp,PC=c=>BGC[c],
    M=v=>(v<0?"\u2212":"")+bMoney(Math.abs(v),0),has=Z.inc||Z.exp,cmp=(a,z,lf)=>{const d=Math.round(a)-Math.round(z);return !has?"":!d?`same as ${esc(pl)}`:`<b${lf?` style="color:${d>0?"#1fd693":"#ff8a95"}"`:""}>${bMoney(Math.abs(d),0)}</b> ${d>0?"more":"less"} than ${esc(pl)}`},
    C={left:L<0?"#ff8a95":"#1fd693",inc:PC(bGoalCol(T.inc,Gi,true)),exp:PC(bGoalCol(T.exp,Ge,false)),sp:PC(bGoalCol(bOrgTot(W.rg||W.k).exp,ge,false))},sub=W.y||!yr?" goal":" "+W.ph,
    K={left:{n:"Left",v:L,c:cmp(L,Z.inc-Z.exp,1)},inc:{n:"Income",v:T.inc,c:cmp(T.inc,Z.inc),s:Gi?`of ${bMoney(Gi,0)} goal`:per},exp:{n:"Expenses",v:T.exp,c:cmp(T.exp,Z.exp),s:Ge?`of ${bMoney(Ge,0)} goal`:per},sp:{n:"Spent",v:sp,c:sp>0?"over your goal":"not over your goal",s:sp>0?"over"+sub:"not over goal"}},
    k=pvTk&&K[pvTk]?pvTk:"left",A=K[k],B6=pvTopBars(W,yr),V=B6.map(b=>{if(b.fut)return 0;const x=bOrgTot(b.k);return k==="inc"?x.inc:k==="left"?x.inc-x.exp:x.exp}),line=k==="sp"&&!W.y&&ge>0?ge:0,mx=Math.max(1,line,...V.map(Math.abs)),
    gb=yr?bGoalYr(k==="inc")/12:k==="inc"?Gi:Ge/* a bar is one month (or week): its own goal, same rule as the number */,bc=i=>PC(bGoalCol(V[i],gb,k==="inc")),hs=V.map(v=>Math.max(v?4:2,Math.abs(v)/mx*100));
  const h=`<div class="pvz-h" style="--c:${C[k]}"><div class="pvz-l"><span>${A.n} ${k==="sp"?W.ph:per}</span><small>${A.c}</small></div><b class="bsav-v pvz-v">${M(A.v)}</b>
    <div class="pvz-b${yr?" y":""}"><div class="pvz-p">${line?`<i class="pvz-g" style="bottom:${(line/mx*100).toFixed(1)}%"><em>goal</em></i>`:""}${B6.map((b,i)=>`<button type="button" data-pvgo="${b.go}" aria-label="${b.n}: ${M(Math.round(V[i]))}"${b.on?' class="on" aria-current="true"':""}><u data-h="${hs[i].toFixed(1)}" style="--c:${k==="left"?V[i]<0?"#ff8a95":"#1fd693":bc(i)}"></u></button>`).join("")}</div><div class="pvz-m" aria-hidden="true">${B6.map(b=>`<span${b.on?' class="on"':""}>${b.l}</span>`).join("")}</div></div></div>
    <div class="pvz-3">${["inc","exp","sp"].map(x=>`<button type="button" data-pvk="${x}" aria-pressed="${k===x}" style="--c:${C[x]}"><small>${K[x].n}</small><b class="bsav-v">${M(K[x].v)}</b><em>${K[x].s}</em></button>`).join("")}</div>`;
  if(!e){e=document.createElement("div");e.className="pvz";e.setAttribute("data-bsav","")/* swipe sideways = month / year, like the cards */;S.prepend(e)}
  if(e.__h!==h){e.__h=h;e.innerHTML=h;const U=[...e.querySelectorAll(".pvz-p u")],o=pvTh.length===U.length?pvTh:null;U.forEach((u,i)=>u.style.height=(o?o[i]:hs[i])+"%");pvTh=hs;if(o)requestAnimationFrame(()=>requestAnimationFrame(()=>U.forEach((u,i)=>u.style.height=hs[i]+"%")))}
  pvSeg()}
/* Month | Year, in the title row (the header is put together a moment after the page, so it is added whenever the row shows up) */
function pvSeg(){const H=document.querySelector("#view .phead");if(!H)return;let s=H.querySelector(".pv-seg");if(!pvOn()||tab!=="budget"){if(s)s.remove();return}const W=bTopSel(),yr=W.y||bSavI%2!==0;
  if(!s){s=document.createElement("div");s.className="pv-seg";s.setAttribute("role","group");s.setAttribute("aria-label","Show");H.append(s)}const g=`<button type="button" data-pvper="0" aria-pressed="${!yr}">${W.rg?"Week":"Month"}</button><button type="button" data-pvper="1" aria-pressed="${yr}">Year</button>`;if(s.__h!==g){s.__h=g;s.innerHTML=g}}
{const v=document.getElementById("view");if(v)new MutationObserver(()=>{const H=v.querySelector(".phead");if(H&&pvOn()&&tab==="budget"&&!H.querySelector(".pv-seg"))try{pvSeg()}catch(e){console.error(e)}}).observe(v,{childList:true,subtree:true})}
const pvTopT=()=>{try{pvTop()}catch(e){console.error(e)}};
window.addEventListener("click",e=>{if(!pvOn()||!e.target.closest)return;const t=e.target.closest("[data-pvk],[data-pvgo],[data-pvper],.pvz");if(!t)return;e.preventDefault();e.stopImmediatePropagation();if(Date.now()-bSavSkip<400)return;const d=t.dataset;
  const v=document.getElementById("view"),st=v?v.scrollTop:0,back=()=>{if(v)v.scrollTop=st};
  if(d.pvk){const f=()=>{pvTk=pvTk===d.pvk?null:d.pvk;pvTop()};window.bSavRoll?bSavRoll(f):f()}
  else if(d.pvgo){if(d.pvgo>today())return;if(bPer())bSavI=0;bGoDate(d.pvgo,d.pvgo.length===7?"M":"D",true);back();pvTopT()}
  else if(d.pvper){const y=d.pvper==="1",W=bTopSel(),is=W.y||bSavI%2!==0;if(y===is)return;bSavI=y?1:0;if(!y&&W.y)bGoDate(W.k===today().slice(0,4)?today():W.k+"-12","M",true);else (window.bSavRoll||(f=>f()))(render);back()}},true);
{const a0=pvAll;pvAll=function(){const r=a0.apply(this,arguments);pvTopT();return r};const t0=bTopRe;bTopRe=function(){const r=t0.apply(this,arguments);pvTopT();return r}}
