
/* phone Budget card: Recurring | Extras. Rows open the same edit sheets as before; Extras reuses the existing list and add form */
let bPT="rec",bPChip="all",bPxMv=null,bPxDragT=0;
/* budget calendar donuts slide from what they showed before to what they show now (checking something off redraws the calendar) */
(function(){let prev={},q=0;
  function run(){q=0;const now={};document.querySelectorAll(".bc-mk.bc-dn[data-ds]").forEach(el=>{const ds=el.dataset.ds,d=el.querySelector("circle.d"),m=el.querySelector("circle.m");if(!d||!m)return;
    const N={d:d.style.strokeDasharray,m:m.style.strokeDasharray,o:m.style.strokeDashoffset};now[ds]=N;const P=prev[ds];if(!P||(P.d===N.d&&P.m===N.m)||el._dnDone===N.d+N.m)return;el._dnDone=N.d+N.m;
    d.style.transition=m.style.transition="none";d.style.strokeDasharray=P.d;m.style.strokeDasharray=P.m;m.style.strokeDashoffset=P.o;void el.getBoundingClientRect();
    requestAnimationFrame(()=>requestAnimationFrame(()=>{d.style.transition=m.style.transition="";d.style.strokeDasharray=N.d;m.style.strokeDasharray=N.m;m.style.strokeDashoffset=N.o}))});
    Object.assign(prev,now)}
  const start=()=>{const v=document.getElementById("view");if(!v)return setTimeout(start,200);new MutationObserver(()=>{if(!q)q=requestAnimationFrame(run)}).observe(v,{childList:true,subtree:true});run()};start()})();
/* drag a total by its grip: drop it near the top to keep it up there (above or below the other one), lower down to send it to the bottom of the panel. A plain tap still opens the move menu */
(function(){let d=null;
  const scroller=()=>{const v=document.getElementById("view");return v&&v.scrollHeight>v.clientHeight+1&&getComputedStyle(v).overflowY!=="visible"?v:null},sTop=()=>{const v=scroller();return v?v.scrollTop:window.scrollY},sBy=y=>{const v=scroller();if(v)v.scrollTop+=y;else window.scrollBy(0,y)};
  function target(y){const pan=d.row.closest(".bpx");if(!pan)return null;const P=pan.getBoundingClientRect(),hd=pan.querySelector(".bpx-top"),top=hd?hd.getBoundingClientRect().bottom:P.top;
    const others=[...pan.querySelectorAll(".bpx-s:not(.off)")].filter(r=>r!==d.row);const zone=y>top+(P.bottom-top)*.5?"bot":"top";
    const o=others.find(r=>(r.closest(".bpx-sums-b")?"bot":"top")===zone);let first=true,line;
    if(o){const R=o.getBoundingClientRect();first=y<R.top+R.height/2;line=first?R.top:R.bottom}
    else line=zone==="top"?top+4:P.bottom-(parseFloat(getComputedStyle(pan).paddingBottom)||16)+4;
    return {zone,first,other:o?o.dataset.bpxk:null,line:line-P.top,pan}}
  function show(t){if(!t)return;let ln=t.pan.querySelector(".bpx-dl");if(!ln){ln=document.createElement("i");ln.className="bpx-dl";t.pan.appendChild(ln)}ln.style.top=(t.line-1)+"px"}
  function loop(){if(!d||!d.on)return;const H=innerHeight,e=d.y;let v=0;if(e<90)v=-Math.ceil((90-e)/6);else if(e>H-150)v=Math.ceil((e-(H-150))/6);if(v)sBy(v);move();d.raf=requestAnimationFrame(loop)}
  function move(){const dy=d.y-d.y0+(sTop()-d.s0);d.row.style.transform=`translateY(${dy}px)`;d.t=target(d.y);show(d.t)}
  document.addEventListener("pointerdown",e=>{const g=e.target.closest&&e.target.closest("[data-bpxmv]");if(!g)return;const row=g.closest(".bpx-s");if(!row)return;
    d={row,k:g.dataset.bpxmv,id:e.pointerId,y0:e.clientY,y:e.clientY,s0:sTop(),on:false};try{g.setPointerCapture(e.pointerId)}catch(_){}},true);
  document.addEventListener("pointermove",e=>{if(!d||e.pointerId!==d.id)return;d.y=e.clientY;
    if(!d.on){if(Math.abs(d.y-d.y0)<6)return;d.on=true;bPxMv=null;const m=d.row.querySelector(".bpx-mv");if(m)m.remove();d.row.classList.add("bpx-drag");d.raf=requestAnimationFrame(loop)}
    e.preventDefault();move()},{passive:false,capture:true});
  const end=e=>{if(!d||e.pointerId!==d.id)return;const q=d;d=null;if(!q.on)return;cancelAnimationFrame(q.raf);bPxDragT=Date.now();
    const t=q.t;q.row.style.transform="";q.row.classList.remove("bpx-drag");const ln=document.querySelector(".bpx-dl");if(ln)ln.remove();if(!t)return;
    const x=bSecs(B()).find(z=>z.sum);if(!x)return;x.pp=Object.assign({},x.pp);if(t.zone==="bot")x.pp[q.k]="bot";else delete x.pp[q.k];
    x.o=Array.isArray(x.o)&&x.o.length===2?x.o.slice():["spent","left"];const other=x.o.find(z=>z!==q.k);
    if(t.other)x.o=t.first?[q.k,other]:[other,q.k];render();save()};
  document.addEventListener("pointerup",end,true);document.addEventListener("pointercancel",end,true)})();
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-bpxmv],[data-bpxto]");
  if(!t){if(bPxMv&&!(e.target.closest&&e.target.closest(".bpx-mv"))){bPxMv=null;render()}return}
  e.preventDefault();e.stopImmediatePropagation();const b=B(),x=bSecs(b).find(q=>q.sum);
  if(t.dataset.bpxmv){if(Date.now()-bPxDragT<450)return;bPxMv=bPxMv===t.dataset.bpxmv?null:t.dataset.bpxmv;render();return}
  const [k,a]=t.dataset.bpxto.split(":");bPxMv=null;if(!x){render();return}
  x.o=Array.isArray(x.o)&&x.o.length===2?x.o.slice():["spent","left"];x.pp=Object.assign({},x.pp);
  if(a==="top"||a==="bot"){if(a==="bot")x.pp[k]="bot";else delete x.pp[k]}
  else{const o=x.o,at=x.pp[k]||"top",same=o.filter(q=>(x.pp[q]||"top")===at),j=same.indexOf(k)+(a==="up"?-1:1),other=same[j];if(other){const p1=o.indexOf(k),p2=o.indexOf(other);o[p1]=other;o[p2]=k}}
  render();save()},true);
function bPhone(S){const b=B(),CY=c=>((BCYC.find(x=>x[0]===c)||BCYC[1])[1]),chev='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  /* Recurring | Extras as two small icons, top left; Monthly/Yearly in the middle; the tab's own controls top right (was a full-width two-button bar) */
  const ICR='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.3-4.9L4 8"/><path d="M4 3v5h5"/><path d="M4 13a8 8 0 0 0 14.3 4.9L20 16"/><path d="M20 21v-5h-5"/></svg>',
    ICE='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 7h12l-1 13H7L6 7z"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/></svg>';
  const seg=`<div class="bmode bvsw bpx-tabs" role="group" aria-label="Section">${[["rec","Recurring",ICR],["ext","Extras",ICE]].map(([k,n,ic])=>`<button type="button" data-bpt="${k}" aria-pressed="${bPT===k}" title="${n}" aria-label="${n}">${ic}</button>`).join("")}</div>`,
    PL='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
    top=(right,add)=>`<div class="bpx-top">${seg}<div class="bpx-tr">${right}<button type="button" class="bpx-plus" ${add}>${PL}</button>${typeof bMockBar==="function"?bMockBar().replace('class="bmock-btn','class="bmock-btn bpx-mock'):""}</div></div>${typeof bMockNote==="function"?bMockNote():""}`;/* v1727: Mockup at the top-right of the phone panel */   /* Monthly/Yearly lives in the page header now: it changes the whole page */
  /* Spent and Left over, like iPad / computer: each can be hidden (same switch as there), and Monthly/Yearly changes both */
  const yr=typeof bSelF!=="undefined"&&bSelF?0:bPer(),YY=today().slice(0,4),spY=yr?b.spends.filter(s=>(s.d||"").slice(0,4)===YY).reduce((a,s)=>a+bSpAmt(s),0):S.spent,lf=yr?(S.inc-S.subs-S.bills)*12-spY:S.left,P=yr?"this year":"this month",
    sx=(bSecs(b).find(q=>q.sum)||{}).h||{},
    EYE='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    EYEX='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 5.1A10.5 10.5 0 0112 5c6.5 0 10 7 10 7a17 17 0 01-3.2 4.1M6.1 6.1C3.5 7.9 2 12 2 12s3.5 7 10 7a10 10 0 004.9-1.3"/><path d="M9.9 9.9a3 3 0 004.2 4.2"/></svg>',
    so=(()=>{const x=bSecs(b).find(q=>q.sum);return x&&Array.isArray(x.o)&&x.o.length===2?x.o:["spent","left"]})(),
    pp=(bSecs(b).find(q=>q.sum)||{}).pp||{},   /* phone: where each total sits — "bot" = bottom of the panel, otherwise top */
    MV='<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>',
    mvMenu=k=>{const at=pp[k]==="bot"?"bot":"top",o=so.filter(q=>(pp[q]==="bot"?"bot":"top")===at),ix=o.indexOf(k),L=[];
      if(ix>0)L.push(["up","Move up"]);if(ix<o.length-1)L.push(["down","Move down"]);L.push(at==="bot"?["top","Move to top of panel"]:["bot","Move to bottom of panel"]);
      return `<div class="bpx-mv" role="menu">${L.map(([a,n])=>`<button type="button" role="menuitem" data-bpxto="${k}:${a}">${n}</button>`).join("")}</div>`},
    sr=(k,nm,val,cls)=>sx[k]?`<button type="button" class="bpx-s off" data-bsumhide="${k}" title="Show ${nm}" aria-label="Show ${nm}">${EYEX}<span>${nm}</span></button>`:`<div class="bpx-s${bPxMv===k?" mv-on":""}" data-bpxk="${k}"><span>${nm}</span><b class="${cls}">${val}</b><button type="button" class="bpx-sh" data-bsumhide="${k}" title="Hide" aria-label="Hide ${nm}">${EYE}</button><button type="button" class="bpx-sh bpx-mvb" data-bpxmv="${k}" title="Move" aria-label="Move ${nm}" aria-expanded="${bPxMv===k}">${MV}</button>${bPxMv===k?mvMenu(k):""}</div>`,
    S1={spent:()=>sr("spent","Expenses "+P,"−"+bMoney(S.subs+S.bills+S.spent),"neg"),left:()=>sr("left","Income "+P,"+"+bMoney(S.inc),"pos")},/* v1773: totals */
    sT=so.filter(k=>pp[k]!=="bot"),sB=so.filter(k=>pp[k]==="bot"),
    sums=sT.length?`<div class="bpx-sums">${sT.map(k=>S1[k]()).join("")}</div>`:"",sumsB=sB.length?`<div class="bpx-sums bpx-sums-b">${sB.map(k=>S1[k]()).join("")}</div>`:"";   /* both at the top by default; each can be moved up/down or to the bottom of the panel (same order as iPad / computer) */
  if(bPT==="ext"){const v=b.spView||"grp";
    return `<div class="panel bpan bpx bpx-ext">${top(`<button type="button" class="bpx-bud" data-bspv="${v==="what"?"grp":"what"}" aria-pressed="${v==="what"}" title="Budget" aria-label="Budget"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/></svg></button>`,'data-bpadd title="Add expense" aria-label="Add expense"')}${sums}
      <div class="bpx-vw" role="group" aria-label="View">${[["day","By day"],["grp","By group"],["grps","Groups"]].map(([k,n])=>`<button type="button" data-bspv="${k}" aria-pressed="${v===k}">${n}</button>`).join("")}</div>
      ${v==="grps"?`<button type="button" class="bpx-add" style="margin:0 0 12px;height:44px;font-size:15px" data-bsgnewbtn>＋ Add group</button>`:""}
      ${bSpend(S)}${sumsB}<div class="bpx-scrim" data-bpaddx></div><button type="button" class="bpx-shx" data-bpaddx aria-label="Close"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>`}
  const pv=["cards","rich","list"].includes(b.viewC)?b.viewC:"list";/* same Cards / Detailed / List choice as iPad and computer */const act=b.items.filter(i=>bActiveMonth?bActiveMonth(i,today().slice(0,7))||i.paused:true),inc=b.items.filter(i=>i.kind==="inc"),exp=b.items.filter(i=>i.kind!=="inc");
  const cats=(()=>{const h=[...new Set(exp.map(i=>bItCat(i)))];let o=[];try{o=bCatsShown(S,"x").map(c=>c.n)}catch(_){}return [...o.filter(n=>h.includes(n)),...h.filter(n=>!o.includes(n))]})(),chip=bPChip!=="all"&&!cats.includes(bPChip)?"all":bPChip,E=chip==="all"?exp:exp.filter(i=>bItCat(i)===chip);
  const row=(i,isInc)=>{const c=bCol?bCol(bItCat(i)):"#888",nm=bTitle(i),sub=[i.paused?"Paused":"",i.muted?"Excluded":""].filter(Boolean).join(" · ");   /* one line per item: "Monthly" under every name repeated the header (/mo) */
    return `<button type="button" class="bpx-r${isInc?" inc":""}${i.paused||i.muted?" off":""}" data-bedit="${i.id}" style="--cc:${c}">${isInc?`<span class="bpx-av">${esc((nm||"?").trim().charAt(0).toUpperCase())}</span>`:`<span class="bpx-dot"></span>`}<span class="bpx-t"><b>${esc(nm)}</b>${sub?`<small>${esc(sub)}</small>`:""}</span><span class="bpx-a${isInc?" pos":""}">${isInc?"+":"−"}${(i.cur||bHome())!==bHome()?"≈":""}${bMoney(typeof bPXi==="function"?bPXi(i,bMo(i)):bPX(bMo(i)))}</span></button>`};
  /* List · All: one titled section per group (same order as iPad), not one mixed list */
  const grp=(L,m,isInc)=>{let order=[];try{order=bCatsShown(S,m).map(c=>c.n)}catch(_){}const have=[...new Set(L.map(i=>bItCat(i)))];have.forEach(n=>{if(!order.includes(n))order.push(n)});
    return order.filter(n=>have.includes(n)).map(n=>{const G=L.filter(i=>bItCat(i)===n),t=G.filter(i=>!i.paused&&!i.muted).reduce((a,i)=>a+bMo(i)*(typeof bPaidFrac==="function"&&typeof bSelF!=="undefined"&&bSelF?1-bPaidFrac(i):1),0),c=isInc?"#3ddc84":(bCol?bCol(n):"#888");
      return `<div class="bpx-ch" style="--cc:${c}"><i></i><span>${esc(n)}</span><b>${isInc?"+":"−"}${bMoney(bPX(t))}${bPU()}</b></div>${G.map(i=>row(i,isInc)).join("")}`}).join("")};
  return `<div class="panel bpan bpx">${top(bViewSw("data-bpview",pv),'data-bnew="exp" title="Add recurring" aria-label="Add recurring"')}${sums}<div class="bpx-h pos"><span>Income</span><b>+${bMoney(typeof bPhoneAmt==="function"?bPhoneAmt(typeof bRemaining==="function"&&bSelF?bRemaining(true)*(bSelUnit()==="Y"?12:1):S.inc):bPX(S.inc))}${bPU()}</b></div>${pv!=="list"?`<div class="bpx-v bpx-vi">${pv==="cards"?bAll(S,null,"i"):bList(S,"i")}</div>`:inc.length?(new Set(inc.map(i=>bItCat(i))).size>1?grp(inc,"i",true):inc.map(i=>row(i,true)).join("")):`<div class="bpx-empty">No income yet</div>`}
    <div class="bpx-h neg"><span>Expenses</span><b>−${bMoney(typeof bPhoneAmt==="function"?bPhoneAmt(typeof bRemaining==="function"&&bSelF?bRemaining(false)*(bSelUnit()==="Y"?12:1):S.subs+S.bills):bPX(S.subs+S.bills))}${bPU()}</b></div>
    ${pv!=="list"?`<div class="bpx-v bpx-vx">${pv==="cards"?bAll(S):bList(S)}</div>`:""}${pv==="list"&&cats.length>1?`<div class="bpx-chips" role="group" aria-label="Expense group"><button type="button" data-bpchip="all" aria-pressed="${chip==="all"}">All</button>${cats.map(c=>`<button type="button" data-bpchip="${esc(c)}" aria-pressed="${chip===c}" style="--cc:${bCol?bCol(c):"#888"}"><i></i>${esc(c)}</button>`).join("")}</div>`:""}
    ${pv!=="list"?"":E.length?(chip==="all"?grp(E,"x",false):E.map(i=>row(i,false)).join("")):`<div class="bpx-empty">No expenses yet</div>`}
    ${sumsB}</div>`}
window.bPhone=bPhone;
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-bpt],[data-bpchip],[data-bpadd],[data-bpaddx]");if(!t)return;e.preventDefault();e.stopPropagation();const d=t.dataset,H=document.documentElement;
  if(d.bpt){bPT=d.bpt;H.classList.remove("bpx-sheet");render();return}
  if(d.bpchip){/* keep the chip row exactly where it is on screen: switching groups must not scroll */const v=document.getElementById("view"),row=()=>document.querySelector(".bpx-chips"),r0=row(),y0=r0?r0.getBoundingClientRect().top:null,keep=()=>{const r=row();if(!r||y0==null)return;const dy=r.getBoundingClientRect().top-y0;if(Math.abs(dy)<=.5)return;if(v&&v.scrollHeight>v.clientHeight+1&&getComputedStyle(v).overflowY!=="visible")v.scrollTop+=dy;else window.scrollBy(0,dy)};   /* the page scrolls on the window on phone, not on #view: correct whichever one it is */
    const pan0=document.querySelector(".bpx"),H0=pan0?pan0.getBoundingClientRect().height:0;
    bPChip=d.bpchip;render();{const pan=document.querySelector(".bpx");if(pan&&H0&&pan.getBoundingClientRect().height<H0)pan.style.minHeight=H0+"px"}   /* a shorter group must not shrink the page under the finger (the browser would scroll it up to fit) */keep();requestAnimationFrame(()=>{keep();setTimeout(keep,60);setTimeout(keep,250)});return}
  if(d.bpadd!==undefined){bpxN=B().spends.length;H.classList.add("bpx-sheet");requestAnimationFrame(()=>{const f=document.getElementById("bsForm");if(f)H.style.setProperty("--bpxh",f.offsetHeight+"px");const a=document.getElementById("bsAmt");if(a)a.focus()});return}
  if(d.bpaddx!==undefined){H.classList.remove("bpx-sheet");return}},true);
let bpxN=0;document.addEventListener("submit",e=>{if(e.target.id!=="bsForm"||!document.documentElement.classList.contains("bpx-sheet"))return;setTimeout(()=>{if(B().spends.length>bpxN)document.documentElement.classList.remove("bpx-sheet")},60)});   /* closes once the expense is saved (count taken when the sheet opened) */
