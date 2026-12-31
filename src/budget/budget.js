/* ---------- budget: income, subscriptions, bills, spending. One calendar month at a time ---------- */
const BDEF=[["Housing","#7c8cff"],["Utilities","#4cc9ff"],["Food","#3ddc84"],["Transport","#ffb648"],["Subscriptions","#ff6fb5"],["Entertainment","#b48cff"],["Health","#ff7a85"],["Shopping","#ffd166"],["Other","#9db0d0"]];
const BPAL=["#7c8cff","#4cc9ff","#3ddc84","#ffb648","#ff6fb5","#b48cff","#ff7a85","#ffd166","#5ee3d0","#9db0d0","#ff8a4c","#a3e635","#9a6a43","#000000"]/* v1750: brown and black */;
const BCYC=[["wk","Weekly",52/12],["bw","Biweekly",26/12]/* v1728: biweekly pay */,["mo","Monthly",1],["qtr","Every 3 months",1/3],["yr","Yearly",1/12],["cus","Custom",1]/* v1729: custom - it.cn times per it.cp (wk/mo/yr) */,["none","No frequency",1]/* v2035: no schedule, no due date; its amount counts once a month */]
const BCUSP=[["wk","week",52/12],["mo","month",1],["yr","year",1/12]];const bCusF=it=>(Math.max(0,+it.cn||0))*((BCUSP.find(x=>x[0]===(it.cp||"wk"))||BCUSP[0])[2]);const bCycL=it=>it.cyc==="cus"?`${+it.cn||0}× a ${((BCUSP.find(x=>x[0]===(it.cp||"wk"))||BCUSP[0])[1])}`:((BCYC.find(x=>x[0]===it.cyc)||BCYC[1])[1]);;
/* v1953: the paid / received check circles on the budget items are off for now. Set to true to bring them back - what was checked off is kept */
var BCHK=false;
const BKN={sub:["Subscription","Subscriptions"],bill:["Bill","Bills"],inc:["Income","Income"]};
let bTapped=false,bDayShown=null,bNoSel=false,bDayWin=null,bTab="all",bEdit=null,bSel=null,bMon=0,bAddCat="Food",bAddSg="",bSgNew=false,bFlash=null,bAddCur=null;
/* v1727: a mockup copy of the budget ("what if") - while it is on, everything on the Budget tab reads and writes data.budgetMock, never the real data.budget */
let bMockOn=false;const bMockLive=()=>bMockOn&&tab==="budget";
const B=()=>{/* v1758: one-time fresh mockup - the old copy was made before the group fixes and still carried old groups (Housing...). The old copy is kept in budgetMockOld */if(data.budgetMock&&data.budgetMockV!==1758){data.budgetMockOld=data.budgetMock;data.budgetMock=JSON.parse(JSON.stringify(data.budget||{}));data.budgetMockV=1758}const K=bMockLive()?"budgetMock":"budget";if(!data[K])data[K]=K==="budgetMock"?JSON.parse(JSON.stringify(data.budget||{})):{};const b=data[K];b.items=b.items||[];try{const kk=K==="budgetMock"?"m":"r";if(!bShareLast||bShareLast.k!==kk)bShareLast={k:kk,ids:new Set(b.items.map(i=>i.id))}}catch(_){}b.spends=b.spends||[];b.cur=b.cur||"$";if(!b.home||!BCUR.includes(b.home))b.home="USD";b.items.forEach(i=>{if(!i.cur)i.cur=b.home});b.spends.forEach(x=>{if(!x.cur)x.cur=b.home});if(!b.cats)b.cats=[];if(!Array.isArray(b.porder))b.porder=["bills","inc"];bNoDefaults(b);return b};
/* v1755: no built-in groups. Only groups you make exist. The old built-in ones (Housing, Food, Paycheck...) are removed unless something is in them;
   the ones in use become ordinary groups. A catch-all ("Other" / "Other income") is only made if an item would otherwise have no group, and it shows like any group */
const BDEF_INC=["Paycheck","Side work","Other income"];
function bNoDefaults(b){if(b.noDef!==4){/* v1757: second pass. Old Extras entries still carried the old preset names (Food, Housing...), which kept those built-in groups alive.
    Now a built-in name only stays if an income/expense item is in it, it has a limit or sub-groups, or you made it yourself (.mine) */
    const names=new Set([...BDEF.map(x=>x[0]),...BDEF_INC]),usedBy=c=>b.items.some(i=>i.cat===c.n&&!!c.inc===(i.kind==="inc"));/* v1758: only an item in it keeps a built-in group (a leftover limit or sub-group no longer does) */
    b.cats=b.cats.filter(c=>c.mine||c.k||!names.has(c.n)||usedBy(c));b.cats.forEach(c=>{c.own=true});b.noDef=4}
  ["inc","exp"].forEach(k=>{const inc=k==="inc",has=b.cats.some(c=>!!c.inc===inc),lost=b.items.some(i=>(i.kind==="inc")===inc&&!b.cats.some(c=>c.n===i.cat&&!!c.inc===inc));
    if(lost){const n=inc?"Other income":"Other";if(!b.cats.some(c=>c.n===n))b.cats.push({n,c:inc?"#a3e635":"#9db0d0",lim:0,inc,own:true})}})}
const bCat=n=>B().cats.find(c=>c.n===n);
const bCol=n=>(bCat(n)||{c:"#9db0d0"}).c;
function bNameCol(n){const b=B(),u=b.spCol&&b.spCol[n];if(u)return u;if(bCat(n))return bCol(n);return bSgCol(b,n)}
/* v1754: an item without a valid group goes to "Other" - or, if "Other" was renamed, to the renamed group - so it can never become invisible */
const bFall=k=>{const nm=k==="inc"?"Other income":"Other",inc=k==="inc",C=(typeof data!=="undefined"&&data&&(bMockLive()?data.budgetMock:data.budget)||{}).cats||[];const c=C.find(c=>!!c.inc===inc&&c.n===nm)||C.find(c=>!!c.inc===inc&&c.k===nm)||C.find(c=>!!c.inc===inc&&c.n===(inc?"Other":"Other income"))||C.find(c=>!!c.inc===inc);return c?c.n:nm};
const bItCat=it=>{const c=bCat(it.cat);return c&&!!c.inc===(it.kind==="inc")?it.cat:bFall(it.kind)};
const bTitle=it=>(it.coTitle&&it.co?it.co:it.name)||it.co||"Untitled",bSubT=it=>it.co&&it.name&&it.co!==it.name?(it.coTitle?it.name:it.co):"";
const BLV=[["Priority","#ff8a95"],["Moderate","#ffc766"],["Bonus","#2ee6c5"]],bLvN=l=>l==="Bonus"?"Optional":l/* v2125: saved as Bonus since the start, called Optional */,bLvR=l=>({Priority:0,Moderate:1,Bonus:2})[l]??3;
const bGroups=cn=>{/* v1964: no sub-groups - just groups and items */return [];const c=bCat(cn);if(!c)return [];c.groups=c.groups||[];B().items.forEach(i=>{if(bItCat(i)===cn&&i.grp&&!c.groups.includes(i.grp))c.groups.push(i.grp)});return c.groups};
const BMUTE=`<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12h8"/></svg>`;
const bAmtF=v=>+v?(+v).toFixed(2):"";
const bMo=it=>fxc((+it.amt||0)*(it.cyc==="cus"?bCusF(it):((BCYC.find(x=>x[0]===it.cyc)||BCYC[1])[2])),it.cur||bHome(),bHome());
const bMoney=(v,dp)=>fmtC(v||0,bHome(),dp);
const bMoneyI=x=>fmtC(+x.amt||0,x.cur||bHome());
const bSpAmt=x=>x&&x.kind==="inc"?0:fxc(+x.amt||0,x.cur||bHome(),bHome());/* v1876: an Extras entry marked Income is not spending */
const bSpInc=x=>x&&x.kind==="inc"?fxc(+x.amt||0,x.cur||bHome(),bHome()):0;
const bDate=s=>new Date(s+"T12:00");
const bAddM=(ds,k)=>{const x=bDate(ds),d=x.getDate();x.setDate(1);x.setMonth(x.getMonth()+k);x.setDate(Math.min(d,new Date(x.getFullYear(),x.getMonth()+1,0).getDate()));return ymd(x)};
/* every charge date of an item between from and to (inclusive) */
/* start / end of an item: occurrences before "from" or after its end don't exist */
function bEndDate(it){if(it.endMode==="date"&&it.until)return it.until;if(it.endMode==="total"&&+it.total>0&&+it.amt>0&&it.start){const n=Math.ceil(+it.total/+it.amt-1e-9),f=it.from||it.start,x=bDate(f);x.setFullYear(x.getFullYear()+40);const L=bOcc0(it,f,ymd(x));return L[n-1]||null}return null}
function bOcc(it,from,to){let L=bOcc0(it,from,to);const f0=it.from||(it.endMode==="total"&&+it.total>0?it.start:"");if(f0)L=L.filter(d=>d>=f0);const e=bEndDate(it);if(e)L=L.filter(d=>d<=e);return L}
function bActiveMonth(it,M){const e=bEndDate(it);return !(it.from&&it.from.slice(0,7)>M)&&!(e&&e.slice(0,7)<M)}
function bOcc0(it,from,to){if(!it.start||it.cyc==="cus"||it.cyc==="none")return [];/* custom has no fixed days to put on the calendar */const out=[];if(it.cyc==="wk"||it.cyc==="bw"){const st=it.cyc==="bw"?14:7,s=bDate(it.start),k0=Math.floor((bDate(from)-s)/(864e5*st));for(let k=k0;k<k0+60;k++){const x=new Date(s);x.setDate(x.getDate()+st*k);const ds=ymd(x);if(ds>to)break;if(ds>=from)out.push(ds)}return out}
  const m=it.cyc==="qtr"?3:it.cyc==="yr"?12:1,s=bDate(it.start),f=bDate(from),k0=Math.floor(((f.getFullYear()-s.getFullYear())*12+f.getMonth()-s.getMonth())/m)-1;for(let k=k0;k<k0+40;k++){const ds=bAddM(it.start,k*m);if(ds>to)break;if(ds>=from)out.push(ds)}return out}
const bNext=it=>{const T=today(),x=bDate(T);x.setDate(x.getDate()+400);return bOcc(it,T,ymd(x))[0]||null};
const bDays=ds=>Math.round((bDate(ds)-bDate(today()))/864e5);
const bIn=dd=>dd===0?"today":dd===1?"tomorrow":"in "+dd+" days";
function bStats(){const b=B(),M=today().slice(0,7),act=b.items.filter(i=>!i.paused&&!(i.muted)&&bActiveMonth(i,M)),sum=k=>act.filter(i=>i.kind===k).reduce((a,i)=>a+bMo(i),0);
  const sp=b.spends.filter(s=>(s.d||"").slice(0,7)===M),spent=sp.reduce((a,s)=>a+bSpAmt(s),0),byCat={},fixCat={},spCat={};
  act.filter(i=>i.kind!=="inc").forEach(i=>{const c=bItCat(i);fixCat[c]=(fixCat[c]||0)+bMo(i);byCat[c]=(byCat[c]||0)+bMo(i)});
  sp.forEach(s=>{const c=bCat(s.cat)?s.cat:"Other";spCat[c]=(spCat[c]||0)+bSpAmt(s);const g=s.sg||c;byCat[g]=(byCat[g]||0)+bSpAmt(s)});   /* donut: spending goes under its group */
  const inc=sum("inc"),subs=sum("sub"),bills=sum("bill"),paused=b.items.filter(i=>i.paused&&i.kind==="sub").reduce((a,i)=>a+bMo(i),0),MU=b.items.filter(i=>i.muted&&!i.paused&&i.kind!=="inc"),muted=MU.reduce((a,i)=>a+bMo(i),0);
  return {inc,subs,bills,spent,left:inc-subs-bills-spent,byCat,fixCat,spCat,sp,paused,muted,mutedN:MU.length}}
function bDonut(S){const byCat=S.byCat,total=Object.values(byCat).reduce((a,v)=>a+v,0),R=58,C=2*Math.PI*R;let off=0;const segs=Object.entries(byCat).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]);
  const arcs=segs.map(([c,v])=>{const len=total?C*v/total:0,el=`<circle cx="80" cy="80" r="${R}" fill="none" stroke="${bNameCol(c)}" stroke-width="18" stroke-dasharray="${Math.max(0,len-(segs.length>1?2:0)).toFixed(1)} ${C.toFixed(1)}" stroke-dashoffset="${(-off).toFixed(1)}" transform="rotate(-90 80 80)"/>`;off+=len;return el}).join("");
  return `<div class="bd-wrap"><svg class="bd-donut" viewBox="0 0 160 160" aria-hidden="true"><circle cx="80" cy="80" r="${R}" fill="none" stroke="rgba(150,180,240,.12)" stroke-width="18"/>${arcs}<text x="80" y="74" text-anchor="middle" font-size="10.5" fill="#9fb0d0">out this month</text><text x="80" y="95" text-anchor="middle" font-size="19" font-weight="700" fill="#eef3ff" font-family="var(--mono)">${bMoney(total,0)}</text></svg>
    <div class="bd-leg">${segs.length?segs.map(([c,v])=>`<button type="button" ${bCat(c)?`data-bcat="${esc(c)}"`:`data-bspv="grp"`} style="--cc:${bNameCol(c)}"><i></i><span>${esc(c)}</span><b>${bMoney(v,0)}</b><em>${total?Math.round(v/total*100):0}%</em></button>`).join(""):`<p class="note" style="margin:0">Add a subscription, bill or expense to see where your money goes.</p>`}</div></div>`}
/* month calendar: each day shows what gets charged (and paid in) that day, plus what you spent */
function bCal(){bMonSync();const b=B(),T=today(),x=bDate(T);x.setDate(1);x.setMonth(x.getMonth()+bMon);const y=x.getFullYear(),m=x.getMonth(),from=ymd(x),to=ymd(new Date(y,m+1,0,12)),nd=new Date(y,m+1,0).getDate(),lead=x.getDay();
  const ev=bEvMap(b,from,to,T);   /* was: each occurrence on its own date only (no grace periods) */const spd={},spn={};b.spends.forEach(s=>{if(s.d>=from&&s.d<=to){spd[s.d]=(spd[s.d]||0)+bSpAmt(s);spn[s.d]=(spn[s.d]||0)+1}});
  if(!bSel||bSel.slice(0,7)!==from.slice(0,7))bSel=from.slice(0,7)===T.slice(0,7)?T:from;
  let cells="";for(let i=0;i<lead;i++)cells+=`<span class="bc-d pad"></span>`;
  for(let d=1;d<=nd;d++){const ds=ymd(new Date(y,m,d,12)),E=ev[ds]||[],mk=bDayMark(b,ds,E,T,spn[ds],spd[ds]);cells+=`<button type="button" class="bc-d${ds===T?" td":""}${ds===bSel&&!bNoSel?" sel":""}${ds<T?" past":""}${E.length||spn[ds]||spd[ds]?"":" nil"}" data-bday="${ds}"><span class="bc-n">${d}</span>${mk}<span class="bc-ev">${E.slice(0,3).map(i=>`<i class="${i.kind==="inc"?"inc":""}${i.muted?" mu":""}" style="--cc:${i.kind==="inc"?"#3ddc84":bCol(bItCat(i))}">${esc(bTitle(i))}</i>`).join("")}${E.length>3?`<i class="more">+${E.length-3}</i>`:""}</span>${spd[ds]?`<span class="bc-sp">${bMoney(spd[ds],0)}</span>`:""}${!mk&&E.length+(spn[ds]||0)?`<span class="bc-cnt">${E.length+(spn[ds]||0)}</span>`:""/* phone: how many things that day — not when the day already shows its paid mark (3/4, ✓, ✗): one number per day */}</button>`}
  const tail=(7-(lead+nd)%7)%7;for(let i=0;i<tail;i++)cells+=`<span class="bc-d pad"></span>`;
  const SE=(ev[bSel]||[]),SS=b.spends.filter(s=>s.d===bSel),tot=SE.filter(i=>i.kind!=="inc").reduce((a,i)=>a+fxc(+i.amt||0,i.cur,bHome()),0)+SS.reduce((a,s)=>a+bSpAmt(s),0);
  /* old list under the calendar (before the overview moved here):
  const day=`<div class="bc-day"><div class="bc-dh"><b>${bSel===T?"Today":bDate(bSel).toLocaleDateString(undefined,{weekday:"long",month:"short",day:"numeric"})}</b>${SE.length||SS.length?(()=>{const t=bDayTot(b,bSel,SE,SS);return `<span class="${bSignC(t.now)}">${bSignM(t.now)}</span>`})():""}</div>${SE.length||SS.length?`<div class="bc-dl">${SE.map(i=>`<button type="button" class="bc-r${bIsPaid(b,i,bSel)?" done":""}" data-bedit="${i.id}" style="--cc:${i.kind==="inc"?"#3ddc84":bCol(bItCat(i))}"><span>${esc(bTitle(i))}<small>${bSubT(i)?esc(bSubT(i))+" · ":""}${(BKN[i.kind]||BKN.bill)[0]}</small></span><b class="${i.kind==="inc"?"pos":""}">${i.kind==="inc"?"+":""}${bMoneyI(i)}</b></button>`).join("")}${SS.map(s=>`<button type="button" class="bc-r" data-bsedit="${s.id}" style="--cc:${bCol(s.cat)}"><span>${esc(s.note||s.cat)}<small>Spent · ${esc(s.cat)}</small></span><b>${bMoneyI(s)}</b></button>`).join("")}</div>${SE.length?(()=>{const t=bDayTot(b,bSel,SE,SS);return `<div class="bc-all"><span>Total when everything's paid</span><b class="${bSignC(t.all)}">${bSignM(t.all)}</b></div>`})():""}`:`<p class="note" style="margin:6px 0 0">Nothing charged this day.</p>`}</div>`;
  */
  const anim=bDayShown!==bSel;bDayShown=bSel;   /* only animate when a new day is opened, not when a row is ticked */
  const day=`<div class="bc-day${anim?" bdw-open":""}">${bDayPop(b,bSel,SE,SS,T,true)}</div>`;
  return `<div class="bc"><div class="bc-h"><button type="button" class="bc-nav" data-bmon="-1" aria-label="Previous month">‹</button><b>${x.toLocaleDateString(undefined,{month:"long",year:"numeric"})}</b><button type="button" class="bc-nav" data-bmon="1" aria-label="Next month">›</button>${bMon?`<button type="button" class="bc-today" data-bmon="0">Today</button>`:""}</div>
    <div class="bc-grid">${WKO.map(i=>`<span class="bc-wd">${DAYS[i]}</span>`).join("")}${cells}</div>${""/* v1855: day details under the calendar removed */}</div>${(bDayArgs=[b,bSel,SE,SS,T],setTimeout(bDayPaint,0),"")}`}
let bDayArgs=null;
function bDayPaint(){let h=document.getElementById("bdwHost");if(!bDayWin||tab!=="budget"||!bDayArgs||bDayArgs[1]!==bDayWin){if(h)h.remove();return}if(!h){h=document.createElement("div");h.id="bdwHost";document.body.appendChild(h)}h.innerHTML=bDayPop(...bDayArgs)}
/* paid / received check-offs, one per item per date: b.paid["itemId|date"] = when it was crossed off */
/* day totals: "now" counts only what's crossed off (plus money already spent); "all" is the day once everything is paid */
function bDayTot(b,ds,SE,SS){const H=bHome(),v=i=>fxc(+i.amt||0,i.cur,H),sp=SS.reduce((a,s)=>a+bSpAmt(s),0);let now=-sp,all=-sp;
  SE.forEach(i=>{if(i.muted)return;const x=i.kind==="inc"?v(i):-v(i);all+=x;if(bIsPaid(b,i,ds))now+=x});return {now,all}}
const bSignM=x=>`${x<0?"−":x>0?"+":""}${bMoney(Math.abs(x))}`,bSignC=x=>x<0?"neg":x>0?"pos":"";
const bPaidK=(i,ds)=>i.id+"|"+(i._occ||ds),bIsPaid=(b,i,ds)=>!!(b.paid&&b.paid[bPaidK(i,ds)]);
/* grace period: a bill due on its date; if it isn't paid by then it moves to the grace-end day.
   paid late = it shows on the day it was ticked off. Monthly bills keep the grace-end day of the month (22 -> the 1st). */
function bGraceEnd(i,occ){if(!i.graceEnd||!i.start||i.kind==="inc")return null;const s=bDate(i.start),g=bDate(i.graceEnd),o=bDate(occ);
  if(i.cyc==="mo"||i.cyc==="yr"||i.cyc==="qtr"){const dom=g.getDate(),x=new Date(o);x.setDate(x.getDate()+1);for(let n=0;n<62;n++){if(x.getDate()===dom)return ymd(x);x.setDate(x.getDate()+1)}return null}
  const off=Math.round((g-s)/864e5);if(off<=0)return null;o.setDate(o.getDate()+off);return ymd(o)}
function bPlace(b,i,occ,T){const ge=bGraceEnd(i,occ);if(!ge)return occ;const pd=b.paid&&b.paid[i.id+"|"+occ];
  if(pd){const d=ymd(new Date(pd));return d>occ?d:occ}return T>occ?ge:occ}
/* everything shown on each day of a range: occurrences placed where they currently belong */
function bEvMap(b,from,to,T){const ev={},f0=(()=>{const x=bDate(from);x.setDate(x.getDate()-70);return ymd(x)})();
  b.items.filter(i=>!i.paused).forEach(i=>{const has=!!bGraceEnd(i,i.start||from);
    /* grace only counts from the payment that was current when it was set; older missed payments stay on their own day */
    const cut=has?(()=>{const ref=i.graceSince||T,x=bDate(ref);x.setDate(x.getDate()-400);const L=bOcc(i,ymd(x),ref);return L.length?L[L.length-1]:ref})():"";
    bOcc(i,has?f0:from,to).forEach(occ=>{const ds=has&&occ>=cut?bPlace(b,i,occ,T):occ;if(ds<from||ds>to)return;const v=has?Object.assign(Object.create(i),{_occ:occ}):i;(ev[ds]=ev[ds]||[]).push(v)})});return ev}
/* mark for a past day: green check when everything is crossed off, red X when a bill wasn't paid,
   orange ? when only income is missing (delayed), and a count like 2/3 when part of it is done */
function bDayMark(b,ds,E,T,sn,sv){const ph=document.documentElement.classList.contains("phone"),fut=ds>=T;
  /* phone: days with bills / subscriptions / income get a donut (upcoming ones show what is still to come); a day with only everyday spending just shows the amount, e.g. −$12. iPad / computer: past days only, as before */
  if(!ph){sn=0;if(fut)return ""}
  if(ph&&!E.length){if(!sn)return "";const v=sv||0;return `<span class="bc-mk bc-amt ${v<0?"pos":"neg"}" title="Spent this day">${v<0?"+":"−"}${bMoney(Math.abs(v),0)}</span>`}
  sn=0;   /* the donut counts the reminders (bills, subscriptions, income) only */
  if(!E.length)return "";
  const n=E.length+sn,k=E.filter(i=>bIsPaid(b,i,ds)).length+sn,billMiss=!fut&&E.some(i=>i.kind!=="inc"&&!bIsPaid(b,i,ds));
  /* v2113: the same donut as on the graph, one color with one meaning: all paid / received = teal green, check, glow; some = a blue ring part full; none = the soft red, x; still to come = an empty ring */
  const all=k===n,c=all?"win":!k&&!fut?"miss":"";
  return `<span class="bc-mk bc-dn2" data-ds="${ds}" title="${all?"All paid / received":k+" of "+n+" done"}"><svg viewBox="-9 -9 18 18" aria-hidden="true">${all?bDnDefs("cdGl"+ds):""}<g class="bgd ${c}">${bDnIn(k/n*100,all?1:!k&&!fut?0:null,"cdGl"+ds)}</g></svg></span>`;
  /* was: a plain tick, a cross, "?" or a 3/4 pill:
  if(k===n)return `<span class="bc-mk ok" title="All paid / received">${OK}</span>`;
  if(k===0)return billMiss?`<span class="bc-mk no" title="Not paid">${NO}</span>`:`<span class="bc-mk late" title="Income not received yet">?</span>`;
  return `<span class="bc-mk part ${billMiss?"no":"late"}" title="${k} of ${n} done">${k}/${n}</span>` */}
/* after tapping a day: a glowing arrow floats in front of the screen, pointing down to the day's overview.
   It goes away once the overview is on screen; tapping it brings the overview up. */
function bArrShow(){const ov=document.querySelector(".bc-day");if(!ov||tab!=="budget")return bArrHide();const r=ov.getBoundingClientRect();if(r.top<bArrFloor()-200)return bArrHide();
  let a=document.getElementById("bdArr");if(!a){a=document.createElement("button");a.id="bdArr";a.type="button";a.setAttribute("aria-label","Show the day's overview");
    a.innerHTML='<svg viewBox="0 0 64 80" aria-hidden="true"><defs><linearGradient id="bdArrG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".55"/><stop offset="1" stop-color="currentColor"/></linearGradient></defs><path d="M22 4h20a3 3 0 0 1 3 3v33h12.5a3 3 0 0 1 2.2 5L34.2 74a3 3 0 0 1-4.4 0L4.3 45a3 3 0 0 1 2.2-5H19V7a3 3 0 0 1 3-3z" fill="url(#bdArrG)" stroke="rgba(255,255,255,.55)" stroke-width="1.5" stroke-linejoin="round"/></svg>';
    a.addEventListener("click",()=>{const o=document.querySelector(".bc-day");if(o)o.scrollIntoView({behavior:"smooth",block:"start"});bArrHide()});document.body.appendChild(a)}
  const nav=[...document.querySelectorAll("aside")].map(x=>x.getBoundingClientRect()).find(r=>r.width>innerWidth*.6&&r.top>innerHeight*.5);a.style.bottom=((nav?innerHeight-nav.top:0)+18)+"px";
  a.classList.add("on")}
function bArrHide(){const a=document.getElementById("bdArr");if(a)a.classList.remove("on")}
document.addEventListener("scroll",()=>{const a=document.getElementById("bdArr");if(!a||!a.classList.contains("on"))return;const ov=document.querySelector(".bc-day");if(!ov||tab!=="budget"||ov.getBoundingClientRect().top<bArrFloor()-200)bArrHide()},true);
function bArrFloor(){const nav=[...document.querySelectorAll("aside")].map(x=>x.getBoundingClientRect()).find(r=>r.width>innerWidth*.6&&r.top>innerHeight*.5);return nav?nav.top:innerHeight}
document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest(".navbtn,[data-tab],[data-bmon]"))bArrHide()},true);
/* spending groups: the user's own (gas, food, …) instead of preset categories */
const bSgs=b=>{if(!Array.isArray(b.spGrps))b.spGrps=[];return b.spGrps};
function bSgAddName(n){const b=B(),L=bSgs(b);n=(n||"").trim();if(!n)return "";const hit=L.find(x=>x.toLowerCase()===n.toLowerCase());if(hit)return hit;L.push(n);save();return n}
document.addEventListener("change",e=>{if(e.target.id!=="bsCat")return;if(e.target.value==="__new"){bSgNew=true;render();setTimeout(()=>{const i=$("#bsNewG");i&&i.focus()},30)}else bAddSg=e.target.value},true);
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-bsgnewbtn],[data-bsgadd],[data-bsgx],[data-besg],[data-besgnew],[data-besgadd]");if(!t)return;e.preventDefault();e.stopImmediatePropagation();
  if(t.hasAttribute("data-bsgnewbtn")){bSgNew=!bSgNew;render();if(bSgNew)setTimeout(()=>{const i=$("#bsNewG");i&&i.focus()},30);return}
  if(t.hasAttribute("data-bsgadd")){const n=bSgAddName(($("#bsNewG")||{}).value);if(!n)return toast("Name the group");bAddSg=n;bSgNew=false;render();return}
  if(t.hasAttribute("data-bsgx")){bSgNew=false;render();return}
  if(t.hasAttribute("data-besgnew")){bRead();bSgNew=true;bSheet();setTimeout(()=>{const i=$("#beNewSg");i&&i.focus()},30);return}
  if(t.hasAttribute("data-besgadd")){const n=bSgAddName(($("#beNewSg")||{}).value);if(!n)return toast("Name the group");bRead();bEdit.v.sg=n;bSgNew=false;bSheet();return}
  if(t.hasAttribute("data-besg")){bRead();bEdit.v.sg=t.dataset.besg;bSheet();return}},true);
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target&&(e.target.id==="bsNewG"||e.target.id==="beNewSg")){e.preventDefault();const b=document.querySelector(e.target.id==="bsNewG"?"[data-bsgadd]":"[data-besgadd]");b&&b.click()}},true);
/* tap a day in the budget calendar: a window with everything that day */
/* v1359: ticking a postponed bill from a day that has already passed asks which day it was really paid (paid late shows on the day it was paid) */
function bTick(k,ds){const b=B();b.paid=b.paid||{};if(b.paid[k]){delete b.paid[k];save();render();return}
  const [id,occ]=k.split("|"),it=(b.items||[]).find(x=>x.id===id),T=today(),L=d=>bDate(d).toLocaleDateString(undefined,{month:"short",day:"numeric"});
  if(it&&ds&&ds<T&&bGraceEnd(it,occ)){aotChoose({title:"When did you pay this?",text:"You're checking it off from "+L(ds)+", and today is "+L(T)+". A bill paid late shows on the day it was paid.",opts:[["on","Paid on "+L(ds)],["now","Paid today ("+L(T)+"), late"]]}).then(v=>{if(!v)return;b.paid[k]=v==="on"?new Date(ds+"T12:00:00").getTime():Date.now();save();render()});return}
  b.paid[k]=Date.now();save();render()}
document.addEventListener("click",e=>{const pb=e.target.closest&&e.target.closest(".bdw-in [data-bpaid]");if(!pb)return;e.preventDefault();e.stopImmediatePropagation();bTick(pb.dataset.bpaid,bDayWin)},true);
document.addEventListener("click",e=>{if(!bDayWin||!e.target.closest)return;if(e.target.closest("[data-bdwx]")||(e.target.matches&&e.target.matches("[data-bdwbg]"))){e.preventDefault();e.stopImmediatePropagation();bDayWin=null;bNoSel=true;render();return}
  {const pb=e.target.closest(".bdw [data-bpaid],.bdw-in [data-bpaid]");if(pb){e.preventDefault();e.stopImmediatePropagation();bTick(pb.dataset.bpaid,bDayWin);return}}
  if(e.target.closest(".bdw [data-bedit],.bdw [data-bsedit],.navbtn,[data-tab]")){bDayWin=null;setTimeout(bDayPaint,0)}},true);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&bDayWin){bDayWin=null;bNoSel=true;render()}});
function bDayPop(b,ds,SE,SS,T,inl){const H=bHome(),inc=SE.filter(i=>i.kind==="inc"),out=SE.filter(i=>i.kind!=="inc"),
    inT=inc.reduce((a,i)=>a+fxc(+i.amt||0,i.cur,H),0),fxT=out.filter(i=>!i.muted).reduce((a,i)=>a+fxc(+i.amt||0,i.cur,H),0),spT=SS.reduce((a,s)=>a+bSpAmt(s),0),net=inT-fxT-spT;
  /* was: rows opened the editor — const row=i=>`<button type="button" class="bdw-r${i.muted?" mu":""}" data-bedit="${i.id}" style="--cc:${i.kind==="inc"?"#3ddc84":bCol(bItCat(i))}"><i></i><span><b>${esc(bTitle(i))}</b><small>${[bSubT(i)&&esc(bSubT(i)),(BKN[i.kind]||BKN.bill)[0],esc(bItCat(i)),bCycL(i),i.muted?"Excluded":""].filter(Boolean).join(" · ")}</small></span><em class="${i.kind==="inc"?"pos":""}">${i.kind==="inc"?"+":"−"}${bMoneyI(i)}</em></button>`; */
  const row=i=>{const pd=bIsPaid(b,i,ds),inc=i.kind==="inc";return `<button type="button" class="bdw-r bdw-ck${pd?" done":""}${i.muted?" mu":""}" data-bpaid="${bPaidK(i,ds)}" aria-pressed="${pd}" title="${pd?"Tap to undo":inc?"Tap when you've received it":"Tap when you've paid it"}" style="--cc:${inc?"#3ddc84":bCol(bItCat(i))}"><span class="bdw-box" aria-hidden="true">${pd?'<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>':""}</span><span><b>${esc(bTitle(i))}</b><small>${[bSubT(i)&&esc(bSubT(i)),(BKN[i.kind]||BKN.bill)[0],esc(bItCat(i)),bCycL(i),i.muted&&!inc?"Excluded":""].filter(Boolean).join(" · ")}</small></span><em class="${inc?"pos":""}">${inc?"+":"−"}${bMoneyI(i)}</em></button>`};
  const srow=x=>`<button type="button" class="bdw-r bdw-sp" style="--cc:${bCol(x.cat)}"><i></i><span><b>${esc(x.note||x.sg||x.cat||"Spent")}</b><small>${["Spent",x.sg||(x.cat&&x.cat!=="undefined"?x.cat:"")].filter(Boolean).map(esc).join(" · ")}${x.time?" · "+fmtTime(x.time):""}</small></span><em class="${x.kind==="inc"?"pos":""}">${x.kind==="inc"?"+":"−"}${bMoneyI(x)}</em></button>`;
  const sec=(t,L,f)=>L.length?`<div class="bdw-s">${t?`<div class="bdw-sh">${t}<span>${L.length}</span></div>`:""}${L.map(f).join("")}</div>`:"";
  return `${inl?`<div class="bdw-in">`:`<div class="bdw" data-bdwbg><div class="bdw-p panel" role="dialog" aria-modal="true" aria-label="Day overview">`}
    <div class="bdw-h"><div><b>${bDate(ds).toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric",year:"numeric"})}</b>${ds===T?"<small>Today</small>":""}</div>${inl?"":`<button type="button" class="bdw-x" data-bdwx aria-label="Close"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`}</div>
    <!-- was four totals (In / Charged / Spent / Net): <div class="bdw-t"><div class="pos"><small>In</small><b>+${bMoney(inT)}</b></div><div class="neg"><small>Charged</small><b>−${bMoney(fxT)}</b></div><div class="neg"><small>Spent</small><b>−${bMoney(spT)}</b></div><div class="${net<0?"neg":"pos"}"><small>Net</small><b>${net<0?"−":"+"}${bMoney(Math.abs(net))}</b></div></div> -->
    ${(()=>{const t=bDayTot(b,ds,SE,SS);return `<div class="bdw-tot ${bSignC(t.now)}"><small>Total</small><b>${bSignM(t.now)}</b></div>`})()}
    ${""/* hint caption removed (Budget + Dashboard) — the checkboxes say it */}${SE.length||SS.length?`<div class="bdw-ls">${sec("Income",inc,row)+sec("",out,row)/* "Charged" heading removed */+sec("Spent",SS,srow)}</div>`:`<p class="note" style="margin:14px 2px 4px">Nothing charged, paid in or spent this day.</p>`}
    ${SE.length?(()=>{const t=bDayTot(b,ds,SE,SS);return `<div class="bdw-all ${bSignC(t.all)}"><small>Total when everything's paid</small><b>${bSignM(t.all)}</b></div>`})():""}
  </div>${inl?"":"</div>"}`}
function bCard(it){const m=bMo(it),nx=it.paused?null:bNext(it),dd=nx?bDays(nx):null,c=bCol(bItCat(it)),cy=bPerLblI(it);
  return `<button type="button" class="bi-card${it.paused?" paused":""}${it.muted?" muted":""}" data-bedit="${it.id}" data-bid="${it.id}" style="--cc:${c}"><span class="bi-top"><span class="bi-ic">${esc((bTitle(it)||"?").trim().slice(0,1).toUpperCase())}</span><span class="bi-tr">${it.kind!=="inc"?`<span class="bi-x${it.muted?" on":""}" role="button" tabindex="0" data-bxt="${it.id}" aria-pressed="${!!it.muted}" aria-label="${it.muted?"Include in totals":"Exclude from totals"}" title="${it.muted?"Include in totals":"Exclude from totals"}">${BMUTE.replace('width="12" height="12"','width="15" height="15"')}</span>`:""}${it.muted?"":it.paused?`<span class="bi-next">paused</span>`:nx?`<span class="bi-next${dd<=3?" soon":""}">${bIn(dd)}</span>`:""}${it.lvl?`<span class="bi-lv" data-lvl="${it.lvl}">${bLvN(it.lvl)}</span>`:""}</span></span>
    <b class="bi-nm">${esc(bTitle(it))}</b>${bSubT(it)?`<small class="bi-sub">${esc(bSubT(it))}</small>`:""}<span class="bi-amt">${it.kind==="inc"?"+":""}${(it.cur||bHome())!==bHome()?"≈":""}${bMoney(bPXi(it,m))}</span><small class="bi-cy">${cy}</small></button>`}
const bAddCard=k=>`<button type="button" class="bi-card bi-add" data-bnew="${k}"><span class="bi-ic">＋</span><b class="bi-nm">${BKN[k][0]}</b><small class="bi-cy">${k==="sub"?"Netflix, Spotify…":k==="bill"?"Rent, phone…":"Salary, side work…"}</small></button>`;
function bCatsShown(S,m){const b=B();/* v1744: once a group has held an item it stays, even when emptied */b.items.forEach(i=>{const c=bCat(bItCat(i));if(c&&!c.used)c.used=1});if(m==="i"){const it=b.items.filter(i=>i.kind==="inc");return b.cats.filter(c=>c.inc&&(true||c.own||c.used||it.some(i=>bItCat(i)===c.n)))}const it=b.items.filter(i=>i.kind!=="inc");return b.cats.filter(c=>!c.inc&&(true||c.own||c.used||!BDEF.some(z=>z[0]===c.n)||it.some(i=>bItCat(i)===c.n)||S.spCat[c.n]||b.spends.some(s=>s.cat===c.n||s.sg===c.n)||+c.lim))}
/* compact view: one line per bill or subscription, under its category and group */
function bRow(it){const m=bMo(it),nx=it.paused?null:bNext(it),dd=nx?bDays(nx):null,c=bCol(bItCat(it)),cy=bPerLblI(it),sub=bSubT(it);
  return `<button type="button" class="bl-row${it.paused?" paused":""}${it.muted?" muted":""}" data-bedit="${it.id}" data-bid="${it.id}" style="--cc:${c}"><span class="bl-ic">${esc((bTitle(it)||"?").trim().slice(0,1).toUpperCase())}</span><span class="bl-t"><b>${esc(bTitle(it))}</b><small>${sub?esc(sub)+" · ":""}${cy}${it.paused?" · paused":nx?" · "+bIn(dd):""}</small></span>${it.lvl?`<span class="bi-lv" data-lvl="${it.lvl}">${bLvN(it.lvl)}</span>`:""}<span class="bl-v"><b>${it.kind==="inc"?"+":""}${(it.cur||bHome())!==bHome()?"≈":""}${bMoney(bPXi(it,m))}</b></span>${it.kind==="inc"?"":`<span class="bi-x${it.muted?" on":""}" role="button" tabindex="0" data-bxt="${it.id}" aria-pressed="${!!it.muted}" aria-label="${it.muted?"Include in totals":"Exclude from totals"}" title="${it.muted?"Include in totals":"Exclude from totals"}">${BMUTE.replace('width="12" height="12"','width="15" height="15"')}</span>`}</button>`}
function bList(S,m){const b=B(),it=b.items.filter(i=>(m==="i"?i.kind==="inc":i.kind!=="inc")&&(!bAllF||bAllF(i))),cs=bCatsShown(S,m),srt=(a,z)=>((a.ord??1e9)-(z.ord??1e9))||(bLvR(a.lvl)-bLvR(z.lvl))||(bMo(z)-bMo(a)),act=L=>L.filter(i=>!i.paused&&!i.muted).reduce((a,i)=>a+bMo(i),0);
  if(!cs.length)return `<p class="note" style="margin:6px 2px">${m==="i"?"No income yet.":"No bills or subscriptions yet."}</p>`;
  return `<div class="bl-list">${cs.map(c=>{const L=it.filter(i=>bItCat(i)===c.n).sort(srt),GS=bGroups(c.n),loose=L.filter(i=>!i.grp||!GS.includes(i.grp));
    return `<section class="bl-cat" data-bkcat="${esc(c.n)}" style="--cc:${c.c}"><button type="button" class="bl-ch" data-bcat="${esc(c.n)}"><span><i></i>${esc(c.n)}</span><em>${L.length} item${L.length===1?"":"s"}</em><b>${bMoney(bPX(act(L)))}${bPU()}</b></button>
      ${loose.map(bRow).join("")}${GS.map(g=>{const G=L.filter(i=>i.grp===g);return `<div class="bl-g" data-bdg="${esc(JSON.stringify([c.n,g]))}"><button type="button" class="bl-gh" data-bgrp="${esc(JSON.stringify([c.n,g]))}"><span>${esc(g)}</span><b>${bMoney(bGoalSum(G))}</b></button>${G.map(bRow).join("")||`<div class="bl-none">Nothing in this group yet</div>`}</div>`}).join("")}${L.length||GS.length?"":`<div class="bl-none">Nothing here yet</div>`}</section>`}).join("")}</div>`}
let bAllF=null;   /* when set, bAll only shows items in one group of the combined panel */
function bAll(S,only,m){const b=B(),inc=m==="i",it=b.items.filter(i=>(inc?i.kind==="inc":i.kind!=="inc")&&(!bAllF||bAllF(i)));const cs=bCatsShown(S,m).filter(c=>!only||c.n===only);
  if(!cs.length)return `<div class="bi-grid">${inc?bAddCard("inc"):bAddCard("sub")+bAddCard("bill")}</div>`;
  const addB=(cn,g)=>{const a=`data-bnc-cat="${esc(cn)}"${g?` data-bnc-grp="${esc(g)}"`:""}`;return inc?`<button type="button" data-bnew="inc" ${a}>＋ Item</button>`:`<button type="button" data-bnew="exp" ${a}>＋ Item</button>`};/* was: ＋ Income / ＋ Subscription + ＋ Bill */
  const srt=(a,z)=>((a.ord??1e9)-(z.ord??1e9))||(bLvR(a.lvl)-bLvR(z.lvl))||(bMo(z)-bMo(a));
  return `<div class="bk-cats${only?" one":""}">${cs.map(c=>{const L=it.filter(i=>bItCat(i)===c.n).sort(srt),GS=bGroups(c.n),loose=L.filter(i=>!i.grp||!GS.includes(i.grp)),used=inc?L.filter(i=>!i.paused).reduce((a,i)=>a+bMo(i),0):(S.fixCat[c.n]||0)+(S.spCat[c.n]||0),lim=inc?0:+c.lim||0,f=lim?used/lim:0;
    return `<section class="bk-cat${bFlash===c.n?" flash":""}" data-bkcat="${esc(c.n)}" style="--cc:${c.c}"><button type="button" class="bk-h" data-bcat="${esc(c.n)}"><span class="bk-t"><i></i>${esc(c.n)}</span><span class="bk-v">${bMoney(inc?bPX(used):used,0)}${inc?bPU():""}${lim?`<em> / ${bMoney(lim,0)}</em>`:""}</span></button>
      ${lim?`<div class="bk-bar"><i style="width:${Math.min(100,f*100)}%;background:${c.c}"></i></div>`:""}
      ${!inc&&S.spCat[c.n]?`<button type="button" class="bk-sp" data-btab="spend">${bMoney(S.spCat[c.n])} spent this month</button>`:""}
      ${L.length||GS.length?`${loose.length?`<div class="bi-grid">${loose.map(bCard).join("")}</div>`:""}${GS.map(g=>{const G=L.filter(i=>i.grp===g);return `<div class="bk-g" data-bdg="${esc(JSON.stringify([c.n,g]))}"><button type="button" class="bk-gh" data-bgrp="${esc(JSON.stringify([c.n,g]))}"><span>${esc(g)}</span><i>${G.length}</i><b>${bMoney(bGoalSum(G))}</b></button>${G.length?`<div class="bi-grid">${G.map(bCard).join("")}</div>`:`<div class="bk-gempty">${addB(c.n,g)}</div>`}</div>`}).join("")}<div class="bk-more">${addB(c.n)}<button type="button" data-bnewgrp="${esc(c.n)}">＋ Group</button></div>`:`<div class="bk-empty"><span>Nothing here yet</span>${addB(c.n)}<button type="button" data-bnewgrp="${esc(c.n)}">＋ Group</button></div>`}</section>`}).join("")}</div>`}
/* "What if": pick the things you'd stop buying and see what the last 30 days would have cost; save it as a goal and track it */
let bWhatCut=null;
const bSpKey=s=>(s.note||"").trim().toLowerCase()||"\u0000";
function bSp30(b){const x=bDate(today());x.setDate(x.getDate()-29);const f=ymd(x);return b.spends.filter(s=>s.d>=f&&s.d<=today())}
function bSpendWhatIf(b){if(!bWhatCut)bWhatCut=new Set((b.spPlan&&b.spPlan.cut)||[]);const L=bSp30(b),M=new Map();
  L.forEach(s=>{const k=bSpKey(s);const r=M.get(k)||{k,n:(s.note||"").trim()||"No description",cnt:0,t:0,sg:s.sg||""};r.cnt++;r.t+=bSpAmt(s);M.set(k,r)});
  const R=[...M.values()].sort((a,z)=>z.t-a.t);if(!R.length)return `<p class="note" style="margin:10px 2px 0">Once you've logged some spending, pick what you'd stop buying here and see how much you'd save.</p>`;
  const now=R.reduce((a,r)=>a+r.t,0),keep=R.filter(r=>!bWhatCut.has(r.k)).reduce((a,r)=>a+r.t,0),sav=now-keep,P=b.spPlan;
  return `<div class="bwi">
    <div class="bwi-sum bwi-sum2"><div><small>Spent · last 30 days</small><b>${bMoney(now)}</b></div><div class="bwi-sv"><small>Savings</small><b>${bMoney(sav)}<em>/mo</em></b><span>${bMoney(sav*12)} a year</span></div></div>
    <p class="bwi-hint">Cross out what you'd stop buying.</p>
    <div class="bwi-list">${R.map(r=>{const cut=bWhatCut.has(r.k);return `<button type="button" class="bwi-r${cut?" cut":""}" data-bwi="${esc(r.k)}" aria-pressed="${cut}"><span class="bwi-n">${esc(r.n)}<small>${r.cnt}× in 30 days${r.sg?` · ${esc(r.sg)}`:""}</small></span>${cut?`<b class="bwi-saved">+${bMoney(r.t)} saved</b>`:`<b>${bMoney(r.t)}</b>`}</button>`}).join("")}</div>
    <div class="bwi-act">${bWhatCut.size?`<button type="button" class="btn" data-bwigoal>${P?"Update my goal":"Make this my goal"}</button>`:""}${P?`<button type="button" class="btn ghost" data-bwiclear>Clear goal</button>`:""}${bWhatCut.size?`<button type="button" class="btn ghost" data-bwireset>Reset</button>`:""}</div>
    ${P?bPlanCard(b):""}</div>`}
function bPlanStats(b){const P=b.spPlan;if(!P)return null;const C=new Set(P.cut),S=b.spends.filter(s=>s.d>P.since||(s.d===P.since&&(s.t||0)>(P.ts||0))),   /* only what was bought after the goal was set */days=Math.max(1,Math.round((bDate(today())-bDate(P.since))/864e5)+1);
  const slip=S.filter(s=>C.has(bSpKey(s))).reduce((a,s)=>a+bSpAmt(s),0),saved=Math.max(0,P.rate/30*days-slip);return {days,slip,saved,names:P.names||[]}}
function bPlanCard(b){const t=bPlanStats(b);if(!t)return "";return `<div class="bwi-goal${t.slip>0?" slip":""}"><b>Your goal · since ${bDate(b.spPlan.since).toLocaleDateString(undefined,{month:"short",day:"numeric"})}</b><span>Not buying ${t.names.map(esc).join(", ")}</span>
    <div class="bwi-gs"><div><small>Spent on them since</small><b class="${t.slip>0?"neg":"pos"}">${bMoney(t.slip)}</b></div><div><small>Saved so far</small><b class="pos">${bMoney(t.saved)}</b></div></div></div>`}
function bPlanBanner(b){const t=bPlanStats(b);if(!t)return "";return `<button type="button" class="bwi-ban${t.slip>0?" slip":""}" data-bspv="what"><span>Goal: not buying ${t.names.slice(0,3).map(esc).join(", ")}${t.names.length>3?"…":""}</span><b>${t.slip>0?`${bMoney(t.slip)} slipped`:`${bMoney(t.saved)} saved`}</b></button>`}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-bwi],[data-bwigoal],[data-bwiclear],[data-bwireset]");if(!t)return;e.preventDefault();e.stopImmediatePropagation();const b=B();
  if(t.hasAttribute("data-bwi")){const k=t.dataset.bwi;bWhatCut.has(k)?bWhatCut.delete(k):bWhatCut.add(k);render();return}
  if(t.hasAttribute("data-bwireset")){bWhatCut=new Set();render();return}
  if(t.hasAttribute("data-bwiclear")){delete b.spPlan;bWhatCut=new Set();save();render();toast("Goal cleared");return}
  if(t.hasAttribute("data-bwigoal")){const L=bSp30(b),cut=[...bWhatCut],rate=L.filter(s=>bWhatCut.has(bSpKey(s))).reduce((a,s)=>a+bSpAmt(s),0),
      names=cut.map(k=>{const s=L.find(x=>bSpKey(x)===k);return s?((s.note||"").trim()||"No description"):k});
    b.spPlan={cut,names,rate,since:today(),ts:Date.now()};save();render();toast("Goal saved. Stick to it!")}},true);
document.addEventListener("change",e=>{if(!e.target.matches||!e.target.matches("[data-bsgcust]")||!bSgColFor)return;const b=B();b.spCol=b.spCol||{};b.spCol[bSgColFor]=e.target.value;bSgColFor=null;save();render()},true);
/* Groups tab: every spending group in one list — colour, rename, move up/down, delete, add */
let bGeCol=null,bGeDel=null;
function bSpendGroupsEdit(b){const L=bSgs(b),M=today().slice(0,7),cnt=g=>b.spends.filter(s=>s.sg===g).length;
  return `<div class="bge">${L.length?L.map((g,i)=>{const c=bSgCol(b,g);return `<div class="bge-r" data-bgei="${i}" style="--gc:${c}">
      <span class="bge-grip" data-bgegrip="${i}" role="button" aria-label="Drag to reorder" title="Drag to reorder"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.7"/><circle cx="15" cy="6" r="1.7"/><circle cx="9" cy="12" r="1.7"/><circle cx="15" cy="12" r="1.7"/><circle cx="9" cy="18" r="1.7"/><circle cx="15" cy="18" r="1.7"/></svg></span>
      <button type="button" class="bge-dot" data-bgecol="${i}" aria-label="Change ${esc(g)} colour" title="Colour"></button>
      <input class="bge-n" data-bgename="${i}" value="${esc(g)}" maxlength="30" aria-label="Group name">
      <small>${cnt(g)} purchase${cnt(g)===1?"":"s"}</small>
      ${bGeDel===i?`<button type="button" class="bge-del on" data-bgedel="${i}">Delete?</button>`:`<button type="button" class="bge-b bge-x" data-bgedel="${i}" aria-label="Delete ${esc(g)}"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg></button>`}
    </div>${bGeCol===i?`<div class="bsg-pal bge-pal">${CATPAL.map(x=>`<button type="button" data-bgeset="${x}" style="--sw:${x}" aria-label="Colour ${x}"${x===c?' aria-pressed="true"':""}></button>`).join("")}<label class="bsg-cust" title="Any colour"><input type="color" data-bgecust value="${/^#[0-9a-f]{6}$/i.test(c)?c:"#3ddc84"}"></label></div>`:""}`}).join(""):`<p class="note" style="margin:10px 4px">No groups yet.</p>`}
    <!-- "＋ Add group" box removed here: one way to add a group, the button by the tabs -->
    </div>`}
(()=>{let d=null;
  document.addEventListener("pointerdown",e=>{const g=e.target.closest&&e.target.closest("[data-bgegrip]");if(!g)return;e.preventDefault();if(bGeCol!=null||bGeDel!=null){bGeCol=null;bGeDel=null;render();return}
    const r=g.closest(".bge-r");d={r,y0:e.clientY,rows:[...document.querySelectorAll(".bge-r")]};r.classList.add("bge-drag");document.body.classList.add("bdragging")},true);
  document.addEventListener("pointermove",e=>{if(!d)return;e.preventDefault();d.r.style.transform=`translateY(${e.clientY-d.y0}px)`;const i=d.rows.indexOf(d.r),mid=d.r.getBoundingClientRect(),m=mid.top+mid.height/2;
    const sw=(o,before)=>{d.r.style.transform="";const t0=d.r.getBoundingClientRect().top;o.parentNode.insertBefore(d.r,before?o:o.nextSibling);d.rows.splice(i,1);d.rows.splice(d.rows.indexOf(o)+(before?0:1),0,d.r);d.y0+=d.r.getBoundingClientRect().top-t0;d.r.style.transform=`translateY(${e.clientY-d.y0}px)`};
    const up=d.rows[i-1],dn=d.rows[i+1];if(up){const q=up.getBoundingClientRect();if(m<q.top+q.height/2){sw(up,true);return}}if(dn){const q=dn.getBoundingClientRect();if(m>q.top+q.height/2)sw(dn,false)}},{capture:true,passive:false});
  const end=()=>{if(!d)return;const q=d;d=null;document.body.classList.remove("bdragging");q.r.classList.remove("bge-drag");q.r.style.transform="";const b=B(),L=bSgs(b),nw=q.rows.map(x=>L[+x.dataset.bgei]).filter(Boolean);if(nw.length===L.length){b.spGrps=nw;save()}render()};
  /* (a stray tab-reorder line referencing "drag" was here by mistake since v766 — it threw an error on every touch move; moved to the tab-reorder script) */
  document.addEventListener("pointerup",end,true);document.addEventListener("pointercancel",end,true);
  document.addEventListener("touchmove",e=>{if(d)e.preventDefault()},{passive:false})})();
function bGeRename(i,n){const b=B(),L=bSgs(b),old=L[i];n=(n||"").trim();if(!old||!n||n===old)return;if(L.some((x,j)=>j!==i&&x.toLowerCase()===n.toLowerCase())){toast("There's already a group called "+n);render();return}
  L[i]=n;b.spends.forEach(s=>{if(s.sg===old)s.sg=n});if(b.spCol&&b.spCol[old]){b.spCol[n]=b.spCol[old];delete b.spCol[old]}if(bAddSg===old)bAddSg=n;save();render()}
document.addEventListener("change",e=>{const t=e.target;if(!t.matches)return;
  if(t.matches("[data-bgename]")){bGeRename(+t.dataset.bgename,t.value);return}
  if(t.matches("[data-bgecust]")&&bGeCol!=null){const b=B(),g=bSgs(b)[bGeCol];b.spCol=b.spCol||{};b.spCol[g]=t.value;bGeCol=null;save();render()}},true);
document.addEventListener("keydown",e=>{if(e.key!=="Enter"||!e.target.matches)return;if(e.target.matches("[data-bgename]")){e.preventDefault();e.target.blur()}else if(e.target.id==="bgeNew"){e.preventDefault();const x=document.querySelector("[data-bgeadd]");x&&x.click()}},true);
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-bgecol],[data-bgeset],[data-bgemv],[data-bgedel],[data-bgeadd]");if(!t)return;if(e.target.closest("[data-bgecust]"))return;e.preventDefault();e.stopImmediatePropagation();const b=B(),L=bSgs(b);
  if(t.hasAttribute("data-bgecol")){const i=+t.dataset.bgecol;bGeCol=bGeCol===i?null:i;bGeDel=null;render();return}
  if(t.hasAttribute("data-bgeset")){b.spCol=b.spCol||{};b.spCol[L[bGeCol]]=t.dataset.bgeset;bGeCol=null;save();render();return}
  if(t.hasAttribute("data-bgemv")){const [i,d]=t.dataset.bgemv.split("|").map(Number),j=i+d;if(j<0||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]];bGeCol=null;bGeDel=null;save();render();return}
  if(t.hasAttribute("data-bgedel")){const i=+t.dataset.bgedel,g=L[i],n=b.spends.filter(s=>s.sg===g).length;bGeDel=null;
    const drop=all=>{const j=L.indexOf(g);if(j>=0)L.splice(j,1);if(all)b.spends=b.spends.filter(s=>s.sg!==g);else b.spends.forEach(s=>{if(s.sg===g)s.sg=""});if(b.spCol)delete b.spCol[g];if(bAddSg===g)bAddSg="";save();render();toast(all?`${g} and its ${n} purchase${n===1?"":"s"} deleted`:`${g} deleted · purchases moved to No group`)};
    if(!n){aotConfirm({title:`Delete ${g}?`,text:"This group has no purchases.",ok:"Delete",no:"Cancel",danger:true}).then(ok=>{if(ok)drop(false)});return}
    aotChoose({title:`Delete ${g}?`,text:`${g} has ${n} purchase${n===1?"":"s"}.`,opts:[["grp","Delete just the group"],["all",`Delete the group and its ${n} purchase${n===1?"":"s"}`]]}).then(c=>{if(c==="grp")drop(false);else if(c==="all")drop(true)});return}
  if(t.hasAttribute("data-bgeadd")){const n=bSgAddName(($("#bgeNew")||{}).value);if(!n)return toast("Name the group");render();setTimeout(()=>{const i=$("#bgeNew");i&&i.focus()},30)}},true);
/* under "Where it goes": where the Extras money goes this month, as proportional tiles (not a second donut) */
function bExtrasMix(b){const L=b.spends.filter(s=>bPerIn(s.d));if(!L.length)return "";
  const m={};L.forEach(s=>{const g=s.sg||"";m[g]=(m[g]||0)+bSpAmt(s)});const tot=Object.values(m).reduce((a,v)=>a+v,0);if(!tot)return "";
  const R=Object.entries(m).map(([g,v])=>({g,v,p:v/tot,c:bSgCol(b,g)})).sort((x,y)=>y.v-x.v),G=R.filter(r=>r.g),top=G[0]||R[0],low=G.length>1?G[G.length-1]:null;   /* "most / least" only talk about real groups */
  const name=g=>esc(g||"No group");
  /* one progress bar per group, biggest first */
  return `<div class="bxm"><div class="bxm-h"><span>Extras</span></div><div class="bxm-bars">${R.map(r=>`<div class="bxm-b" style="--gc:${r.c}"><span class="bxm-n">${name(r.g)}</span><div class="bxm-tr"><i style="width:${Math.max(2,r.p*100).toFixed(1)}%"></i></div><b>${bMoney(r.v,0)}</b><em>${Math.round(r.p*100)}%</em></div>`).join("")}</div></div>`}
/* spending, by group: one block per group with this month's total, count and share; tap to open its purchases */
let bSgColFor=null,bSgOpen=new Set(),bSgAll=new Set();   /* open group (only one at a time) / groups showing every purchase */
/* each group gets its own colour: one the user picked, else its category colour, else the first palette colour no earlier group uses */
const bSgCol=(b,g)=>{if(!g)return "#8a94aa";if(b.spCol&&b.spCol[g])return b.spCol[g];if(bCat(g))return bCol(g);
  const P=(typeof CATPAL!=="undefined"&&CATPAL.length?CATPAL:["#3ddc84","#4cc9ff","#ffb648","#ff6fb5"]),L=bSgs(b),used=new Set();
  for(const x of L){if(x===g)break;used.add((b.spCol&&b.spCol[x])||(bCat(x)?bCol(x):null)||"")}
  for(const x of L){if(x===g)break;if(!(b.spCol&&b.spCol[x])&&!bCat(x)){const c=P.find(c=>!used.has(c))||P[0];used.add(c)}}
  L.forEach(x=>{if(x!==g){const u=(b.spCol&&b.spCol[x])||(bCat(x)?bCol(x):null);if(u)used.add(u)}});
  return P.find(c=>!used.has(c))||P[L.indexOf(g)%P.length]};
/* old: const bSgCol=(b,g)=>{if(!g)return "#8a94aa";if(b.spCol&&b.spCol[g])return b.spCol[g];if(bCat(g))return bCol(g);const P=(typeof CATPAL!=="undefined"&&CATPAL.length?CATPAL:["#3ddc84","#4cc9ff","#ffb648","#ff6fb5","#b48cff","#ff7a85","#ffd166","#7c8cff"]),i=bSgs(b).indexOf(g);return P[(i<0?0:i)%P.length]}; */
function bSpendByGroup(b,L){const tot=L.reduce((a,s)=>a+bSpAmt(s),0),names=[...new Set([...bSgs(b),...L.map(s=>s.sg||"")])];
  const rows=names.map(g=>{const A=L.filter(s=>(s.sg||"")===g);return {g,A,t:A.reduce((a,s)=>a+bSpAmt(s),0)}}).filter(r=>r.g||r.A.length).sort((x,y)=>(!x.g)-(!y.g)||y.t-x.t);
  if(!rows.length)return `<p class="note" style="margin:10px 2px 0">Log what you spend day to day. Make groups like Gas or Food to see where it goes.</p>`;
  return `<div class="bsg-list">${rows.map(r=>{const c=bSgCol(b,r.g),pc=tot?Math.round(r.t/tot*100):0,open=bSgOpen.has(r.g||"\u0000");
    return `<div class="bsg${open?" open":""}" style="--gc:${c}"><button type="button" class="bsg-h" data-bsgo="${esc(r.g)}" aria-expanded="${open}">${r.g?`<i class="bsg-dot bsg-dotb" data-bsgcol="${esc(r.g)}" role="button" aria-label="Change ${esc(r.g)} colour" title="Change colour"></i>`:`<i class="bsg-dot"></i>`}<span class="bsg-n">${esc(r.g||"No group")}</span><small>${r.A.length} purchase${r.A.length===1?"":"s"}</small><b>${bMoney(r.t)}</b><em>${pc}%</em><svg class="bsg-car" viewBox="0 0 24 24" width="16" height="16"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      ${bSgColFor===r.g&&r.g?`<div class="bsg-pal">${CATPAL.map(x=>`<button type="button" data-bsgset="${x}" style="--sw:${x}" aria-label="Colour ${x}"${x===c?' aria-pressed="true"':""}></button>`).join("")}<label class="bsg-cust" title="Any colour"><input type="color" data-bsgcust value="${/^#[0-9a-f]{6}$/i.test(c)?c:"#3ddc84"}"></label></div>`:""}
      <div class="bsg-bar"><i style="width:${pc}%"></i></div>
      ${open?`<div class="bsg-in${r.A.length>12?" scroll":""}">${r.A.length?r.A.map(s=>`<button type="button" class="bsg-r" data-bsedit="${s.id}"><span class="bsg-d">${s.d===today()?"Today":bDate(s.d).toLocaleDateString(undefined,{month:"short",day:"numeric"})}</span><span class="bsg-w">${esc(s.note||(s.kind==="inc"?"Received":"Spent"))}</span><b class="${s.kind==="inc"?"bs-pos":""}">${s.kind==="inc"?"+":""}${bMoneyI(s)}</b></button>`).join("")/* "Show all" button removed: the list scrolls after 12 purchases */:`<p class="note" style="margin:8px 12px">Nothing in this group this month.</p>`}</div>`:""}</div>`}).join("")}</div>`}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-bsgcol],[data-bsgset],[data-bspv],[data-bsgo],[data-bsgall]");if(!t)return;if(e.target.closest("[data-bsgcust]"))return;e.preventDefault();e.stopImmediatePropagation();
  if(t.hasAttribute("data-bsgcol")){bSgColFor=bSgColFor===t.dataset.bsgcol?null:t.dataset.bsgcol;render();return}
  if(t.hasAttribute("data-bsgset")){const b=B();b.spCol=b.spCol||{};b.spCol[bSgColFor]=t.dataset.bsgset;bSgColFor=null;save();render();return}
  if(t.hasAttribute("data-bspv")){/* keep the switch exactly where it is on screen: changing the view must not scroll the page */const sel=`[data-bspv="${t.dataset.bspv}"]${t.classList.contains("bpx-bud")?".bpx-bud":":not(.bpx-bud)"}`,y0=t.getBoundingClientRect().top,v=document.getElementById("view"),
      keep=()=>{const r=document.querySelector(sel);if(!r)return;const dy=r.getBoundingClientRect().top-y0;if(Math.abs(dy)<.5)return;if(v&&v.scrollHeight>v.clientHeight+1&&getComputedStyle(v).overflowY!=="visible")v.scrollTop+=dy;else window.scrollBy(0,dy)};
    B().spView=t.dataset.bspv;save();render();keep();requestAnimationFrame(()=>{keep();setTimeout(keep,60);setTimeout(keep,250)});return}
  if(t.hasAttribute("data-bsgall")){const k=t.dataset.bsgall||"\u0000";bSgAll.has(k)?bSgAll.delete(k):bSgAll.add(k);render();return}
  const k=t.dataset.bsgo||"\u0000",was=bSgOpen.has(k);bSgOpen.clear();if(!was)bSgOpen.add(k);render()},true);   /* one group open at a time */
function bSpend(S){const b=B(),L=b.spends.filter(s=>(s.d||"").slice(0,7)===today().slice(0,7)).sort((a,z)=>a.d<z.d?1:a.d>z.d?-1:0),G=[];L.forEach(s=>{let g=G.find(x=>x[0]===s.d);if(!g)G.push(g=[s.d,[]]);g[1].push(s)});
  return `<form class="bs-add" id="bsForm" autocomplete="off"><div class="bs-kind" role="group" aria-label="Type"><button type="button" data-bskind="exp" aria-pressed="${bSpKind!=="inc"}">Expense</button><button type="button" data-bskind="inc" aria-pressed="${bSpKind==="inc"}">Income</button></div>${moneyIn("bsAmt",0,bAddCur&&BCUR.includes(bAddCur)?bAddCur:bHome(),true)}<input id="bsNote" placeholder="${bSpKind==="inc"?"From what?":"What for?"}" aria-label="What for">${`<select id="bsCat" aria-label="Group"><option value=""${!bAddSg?" selected":""}></option>${bSgs(b).map(g=>`<option value="${esc(g)}"${g===bAddSg?" selected":""}>${esc(g)}</option>`).join("")}</select>`}<!-- "＋ New group" option removed: groups are added with the "＋ Add group" button by the tabs --><!-- was: preset categories (Housing, Utilities, Food…) --><button class="btn bs-plus" type="submit" aria-label="Add" title="Add"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button>${bSgNew?`<div class="bs-ngrow"><span>New group</span><input id="bsNewG" aria-label="New group name" maxlength="30"><button type="button" class="bs-ngok" data-bsgadd aria-label="Create group" title="Create group"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button type="button" class="bs-ngx" data-bsgx aria-label="Cancel">×</button></div>`:""}</form>
    <div class="bs-vwrow"><div class="bs-vw" role="group" aria-label="View">${[["grp","By group"],["day","By day"],["grps","Groups"]].map(([k,n])=>`<button type="button" data-bspv="${k}" aria-pressed="${(b.spView||"grp")===k}">${n}</button>`).join("")}</div><button type="button" class="bs-budg" data-bspv="${b.spView==="what"?"grp":"what"}" aria-pressed="${b.spView==="what"}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/></svg>Budget</button><button type="button" class="bs-addg" data-bsgnewbtn>＋ Add group</button></div>
    ${!["what","grps"].includes(b.spView||"grp")?bPlanBanner(b):""}
    ${(b.spView||"grp")==="grp"?bSpendByGroup(b,L):""}
    ${b.spView==="what"?bSpendWhatIf(b):""}
    ${b.spView==="grps"?bSpendGroupsEdit(b):""}
    ${(b.spView||"grp")!=="day"?"":G.length?G.map(([d,A])=>`<div class="bs-g"><div class="bs-gh"><span>${d===today()?"Today":bDate(d).toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"})}</span><b>${bMoney(A.reduce((a,s)=>a+bSpAmt(s),0))}</b></div>${A.map(s=>`<button type="button" class="bs-r" data-bsedit="${s.id}" style="--cc:${bCol(s.cat)}"><i></i><span>${esc(s.note||s.sg||"Spent")}${s.sg?`<small>${esc(s.sg)}</small>`:""}</span><b class="${s.kind==="inc"?"bs-pos":""}">${s.kind==="inc"?"+":""}${bMoneyI(s)}</b></button>`).join("")}</div>`).join(""):`<p class="note" style="margin:10px 2px 0">Log what you spend day to day. It counts against this month and its category.</p>`}`}
/* the Budget tab's top tiles stick to the top while you scroll, shrinking to a slim bar */
let bStOn=false,bStH=0;
/* old: locked the tiles' height from one measurement, which could be taken too early and leave the tiles spilling onto the calendar panel
function bStickInit(){const el=document.getElementById("bStick"),v=document.getElementById("view");if(!el||!v)return;el.classList.remove("stuck");el.style.height="";bStH=el.offsetHeight;el.style.height=bStH+"px";bStickChk()} */
/* now: the height follows the tiles naturally, and is only held (at the full size) while the slim stuck bar is showing */
function bStickInit(){const el=document.getElementById("bStick"),v=document.getElementById("view");if(!el||!v)return;try{bStkBg(el)}catch(_){}if(!el.classList.contains("stuck")){el.style.height="";bStH=el.offsetHeight}bStickChk()}
let bStSlim=0,bStY=1e9;
function bStkBg(el){const t=el.querySelector(".tile");if(!t)return;const was=el.classList.contains("stuck");if(was)el.classList.remove("stuck");const c=getComputedStyle(t),base=getComputedStyle(document.body).backgroundColor||"#0b0f1a";
  const solid=/rgba\([^)]*,\s*0\)|transparent/.test(base)?"#0b0f1a":base.replace(/rgba\(([^,]+),([^,]+),([^,]+),[^)]+\)/,"rgb($1,$2,$3)");
  el.style.setProperty("--stk-bg",[c.backgroundImage!=="none"?c.backgroundImage:"",`linear-gradient(${c.backgroundColor},${c.backgroundColor})`,`linear-gradient(${solid},${solid})`].filter(Boolean).join(","));if(was)el.classList.add("stuck")}
function bStickChk(){const el=document.getElementById("bStick"),sn=document.getElementById("bStickS"),v=document.getElementById("view");if(!el||!sn||!v)return;if(document.documentElement.classList.contains("phone")){bStOn=false;if(el.classList.contains("stuck"))el.classList.remove("stuck");el.style.height="";return}/* phone: the tiles scroll with the page; only the eye stays *//* was: stuck as soon as the tiles started to scroll — const on=sn.getBoundingClientRect().top<v.getBoundingClientRect().top+2; */
  const ov=document.querySelector("#view .panel.bm"),vt=v.getBoundingClientRect().top,tl=el.querySelector(".tiles"),was=el.classList.contains("stuck");
  if(!bStSlim&&tl&&!was){el.style.height=el.offsetHeight+"px";el.classList.add("stuck");bStSlim=tl.getBoundingClientRect().bottom-el.getBoundingClientRect().top;el.classList.remove("stuck");el.style.height=""}   /* measure the slim bar once */
  if(was&&tl)bStSlim=tl.getBoundingClientRect().bottom-vt;
  if(ov&&!was)bStY=v.scrollTop+(ov.getBoundingClientRect().top-vt)-(bStSlim||70);   /* scroll position where the Overview meets the slim bar (measured while not stuck) */
  const on=ov?v.scrollTop>=bStY:sn.getBoundingClientRect().top<vt+2;   /* stick when the Overview panel reaches the slim bar (a little slack so it doesn't flicker) */   /* stick once the Overview panel reaches the top */
  bStOn=on;if(on!==el.classList.contains("stuck")){if(on){el.style.height="";bStH=el.offsetHeight;el.style.height=bStH+"px"}el.classList.toggle("stuck",on);if(!on)el.style.height=""}}
document.addEventListener("scroll",e=>{if(tab==="budget"&&e.target&&e.target.id==="view")bStickChk()},true);
addEventListener("resize",()=>{if(tab==="budget")bStickInit()});
/* view switch under the calendar: separate panels, or income and expenses combined into one running calculation */
/* the two view icons (separate / combined) sit inside the first panel's header below them, not floating in the margin */
function bModeIn(b,h){const at=h.indexOf("<!--BMODE-->");if(at<0)return h;return h.replace("<!--BMODE-->","");   /* separate view retired: everything is in the combined panel now (old icon placement below) */const rest=h.slice(at+12),m=bModeBar(b).replace('class="bmode"','class="bmode bmode-in"');let done=false;
  const r2=rest.replace(/(<div class="ph[^"]*"[^>]*>)/,x=>{done=true;return x+m});return h.slice(0,at)+(done?r2:m+rest)}
function bModeBar(b){const sep=b.mode!=="comb";return `<div class="bmode" role="group" aria-label="Budget view"><button type="button" data-bmode="sep" aria-pressed="${sep}" title="Separate: income and expenses in their own panels" aria-label="Separate view"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="7" rx="2"/><rect x="3.5" y="13.5" width="17" height="7" rx="2"/></svg></button><button type="button" data-bmode="comb" aria-pressed="${!sep}" title="Combined: income minus expenses, with what's left" aria-label="Combined view"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3" width="17" height="18" rx="2.5"/><path d="M7.5 7.5h3M9 6v3M13.5 7.5h3M7.5 12h9M7.5 16h9M7.5 18h9"/></svg></button></div>`}
/* budget groups: Income and Bills & subscriptions are groups by default; you can add more, drag them into any order,
   and each group has its own Cards / List switch (the switch in the panel header sets them all) */
const BG_DEF=[{id:"inc",n:"Income",inc:true},{id:"exp",n:"Expenses"}];
function bSecs(b){if(!Array.isArray(b.secs)||!b.secs.length)b.secs=JSON.parse(JSON.stringify(BG_DEF));/* was: separate "spent" and "left" blocks — if(!b.secs.some(x=>x.id==="spent")){const i=b.secs.findIndex(x=>x.id==="left");b.secs.splice(i<0?b.secs.length:i,0,{id:"spent",n:"Spent this month",spent:true})}if(!b.secs.some(x=>x.id==="left"))b.secs.push({id:"left",n:"Left over",left:true}); */if(!b.secs.some(x=>x.id==="sum")){const i=b.secs.findIndex(x=>x.id==="spent"||x.id==="left");b.secs.splice(i<0?b.secs.length:i,0,{id:"sum",n:"This month",sum:true})}b.secs=b.secs.filter(x=>x.id!=="spent"&&x.id!=="left");b.secs.forEach(x=>{if(x.id==="exp"&&x.n==="Bills & subscriptions")x.n="Expenses"});BG_DEF.forEach(d=>{if(!b.secs.some(x=>x.id===d.id))b.secs.push(JSON.parse(JSON.stringify(d)))});return b.secs}
const bSecOf=(b,it)=>{/* v1965: items always sit in Income or Expenses - no moving them into other groups */return it.kind==="inc"?"inc":"exp";const S=bSecs(b);if(it.sec&&S.some(x=>x.id===it.sec&&!x.inc&&!x.left&&!x.spent&&!x.sum&&x.id!=="exp")&&it.kind!=="inc")return it.sec;return it.kind==="inc"?"inc":"exp"};
const BICO={rich:`<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="7" rx="2"/><rect x="3.5" y="13.5" width="17" height="7" rx="2"/></svg>`,cards:`<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></svg>`,
  list:`<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1" fill="currentColor"/><circle cx="4" cy="12" r="1" fill="currentColor"/><circle cx="4" cy="18" r="1" fill="currentColor"/></svg>`};
const BVN={cards:"Cards",rich:"Detailed list",list:"Compact list"};
const bViewSw=(attr,cur)=>`<div class="bmode bvsw" role="group" aria-label="View">${["cards","rich","list"].map(k=>`<button type="button" ${attr}="${k}" aria-pressed="${cur===k}" title="${BVN[k]}" aria-label="${BVN[k]} view">${BICO[k]}</button>`).join("")}</div>`;
let bSecAdd=false,bNewExp=false,bSavI=0,bSavDir=0;
/* one Monthly / Yearly setting for all of Budget: the top tiles and every income and expense amount follow it */
function bPer(){return (typeof bSavI==="number"?Math.abs(bSavI):0)%2}
function bPX(v){return bSelF?v*bSelF:bPer()?v*12:v}
function bPU(){if(bSelF&&bRateOn())return BRATE[bRate()][2];return bSelF?(bSelF<1?"/day":bSelF>1?"/yr":"/mo"):bPer()?"/yr":"/mo"}
function bPerLbl(){if(bSelF&&bRateOn())return BRATE[bRate()][0];return bSelF?(bSelF<1?"Daily":bSelF>1?"Yearly":"Monthly"):bPer()?"Yearly":"Monthly"}   /* row label = the period being shown, never the item's own billing cycle */
function bPAlt(it,m){const y=bPer(),home=(it.cur||bHome())===bHome();if(home&&it.cyc===(y?"yr":"mo"))return "";return bMoney(y?m*12:m,y?0:undefined)+bPU()}   /* the item in the chosen period, or "" when it's already in it */
function bPerBtn(){const y=bPer();return `<button type="button" class="bper" data-bper aria-label="Showing ${y?"yearly":"monthly"} amounts. Tap to switch" title="Switch monthly / yearly"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3l4 4-4 4"/><path d="M3 11V9a2 2 0 0 1 2-2h16"/><path d="M7 21l-4-4 4-4"/><path d="M21 13v2a2 2 0 0 1-2 2H3"/></svg><span>${y?"Yearly":"Monthly"}</span></button>`}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-bper]");if(!t)return;e.preventDefault();e.stopPropagation();bSavI=bPer()?0:1;bSavDir=0;const v=document.getElementById("view"),st=v?v.scrollTop:0,sy=scrollY;render();if(v)v.scrollTop=st;if(scrollY!==sy)scrollTo(0,sy)},true);
/* was: {let sx=null;document.addEventListener("touchstart",e=>{const t=e.target.closest&&e.target.closest("[data-bsav]");sx=t?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null},{passive:true,capture:true});document.addEventListener("touchend",e=>{if(!sx)return;const t=e.changedTouches[0],dx=t.clientX-sx.x,dy=t.clientY-sx.y;sx=null;if(Math.abs(dx)>30&&Math.abs(dx)>Math.abs(dy)){bSavI=(bSavI+1)%2;bSavDir=dx<0?1:-1;bSavSkip=Date.now();const v=$("#view"),st=v.scrollTop;render();v.scrollTop=st;bSavDir=0}},true);} */
{let sx=null,lock=null;const keep=()=>{const v=$("#view"),st=v?v.scrollTop:0,wy=window.scrollY,se=document.scrollingElement,sy=se?se.scrollTop:0;return ()=>{if(v)v.scrollTop=st;if(se)se.scrollTop=sy;if(window.scrollY!==wy)window.scrollTo(0,wy)}};
  document.addEventListener("touchstart",e=>{const t=e.target.closest&&e.target.closest("[data-bsav]");sx=t?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null;lock=null},{passive:true,capture:true});
  document.addEventListener("touchmove",e=>{if(!sx)return;const t=e.touches[0],dx=t.clientX-sx.x,dy=t.clientY-sx.y;
    if(lock==null&&(Math.abs(dx)>6||Math.abs(dy)>6))lock=Math.abs(dx)>=Math.abs(dy)*.8?"x":"y";   // decide early: a sideways swipe never moves the page
    if(lock==="x"&&e.cancelable)e.preventDefault()},{passive:false,capture:true});
  document.addEventListener("touchend",e=>{if(!sx)return;const t=e.changedTouches[0],dx=t.clientX-sx.x,dy=t.clientY-sx.y,wasX=lock==="x";sx=null;lock=null;if((wasX||Math.abs(dx)>Math.abs(dy))&&Math.abs(dx)>30){bSavI=(bSavI+1)%2;bSavDir=dx<0?1:-1;bSavSkip=Date.now();const back=keep();(window.bSavRoll||(f=>f()))(render);back();requestAnimationFrame(back);bSavDir=0}},true);}
let bSavSkip=0;document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-bsav]");if(!t||Date.now()-bSavSkip<400)return;bSavI=(bSavI+1)%2;bSavDir=1;const v=$("#view"),st=v.scrollTop,wy=window.scrollY;(window.bSavRoll||(f=>f()))(render);v.scrollTop=st;if(window.scrollY!==wy)window.scrollTo(0,wy);bSavDir=0},true);
/* v2045: how the Income & expenses panel adds up - goals only, one step feeding the next:
   an item's GOAL (exactly the number shown in its row) -> group total -> Income / Expenses total -> the two big cards. Actuals, Extras and dates play no part */
function bItGoal(it){/* v2061: never ×N - paying ahead is its own thing (see bWinInfo), the goal is what the item costs in the picked week / month / year */try{return Math.round(bMo(it)*BRATE[bRate()][1]*100)/100}catch(e){console.error(e);return 0}}
const bGoalSum=L=>L.filter(i=>!i.paused&&!i.muted).reduce((a,i)=>a+bItGoal(i),0);
/* v2098: the Income goal / the Expenses goal for the picked week / month / year. One source: the bars and the arrows on the graph both read it */
function bGoalNow(q){const b=B();return bSecs(b).filter(x=>!x.sum&&!x.spent&&!x.left&&!!x.inc===q).reduce((a,x)=>a+bGoalSum(b.items.filter(i=>bSecOf(b,i)===x.id)),0)}
function bCombined0(S){const b=B(),srt=(a,z)=>((a.ord??1e9)-(z.ord??1e9))||(bLvR(a.lvl)-bLvR(z.lvl))||(bMo(z)-bMo(a)),SECS=bSecs(b),pv=["cards","rich","list"].includes(b.viewC)?b.viewC:"list";
  const row=(it,sign)=>{const m=bMo(it),off=it.paused||(it.muted),cy=bPerLblI(it),g=it.grp&&bGroups(bItCat(it)).includes(it.grp)?it.grp+" · ":"",raw="";
    return `<button type="button" class="bco-r${off?" off":""}" data-bedit="${it.id}" data-bid="${it.id}" style="--cc:${bCol(bItCat(it))}"><i></i><span class="bco-t"><b>${esc(bTitle(it))}</b><small>${esc(g)}${raw}${it.paused?"paused":it.muted?"":bFqCy(cy)}</small><em class="bco-fq">${bFqOf(cy)}</em></span><span class="bco-v ${sign>0?"pos":"neg"}">${sign>0?"+":"−"}${bMoney(bPXi(it,m))}</span>${false?`<span class="bco-sp"></span>`:`<span class="bi-x${it.muted?" on":""}" role="button" tabindex="0" data-bxt="${it.id}" aria-pressed="${!!it.muted}" aria-label="${it.muted?"Include in totals":"Exclude from totals"}">${BMUTE.replace('width="12" height="12"','width="15" height="15"')}</span>`}</button>`};
  const byCat=(L,m,sign,x)=>bCatsShown(S,m).map(c=>{const C=L.filter(i=>bItCat(i)===c.n).sort(srt);const dflt=x&&(x.inc||x.id==="exp");if(!C.length&&!dflt)return "";const t=bGoalSum(C);
    return `<div class="bco-c" data-bkcat="${esc(c.n)}" style="--cc:${c.c}"><button type="button" class="bco-cn" data-bcat="${esc(c.n)}" title="Rename or recolour this group" aria-label="Edit group ${esc(c.n)}"><i></i>${esc(c.n)}<svg class="bco-pen" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg></button><b>${bMoney(t)}</b><button type="button" class="bco-plus" data-bnew="${m==="i"?"inc":"exp"}" data-bnc-cat="${esc(c.n)}"${x&&!dflt?` data-bnc-sec="${esc(x.id)}"`:""} aria-label="Add to ${esc(c.n)}" title="Add to ${esc(c.n)}"><svg viewBox="0 0 24 24" width="16" height="16"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button></div>${C.length?C.map(i=>row(i,sign)).join(""):`<p class="note bco-none" style="margin:4px 0 8px 22px">Nothing in ${esc(c.n)} yet.</p>`}`}).join("");
  const sec=x=>{if(x.sum){const o=Array.isArray(x.o)&&x.o.length===2?x.o:["spent","left"],h=x.h||{};
      const EYE=`<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>`,EYEX=`<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 5.1A10.5 10.5 0 0112 5c6.5 0 10 7 10 7a17 17 0 01-3.2 4.1M6.1 6.1C3.5 7.9 2 12 2 12s3.5 7 10 7a10 10 0 004.9-1.3"/><path d="M9.9 9.9a3 3 0 004.2 4.2"/></svg>`;
      const gk=o.find(k=>!h[k])||o[0],GRIP=k=>k===gk?`<button type="button" class="bp-grip bsec-grip" data-bsecgrip aria-label="Drag to move" title="Drag to move"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg></button>`:"";
      const card=k=>{const PH=" this month"/* the graph's own words go in later: this week / this month / this year */,nm=(k==="spent"?"Expenses":"Income")+PH,GT=q=>SECS.filter(x=>!x.sum&&!x.spent&&!x.left&&!!x.inc===q).reduce((a,x)=>a+bGoalSum(b.items.filter(i=>bSecOf(b,i)===x.id)),0)/* v2045: the big cards = the Income total / the Expenses total(s) below */;/* v1773: the two cards are now the totals: all expenses, all income */
        if(h[k])return `<div role="button" tabindex="0" class="bsum-c bsum-off" data-bsumc="${k}" data-bsumhide="${k}" title="Show ${nm}" aria-label="Show ${nm}">${GRIP(k)}${EYEX}<span>${nm}</span></div>`;/* was a <button> holding the grip <button> — a button inside a button breaks apart, which scattered the pill */
        return k==="spent"?`<div class="bsum-c spent${gk==="spent"?" has-g":""}" data-bsumc="spent">${GRIP("spent")}<button type="button" class="bsum-h" data-bsumhide="spent" title="Hide" aria-label="Hide Spent this month">${EYE}</button><span>${nm}</span><b>${bMoney(GT(false))}</b><small>Goal</small></div>`
        :`<div class="bsum-c pos${gk==="left"?" has-g":""}" data-bsumc="left">${GRIP("left")}<button type="button" class="bsum-h" data-bsumhide="left" title="Hide" aria-label="Hide ${nm}">${EYE}</button><span>${nm}</span><b>${bMoney(GT(true))}</b><small>${(v=>v<0?`${bMoney(-v)} over`:`${bMoney(v)} left after expenses`)(GT(true)-GT(false))}</small>${S.mutedN?`<small>Includes ${S.mutedN} excluded item${S.mutedN===1?"":"s"} saving ${bMoney(S.muted)}/mo</small>`:""}</div>`};
      /* v2060: one slim line instead of the two big cards - Income and Expenses already stand on their own rows right below, only what's left is new here. Goals, like those rows */
      const IN=bGoalNow(true),EX=bGoalNow(false),PC=IN>0?Math.min(100,EX/IN*100):EX>0?100:0;
      /* v2062: income and expenses side by side, whole amounts; what's left is taken from the amounts shown. --w = how wide the row's text is in letters, so it always fits the panel */
      return bBarHTML(Math.round(IN),Math.round(EX))}
    /* first version of the two cards, kept for reference:
if(x.sum)return `<div class="bsec bsec-sum" data-bsec="sum"><button type="button" class="bp-grip bsec-grip" data-bsecgrip aria-label="Drag to move" title="Drag to move"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg></button><div class="bsum">
      <div class="bsum-c spent"><span>Spent this month</span><b>−${bMoney(S.spent)}</b><small>Day-to-day spending</small></div>
      <div class="bsum-c ${S.left<0?"neg":"pos"}"><span>${S.left<0?"Over this month":"Left over this month"}</span><b>${bMoney(S.left)}</b><small>${bMoney(S.inc)} − ${bMoney(S.subs+S.bills)} − ${bMoney(S.spent)}</small>${S.mutedN?`<small>Includes ${S.mutedN} excluded item${S.mutedN===1?"":"s"} saving ${bMoney(S.muted)}/mo</small>`:""}</div></div></div>`;
    */
    if(x.spent)return `<div class="bco-sec bsec" data-bsec="spent"><div class="bco-h neg"><button type="button" class="bp-grip bsec-grip" data-bsecgrip aria-label="Drag to move" title="Drag to move"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg></button><span class="bsec-n">Spent this month</span><b class="bsec-t">−${bMoney(S.spent)}</b></div></div>`;if(x.left)return `<div class="bsec bsec-left" data-bsec="left"><div class="bco-eq ${S.left<0?"neg":"pos"}"><button type="button" class="bp-grip bsec-grip" data-bsecgrip aria-label="Drag to move" title="Drag to move"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg></button><div class="bco-f">${bMoney(S.inc)} <em>−</em> ${bMoney(S.subs+S.bills)} <em>−</em> ${bMoney(S.spent)} <em>=</em></div><div class="bco-l"><span>${S.left<0?"Over this month":"Left over this month"}</span><b>${bMoney(S.left)}</b></div>${S.mutedN?`<small>Includes ${S.mutedN} excluded item${S.mutedN===1?"":"s"} saving ${bMoney(S.muted)}/mo</small>`:""}</div></div>`;
    const L=b.items.filter(i=>bSecOf(b,i)===x.id),inc=!!x.inc,sign=inc?1:-1,v=x.view||pv,tot=bGoalSum(L),custom=!inc&&x.id!=="exp";
    let body;if(v==="cards"||v==="rich"){bAllF=i=>bSecOf(b,i)===x.id;try{body=v==="cards"?`<div class="bco-cards">${inc?bAll(S,null,"i"):bAll(S)}</div>`:L.length?`<div class="bco-rich">${inc?bList(S,"i"):bList(S)}</div>`:`<p class="note bco-none">${inc?"No income yet.":"Nothing here yet."}</p>`}finally{bAllF=null}}
    else body=(L.length||bCatsShown(S,inc?"i":"x").some(c=>c.own))?byCat(L,inc?"i":"x",sign,x)||`<p class="note bco-none">${inc?"No income yet.":"Nothing here yet."}</p>`:`<p class="note bco-none">${inc?"No income yet.":custom?"Nothing in this group yet. Open an item and pick this group.":"No bills or subscriptions yet."}</p>`;
    return `<div class="bco-sec bsec" data-bsec="${x.id}"><div class="bco-h ${inc?"pos":"neg"}"><button type="button" class="bp-grip bsec-grip" data-bsecgrip aria-label="Drag to move this group" title="Drag to move"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg></button><span class="bsec-n">${esc(x.n)}</span>${bViewSw(`data-bsecv="${x.id}" data-v`,v).replace(/data-v="/g,'data-bsecvv="')}<b class="bsec-t">${inc?`<i class="bsec-gl">Goal</i>${bMoney(tot)}`:`${!inc?`<i class="bsec-gl">Goal</i>`:""}${bMoney(tot)}`}</b><button type="button" class="bsec-plus" data-bnewcat="${inc?"inc":"exp"}" aria-label="Add a group to ${esc(x.n)}" title="Add a group"><svg viewBox="0 0 24 24" width="16" height="16"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button>${custom?`<button type="button" class="bsec-del" data-bsecdel="${x.id}" aria-label="Remove group ${esc(x.n)}" title="Remove group (its items go back to Expenses)">×</button>`:""}</div>${body}${inc?bActRow(true):x.id==="exp"?bActRow(false):""}</div>`};
  const fixed=S.subs+S.bills,left=S.left;
  return `<div class="panel bpan bco bstrip-p" style="margin-top:12px"><div class="bstrip bmock-strip">${bViewSw("data-bpview",pv).replace('class="bmode bvsw"','class="bmode bvsw bstrip-vsw"')}<b>Income &amp; expenses</b>${bMockBar()}</div>${bMockNote()}<div class="ph bp-h"><!-- monthly/yearly switch removed v1738: the graph timeline decides --><!-- "Income & expenses" title removed: the panel speaks for itself --><!-- ＋ Income / ＋ Expense / ＋ Group removed: add a group with ＋ on Income or Expenses, add an item with ＋ on a group --></div>
    ${bSecAdd?`<form class="bsec-new" data-bsecform><input id="bSecIn" placeholder="Name the group (e.g. Car, Housing)" maxlength="40" autocomplete="off" aria-label="New group name"><button class="btn">Add group</button><button type="button" class="att-cx" data-bsecadd aria-label="Cancel">×</button></form>`:""}
    <div class="bsecs" data-bsecs>${SECS.map(sec).join("")}</div>
    <!-- "Spent this month" is now one of the movable blocks above -->
    <!-- "Left over this month" is now one of the movable blocks above --></div>`}
/* old combined panel (Income / Bills fixed in place, one List/Cards switch), kept for reference:
function bCombined(S){const b=B(),srt=(a,z)=>((a.ord??1e9)-(z.ord??1e9))||(bLvR(a.lvl)-bLvR(z.lvl))||(bMo(z)-bMo(a)),INC=b.items.filter(i=>i.kind==="inc"),EXP=b.items.filter(i=>i.kind!=="inc");
  const row=(it,sign)=>{const m=bMo(it),off=it.paused||(it.muted),cy=bPerLbl(),g=it.grp&&bGroups(bItCat(it)).includes(it.grp)?it.grp+" · ":"",raw="";
    return `<button type="button" class="bco-r${off?" off":""}" data-bedit="${it.id}" style="--cc:${bCol(bItCat(it))}"><i></i><span class="bco-t"><b>${esc(bTitle(it))}</b><small>${esc(g)}${raw}${it.paused?"paused":it.muted?"":cy}</small></span><span class="bco-v ${sign>0?"pos":"neg"}">${sign>0?"+":"−"}${bMoney(bPX(m))}</span>${false?`<span class="bco-sp"></span>`:`<span class="bi-x${it.muted?" on":""}" role="button" tabindex="0" data-bxt="${it.id}" aria-pressed="${!!it.muted}" aria-label="${it.muted?"Include in totals":"Exclude from totals"}">${BMUTE.replace('width="12" height="12"','width="15" height="15"')}</span>`}</button>`};
  const byCat=(L,m,sign)=>bCatsShown(S,m).map(c=>{const C=L.filter(i=>bItCat(i)===c.n).sort(srt);if(!C.length)return "";const t=C.filter(i=>!i.paused&&!(i.muted)).reduce((a,i)=>a+bLeftAmt(i),0);return `<div class="bco-c" data-bkcat="${esc(c.n)}" style="--cc:${c.c}"><button type="button" class="bco-cn" data-bcat="${esc(c.n)}" title="Rename or recolour this group" aria-label="Edit group ${esc(c.n)}"><i></i>${esc(c.n)}<svg class="bco-pen" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg></button><b>${sign>0?"+":"−"}${bMoney(t)}</b></div>${C.map(i=>row(i,sign)).join("")}`}).join("");
  const fixed=S.subs+S.bills,left=S.left;
  return `<div class="panel bpan bco" style="margin-top:12px"><div class="ph bp-h"><span>Income &amp; expenses</span><div class="seg2 bview" role="group" aria-label="View"><button data-bview="list" data-bvk="c" aria-pressed="${b.viewC!=="cards"}">List</button><button data-bview="cards" data-bvk="c" aria-pressed="${b.viewC==="cards"}">Cards</button></div><span class="bp-add"><button type="button" data-bnew="inc">＋ Income</button><button type="button" data-bnew="sub">＋ Subscription</button><button type="button" data-bnew="bill">＋ Bill</button></span></div>
    <div class="bco-sec"><div class="bco-h pos"><span>Income</span><b>+${bMoney(S.inc)}</b></div>${b.viewC==="cards"?`<div class="bco-cards">${bAll(S,null,"i")}</div>`:INC.length?byCat(INC,"i",1):`<p class="note bco-none">No income yet.</p>`}</div>
    <div class="bco-sec"><div class="bco-h neg"><span>Bills &amp; subscriptions</span><b>−${bMoney(fixed)}</b></div>${b.viewC==="cards"?`<div class="bco-cards">${bAll(S)}</div>`:EXP.length?byCat(EXP,"x",-1):`<p class="note bco-none">No bills or subscriptions yet.</p>`}</div>
    <div class="bco-sec"><div class="bco-h neg"><span>Spent this month</span><b>−${bMoney(S.spent)}</b></div></div>
    <div class="bco-eq ${left<0?"neg":"pos"}"><div class="bco-f">${bMoney(S.inc)} <em>−</em> ${bMoney(fixed)} <em>−</em> ${bMoney(S.spent)} <em>=</em></div><div class="bco-l"><span>${left<0?"Over this month":"Left over this month"}</span><b>${bMoney(left)}</b></div>${S.mutedN?`<small>Includes ${S.mutedN} excluded item${S.mutedN===1?"":"s"} saving ${bMoney(S.muted)}/mo</small>`:""}</div></div>`}
*/
/* spent / left over cards: hide either one; drag one onto the other to swap them */
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-bsumhide]");if(!t)return;e.preventDefault();e.stopImmediatePropagation();if(Date.now()-bSumJust<400)return;
  const x=bSecs(B()).find(q=>q.sum);if(!x)return;const k=t.dataset.bsumhide;x.h=x.h||{};x.h[k]=!x.h[k];if(!x.h[k])delete x.h[k];render();save()},true);
let bSumJust=0;
(()=>{let d=null;
  document.addEventListener("pointerdown",e=>{const c=e.target.closest&&e.target.closest("[data-bsumc]");if(!c||e.button>0)return;if(e.target.closest(".bsum-h,[data-bsecgrip]"))return;d={c,x0:e.clientX,y0:e.clientY,on:false,id:e.pointerId}},true);
  document.addEventListener("pointermove",e=>{if(!d||e.pointerId!==d.id)return;const dx=e.clientX-d.x0,dy=e.clientY-d.y0;
    if(!d.on){if(Math.hypot(dx,dy)<8)return;if(Math.abs(dy)>Math.abs(dx)*1.2&&e.pointerType==="touch"){d=null;return}d.on=true;d.c.classList.add("bsum-drag");try{d.c.setPointerCapture(e.pointerId)}catch(_){}}
    e.preventDefault();d.c.style.transform=`translate(${dx}px,${dy}px)`;const o=[...d.c.parentElement.children].find(q=>q!==d.c);if(o){const r=o.getBoundingClientRect();o.classList.toggle("bsum-tgt",e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)}},{capture:true,passive:false});
  const up=e=>{if(!d||e.pointerId!==d.id)return;const q=d;d=null;if(!q.on)return;bSumJust=Date.now();q.c.style.transform="";q.c.classList.remove("bsum-drag");const o=q.c.parentElement.querySelector(".bsum-tgt");
    if(o){o.classList.remove("bsum-tgt");const x=bSecs(B()).find(z=>z.sum);if(x){const cur=Array.isArray(x.o)&&x.o.length===2?x.o:["spent","left"];x.o=[cur[1],cur[0]];render();save()}}};
  document.addEventListener("pointerup",up,true);document.addEventListener("pointercancel",up,true)})();
document.addEventListener("click",e=>{if(Date.now()-bSumJust<400&&e.target.closest&&e.target.closest("[data-bsumc]")){e.preventDefault();e.stopImmediatePropagation()}},true);
/* group controls: panel switch sets every group; each group has its own; add / remove groups; drag a group by its dots */
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-bpview],[data-bsecvv],[data-bsecadd],[data-bsecdel],[data-besec]");if(!t)return;e.preventDefault();e.stopPropagation();const b=B(),S=bSecs(b);
  if(t.dataset.bpview){b.viewC=t.dataset.bpview;S.forEach(x=>delete x.view)}
  else if(t.dataset.bsecvv){const x=S.find(q=>q.id===t.closest("[data-bsec]").dataset.bsec);if(x)x.view=t.dataset.bsecvv}
  else if(t.dataset.bsecadd!==undefined){bSecAdd=!bSecAdd;render();if(bSecAdd)setTimeout(()=>{const i=document.getElementById("bSecIn");i&&i.focus()},40);return}
  else if(t.dataset.bsecdel){const id=t.dataset.bsecdel;b.secs=S.filter(x=>x.id!==id);b.items.forEach(i=>{if(i.sec===id)delete i.sec});toast("Group removed")}
  else if(t.dataset.besec!=null){bRead();bEdit.v.sec=t.dataset.besec||undefined;if(!bEdit.v.sec)delete bEdit.v.sec;bSheet();return}
  render();save()},true);
document.addEventListener("submit",e=>{const f=e.target;if(!f.matches||!f.matches("[data-bsecform]"))return;e.preventDefault();e.stopImmediatePropagation();const v=(document.getElementById("bSecIn").value||"").trim();if(!v)return;
  bSecs(B()).push({id:uid(),n:v});bSecAdd=false;render();save();toast(v+" group added")},true);
(()=>{let d=null;
  document.addEventListener("pointerdown",e=>{const g=e.target.closest&&e.target.closest("[data-bsecgrip]");if(!g)return;e.preventDefault();e.stopPropagation();const el=g.closest("[data-bsec]");
    d={el,box:el.parentElement,x0:e.clientX,y0:e.clientY,id:e.pointerId};el.classList.add("bsec-drag");try{g.setPointerCapture(e.pointerId)}catch(_){}},true);
  /* drag in any direction (Income / Expenses can sit side by side): the section follows the finger and swaps with whichever section the finger is over — was up/down only */
  document.addEventListener("pointermove",e=>{if(!d||e.pointerId!==d.id)return;e.preventDefault();d.el.style.transform=`translate(${e.clientX-d.x0}px,${e.clientY-d.y0}px)`;
    const sibs=[...d.box.querySelectorAll(":scope>[data-bsec]")].filter(x=>x!==d.el);
    for(const x of sibs){const q=x.getBoundingClientRect();if(e.clientX<q.left||e.clientX>q.right||e.clientY<q.top||e.clientY>q.bottom)continue;
      const b0=d.el.getBoundingClientRect(),t0=b0.left-(e.clientX-d.x0),u0=b0.top-(e.clientY-d.y0);
      if(d.lock&&performance.now()<d.lock)break;d.lock=performance.now()+260;/* wait for the slide to finish before swapping again */
      const F=sibs.map(y=>[y,y.getBoundingClientRect()]);/* FLIP: the other sections glide to their new spot instead of jumping */
      if(d.el.compareDocumentPosition(x)&Node.DOCUMENT_POSITION_PRECEDING)d.box.insertBefore(d.el,x);else d.box.insertBefore(d.el,x.nextSibling);
      F.forEach(([y,r])=>{const q=y.getBoundingClientRect(),dx=r.left-q.left,dy=r.top-q.top;if(!dx&&!dy)return;y.style.transition="none";y.style.transform=`translate(${dx}px,${dy}px)`;y.offsetWidth;y.style.transition="transform .28s cubic-bezier(.2,.8,.2,1)";y.style.transform="";setTimeout(()=>{y.style.transition=""},300)});
      d.el.style.transform="";const b1=d.el.getBoundingClientRect();d.x0+=b1.left-t0;d.y0+=b1.top-u0;d.el.style.transform=`translate(${e.clientX-d.x0}px,${e.clientY-d.y0}px)`;break}},true);
  const up=e=>{if(!d||e.pointerId!==d.id)return;const ids=[...d.box.querySelectorAll(":scope>[data-bsec]")].map(x=>x.dataset.bsec),b=B(),S=bSecs(b);{const el=d.el,box=d.box;el.style.transition="transform .25s cubic-bezier(.2,.8,.2,1)";el.style.transform="";d=null;el.classList.remove("bsec-drag");setTimeout(()=>{b.secs=ids.map(id=>S.find(x=>x.id===id)).filter(Boolean);render();save()},260);return}/* the dropped section glides home, then saves */d.el.style.transform="";d.el.classList.remove("bsec-drag");d=null;
    b.secs=ids.map(id=>S.find(x=>x.id===id)).filter(Boolean);render();save()};
  document.addEventListener("pointerup",up,true);document.addEventListener("pointercancel",up,true)})();


/* v1727: mockup controls */
const BMOCK_IC=`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6M10 3v6.5L4.6 18.2A2 2 0 0 0 6.3 21h11.4a2 2 0 0 0 1.7-2.8L14 9.5V3"/><path d="M7.5 14h9"/></svg>`;
function bMockBar(){return `<button type="button" class="bmock-btn${bMockOn?" on":""}" data-bmock aria-pressed="${bMockOn}" aria-label="${bMockOn?"Leave the mockup":"Try a mockup: a copy of your budget you can change freely"}" title="${bMockOn?"Leave mockup":"Mockup"}">${BMOCK_IC}<span>${bMockOn?"Mockup on":"Mockup"}</span></button>`}
function bMockNote(){return (bMockOn?`<div class="bmock-note" role="status"><span><b>Mockup</b> · a copy of your budget. Change anything here; your real budget isn't touched.</span><span class="bmock-acts"><button type="button" class="btn ghost" data-bmockreset>Copy real again</button><button type="button" class="btn" data-bmock>Back to real</button></span></div>`:"")}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-bmock],[data-bmockreset]");if(!t)return;e.preventDefault();e.stopPropagation();
  if(t.hasAttribute("data-bmockreset")){if(!confirm("Replace the mockup with a fresh copy of your real budget?"))return;data.budgetMock=JSON.parse(JSON.stringify(data.budget||{}));save();render();toast("Mockup reset to your real budget");return}
  bMockOn=!bMockOn;if(bMockOn&&!data.budgetMock){data.budgetMock=JSON.parse(JSON.stringify(data.budget||{}));save()}document.documentElement.classList.toggle("bmock",bMockOn);render();toast(bMockOn?"Mockup on: changes won't touch your real budget":"Back to your real budget")},true);
/* v1729: the custom "how often" total updates as you type */
document.addEventListener("input",e=>{const t=e.target;if(!t||(t.id!=="beCusN"&&t.id!=="beAmt"))return;const s=document.querySelector(".bcus-sum");if(!s||typeof bEdit==="undefined"||!bEdit)return;const n=Math.max(0,Math.round(parseFloat(document.getElementById("beCusN").value)||0)),a=typeof mnyVal==="function"?mnyVal("beAmt"):0,cp=bEdit.v.cp||"wk",P=BCUSP.find(x=>x[0]===cp)||BCUSP[0];s.textContent=a&&n?`${bMoney(a)} × ${n} a ${P[1]} ≈ ${bMoney(a*n*P[2])}/mo`:"Type how many times, then pick week, month or year"},true);
/* v1730: Income vs expenses line graph (12 months: 6 back, this month, 5 ahead). Tap or hover a point: its month's summary shows under it */
function bStatsM(M){const b=B(),act=b.items.filter(i=>!i.paused&&!i.muted&&bActiveMonth(i,M)),inc=act.filter(i=>i.kind==="inc").reduce((a,i)=>a+bMo(i),0),fix=act.filter(i=>i.kind!=="inc").reduce((a,i)=>a+bMo(i),0),sp=b.spends.filter(s=>(s.d||"").slice(0,7)===M).reduce((a,s)=>a+bSpAmt(s),0);return {M,inc,fix,sp,exp:fix+sp}}
function bChartMonths(){try{const MK=bMockLive(),TL=bTL(),D=MK?bPeriodsAround(TL,MK):bTrendAct(TL),TB=!MK&&bSelUnit()==="M";
  const PH=document.documentElement.classList.contains("phone"),W=PH?400:720,H=bchHv("months",PH?230:210),L=TB?W/24:MK?14:24,R=L,T=MK?16:22,Bt=34,top=Math.max(1,...D.map(d=>Math.max(d.inc,d.exp)))*1.15,X=i=>D.length<2?W/2:L+(W-L-R)*i/(D.length-1),Y=v=>T+(H-T-Bt)*(1-v/top),cur=MK?D.findIndex(d=>d.now):Math.max(0,D.findIndex(d=>bKeyOf(d.d,bSelUnit())===bSelKey())),SH=D.map((d,i)=>i).filter(i=>!D[i].fut);
  const path=k=>SH.map((i,n)=>`${n?"L":"M"}${X(i).toFixed(1)} ${Y(D[i][k]).toFixed(1)}`).join(" "),mon=M=>new Date(+M.slice(0,4),+M.slice(5)-1,1).toLocaleString(undefined,{month:"short"});
  const grid=[.25,.5,.75,1].map(f=>`<line x1="${L}" x2="${W-R}" y1="${Y(top/1.15*f).toFixed(1)}" y2="${Y(top/1.15*f).toFixed(1)}" class="bch-g"/>`).join("");
  const vals=MK?"":bGrTwo(SH.map(i=>({i,x:X(i),yi:Y(D[i].inc),ye:Y(D[i].exp),inc:D[i].inc,exp:D[i].exp})),W,H-Bt);
  const pts=k=>D.map((d,i)=>d.fut?"":`<circle class="bch-p bch-${k}" data-i="${i}" cx="${X(i).toFixed(1)}" cy="${Y(d[k]).toFixed(1)}" r="4.5"/>`).join("");
  const lab=D.map((d,i)=>`<text class="bch-x${i===cur?" now":""}" x="${X(i).toFixed(1)}" y="${H-12}" text-anchor="middle">${esc(d.lab)}</text>`).join("");
  const info=D.map(d=>({t:d.title,i:bMoney(d.inc,0),e:bMoney(d.exp,0),l:bMoney(d.inc-d.exp,0),neg:d.inc-d.exp<0,sp:d.sp?bMoney(d.sp,0):""}));
  setTimeout(()=>document.querySelectorAll(".bch-wrap").forEach(w=>bchShow(w,+w.dataset.cur)),0);
  return `<div class="bch-old"><div class="bch-leg2"><span class="bch-leg"><span><em style="display:inline-block;position:static;width:10px;height:10px;border-radius:50%;background:#3ddc84;margin:0;padding:0;flex:none"></em>Income</span><span><em style="display:inline-block;position:static;width:10px;height:10px;border-radius:50%;background:#ff7a85;margin:0;padding:0;flex:none"></em>Expenses</span></span></div><div class="bch-wrap" ${MK?"":`data-act="${D.map(d=>d.inc+"/"+d.exp).join()}"`} data-keys='${JSON.stringify(D.map(d=>d.d?bKeyOf(d.d,bSelUnit()):""))}' data-cur="${cur}" data-info='${esc(JSON.stringify(info))}' data-w="${W}" data-xs='${JSON.stringify(D.map((d,i)=>+X(i).toFixed(1)))}' data-yi='${JSON.stringify(D.map(d=>+Y(d.inc).toFixed(1)))}' data-ye='${JSON.stringify(D.map(d=>+Y(d.exp).toFixed(1)))}' data-h="${H}"><svg class="bch-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Income and expenses by month">${grid}<line class="bch-guide" x1="0" x2="0" y1="${T}" y2="${H-Bt}"/><path class="bch-l bch-inc" d="${path("inc")}"/><path class="bch-l bch-exp" d="${path("exp")}"/>${pts("inc")}${pts("exp")}${vals}${lab}</svg><div class="bch-tip" role="status" aria-live="polite"></div></div></div>`}catch(e){return ""}}
function bchShow(w,i){try{const I=JSON.parse(w.dataset.info),xs=JSON.parse(w.dataset.xs),yi=JSON.parse(w.dataset.yi),ye=JSON.parse(w.dataset.ye),W=+w.dataset.w,H=+w.dataset.h;i=Math.max(0,Math.min(I.length-1,i));if(w.__i===i&&w.querySelector(".bch-tip").textContent){bSelPick(w,i);return}w.__i=i;const d=I[i];
  w.querySelectorAll(".bch-p,.btr-v").forEach(c=>c.classList.toggle("on",+c.dataset.i===i));bSelPick(w,i);const g=w.querySelector(".bch-guide");g.setAttribute("x1",xs[i]);g.setAttribute("x2",xs[i]);g.style.opacity=1;
  const tip=w.querySelector(".bch-tip"),sc=w.clientWidth/W;tip.innerHTML=`<b>${d.t}</b><span class="ti">Income ${d.i}</span><span class="te">Expenses ${d.e}${d.sp?` <small>(incl. ${d.sp} spent)</small>`:""}</span><span class="${d.neg?"tn":"tl"}">Left ${d.l}</span>`;
  const sv=w.querySelector("svg").clientWidth||w.clientWidth,px=xs[i]*sv/W,py=H*sc+6,tw=(tip.style.left="0px",tip.offsetWidth);/* under the point, just below the month names so it never hides them */g.setAttribute("y2",H-4);tip.style.left=Math.max(0,Math.min(sv-tw,px-tw/2))+"px";tip.style.top=py+"px"}catch(_){}}
["pointermove","pointerdown","pointerup"].forEach(t=>document.addEventListener(t,e=>{const w=e.target.closest&&e.target.closest(".bch-wrap");if(!w||!bGrMay(e))return;const xs=JSON.parse(w.dataset.xs),r=w.getBoundingClientRect(),x=(e.clientX-r.left)*(+w.dataset.w)/r.width;let bi=0;xs.forEach((v,i)=>{if(Math.abs(v-x)<Math.abs(xs[bi]-x))bi=i});bchShow(w,bi)},true));
addEventListener("resize",()=>document.querySelectorAll(".bch-wrap").forEach(w=>{const i=w.__i;w.__i=-1;bchShow(w,i==null?+w.dataset.cur:i)}));

/* v1731: Income vs expenses, Withings-style "Trend" view (default) + the original month-by-month view as a second view */
const BTR_R=[["W","Week"],["M","Month"],["Y","Year"],["A","All"]];
const bLS=(k,d)=>{try{return localStorage.getItem(k)||d}catch(_){return d}},bLSset=(k,v)=>{try{localStorage.setItem(k,v)}catch(_){}};
function bMonthsBack(n){/* v2065: 12 months that hold the picked one: earlier = whole years back, later = up to it */let e0=today().slice(0,7);if(n===12&&bSelUnit()==="M"&&!bMockLive()){const Y=bSelKey().slice(0,4);return Array.from({length:12},(_,i)=>Y+"-"+String(i+1).padStart(2,"0"))/* v2067: the graph = Jan to Dec of the picked year, over the month tabs */}if(0){const k=bSelKey(),mv=(M,q)=>bAddM(M+"-01",q).slice(0,7);if(k>e0)e0=k;else for(let g=0;g<60&&k<mv(e0,-11);g++)e0=mv(e0,-12)}const [y,m]=e0.split("-").map(Number),L=[];for(let k=n-1;k>=0;k--){const d=new Date(y,m-1-k,1);L.push(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`)}return L}
function bTrendSeries(r){const b=B(),fmtM=M=>new Date(+M.slice(0,4),+M.slice(5)-1,1);if(r==="W")return bWeekDays(bxOff);
  if(r==="W"){const t=bDate(today()),dow=(t.getDay()+6)%7,mon=new Date(t);mon.setDate(t.getDate()-dow);const L=[];
    for(let k=11;k>=0;k--){const ws=new Date(mon);ws.setDate(mon.getDate()-7*k);const we=new Date(ws);we.setDate(ws.getDate()+6);const a=ymd(ws),z=ymd(we),M=a.slice(0,7),act=b.items.filter(i=>!i.paused&&!i.muted&&bActiveMonth(i,M)),f=12/52;
      const inc=act.filter(i=>i.kind==="inc").reduce((s,i)=>s+bMo(i),0)*f,fix=act.filter(i=>i.kind!=="inc").reduce((s,i)=>s+bMo(i),0)*f,sp=b.spends.filter(x=>(x.d||"")>=a&&(x.d||"")<=z).reduce((s,x)=>s+bSpAmt(x),0);
      L.push({inc,exp:fix+sp,sp,lab:ws.toLocaleDateString(undefined,{month:"short",day:"numeric"}),title:"Week of "+ws.toLocaleDateString(undefined,{month:"long",day:"numeric"})})}return L}
  if(r==="Y"){const y1=+today().slice(0,4),starts=b.items.map(i=>(i.from||i.start||"").slice(0,4)).concat(b.spends.map(x=>(x.d||"").slice(0,4))).filter(Boolean).map(Number),y0=Math.max(y1-5,Math.min(y1-1,...(starts.length?starts:[y1-1]))),L=[],cur=today().slice(0,7),pk=bSelUnit()==="Y"?+bSelKey():y1;
    for(let y=Math.min(y0,pk);y<=Math.max(y1,pk);y++){let inc=0,exp=0,sp=0;for(let m=1;m<=12;m++){const M=`${y}-${String(m).padStart(2,"0")}`;if(M>cur)break;const S=bStatsM(M);inc+=S.inc;exp+=S.exp;sp+=S.sp}L.push({d:new Date(y,0,1),inc,exp,sp,lab:String(y),title:y===y1?`${y} so far`:String(y)})}return L}
  let MS=bMonthsBack(12);if(r==="A"){const starts=b.items.map(i=>(i.from||i.start||"").slice(0,7)).concat(b.spends.map(x=>(x.d||"").slice(0,7))).filter(Boolean).sort(),first=starts[0]||MS[0];let n=0;const c=today().slice(0,7);{const [y0,m0]=first.split("-").map(Number),[y1,m1]=c.split("-").map(Number);n=(y1-y0)*12+(m1-m0)+1}MS=bMonthsBack(Math.max(2,Math.min(60,n)))}
  return MS.map(M=>{const S=bStatsM(M),d=fmtM(M);return {d,inc:S.inc,exp:S.exp,sp:S.sp,lab:d.toLocaleString(undefined,{month:"short"})+(r==="A"&&MS.length>12?" '"+M.slice(2,4):""),title:d.toLocaleString(undefined,{month:"long",year:"numeric"})}})}
function bSmooth(P){if(P.length<2)return P.length?`M${P[0][0]} ${P[0][1]}`:"";let d=`M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`;for(let i=0;i<P.length-1;i++){const p0=P[i-1]||P[i],p1=P[i],p2=P[i+1],p3=P[i+2]||p2,t=.18;d+=` C${(p1[0]+(p2[0]-p0[0])*t).toFixed(1)} ${(p1[1]+(p2[1]-p0[1])*t).toFixed(1)},${(p2[0]-(p3[0]-p1[0])*t).toFixed(1)} ${(p2[1]-(p3[1]-p1[1])*t).toFixed(1)},${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`}return d}
/* v2092: the numbers on the budget graph. ONE place for all four types (Trend, Explore, Classic, Months): how big they are, how they are written, where they stand. Change it here and it changes everywhere */
const bGrPH=()=>document.documentElement.classList.contains("phone"),bGrFS=()=>bGrPH()?7.4:9;/* the size; the numbers and names along the edges follow it (--gn) */
const bGrNum=v=>bGrPH()&&v>=1e4?(v/1e3).toFixed(1).replace(/\.0$/,"")+"k":v.toLocaleString("en-US");
/* v2105: a number that did not reach its goal is the darker green / red (the shade of Actual under its goal in the list). Days have no goal of their own */
const bGrLow=(c,v)=>{if(bSelUnit()==="D"||bMockLive())return false;const g=Math.round(bGoalNow(c==="in"));return g>0&&(c==="in"?v<g:v<=g)/* bright red only ever means over the limit */};
/* v2103: the DIGITS stand centered on the point; the + / − hangs in front of them (sg = half its width) */
const bGrTag=(i,x,y,v,c,W)=>{const F=bGrFS(),sg=F*.323,h=(bGrNum(v).length+1)*F*.31,m=x-sg,q=m-h<-10?h-10:m+h>W+10?W+10-h:m;return `<text class="btr-v ${c}${bGrLow(c,v)?" lo":""}" data-i="${i}" x="${q.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle">${c==="in"?"+":"−"}${bGrNum(v)}</text>`};
/* graphs with one line (left over): both together, −out right under +in; over the point, or under it where the line dips */
/* v2098: one arrow per point: how that month / year did against the goals the bars use. up = income goal reached and not overspent, dn = income goal missed and overspent, mid = one of the two. Days have no goal of their own (the goal is for the week), so no arrow there */
function bGrGoal(P){if(bSelUnit()==="D")return P;const gi=Math.round(bGoalNow(true)),ge=Math.round(bGoalNow(false));if(!gi&&!ge)return P;return P.map(p=>{if(!p.inc&&!p.exp)return p;const a=p.inc>=gi,b=!(ge>0&&p.exp>ge);return Object.assign(p,{go:a&&b?"up":a||b?"mid":"dn"})})}
/* v2099: drawn by bKeepG, the tiny graph between the income and expenses bars: one drawing for both */
const bGrArrow=(i,x,y,go)=>{const k={up:"up",mid:"mid",dn:"down"}[go],w=bGrFS()*3.17,h=w*26/51;return `<g class="bgo ${go}" data-i="${i}" transform="translate(${(x-w/2).toFixed(1)} ${(y-h/2).toFixed(1)})">${bKeepG(k,+w.toFixed(1),1).replace(/bkg-(up|mid|down)/g,"bgo-"+i)}</g>`};
function bGrPair(pts,W,bot){const F=bGrFS(),LH=F+2.5;return pts.map((p,k)=>{if(!p.inc&&!p.exp)return "";const ex=p.go?F*1.95:0,nb=[pts[k-1],pts[k+1]].filter(Boolean).map(q=>q.y),dip=nb.length&&nb.reduce((a,b)=>a+b,0)/nb.length<p.y-3,dq=p.go?1.6:0,dn=dip&&p.y+F+8+LH+ex<=bot+(p.go?11:1)||p.y-10-LH-F-ex<(p.go?-5:2),a=dn?p.y+F+7+dq:p.y-10-LH-dq;/* the arrow stands at the outer end: on top of the income, or under the expenses when the numbers hang below the point */return `<g class="bgp ${dn?"lo":"hi"}" data-i="${p.i}">`+bGrTag(p.i,p.x,a,p.inc,"in",W)+bGrTag(p.i,p.x,a+LH,p.exp,"out",W)+(p.go?bGrArrow(p.i,p.x,dn?a+LH+F*1.2:a-F*1.72,p.go):"")+"</g>"}).join("")}
/* graphs with two lines: each number at its own point, the higher one over it, the lower one under it */
function bGrTwo(pts,W,bot){const F=bGrFS();return pts.map(p=>{if(!p.inc&&!p.exp)return "";const up=p.inc>=p.exp,hi=up?p.yi:p.ye,lo=up?p.ye:p.yi;let a=hi-8,b=lo+F+6;if(b>bot-2){b=lo-8;if(a>b-F-2)a=b-F-2}return bGrTag(p.i,p.x,up?a:b,p.inc,"in",W)+bGrTag(p.i,p.x,up?b:a,p.exp,"out",W)}).join("")}
/* what really came in and went out for points {d}; nothing yet for days, months, years to come */
const bGrActual=P=>{const u=bSelUnit(),now=bKeyOf(bDate(today()),u);return P.map(p=>{const k=p.d?bKeyOf(p.d,u):"",A=k?bOrgTot(k):{inc:0,exp:0};return Object.assign({},p,{inc:Math.round(A.inc),exp:Math.round(A.exp),sp:0,fut:!!k&&k>now})})};
/* v2088: the Trend graph = actuals: what came in and what was spent (the Organized totals, like the top cards), each point with its +in / −out. Days, months, years still to come have no point */
const bTrendAct=r=>bGrActual(bTrendSeries(r));
function bTrend(){const MK=bMockLive(),r=bTL(),D=MK?bFutureSeries(r):bTrendAct(r),PH=document.documentElement.classList.contains("phone"),W=PH?400:720,H=PH?264:bchHv("trend",200),/* v2157: phone = the goals as dashed lines (the days of a week have none) */GG=PH&&!MK&&bSelUnit()!=="D"?[Math.round(bGoalNow(true)),Math.round(bGoalNow(false))]:[0,0],TB=!MK&&bSelUnit()==="M",L=TB?W/24:PH?26:12,R=L,T=MK?14:24,Bt=TB?6:30,mx=Math.max(1,...GG,...D.map(d=>Math.max(d.inc,d.exp)))*1.12,X=i=>D.length<2?W/2:L+(W-L-R)*i/(D.length-1),Y=v=>T+(H-T-Bt)*(1-v/mx);
  const PI=D.map((d,i)=>[X(i),Y(d.inc)]),PE=D.map((d,i)=>[X(i),Y(d.exp)]),VI=D.map((d,i)=>i).filter(i=>!D[i].fut),QI=VI.map(i=>PI[i]),QE=VI.map(i=>PE[i]),base=(H-Bt).toFixed(1),si=bSmooth(QI),se=bSmooth(QE);
  const band=QI.length?`${si} L${QE[QE.length-1][0].toFixed(1)} ${QE[QE.length-1][1].toFixed(1)} `+bSmooth(QE.slice().reverse()).replace(/^M[^C]*/,"")+" Z":"";
  const every=Math.max(1,Math.ceil(D.length/(PH?6:12))),last=D.length-1,lab=TB?"":D.map((d,i)=>(i===last||(i%every===0&&last-i>=every*.75))?`<text class="btr-x" x="${X(i).toFixed(1)}" y="${H-9}" text-anchor="middle">${esc(d.lab)}</text>`:"").join("");
  const dots=D.map((d,i)=>d.fut?"":`<circle class="btr-d btr-di" data-i="${i}" cx="${PI[i][0].toFixed(1)}" cy="${PI[i][1].toFixed(1)}" r="3.4"/><circle class="btr-d btr-de" data-i="${i}" cx="${PE[i][0].toFixed(1)}" cy="${PE[i][1].toFixed(1)}" r="3.4"/>`).join("");
  const vals=MK?"":bGrTwo(VI.map(i=>({i,x:PI[i][0],yi:PI[i][1],ye:PE[i][1],inc:D[i].inc,exp:D[i].exp})),W,H-Bt);
  const info=D.map(d=>({t:d.title,i:bMoney(d.inc,0),e:bMoney(d.exp,0),l:bMoney(Math.abs(d.inc-d.exp),0),neg:d.inc-d.exp<0,sp:d.sp?bMoney(d.sp,0):""}));
  const at=(i=>i<0?(j=>j<0?D.length-1:j)(D.findIndex(d=>d.now)):i)(D.findIndex(d=>d.d&&bKeyOf(d.d,bSelUnit())===bSelKey()));setTimeout(()=>document.querySelectorAll(".btr-wrap").forEach(w=>btrShow(w,Math.min(at,+w.dataset.n-1))),0);
  return `<div class="btr"><div class="btr-head" aria-live="polite"><div class="btr-big"></div><div class="btr-sub"></div><div class="btr-when"></div></div><div class="btr-wrap" ${MK?"":`data-act="${D.map(d=>d.inc+"/"+d.exp).join()}"`} data-keys='${JSON.stringify(D.map(d=>d.d?bKeyOf(d.d,bSelUnit()):""))}' data-n="${D.length}" data-w="${W}" data-info='${esc(JSON.stringify(info))}' data-xs='${JSON.stringify(PI.map(p=>+p[0].toFixed(1)))}' data-yi='${JSON.stringify(PI.map(p=>+p[1].toFixed(1)))}' data-ye='${JSON.stringify(PE.map(p=>+p[1].toFixed(1)))}'><svg class="btr-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Income and expenses trend"><defs><linearGradient id="btrGi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3ddc84" stop-opacity=".28"/><stop offset="1" stop-color="#3ddc84" stop-opacity="0"/></linearGradient><linearGradient id="btrGe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7a85" stop-opacity=".22"/><stop offset="1" stop-color="#ff7a85" stop-opacity="0"/></linearGradient></defs>${[.25,.5,.75].map(f=>`<line class="btr-g" x1="${L}" x2="${W-R}" y1="${(T+(H-T-Bt)*f).toFixed(1)}" y2="${(T+(H-T-Bt)*f).toFixed(1)}"/>`).join("")}<path class="btr-band" d="${band}"/>${QI.length?`<path class="btr-fill" fill="url(#btrGi)" d="${si} L${QI[QI.length-1][0].toFixed(1)} ${base} L${QI[0][0].toFixed(1)} ${base} Z"/><path class="btr-fill" fill="url(#btrGe)" d="${se} L${QE[QE.length-1][0].toFixed(1)} ${base} L${QE[0][0].toFixed(1)} ${base} Z"/>`:""}<path class="btr-l btr-li" d="${si}"/><path class="btr-l btr-le" d="${se}"/>${GG.map((g,k)=>{if(!(g>0))return "";const y=Y(g),o=GG[1-k],up=!(o>0)||g>o||(g===o&&!k);return `<line class="btr-gl ${k?"e":"i"}" x1="0" x2="${W}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}"/><text class="btr-gt ${k?"e":"i"}" x="4" y="${(y+(up?-6:14)).toFixed(1)}">goal ${bMoney(g,0)}</text>`}).join("")}<line class="btr-mk" x1="0" x2="0" y1="${T-6}" y2="${base}"/>${dots}${vals}${lab}</svg></div></div>`}
function btrShow(w,i){try{const I=JSON.parse(w.dataset.info),n=I.length;i=Math.max(0,Math.min(n-1,i));if(w.__i===i){bSelPick(w,i);return}w.__i=i;const d=I[i],xs=JSON.parse(w.dataset.xs),root=w.closest(".btr");
  root.querySelector(".btr-big").innerHTML=`<span class="${d.neg?"neg":"pos"}">${d.neg?"−":""}${d.l}</span><small>${d.neg?"over":"left"}</small>`;root.querySelector(".btr-sub").innerHTML=`<span class="ti">Income ${d.i}</span><span class="te">Expenses ${d.e}${d.sp?` <small>(incl. ${d.sp} spent)</small>`:""}</span>`;root.querySelector(".btr-when").textContent=d.t;if(bGrPH()){root.querySelector(".btr-sub").innerHTML=`<span class="ti">Income<b>${d.i}</b></span><span class="te">Expenses<b>${d.e}</b></span>`;const h=w.closest(".panel.bchart"),b=h&&h.querySelector(":scope>.bstrip>b"),n=b&&b.firstChild;if(n&&n.nodeType===3&&d.t&&n.nodeValue!==d.t)n.nodeValue=/^[A-Z]\w+day, /.test(d.t)?d.t.replace(/^(\w{3})\w*, (\w{3})\w*/,"$1, $2"):d.t}
  const m=w.querySelector(".btr-mk");m.setAttribute("x1",xs[i]);m.setAttribute("x2",xs[i]);m.style.opacity=1;w.querySelectorAll(".btr-d,.btr-v").forEach(c=>c.classList.toggle("on",+c.dataset.i===i));bSelPick(w,i)}catch(_){}}
/* v2104: fingers on the graph (all four types). A tap picks a point, a sideways slide with ONE finger follows it. A second finger or a zoomed-in page = zooming / moving around: nothing gets picked, and the page below is not rebuilt while a finger is still down */
const bGrT={n:0,multi:false,drag:false,tap:false,x:0,y:0},bGrZoom=()=>!!window.visualViewport&&visualViewport.scale>1.01;
addEventListener("pointerdown",e=>{if(e.pointerType!=="touch")return;if(e.isPrimary)bGrT.n=0;if(++bGrT.n===1)Object.assign(bGrT,{multi:false,drag:false,tap:false,x:e.clientX,y:e.clientY,far:false});else bGrT.multi=true},true);
addEventListener("pointermove",e=>{if(e.pointerType!=="touch"||!e.isPrimary)return;const x=Math.abs(e.clientX-bGrT.x),y=Math.abs(e.clientY-bGrT.y);if(Math.max(x,y)>9)bGrT.far=true;if(!bGrT.multi&&!bGrT.drag&&x>9&&x>y&&!bGrZoom())bGrT.drag=true},true);
["pointerup","pointercancel"].forEach(t=>addEventListener(t,e=>{if(e.pointerType!=="touch")return;bGrT.tap=t==="pointerup"&&!bGrT.multi&&!bGrT.far;bGrT.n=Math.max(0,bGrT.n-1)},true));
const bGrMay=e=>e.type==="pointerup"?e.pointerType==="touch"&&bGrT.tap:e.pointerType!=="touch"||e.type==="pointermove"&&bGrT.drag&&!bGrT.multi;
if(window.visualViewport)visualViewport.addEventListener("resize",()=>document.documentElement.classList.toggle("vzoom",bGrZoom()));
{let down=false;const pick=e=>{if(!bGrMay(e))return;const w=e.target.closest&&e.target.closest(".btr-wrap");if(!w)return;const xs=JSON.parse(w.dataset.xs),r=w.getBoundingClientRect(),x=(e.clientX-r.left)*(+w.dataset.w)/r.width;let bi=0;xs.forEach((v,i)=>{if(Math.abs(v-x)<Math.abs(xs[bi]-x))bi=i});btrShow(w,bi)};
 document.addEventListener("pointerdown",e=>{if(e.target.closest&&e.target.closest(".btr-wrap")){down=true;pick(e)}},true);document.addEventListener("pointermove",e=>{if(e.pointerType!=="touch"||down)pick(e)},true);["pointerup","pointercancel"].forEach(t=>document.addEventListener(t,e=>{if(down)pick(e);down=false},true))}

/* v1732: four views of Income vs expenses. 1 Trend (v1731), 2 Explore (Withings app style), 3 Classic (old Withings BMI style), 4 Months (v1730). Views 2 and 3 plot one line: income minus expenses ("left over") */
const BCH_VIEWS=[["trend","Trend"],["explore","Explore"],["classic","Classic"],["months","Months"]];let bxOff=0;
const bAddD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x},bMonKey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;
function bNetRate(M){const b=B(),act=b.items.filter(i=>!i.paused&&!i.muted&&bActiveMonth(i,M));return act.filter(i=>i.kind==="inc").reduce((a,i)=>a+bMo(i),0)-act.filter(i=>i.kind!=="inc").reduce((a,i)=>a+bMo(i),0)}
function bSpendBetween(a,z){return B().spends.filter(x=>(x.d||"")>=a&&(x.d||"")<=z).reduce((s,x)=>s+bSpAmt(x),0)}
/* one value of "left over" for a day / week / month / year */
function bLeftAt(unit,d){const t=today();if(unit==="day"){const a=ymd(d);if(a>t)return null;return bNetRate(a.slice(0,7))*12/365-bSpendBetween(a,a)}
  if(unit==="week"){const a=ymd(d);if(a>t)return null;return bNetRate(a.slice(0,7))*12/52-bSpendBetween(a,ymd(bAddD(d,6)))}
  if(unit==="month"){const M=bMonKey(d);if(M>t.slice(0,7))return null;const S=bStatsM(M);return S.inc-S.exp}
  const y=d.getFullYear();if(String(y)>t.slice(0,4))return null;let v=0;for(let m=1;m<=12;m++){const M=`${y}-${String(m).padStart(2,"0")}`;if(M>t.slice(0,7))break;const S=bStatsM(M);v+=S.inc-S.exp}return v}
const bMonday=d=>bAddD(d,-((d.getDay()+6)%7));
function bFirstMonth(){const b=B(),L=b.items.map(i=>(i.from||i.start||"").slice(0,7)).concat(b.spends.map(x=>(x.d||"").slice(0,7))).filter(Boolean).sort();return L[0]||today().slice(0,7)}
function bMonthsFrom(M0){const [y0,m0]=M0.split("-").map(Number),[y1,m1]=today().slice(0,7).split("-").map(Number),n=Math.max(1,Math.min(120,(y1-y0)*12+(m1-m0)+1)),L=[];for(let k=0;k<n;k++)L.push(new Date(y0,m0-1+k,1));return L}
const bFmtD=(d,o)=>d.toLocaleDateString(undefined,o),bSigned=v=>(v<0?"−":"+")+bMoney(Math.abs(v),0);
function bNiceTicks(lo,hi,n){if(hi-lo<1){hi+=1;lo-=1}const raw=(hi-lo)/(n-1),p=Math.pow(10,Math.floor(Math.log10(raw))),st=[1,2,2.5,5,10].map(x=>x*p).find(x=>x>=raw)||raw,a=Math.floor(lo/st)*st,L=[];for(let v=a;v<=hi+st*.5;v+=st)L.push(+v.toFixed(2));return L}
const bShort=v=>{const a=Math.abs(v),sg=v<0?"−":"";return a>=1e6?sg+(a/1e6).toFixed(1)+"M":a>=1e4?sg+Math.round(a/1e3)+"k":a>=1e3?sg+(a/1e3).toFixed(1)+"k":sg+Math.round(a)};

/* ---- View 2: Explore ---- */
const BX_R=[["W","Week"],["M","Month"],["Q","Quarter"],["Y","Year"],["A","All"]];
function bExplorePts(r,off){const t=bDate(today());let P=[],title="";
  if(r==="W"){const m=bAddD(bSunday(t),7*off);for(let i=0;i<7;i++){const d=bAddD(m,i);P.push({d,lab:bFmtD(d,{weekday:"short"}),tip:bFmtD(d,{weekday:"long",month:"short",day:"numeric"}),v:bLeftAt("day",d)})}title=bWeekTitle(off)}
  else if(r==="M"){const m=new Date(t.getFullYear(),t.getMonth()+off,1),n=new Date(m.getFullYear(),m.getMonth()+1,0).getDate();for(let i=1;i<=n;i++){const d=new Date(m.getFullYear(),m.getMonth(),i);P.push({d,lab:(i===1||i%5===0)?String(i):"",tip:bFmtD(d,{month:"short",day:"numeric"}),v:bLeftAt("day",d)})}title=bFmtD(m,{month:"long",year:"numeric"})}
  else if(r==="W12"){const m=bAddD(bMonday(t),7*12*off);for(let k=11;k>=0;k--){const w=bAddD(m,-7*k);P.push({d:w,lab:(k%2===1)?"":bFmtD(w,{month:"short",day:"numeric"}),tip:"Week of "+bFmtD(w,{month:"short",day:"numeric"}),v:bLeftAt("week",w)})}title=`${bFmtD(bAddD(m,-77),{month:"short",day:"numeric"})} – ${bFmtD(bAddD(m,6),{month:"short",day:"numeric"})}`}
  else if(r==="Q"){const q0=Math.floor(t.getMonth()/3)+off,y=t.getFullYear()+Math.floor(q0/4),q=((q0%4)+4)%4,qs=new Date(y,q*3,1),qe=new Date(y,q*3+3,0);let w=bMonday(qs);if(w<qs)w=bAddD(w,7);for(;w<=qe;w=bAddD(w,7))P.push({d:w,lab:w.getDate()<=7?bFmtD(w,{month:"short"}):"",tip:"Week of "+bFmtD(w,{month:"short",day:"numeric"}),v:bLeftAt("week",w)});title=`Q${q+1} ${y}`}
  else if(r==="Y"){const y=t.getFullYear()+off;for(let m=0;m<12;m++){const d=new Date(y,m,1);P.push({d,lab:bFmtD(d,{month:"narrow"}),tip:bFmtD(d,{month:"long",year:"numeric"}),v:bLeftAt("month",d)})}title=String(y)}
  else if(r==="YY"){const y1=t.getFullYear(),y0=Math.min(y1-1,Math.max(y1-9,+bFirstMonth().slice(0,4)));for(let y=y0;y<=y1;y++){const d=new Date(y,0,1);P.push({d,lab:String(y),tip:y===y1?y+" so far":String(y),v:bLeftAt("year",d)})}title=`${y0} – ${y1}`}
  else{const L=bMonthsFrom(bFirstMonth());P=L.map((d,i)=>({d,lab:(d.getMonth()===0||i===0)?String(d.getFullYear()):"",tip:bFmtD(d,{month:"long",year:"numeric"}),v:bLeftAt("month",d)}));title="All time"}
  return {P,title}}
/* v2090: Explore = actuals too: left over = what came in minus what was spent (the Organized totals), each point with its +in and, right under it, its −out. The point you pick is told in the head, so nothing covers the numbers */
function bExploreAct(r,off){const E=bExplorePts(r,off);E.P=bGrActual(E.P).map(p=>Object.assign(p,{v:p.fut?null:p.inc-p.exp}));return E}
function bExplore(){const MK=bMockLive(),TLv=bTL(),r=MK?TLv:{W:"W",M:"Y",Y:"YY"}[TLv],{P,title}=MK?{P:bFutureSeries(r).map(x=>({d:x.d,lab:r==="M"?bFmtD(x.d,{month:"narrow"}):r==="W"?bFmtD(x.d,{weekday:"short"}):x.lab,tip:x.title,v:x.inc-x.exp})),title:r==="W"?bWeekTitle(0):bMockAhead(r)}:bExploreAct(r,bxOff),V=P.filter(p=>p.v!=null),PH=document.documentElement.classList.contains("phone"),W=PH?380:700,H=bchHv("explore",PH?220:240),L=MK?6:PH?18:26,R=MK?48:PH?46:62,Bt=28;
  const vs=V.map(p=>p.v),lo=Math.min(...(vs.length?vs:[0])),hi=Math.max(...(vs.length?vs:[1])),sp=(hi-lo)||Math.max(10,Math.abs(hi)*.2),tk=bNiceTicks(lo-sp*(MK?.08:.5),hi+sp*(MK?.08:.16),5)/* like Withings: the scale fits the data, not from zero */,y0=tk[0],y1=tk[tk.length-1],tf=Math.min(.6,(y1-hi)/((y1-y0)||1)),tn=bSelUnit()==="D"?30:bGrFS()*4.2+10.6,T=MK?12:Math.max(8,(tn-(H-Bt)*tf)/(1-tf))/* only as much room on top as the highest point needs for its numbers and arrow */,X=i=>L+(W-L-R)*(P.length<2?.5:i/(P.length-1)),Y=v=>T+(H-T-Bt)*(1-(v-y0)/((y1-y0)||1));
  const first=V[0],last=V[V.length-1],tr=V.length>1?last.v-first.v:0,up=tr>0.5,dn=tr<-0.5,status=up?"Saving more":dn?"Saving less":"Steady";
  const grid=tk.map(v=>`<line class="bx-g" x1="${L}" x2="${W-R+4}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}"/><text class="bx-y" x="${W-2}" y="${(Y(v)+4).toFixed(1)}" text-anchor="end">${bShort(v)}</text>`).join("")+(y0<0&&y1>0?`<line class="bx-zero" x1="${L}" x2="${W-R+4}" y1="${Y(0).toFixed(1)}" y2="${Y(0).toFixed(1)}"/>`:"");
  const idx=P.map((p,i)=>p.v!=null?i:-1).filter(i=>i>=0),line=idx.map((i,k)=>`${k?"L":"M"}${X(i).toFixed(1)} ${Y(P[i].v).toFixed(1)}`).join(" ");
  const dots=idx.map(i=>`<circle class="bx-d" data-i="${i}" cx="${X(i).toFixed(1)}" cy="${Y(P[i].v).toFixed(1)}" r="${P.length>40?2.2:3.6}"/>`).join("");
  const dons=MK?"":bGrDonuts(idx.map(i=>({i,k:P[i].d?bKeyOf(P[i].d,bSelUnit()):"",x:X(i),y:Y(P[i].v),inc:P[i].inc,exp:P[i].exp})));
  const vals=MK?"":bGrPair(bGrGoal(idx.map(i=>({i,x:X(i),y:Y(P[i].v),inc:P[i].inc,exp:P[i].exp}))),W,H-Bt);
  const labs=P.map((p,i)=>p.lab?`<text class="bx-x" x="${X(i).toFixed(1)}" y="${H-8}" text-anchor="middle">${esc(p.lab)}</text>`:"").join("");
  const info=P.map(p=>p.v==null?null:{t:p.tip,v:bSigned(p.v)});const canNext=r!=="A"&&r!=="YY"&&bxOff<0,canPrev=r!=="A"&&r!=="YY";
  
  return `<div class="bx">
  <div class="bx-nav">${MK?"<span></span>":`<button type="button" class="bx-arr" data-bxo="-1" ${canPrev?"":"disabled"} aria-label="Previous">‹</button>`}<b>${esc(title)}</b>${MK?"<span></span>":`<button type="button" class="bx-arr" data-bxo="1" ${canNext?"":"disabled"} aria-label="Next">›</button>`}</div>
  <div class="bx-head ${up?"up":dn?"dn":""}"><div><small>LEFT OVER</small><span class="bx-st"><i class="${up?"up":dn?"dn":""}"up":dn?"dn":"fl"}">${up?"↗":dn?"↘":"→"}</i>${status}</span></div><div><small>TREND</small><span class="bx-tr">${V.length>1?bSigned(tr):"—"}</span></div>${MK?"":`<div class="bx-sel"><small></small><span></span></div>`}</div>
  <div ${MK?"":`data-act="${P.map(p=>p.inc+"/"+p.exp).join()}"`} data-keys='${JSON.stringify(P.map(p=>p.d?bKeyOf(p.d,bSelUnit()):""))}' class="bx-wrap" data-w="${W}" data-info='${esc(JSON.stringify(info))}' data-xs='${JSON.stringify(P.map((p,i)=>+X(i).toFixed(1)))}' data-ys='${JSON.stringify(P.map(p=>p.v==null?null:+Y(p.v).toFixed(1)))}'><svg class="bx-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Left over, ${esc(title)}">${grid}<path class="bx-l" d="${line}"/>${dons?"":dots}<g class="bgds">${dons}</g>${vals}${labs}</svg><div class="bx-tip"></div>${V.length?"":`<div class="bx-empty">Nothing here yet</div>`}</div></div>`}
/* v2105: every point on Explore is a donut (glowing teal green when the income goal was reached, else the line's blue): how many of the items in the groups have their check that month (year). When the month is over: a check inside when all of them have it, an x when not. The picked one is filled in; size and numbers stay the same */
function bGoalSums(){const L=bSelUnit()==="Y"?4:7,M=new Map();(data.txns||[]).forEach(t=>{if(!t.item||t.extra||!t.date)return;const k=t.item+"|"+t.date.slice(0,L);M.set(k,(M.get(k)||0)+(+t.amt||0))});return M}
function bGoalsOf(key,S){const u=bSelUnit(),now=today().slice(0,(key||"").length);if(u==="D"||!key||key>now)return null;const k0=bSelK;try{bSelK=key;let n=0,ok=0;
  B().items.forEach(it=>{if(it.paused||it.muted||!(+it.amt>0)||(u==="M"&&!bActiveMonth(it,key)))return;n++;if(bItCheck(it,S.get(it.id+"|"+key)||0))ok++});return n?{n,ok,open:key===now}:null}catch(e){console.error(e);return null}finally{bSelK=k0}}
const bDn=()=>bGrPH()?.86:1;/* donut size */
/* v2113: one donut for the whole Budget page: the points on the graph and the days on the calendar. f = how full in %, c = win (all reached / paid, glows) or "", m = mark inside: 1 check, 0 x, null nothing */
const bDnDefs=id=>`<defs><radialGradient id="${id}"><stop class="g1" offset=".5"/><stop class="g2" offset=".68"/><stop class="g3" offset="1"/></radialGradient></defs>`,
 bDnIn=(f,m,id)=>`<circle class="gl" r="14" fill="url(#${id})"/><circle class="bg" r="7.6"/><circle class="in" r="4.7"/><circle class="r m" r="6.7"/>${f?`<circle class="r k" r="6.7" pathLength="100" stroke-dasharray="${f.toFixed(1)} 200" transform="rotate(-90)"/>`:""}${m==null?"":`<path d="${m?"M-2.5 .2L-.8 1.9L2.6 -1.8":"M-1.8 -1.8L1.8 1.8M1.8 -1.8L-1.8 1.8"}"/>`}`;
function bGrDonuts(L){const S=bGoalSums(),gi=Math.round(bGoalNow(true)),h=L.map(p=>{const G=bGoalsOf(p.k,S);if(!G)return "";
  return `<g class="bgd${gi>0&&p.inc>=gi?" win":""}" data-i="${p.i}" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${bDn()})"><title>${G.ok} of ${G.n} items checked</title>${bDnIn(G.ok/G.n*100,G.open?null:G.ok===G.n?1:0,"bgdGl")}</g>`}).join("");return h&&bDnDefs("bgdGl")+h}
/* goals can change without the totals changing (a transaction moved to another item): the donuts follow */
setTimeout(()=>{const l0=bLgRe;bLgRe=function(){const r=l0.apply(this,arguments);try{const w=document.querySelector("#view .panel.bchart .bx-wrap[data-act]"),o=w&&w.querySelector(".bgds");if(o&&o.firstChild){const K=JSON.parse(w.dataset.keys),X=JSON.parse(w.dataset.xs),Y=JSON.parse(w.dataset.ys),A=w.dataset.act.split(",").map(x=>x.split("/").map(Number)),on=o.querySelector(".on"),h=bGrDonuts(K.map((k,i)=>({i,k,x:X[i],y:Y[i],inc:A[i][0],exp:A[i][1]})).filter(p=>p.y!=null));if(o.__h!==h){o.innerHTML=h;o.__h=h;const n=on&&o.querySelector('[data-i="'+on.dataset.i+'"]');if(n)n.classList.add("on")}}}catch(e){console.error(e)}return r}},0);
function bxShow(w,i){try{const I=JSON.parse(w.dataset.info),xs=JSON.parse(w.dataset.xs),ys=JSON.parse(w.dataset.ys);if(i<0||!I[i])return;const tip=w.querySelector(".bx-tip"),sc=w.clientWidth/(+w.dataset.w),hd=w.dataset.act!=null&&w.parentElement.querySelector(".bx-sel");if(hd){hd.children[0].textContent=I[i].t;hd.children[1].textContent=I[i].v;hd.children[1].className=/^[−-]/.test(I[i].v)?"neg":"pos";w.querySelectorAll(".bx-d,.bc-d,.btr-v,.bgd").forEach(c=>c.classList.toggle("on",+c.dataset.i===i));bSelPick(w,i);return}tip.innerHTML=`<b>${I[i].v}</b><span>${I[i].t}</span>`;tip.style.display="flex";const tw=tip.offsetWidth;tip.style.left=Math.max(0,Math.min(w.clientWidth-tw,xs[i]*sc-tw/2))+"px";tip.style.top=Math.max(0,ys[i]*sc-tip.offsetHeight-12)+"px";w.querySelectorAll(".bx-d").forEach(c=>c.classList.toggle("on",+c.dataset.i===i));bSelPick(w,i)}catch(_){}}

/* ---- View 3: Classic ---- */
const BC_R=[["2w","2 w"],["1m","1 m"],["3m","3 m"],["6m","6 m"],["1y","1 y"],["all","all"]];
function bClassicPts(r){const t=bDate(today()),P=[];
  if(r==="wk"){const s0=bAddD(bSunday(t),7*bxOff);for(let i=0;i<7;i++){const d=bAddD(s0,i);const S=bDayStat(d);P.push({d,v:S.inc-S.exp,tip:bFmtD(d,{weekday:"long",month:"short",day:"numeric"})})}}
  else if(r==="2w"||r==="1m"){const n=r==="2w"?14:30;for(let k=n-1;k>=0;k--){const d=bAddD(t,-k);P.push({d,v:bLeftAt("day",d),tip:bFmtD(d,{month:"short",day:"numeric"})})}}
  else if(r==="3m"||r==="6m"||r==="12w"){const n=r==="3m"?13:r==="12w"?12:26,m=bMonday(t);for(let k=n-1;k>=0;k--){const d=bAddD(m,-7*k);P.push({d,v:bLeftAt("week",d),tip:"Week of "+bFmtD(d,{month:"short",day:"numeric"})})}}
  else if(r==="yrs"){const y1=t.getFullYear(),y0=Math.min(y1-1,Math.max(y1-9,+bFirstMonth().slice(0,4)));for(let y=y0;y<=y1;y++){const d=new Date(y,0,1);P.push({d,v:bLeftAt("year",d),tip:y===y1?y+" so far":String(y)})}}
  else{const L=r==="1y"?bMonthsBack(12).map(M=>new Date(+M.slice(0,4),+M.slice(5)-1,1)):bMonthsFrom(bFirstMonth());L.forEach(d=>P.push({d,v:bLeftAt("month",d),tip:bFmtD(d,{month:"long",year:"numeric"})}))}
  return P.filter(p=>p.v!=null)}
function bClassic(){const MK=bMockLive(),TLv=bTL(),r=MK?TLv:{W:"wk",M:"1y",Y:"yrs"}[TLv],P=MK?bFutureSeries(r).map(x=>({d:x.d,v:x.inc-x.exp,tip:x.title})):bGrActual(bClassicPts(r)).filter(p=>!p.fut).map(p=>Object.assign(p,{v:p.inc-p.exp})),PH=document.documentElement.classList.contains("phone"),W=PH?380:700,H=bchHv("classic",PH?270:290),L=MK?10:W/24,R=L,T=MK?14:PH?26:30,Bt=46;
  const vs=P.map(p=>p.v),lo=Math.min(...(vs.length?vs:[0])),hi=Math.max(...(vs.length?vs:[1])),pad=(hi-lo||Math.abs(hi)||1)*.12,y0=lo-pad*(MK?1:3),y1=hi+pad,X=i=>L+(W-L-R)*(P.length<2?.5:i/(P.length-1)),Y=v=>T+(H-T-Bt)*(1-(v-y0)/((y1-y0)||1));
  let e=null;const sm=P.map(p=>e=(e==null?p.v:e+.3*(p.v-e)));
  const raw=P.map((p,i)=>`${i?"L":"M"}${X(i).toFixed(1)} ${Y(p.v).toFixed(1)}`).join(" "),smooth=bSmooth(sm.map((v,i)=>[X(i),Y(v)]));
  const seps=[];P.forEach((p,i)=>{const prev=P[i-1];const newM=(MK&&r==="Y")||r==="yrs"||r==="wk"||(MK&&r==="W")?false:(r==="1y"||r==="all"||(MK&&r==="M"))?(p.d.getMonth()===0&&i>0):(prev&&prev.d.getMonth()!==p.d.getMonth());if(newM)seps.push(i)});
  const sepL=seps.map(i=>`<line class="bc-sep" x1="${X(i).toFixed(1)}" x2="${X(i).toFixed(1)}" y1="${T}" y2="${H-Bt+4}"/><text class="bc-m" x="${(X(i)+6).toFixed(1)}" y="${H-Bt+20}">${esc(r==="1y"||r==="all"?String(P[i].d.getFullYear()):bFmtD(P[i].d,{month:"long"}))}</text>`).join("");
  const first=P[0];const yr=first?(r==="wk"||(MK&&r==="W")?P.map((p,i)=>`<text class="bc-m" x="${X(i).toFixed(1)}" y="${H-Bt+20}" text-anchor="${i===0?"start":i===P.length-1?"end":"middle"}">${esc(bFmtD(p.d,{weekday:"short"}))}</text>`).join(""):r==="yrs"||(MK&&r==="Y")?P.map((p,i)=>`<text class="bc-m" x="${X(i).toFixed(1)}" y="${H-Bt+20}" text-anchor="${i===0?"start":i===P.length-1?"end":"middle"}">${p.d.getFullYear()}</text>`).join(""):`<text class="bc-yr" x="${L}" y="${H-4}">${first.d.getFullYear()}</text><text class="bc-m" x="${L}" y="${H-Bt+20}">${esc(r==="1y"||r==="all"?bFmtD(first.d,{month:"short"}):bFmtD(first.d,{month:"long"}))}</text>`):"";
  const vals=MK?"":bGrPair(P.map((p,i)=>({i,x:X(i),y:Y(p.v),inc:p.inc,exp:p.exp})),W,H-Bt+4),minL=MK&&vs.length?`<text class="bc-min" x="${L}" y="${(Y(lo)+16).toFixed(1)}">${bShort(lo)}</text>`:"";
  const dots=P.map((p,i)=>`<circle class="bc-d" data-i="${i}" cx="${X(i).toFixed(1)}" cy="${Y(p.v).toFixed(1)}" r="${P.length>30?1.8:2.6}"/>`).join("");
  const info=P.map(p=>({t:p.tip,v:bSigned(p.v)}));
  return `<div class="bc"><div class="bc-top"><span class="bc-logo" aria-hidden="true"><i></i><i></i><i></i><i></i></span><b>Left over</b>${MK?"":`<div class="bx-sel"><small></small><span></span></div>`}</div>
  <div class="bc-wrap" ${MK?"":`data-act="${P.map(p=>p.inc+"/"+p.exp).join()}"`} data-keys='${JSON.stringify(P.map(p=>p.d?bKeyOf(p.d,bSelUnit()):""))}' data-w="${W}" data-info='${esc(JSON.stringify(info))}' data-xs='${JSON.stringify(P.map((p,i)=>+X(i).toFixed(1)))}' data-ys='${JSON.stringify(P.map(p=>+Y(p.v).toFixed(1)))}'><svg class="bc-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Left over, ${esc(r)}">${sepL}${yr}${minL}<path class="bc-raw" d="${raw}"/>${dots}<path class="bc-sm" d="${smooth}"/>${vals}</svg><div class="bx-tip bc-tip"></div>${P.length?"":`<div class="bx-empty">Nothing here yet</div>`}</div></div>`}

/* v2106: the goals of the picked week / month / year, top center of the graph, all four types. Same goals as the bars */
function bGrGoals(){if(bMockLive())return "";const i=Math.round(bGoalNow(true)),e=Math.round(bGoalNow(false));return i>0||e>0?`<div class="bgt"><p><small>GOAL</small>${i>0?`<span class="i">Income<b>${bMoney(i,0)}</b></span>`:""}${e>0?`<span class="e">Expenses<b>${bMoney(e,0)}</b></span>`:""}</p></div>`:""}
function bChart(){setTimeout(bchFit,0);setTimeout(bSelMark,30);let v=bGrPH()?"trend"/* v2157: one graph on the phone */:bLS("aot-bch-view","trend");if(!BCH_VIEWS.some(x=>x[0]===v))v="trend";const body=v==="months"?bChartMonths():v==="explore"?bExplore():v==="classic"?bClassic():bTrend();
  return `<div class="panel bchart bchv-${v}${bMockLive()?"":" bmt-on"}" style="margin-top:18px;--gn:${bGrFS()}px"><div class="bstrip">${bMockLive()?"":`<div class="bmt-y">${bMtYear()}</div>`}<b>${(()=>{try{const W=bSelWhen();return esc(W.txt)+(W.now?`<span class="bch-now">${esc(W.tag)}</span>`:"")}catch(_){return "Income vs expenses"}})()}${bMockLive()?`<span class="bch-mock">Mockup forecast</span>`:""}</b><span class="bch-views" role="tablist">${BCH_VIEWS.map(([k,n],i)=>`<button type="button" data-bchv="${k}" aria-selected="${v===k}" title="View ${i+1}: ${n}">${n}</button>`).join("")}</span></div>${bGrGoals()}<div class="bch-body">${body}</div>${bMockLive()?"":`<div class="bmt" role="tablist" aria-label="Months">${bMtTabs()}</div>`}${bTLBar()}</div>`}
const bChartRe=()=>{const p=document.querySelector("#view .panel.bchart");if(!p)return;const t=document.createElement("div");t.innerHTML=bChart();p.replaceWith(t.firstElementChild)};
document.addEventListener("click",e=>{const v=e.target.closest&&e.target.closest("[data-bchv],[data-btrr],[data-bxr],[data-bxo],[data-bcr],[data-bmr],[data-btl]");if(!v||v.disabled)return;e.preventDefault();e.stopPropagation();const d=v.dataset;const z0=(d.btrr||d.bxr||d.bcr||d.bmr||d.btl)?bchZoomBefore():null;
  if(d.bchv)bLSset("aot-bch-view",d.bchv);else if(d.btrr)bLSset("aot-bch-range",d.btrr);else if(d.bxr){bLSset("aot-bx-range",d.bxr);bxOff=0}else if(d.bxo)bxOff=Math.min(0,bxOff+ +d.bxo);else if(d.bcr)bLSset("aot-bc-range",d.bcr);else if(d.bmr)bLSset("aot-bm-range",d.bmr);else if(d.btl){bLSset("aot-bch-tl",d.btl);bxOff=0;bSelK=null}bChartRe();if(z0)bchZoomAfter(z0);if(d.btl)bGrHold(bSelRe)},true);
{const pk=(e,sel,fn)=>{if(!bGrMay(e))return;const w=e.target.closest&&e.target.closest(sel);if(!w)return;const xs=JSON.parse(w.dataset.xs),ys=JSON.parse(w.dataset.ys),r=w.getBoundingClientRect(),x=(e.clientX-r.left)*(+w.dataset.w)/r.width;let bi=-1;xs.forEach((v,i)=>{if(ys[i]==null)return;if(bi<0||Math.abs(v-x)<Math.abs(xs[bi]-x))bi=i});if(bi>=0)fn(w,bi)};
 let dn=false;document.addEventListener("pointerdown",e=>{if(e.target.closest&&e.target.closest(".bx-wrap,.bc-wrap")){dn=true;pk(e,".bx-wrap,.bc-wrap",bxShow)}},true);document.addEventListener("pointermove",e=>{if(e.pointerType!=="touch"||dn)pk(e,".bx-wrap,.bc-wrap",bxShow)},true);["pointerup","pointercancel"].forEach(t=>document.addEventListener(t,e=>{if(dn)pk(e,".bx-wrap,.bc-wrap",bxShow);dn=false},true))}

/* v1733: with the Mockup on, the graph (every view) shows the future instead: Week / Month / Year ahead, built from the mockup numbers */
const BM_R=[["W","Week"],["M","Month"],["Y","Year"]];
function bFutureSeries(r){const b=B(),t=bDate(today()),L=[];if(r==="W")return bWeekDays(0);
  if(r==="W"){const m=bMonday(t);for(let k=0;k<12;k++){const ws=bAddD(m,7*k),a=ymd(ws),z=ymd(bAddD(ws,6)),M=a.slice(0,7),act=b.items.filter(i=>!i.paused&&!i.muted&&bActiveMonth(i,M)),f=12/52,inc=act.filter(i=>i.kind==="inc").reduce((s,i)=>s+bMo(i),0)*f,fix=act.filter(i=>i.kind!=="inc").reduce((s,i)=>s+bMo(i),0)*f,sp=bSpendBetween(a,z);
    L.push({d:ws,inc,exp:fix+sp,sp,lab:bFmtD(ws,{month:"short",day:"numeric"}),title:"Week of "+bFmtD(ws,{month:"long",day:"numeric"})})}return L}
  if(r==="Y"){const y0=t.getFullYear();for(let y=y0;y<y0+5;y++){let inc=0,exp=0,sp=0;for(let m=1;m<=12;m++){const S=bStatsM(`${y}-${String(m).padStart(2,"0")}`);inc+=S.inc;exp+=S.exp;sp+=S.sp}L.push({d:new Date(y,0,1),inc,exp,sp,lab:String(y),title:String(y)})}return L}
  for(let k=0;k<12;k++){const d=new Date(t.getFullYear(),t.getMonth()+k,1),S=bStatsM(bMonKey(d));L.push({d,inc:S.inc,exp:S.exp,sp:S.sp,lab:bFmtD(d,{month:"short"})+(d.getMonth()===0&&k?" '"+String(d.getFullYear()).slice(2):""),title:bFmtD(d,{month:"long",year:"numeric"})})}return L}
const bMockTabs=r=>`<div class="btr-tabs bm-tabs" role="tablist">${BM_R.map(([k,n])=>`<button type="button" role="tab" data-bmr="${k}" aria-selected="${k===r}">${n}</button>`).join("")}</div>`;
const bMockAhead=r=>({W:"Next 12 weeks",M:"Next 12 months",Y:"Next 5 years"})[r];

/* v1734: every graph view is the same height. After drawing, measure the panel and redraw the chart part taller or shorter (in real pixels, so nothing is stretched) until the panel hits one shared height */
let bchHO={};const bchHv=(v,d)=>bchHO[v]||d;addEventListener("resize",()=>{if(bGrZoom())return;/* zooming in is not a new screen size */bchHO={};clearTimeout(window.__bchRz);window.__bchRz=setTimeout(()=>{if(document.querySelector("#view .panel.bchart"))bChartRe()},150)});
function bchTarget(p){const w=p.offsetWidth,PH=document.documentElement.classList.contains("phone");return PH?560:Math.round(Math.max(500,Math.min(640,w*.6)))}
function bchFit(){if(bGrPH()){const p=document.querySelector("#view .panel.bchart");if(p)p.style.height="";return}const wt=(window.__bchAnimUntil||0)-Date.now();if(wt>0){setTimeout(bchFit,wt+20);return}const p=document.querySelector("#view .panel.bchart");if(!p)return;const v=(p.className.match(/bchv-(\w+)/)||[])[1]||"trend",sv=p.querySelector(".btr-svg,.bx-svg,.bc-svg,.bch-svg");if(!sv||!sv.clientWidth)return;
  const T=bchTarget(p),cur=p.offsetHeight,vb=sv.viewBox.baseVal,pxH=sv.clientHeight,want=pxH+(T-cur),nh=Math.max(110,Math.round(want*vb.width/sv.clientWidth));
  if(Math.abs(nh-vb.height)>2&&(p.__fit||0)<3){bchHO[v]=nh;const n=(p.__fit||0)+1;bChartRe();const q=document.querySelector("#view .panel.bchart");if(q)q.__fit=n;return}p.style.height=T+"px"}

/* v1734: switching a range zooms. Wider range (e.g. Week -> Month) zooms out: the old picture shrinks toward today while the new one
   comes in from a zoomed-in state; narrower range zooms in. Past graphs zoom around today on the right, the mockup forecast around today on the left */
function bchSpan(){const p=document.querySelector("#view .panel.bchart");if(!p)return 0;const T=bTL(),yrs=()=>{const y1=+today().slice(0,4);return (y1-Math.min(y1-1,Math.max(y1-9,+bFirstMonth().slice(0,4)))+1)*365};
  if(bMockLive())return {W:7,M:365,Y:1826}[T];const v=(p.className.match(/bchv-(\w+)/)||[])[1]||"trend";
  if(v==="months")return {W:7,M:365,Y:1826}[T];return {W:7,M:365,Y:yrs()}[T]}
function bchZoomBefore(){const p=document.querySelector("#view .panel.bchart"),sv=p&&p.querySelector(".btr-svg,.bx-svg,.bc-svg");if(!sv)return null;const r=sv.getBoundingClientRect();return {span:bchSpan(),svg:sv.cloneNode(true),w:r.width,h:r.height}}
function bchZoomAfter(z){try{const p=document.querySelector("#view .panel.bchart"),sv=p&&p.querySelector(".btr-svg,.bx-svg,.bc-svg");if(!sv||!sv.animate)return;const span=bchSpan(),f=span/(z.span||span);if(!isFinite(f)||Math.abs(f-1)<.02)return;
  if(matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const wrap=sv.parentElement,org=bMockLive()?"left center":"right center",E="cubic-bezier(.22,.8,.24,1)",D=520;window.__bchAnimUntil=Date.now()+D+40;wrap.style.overflow="hidden";
  const old=z.svg;old.classList.add("bch-ghost");Object.assign(old.style,{position:"absolute",left:"0",top:"0",width:z.w+"px",height:z.h+"px",pointerEvents:"none",transformOrigin:org});wrap.appendChild(old);
  sv.style.transformOrigin=org;
  old.animate([{transform:"scaleX(1)",opacity:1},{transform:`scaleX(${1/f})`,opacity:0}],{duration:D,easing:E,fill:"forwards"}).onfinish=()=>old.remove();
  sv.animate([{transform:`scaleX(${f})`,opacity:0},{transform:"scaleX(1)",opacity:1}],{duration:D,easing:E}).onfinish=()=>{wrap.style.overflow=""}}catch(_){}}

/* v1735: one shared timeline (Week · Month · Year) for every view, always in the same spot at the bottom of the graph */
const BTL=[["W","Week"],["M","Month"],["Y","Year"]];const bTL=()=>{const v=bLS("aot-bch-tl","M");return BTL.some(x=>x[0]===v)?v:"M"};
function bPeriodStat(unit,d){const b=B();if(unit==="M"){const S=bStatsM(bMonKey(d));return {inc:S.inc,exp:S.exp,sp:S.sp}}
  if(unit==="Y"){let inc=0,exp=0,sp=0;for(let m=1;m<=12;m++){const S=bStatsM(`${d.getFullYear()}-${String(m).padStart(2,"0")}`);inc+=S.inc;exp+=S.exp;sp+=S.sp}return {inc,exp,sp}}
  const a=ymd(d),z=ymd(bAddD(d,6)),M=a.slice(0,7),act=b.items.filter(i=>!i.paused&&!i.muted&&bActiveMonth(i,M)),f=12/52,inc=act.filter(i=>i.kind==="inc").reduce((s,i)=>s+bMo(i),0)*f,fix=act.filter(i=>i.kind!=="inc").reduce((s,i)=>s+bMo(i),0)*f,sp=bSpendBetween(a,z);return {inc,exp:fix+sp,sp}}
/* the Months view: periods around today (6 back, 5 ahead; 2 back, 2 ahead for years) - or all ahead in the mockup */
function bPeriodsAround(TL,MK){let t=bDate(today());const T0=t,L=[];/* v2065: centred on the picked period when it lies outside */if(!MK&&TL!=="W")try{const k=bSelKey(),d=TL==="M"?(+k.slice(0,4)-t.getFullYear())*12+(+k.slice(5,7)-1-t.getMonth()):+k-t.getFullYear();if(TL==="M"?(d<-6||d>5):Math.abs(d)>2)t=TL==="M"?new Date(+k.slice(0,4),+k.slice(5,7)-1,1):new Date(+k,0,1)}catch(_){}
  if(TL==="W")return bWeekDays(MK?0:bxOff);
  if(TL==="Y"){for(let k=MK?0:-2;k<=(MK?4:2);k++){const d=new Date(t.getFullYear()+k,0,1),S=bPeriodStat("Y",d);L.push({...S,d,lab:String(d.getFullYear()),title:String(d.getFullYear()),now:d.getFullYear()===T0.getFullYear()})}return L}
  for(let k=MK?0:-6;k<=(MK?11:5);k++){const d=new Date(t.getFullYear(),t.getMonth()+k,1),S=bPeriodStat("M",d);L.push({...S,d,lab:bFmtD(d,{month:"short"}),title:bFmtD(d,{month:"long",year:"numeric"}),now:d.getFullYear()===T0.getFullYear()&&d.getMonth()===T0.getMonth()})}return L}
const bTLBar=()=>`<div class="bch-tl" role="tablist" aria-label="Timeline">${BTL.map(([k,n])=>`<button type="button" role="tab" data-btl="${k}" aria-selected="${k===bTL()}">${n}</button>`).join("")}</div>`;

/* v1737: "Week" always means one week, Sunday to Saturday, one point per day - in every view (and in the mockup) */
const bSunday=d=>bAddD(d,-d.getDay());
function bDayStat(d){const b=B(),a=ymd(d),M=a.slice(0,7),act=b.items.filter(i=>!i.paused&&!i.muted&&bActiveMonth(i,M)),f=12/365,inc=act.filter(i=>i.kind==="inc").reduce((s,i)=>s+bMo(i),0)*f,fix=act.filter(i=>i.kind!=="inc").reduce((s,i)=>s+bMo(i),0)*f,sp=bSpendBetween(a,a);return {inc,exp:fix+sp,sp}}
function bWeekDays(off){const s0=bAddD(bSunday(bDate(today())),7*(off||0)),L=[];for(let i=0;i<7;i++){const d=bAddD(s0,i),S=bDayStat(d);L.push({d,...S,lab:bFmtD(d,{weekday:"short"})+" "+d.getDate(),title:bFmtD(d,{weekday:"long",month:"long",day:"numeric"}),now:ymd(d)===today()})}return L}
const bWeekTitle=off=>{const s0=bAddD(bSunday(bDate(today())),7*(off||0));return `${bFmtD(s0,{month:"short",day:"numeric"})} – ${bFmtD(bAddD(s0,6),{month:"short",day:"numeric"})}`};

/* v1738: the Income & expenses panel shows the point picked on the graph.
   Week -> one day, Month -> one month, Year -> one year. Default: today / this month / this year. */
let bSelK=null,bSelF=0,bSelT=0;
const bSelUnit=()=>({W:"D",M:"M",Y:"Y"})[bTL()]||"M";
const bSelDef=()=>{const t=today(),u=bSelUnit();return u==="D"?t:u==="M"?t.slice(0,7):t.slice(0,4)};
const bSelKey=()=>{const u=bSelUnit(),k=bSelK,L=u==="D"?10:u==="M"?7:4;return k&&k.length===L?k:bSelDef()};
const bKeyOf=(d,u)=>{const a=ymd(d);return u==="D"?a:u==="M"?a.slice(0,7):a.slice(0,4)};
function bStatsFor(k,u){const b=B(),Ms=u==="Y"?Array.from({length:12},(_,m)=>k+"-"+String(m+1).padStart(2,"0")):[k.slice(0,7)],f=u==="D"?12/365:1,a=u==="D"?k:u==="M"?k+"-01":k+"-01-01",z=u==="D"?k:u==="M"?k+"-31":k+"-12-31";
  const amt=i=>Ms.filter(M=>bActiveMonth(i,M)).length*bMo(i)*f,act=b.items.filter(i=>!i.paused&&!i.muted&&amt(i)>0),sum=q=>act.filter(i=>i.kind===q).reduce((s,i)=>s+amt(i),0);
  const sp=b.spends.filter(x=>(x.d||"")>=a&&(x.d||"")<=z),spent=sp.reduce((s,x)=>s+bSpAmt(x),0),byCat={},fixCat={},spCat={};
  act.filter(i=>i.kind!=="inc").forEach(i=>{const c=bItCat(i),v=amt(i);fixCat[c]=(fixCat[c]||0)+v;byCat[c]=(byCat[c]||0)+v});
  sp.forEach(x=>{const c=bCat(x.cat)?x.cat:"Other";spCat[c]=(spCat[c]||0)+bSpAmt(x);const g=x.sg||c;byCat[g]=(byCat[g]||0)+bSpAmt(x)});
  const inc=sum("inc"),subs=sum("sub"),bills=sum("bill"),F=f*Ms.length,paused=b.items.filter(i=>i.paused&&i.kind==="sub").reduce((s,i)=>s+bMo(i)*F,0),MU=b.items.filter(i=>i.muted&&!i.paused&&i.kind!=="inc"),muted=MU.reduce((s,i)=>s+bMo(i)*F,0);
  return {inc,subs,bills,spent,left:inc-subs-bills-spent,byCat,fixCat,spCat,sp,paused,muted,mutedN:MU.length}}
function bSelWhen(){const k=bSelKey(),u=bSelUnit(),t=today();
  if(u==="D"){const [a,z]=bWeekOf(k),n=a<=t&&t<=z;return {txt:bWeekLbl(a,z,true),now:n,ph:n?"this week":"that week",tag:"This week"}}
  if(u==="M"){const d=new Date(+k.slice(0,4),+k.slice(5)-1,1);return {txt:bFmtD(d,{month:"long",year:"numeric"}),now:k===t.slice(0,7),ph:k===t.slice(0,7)?"this month":"that month",tag:"This month"}}
  return {txt:k,now:k===t.slice(0,4),ph:k===t.slice(0,4)?"this year":"that year",tag:"This year"}}
function bSelWrap(fn,S,after){try{return bSelWrap0(fn,S,after)}catch(e){console.error(e);bSelF=0;return fn(S)}}
function bSelWrap0(fn,S,after){const u=bSelUnit(),W=bSelWhen(),k=bSelKey(),t=today();bSelF=bRateOn()?BRATE[bRate()][1]:u==="Y"?12:1;let h;try{h=fn(u==="D"?bStatsFor(k.slice(0,7),"M"):bStatsFor(k,u))}finally{bSelF=0}
  h=h.replace(/this month/g,W.ph);
  const head=`<div class="bsel-when" aria-live="polite"><b>${esc(W.txt)}</b>${W.now?`<span>${W.tag}</span>`:""}</div>`;
  h=bPaidMark(h);const m=h.match(after);return m?h.replace(after,m[0]+head):head+h}
function bCombined(S){return bSelWrap(bCombined0,S,/<div class="bstrip bmock-strip">[\s\S]*?Income &amp; expenses<\/b>[\s\S]*?<\/button><\/div>/)}
function bPhoneSel(S){return bSelWrap(bPhone,S,/^<div class="panel bpan bpx[^"]*">/)}
function bSelRe(){const p=document.querySelector("#view .panel.bco.bstrip-p")||document.querySelector("#view .panel.bpx");if(!p)return;const ph=p.classList.contains("bpx");const t=document.createElement("div");t.innerHTML=ph?bPhoneSel(bStats()):bCombined(bStats());const n=t.firstElementChild;if(!n)return;n.classList.add("bsel-in");const y=scrollY;p.replaceWith(n);if(Math.abs(scrollY-y)>1)scrollTo(0,y)}
function bSelPick(w,i){if(!bSelDown)return;try{const K=JSON.parse(w.dataset.keys||"null");if(!K||!K[i]||K[i]===bSelKey())return;bSelK=K[i];clearTimeout(bSelT);bSelT=setTimeout(function go(){if(bGrT.n>0){bSelT=setTimeout(go,60);return}bGrHold(bSelRe)},120)}catch(_){}}
/* v2068: the graph stays put when a point or Week / Month / Year is picked, though the calendar and donut above it change height */
function bGrHold(fn){const q="#view .panel.bchart",v=document.getElementById("view"),n=document.querySelector(q),y0=n?n.getBoundingClientRect().top:0;fn();if(v&&n)bPerHold(v,y0,q)}
/* after any graph draws: put its marker on the picked period */
function bSelMark(){document.querySelectorAll("#view .panel.bchart [data-keys]").forEach(w=>{try{const K=JSON.parse(w.dataset.keys),i=K.indexOf(bSelKey());if(i<0)return;w.__i=-1;(w.classList.contains("btr-wrap")?btrShow:w.classList.contains("bch-wrap")?bchShow:bxShow)(w,i)}catch(_){}})}
let bSelDown=false;window.addEventListener("pointerdown",e=>{if(e.target.closest&&e.target.closest("#view .panel.bchart .bch-body"))bSelDown=true},true);["pointerup","pointercancel"].forEach(t=>document.addEventListener(t,()=>setTimeout(()=>{bSelDown=false},0)));

/* v1739: a "paid" check on every income and expense item, for the day / month / year picked on the graph.
   Uses the same check-offs as the budget calendar (b.paid["id|date"]), one per due date in that period.
   An item with no due dates in the period (no start date, custom repeat) gets one check for the whole period. */
function bSelRange(){const k=bSelKey(),u=bSelUnit();return u==="D"?bWeekOf(k):u==="M"?[k+"-01",k+"-31"]:[k+"-01-01",k+"-12-31"]}
/* v2059: Week in the graph = the whole week of the picked day, Sunday to Saturday (was: that one day) */
function bWeekOf(k){const s0=bSunday(bDate(k));return [ymd(s0),ymd(bAddD(s0,6))]}
function bWeekLbl(a,z,yr){const A=bDate(a),Z=bDate(z);return `${bFmtD(A,{month:"short",day:"numeric"})} \u2013 ${bFmtD(Z,A.getMonth()===Z.getMonth()?{day:"numeric"}:{month:"short",day:"numeric"})}${yr?", "+Z.getFullYear():""}`}
/* v1741: a check-off covers the item's own billing period around the picked point: a monthly bill checked on any day of the month counts for that month, a yearly one for that year */
function bCycRange(it,ds){const d=bDate(ds),y=d.getFullYear(),m=d.getMonth(),c=it.cyc==="cus"?(it.cp||"mo"):it.cyc,ym=(Y,M)=>ymd(new Date(Y,M,1)),end=(Y,M)=>ymd(new Date(Y,M+1,0));
  if(c==="wk"){const s=bSunday(d);return [ymd(s),ymd(bAddD(s,6)),"W"+ymd(s)]}
  if(c==="bw"){const s=bSunday(d);return [ymd(bAddD(s,-7)),ymd(bAddD(s,13)),"B"+ymd(s)]}
  if(c==="qtr"){const q=Math.floor(m/3)*3;return [ym(y,q),end(y,q+2),"Q"+y+"-"+(q/3+1)]}
  if(c==="yr")return [ym(y,0),end(y,11),"Y"+y];
  return [ym(y,m),end(y,m),"M"+ymd(d).slice(0,7)]}
function bPPKeys(it){let [a,z]=bSelRange();const C=bCycRange(it,a);if(C[0]<a)a=C[0];if(C[1]>z)z=C[1];let L=[];try{L=bOcc(it,a,z)}catch(_){}
  if(it.cyc==="bw"&&bSelUnit()==="D"&&L.length>1){const k=bSelKey();L=[L.filter(d=>d<=k).pop()||L[0]]}
  if(L.length)return L.map(d=>it.id+"|"+d);
  /* no due dates known (no start date): one check per billing period of the item inside the picked range */
  const K=[];let cur=a;for(let n=0;n<60&&cur<=z;n++){const R=bCycRange(it,cur);K.push(it.id+"|P:"+R[2]);cur=ymd(bAddD(bDate(R[1]),1))}return K}
function bPPState(it){const b=B(),K=bPPKeys(it),n=K.filter(k=>b.paid&&b.paid[k]).length;return {n,of:K.length}}
function bPaidMark(h){try{h=bPaidMark0(h)}catch(e){console.error(e)}try{return bMockMark(h)}catch(e){console.error(e);return h}}
function bPaidMark0(h){/* v1775: the mockup has no check-offs - no checks, no date bubbles */if(!bMockLive()){h=bPaidMark1(h)}h=bCalcMark(h);h=bGroupDot(h);h=h.replace(/<!--bpck-->(<span class="bpaid[\s\S]*?<\/svg><\/span>)([\s\S]*?)(<b(?:\s[^>]*)?>)/g,(all,ck,mid,b)=>mid+b+ck);/* v1790: the paid check takes its group's colour */h=h.replace(/(<button type="button" class="(?:bco-r|bi-card|bl-row|bpx-r)[^"]*"[^>]*?data-bedit="[^"]+"[^>]*>)([\s\S]*?)(<\/button>)/g,(all,o,mid,c)=>{const m=mid.match(/--gcc:([^;"]+)/);if(!m)return all;return o+mid.replace(/<span class="bpaid/,`<span style="--pck:${m[1]}" class="bpaid`)+c});return h}
function bPaidMark1(h){try{h=bPLabel(h)}catch(e){console.error(e)}if(!BCHK)return h;const b=B();return h.replace(/<button type="button" class="(bco-r|bi-card|bl-row|bpx-r)([^"]*)"([^>]*?)data-bedit="([^"]+)"([^>]*)>/g,(all,c1,c2,mid,id,rest)=>{const it=b.items.find(i=>String(i.id)===id);if(!it)return all;const st=bPPState(it),on=st.n>=st.of,part=st.n>0&&!on,inc=it.kind==="inc",lab=on?(inc?"Received. Tap to undo":"Paid. Tap to undo"):part?`${st.n} of ${st.of} ${inc?"received":"paid"}. Tap to check off the rest`:(inc?"Mark as received":"Mark as paid");
  return `<button type="button" class="${c1}${c2}${on?" is-paid":""}"${mid}data-bedit="${id}"${rest}><!--bpck--><span class="bpaid${on?" on":part?" part":""}" role="checkbox" tabindex="0" aria-checked="${on?"true":part?"mixed":"false"}" data-bpp="${id}" aria-label="${esc(lab)}" title="${esc(lab)}"><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`})}
/* v1740: tapping the check writes the same check-offs as the calendar (every due date of that item in the picked period) */
function bPaidToggle(id){const b=B(),it=b.items.find(i=>String(i.id)===String(id));if(!it)return;b.paid=b.paid||{};const K=bPPKeys(it),all=K.every(k=>b.paid[k]);K.forEach(k=>{if(all)delete b.paid[k];else if(!b.paid[k])b.paid[k]=Date.now()});try{save()}catch(_){}bSelRe()}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-bpp]");if(!t)return;e.preventDefault();e.stopImmediatePropagation();bPaidToggle(t.dataset.bpp)},true);
["pointerdown","mousedown","touchstart"].forEach(ev=>document.addEventListener(ev,e=>{if(e.target.closest&&e.target.closest("[data-bpp]"))e.stopPropagation()},true));
document.addEventListener("keydown",e=>{if((e.key===" "||e.key==="Enter")&&e.target.dataset&&e.target.dataset.bpp){e.preventDefault();e.stopImmediatePropagation();bPaidToggle(e.target.dataset.bpp)}},true);

/* v1742: every item shows its own amount and how often it's paid (Rent $1,200 Monthly), never converted to the graph's day / year */
const bCycF=it=>{const c=(BCYC.find(x=>x[0]===it.cyc)||[0,0,1])[2];return it.cyc==="cus"?((+it.cn||1)*({wk:52/12,mo:1,yr:1/12}[it.cp||"mo"]||1)):c};
function bPXi(it,v){if(bSelF&&bRateOn())return v*BRATE[bRate()][1];return bSelF?v/(bCycF(it)||1):bPX(v)}
function bPerLblI(it){if(!bSelF)return bPerLbl();try{const nx=it.paused?null:(()=>{/* v1768: next due that is not paid yet */const P=B().paid||{},T=today(),x=bDate(T);x.setDate(x.getDate()+800);let L=[];try{L=bOcc(it,T,ymd(x))}catch(_){}return L.find(d=>!BCHK||!P[it.id+"|"+d])||null})();if(nx){const f=bPerLblI0(it);return `${f} · next ${bFmtD(bDate(nx),{month:"short",day:"numeric"})}`}}catch(_){}return bPerLblI0(it)}
function bPerLblI0(it){if(bRateOn()){const own=bPerLblI00(it);return BRATE[bRate()][0]===own?own:`${BRATE[bRate()][0]} (${own.toLowerCase()})`}return bPerLblI00(it)}
function bPerLblI00(it){if(it.cyc==="cus"){const n=+it.cn||1;return `${n}× a ${({wk:"week",mo:"month",yr:"year"})[it.cp||"mo"]}`}return (BCYC.find(x=>x[0]===it.cyc)||[0,"Monthly"])[1]}

/* v1743: a label under each item saying WHICH payment the check is about, and where it stands:
   "December · paid", "December · due Dec 22", "December · overdue since Dec 1", plus "January paid ahead" or "November still open" */
const bFmtS=ds=>bFmtD(bDate(ds),{month:"short",day:"numeric"});
function bCycName(it,C){const c=it.cyc==="cus"?(it.cp||"mo"):it.cyc,d=bDate(C[0]);if(c==="yr")return String(d.getFullYear());if(c==="qtr")return bFmtD(d,{month:"short"})+"–"+bFmtD(bDate(C[1]),{month:"short"});if(c==="wk"||c==="bw")return "Week of "+bFmtS(C[0]);return bFmtD(d,{month:"long"})}
function bCycKeys(it,C){let L=[];try{L=bOcc(it,C[0],C[1])}catch(_){}if(it.cyc==="bw"&&L.length>1)L=[L[0]];return L.length?L.map(d=>it.id+"|"+d):[it.id+"|P:"+C[2]]}
function bPPInfo(it){const P=B().paid||{},T=today(),K=bPPKeys(it),n=K.filter(k=>P[k]).length,inc=it.kind==="inc",PD=inc?"received":"paid";
  if(it.paused||it.cyc==="none")return null;
  /* v2035: anything with a frequency always shows its due date - weekly and biweekly too, income and expenses alike. v2037: no date given = the 1st of the month (the next one, or the 1st of the month you're looking at) */
  if(!it.start){const [a,z]=bSelRange(),now=a<=T&&T<=z;let d=now?T.slice(0,8)+"01":a.slice(0,8)+"01";if(now&&d<T)d=bAddM(d,1);return {t:bFmtD(bDate(d),{month:"long",day:"numeric"}),c:"next",d,x:[]}}
  if(it.cyc==="cus"&&!BCHK){const n=Math.max(1,+it.cn||1),p=it.cp||"wk",s0=bDate(it.start);let d=it.start;if(d<T){if(n===1&&p!=="wk"){for(let k=1;k<600&&d<T;k++)d=bAddM(it.start,k*(p==="yr"?12:1))}else{const st=({wk:7,mo:30.4375,yr:365.25}[p]||7)/n,k=Math.ceil((bDate(T)-s0)/864e5/st-1e-9);d=ymd(bAddD(s0,Math.round(k*st)))}}return {t:(n>1&&d!==it.start?"~":"")+bFmtD(bDate(d),{month:"long",day:"numeric"}),c:"next",d,x:[]}}
  if(!BCHK&&K.length>1){const [a,z]=bSelRange(),f=a<=T&&T<=z?T:a,x=bDate(f);x.setDate(x.getDate()+400);let d=null;try{d=bOcc(it,f,ymd(x))[0]||null}catch(_){}return d?{t:bFmtD(bDate(d),{month:"long",day:"numeric"}),c:"next",d,x:[]}:null}
  if(K.length>1){const u=bSelUnit(),k=bSelKey(),pn=u==="Y"?k:u==="M"?bFmtD(bDate(k+"-01"),{month:"long"}):"";return {t:`${pn?pn+" · ":""}${n} of ${K.length} ${PD}`,c:n===K.length?"ok":n?"part":"open",x:[]}}
  /* v1768: just dates, oldest on the left. Red = the period before last (unpaid), orange = last period (unpaid), yellow = this period (unpaid),
     green = the next one coming up (shown once this period is paid). Paid periods disappear */
  const st=it.from||it.start||"",[a]=bSelRange(),C0=bCycRange(it,a),step=(C,d)=>bCycRange(it,ymd(bAddD(bDate(d>0?C[1]:C[0]),d))),
    occ=C=>{let L=[];try{L=bOcc(it,C[0],C[1])}catch(_){}if(it.cyc==="bw"&&L.length>1)L=[L[0]];return L},
    lab=(C,L)=>L.length?bFmtD(bDate(L[0]),{month:"long",day:"numeric"}):bCycName(it,C),dd=(C,L)=>L.length?L[0]:"",
    isPaid=(C,L)=>L.length?L.every(d=>P[it.id+"|"+d]):!!P[it.id+"|P:"+C[2]],started=(C,L)=>!st||(L.length?L[0]>=st:C[1]>=st);
  const out=[],C1=step(C0,-1),C2=step(C1,-1),L0=occ(C0),L1=occ(C1),L2=occ(C2),past=(C,L)=>L.length?L[L.length-1]<T:C[1]<T;
  /* v1953: no check circles = nothing is "unpaid": just the date in the period you're looking at, or the next one once this period's has passed */
  if(!BCHK){let C=C0,L=L0;if(C0[0]<=T&&T<=C0[1])for(let k=0;k<24&&(!L.length||past(C,L));k++){C=step(C,1);L=occ(C)}return {t:lab(C,L),c:"next",d:dd(C,L),x:[]}}
  if(L2.length&&started(C2,L2)&&past(C2,L2)&&!isPaid(C2,L2))out.push({t:lab(C2,L2),c:"red",d:dd(C2,L2)});
  if(L1.length&&started(C1,L1)&&past(C1,L1)&&!isPaid(C1,L1))out.push({t:lab(C1,L1),c:"late",d:dd(C1,L1)});
  if(!isPaid(C0,L0))out.push({t:lab(C0,L0),c:"cur",d:dd(C0,L0)});
  else{let C=C0;for(let k=0;k<24;k++){C=step(C,1);const L=occ(C);if(!isPaid(C,L)){out.push({t:lab(C,L),c:"next",d:dd(C,L)});break}}}
  if(!out.length)return null;return {t:out[0].t,c:out[0].c,d:out[0].d,x:out.slice(1)}}
function bPLabel(h){const b=B();return h.replace(/(<button type="button" class="(?:bco-r|bi-card|bl-row|bpx-r)[^"]*"[^>]*?data-bedit="([^"]+)"[^>]*>)([\s\S]*?<\/b>)/g,(all,open,id,body)=>{const it=b.items.find(i=>String(i.id)===id);if(!it)return all;const I=bPPInfo(it);if(!I)return all;
  const em=x=>x.win?`<em class="bpl-${x.c}" role="button" tabindex="0" data-bcalc="${id}" title="Change how many payments">${esc(x.t)}</em>`:`<em class="bpl-${x.c}"${x.d?` role="button" tabindex="0" data-bpgo="${x.d}" title="Go to ${esc(x.t)}"`:""}>${esc(x.t)}</em>`;return open+body+`<span class="bpl">${em(I)}${(I.x||[]).map(em).join("")}</span>`})}

/* v1760: items that exist in BOTH the real budget and the mockup are one item: change it (name, amount, how often, paused, excluded...) in either and the other
   follows; delete it in either and it's gone from both. Groups stay separate per world, so an item's group (and its place in the list) is NOT shared.
   "Remove from mockup" (mockup only) takes it out of the mockup alone. Items that exist in only one of them are only there. */
var bShareSkip=new Set(),bShareLast=null;
function bShareSync(){try{const R=data.budget,M=data.budgetMock;if(!R||!M||!Array.isArray(R.items)||!Array.isArray(M.items))return;const mk=bMockLive(),A=mk?M:R,O=mk?R:M,key=mk?"m":"r",ids=new Set(A.items.map(i=>i.id));
  if(bShareLast&&bShareLast.k===key)bShareLast.ids.forEach(id=>{if(!ids.has(id)&&!bShareSkip.has(id))O.items=O.items.filter(i=>i.id!==id)});
  bShareSkip.clear();const OM=new Map(O.items.map(i=>[i.id,i]));
  A.items.forEach(a=>{const o=OM.get(a.id);if(!o)return;const keep={cat:o.cat,grp:o.grp,ord:o.ord},nx=JSON.parse(JSON.stringify(a));["cat","grp","ord"].forEach(k=>{if(keep[k]===undefined)delete nx[k];else nx[k]=keep[k]});if(JSON.stringify(nx)===JSON.stringify(o))return;Object.keys(o).forEach(k=>delete o[k]);Object.assign(o,nx)});
  bShareLast={k:key,ids}}catch(e){console.error(e)}}
if(typeof save==="function"&&!save.__share){const s0=save;save=function(){bShareSync();return s0.apply(this,arguments)};save.__share=1}

/* v1761: in Mockup, every item has a purple "remove from mockup" button right on it. It takes the item out of the mockup only; the real budget keeps it */
const BMOCKX=`<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6M10 3v6L4.8 18a2 2 0 0 0 1.7 3h11a2 2 0 0 0 1.7-3L14 9V3"/><path d="M9.5 14.5l5 5M14.5 14.5l-5 5" stroke-width="2"/></svg>`;
function bMockMark(h){if(!bMockLive())return h;const b=B();return h.replace(/<button type="button" class="(?:bco-r|bi-card|bl-row|bpx-r)[^"]*"[^>]*?data-bedit="([^"]+)"[^>]*>/g,(open,id)=>{const it=b.items.find(i=>String(i.id)===id);if(!it)return open;
  return open+`<!--bmx:${id}-->`}).replace(/<!--bmx:([^>]+?)-->([\s\S]*?)(<span class="bi-x[^"]*"[^>]*data-bxt="\1")/g,(all,id,mid,x)=>mid+bMockXBtn(id)+x).replace(/<!--bmx:([^>]+?)-->/g,(all,id)=>bMockXBtn(id))}
const bMockXBtn=id=>`<span class="bmock-x" role="button" tabindex="0" data-bmockx="${id}" aria-label="Remove from mockup" title="Remove from mockup (your real budget keeps it)">${BMOCKX}</span>`;
function bMockRemove(id){const b=B(),i=b.items.findIndex(x=>String(x.id)===String(id));if(i<0||!bMockLive())return;const it=b.items[i];bShareSkip.add(it.id);b.items.splice(i,1);bUndoStack.push({it,i});save();try{render()}catch(_){}bUndoShow()}
/* v1763: removing from the mockup can be undone. One bar at the bottom with Undo and a 10-second countdown; each new removal restarts it.
   Remove 10 fast, tap Undo 10 times: they come back newest first */
const bUndoStack=[];let bUndoT=0,bUndoLeft=0;
function bUndoShow(){let el=document.getElementById("bUndo");if(!el){el=document.createElement("div");el.id="bUndo";el.setAttribute("role","status");el.innerHTML='<span class="bu-t"></span><button type="button" class="bu-b">Undo <span class="bu-n"></span></button><button type="button" class="bu-x" aria-label="Dismiss">\u00d7</button>';document.body.appendChild(el);
    el.querySelector(".bu-b").addEventListener("click",e=>{e.preventDefault();e.stopPropagation();bUndoOne()});el.querySelector(".bu-x").addEventListener("click",e=>{e.preventDefault();e.stopPropagation();bUndoClear()})}
  if(!bUndoStack.length){bUndoClear();return}const top=bUndoStack[bUndoStack.length-1].it,n=bUndoStack.length;el.querySelector(".bu-t").textContent=n>1?`${n} items removed from the mockup`:`${bTitle(top)} removed from the mockup`;
  bUndoLeft=10;el.querySelector(".bu-n").textContent=bUndoLeft;el.classList.add("on");el.classList.remove("bump");void el.offsetWidth;el.classList.add("bump");clearInterval(bUndoT);
  bUndoT=setInterval(()=>{bUndoLeft--;const c=el.querySelector(".bu-n");if(c)c.textContent=bUndoLeft;if(bUndoLeft<=0)bUndoClear()},1000)}
function bUndoOne(){const u=bUndoStack.pop();if(!u)return bUndoClear();const M=data.budgetMock;if(M&&Array.isArray(M.items)&&!M.items.some(x=>x.id===u.it.id))M.items.splice(Math.min(u.i,M.items.length),0,u.it);save();try{render()}catch(_){}try{sfx("blip")}catch(_){}
  if(bUndoStack.length)bUndoShow();else{const el=document.getElementById("bUndo");if(el){el.querySelector(".bu-t").textContent=bTitle(u.it)+" is back in the mockup";el.querySelector(".bu-b").hidden=true;clearInterval(bUndoT);setTimeout(()=>{bUndoClear();const b2=el.querySelector(".bu-b");if(b2)b2.hidden=false},1400)}}}
function bUndoClear(){clearInterval(bUndoT);bUndoStack.length=0;const el=document.getElementById("bUndo");if(el){el.classList.remove("on");const b2=el.querySelector(".bu-b");if(b2)b2.hidden=false}}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-bmockx]");if(!t)return;e.preventDefault();e.stopImmediatePropagation();bMockRemove(t.dataset.bmockx)},true);
["pointerdown","mousedown","touchstart"].forEach(ev=>document.addEventListener(ev,e=>{if(e.target.closest&&e.target.closest("[data-bmockx]"))e.stopPropagation()},true));
document.addEventListener("keydown",e=>{if((e.key===" "||e.key==="Enter")&&e.target.dataset&&e.target.dataset.bmockx){e.preventDefault();e.stopImmediatePropagation();bMockRemove(e.target.dataset.bmockx)}},true);

/* v1762: drag a group to reorder it. Press and hold its title for a moment, then drag up or down (or across, in cards). Works in list, rows and cards */
let bGD=null;
function bGrpNodes(sec){return [...sec.querySelectorAll("[data-bkcat]")].filter(n=>n.closest(".bco-sec")===sec)}
function bGrpRect(n){let r=n.getBoundingClientRect(),L=r.left,T=r.top,R=r.right,Bt=r.bottom;if(n.classList.contains("bco-c")){for(let x=n.nextElementSibling;x&&!x.matches("[data-bkcat]");x=x.nextElementSibling){const q=x.getBoundingClientRect();if(!q.height)continue;L=Math.min(L,q.left);R=Math.max(R,q.right);Bt=Math.max(Bt,q.bottom)}}return {left:L,top:T,right:R,bottom:Bt,width:R-L,height:Bt-T}}
function bGDStart(n,x,y){const sec=n.closest(".bco-sec");if(!sec)return;const nodes=bGrpNodes(sec);if(nodes.length<2)return;bGD={n,sec,nodes,cat:n.dataset.bkcat,x0:x,y0:y,tgt:null};document.body.classList.add("bdragging");n.classList.add("bgd-src");
  let o=document.getElementById("bgd-line");if(!o){o=document.createElement("div");o.id="bgd-line";o.style.setProperty("margin","0","important");document.body.appendChild(o)}
  let g=document.getElementById("bgd-ol");if(!g){g=document.createElement("div");g.id="bgd-ol";g.style.setProperty("margin","0","important");document.body.appendChild(g)}
  const r=bGrpRect(n),C=(getComputedStyle(n).getPropertyValue("--cc")||"").trim()||"#5b8cff";Object.assign(g.style,{left:r.left+"px",top:r.top+"px",width:r.width+"px",height:r.height+"px",boxShadow:`0 0 0 2px ${C}, 0 0 26px color-mix(in srgb, ${C} 60%, transparent)`});g.classList.add("on");try{navigator.vibrate&&navigator.vibrate(12)}catch(_){}}
function bGDMove(x,y){const d=bGD;if(!d)return;const g=document.getElementById("bgd-ol"),r0=bGrpRect(d.n);g.style.transform=`translate(${x-d.x0}px,${y-d.y0}px)`;
  const grid=d.nodes.some(n=>n.classList.contains("bk-cat"))&&d.nodes.length>1&&Math.abs(d.nodes[0].getBoundingClientRect().top-d.nodes[1].getBoundingClientRect().top)<4;let best=null;
  d.nodes.forEach((n,i)=>{const r=bGrpRect(n);const mid=grid?(r.left+r.right)/2:(r.top+r.bottom)/2,pos=grid?x:y;const inRow=grid?(y>=r.top-20&&y<=r.bottom+20):true;if(!inRow)return;const dist=Math.abs(pos-mid);if(!best||dist<best.dist)best={n,i,dist,after:pos>mid,r}});
  const L=document.getElementById("bgd-line");if(!best){L.classList.remove("on");d.tgt=null;return}d.tgt={i:best.i,after:best.after};const r=best.r;
  if(grid)Object.assign(L.style,{left:((best.after?r.right:r.left)-2)+"px",top:r.top+"px",width:"4px",height:r.height+"px"});else Object.assign(L.style,{left:r.left+"px",top:((best.after?r.bottom:r.top)-2)+"px",width:r.width+"px",height:"4px"});L.classList.add("on")}
function bGDEnd(drop){const d=bGD;if(!d)return;bGD=null;document.body.classList.remove("bdragging");d.n.classList.remove("bgd-src");["bgd-line","bgd-ol"].forEach(id=>{const e=document.getElementById(id);if(e){e.classList.remove("on");e.style.transform=""}});
  if(!drop||!d.tgt)return;const names=d.nodes.map(n=>n.dataset.bkcat),from=names.indexOf(d.cat);let to=d.tgt.i+(d.tgt.after?1:0);if(from<to)to--;if(to===from)return;names.splice(from,1);names.splice(to,0,d.cat);
  const b=B(),C=b.cats,set=new Set(names),pos=C.map((c,i)=>set.has(c.n)?i:-1).filter(i=>i>=0),moved=names.map(n=>C.find(c=>c.n===n));pos.forEach((p,k)=>{C[p]=moved[k]});
  bGDJust=Date.now();save();try{render()}catch(_){}try{sfx("blip")}catch(_){}toast(d.cat+" moved")}
let bGDJust=0,bGDT=0,bGDP=null;
document.addEventListener("pointerdown",e=>{if(bGD||!e.isPrimary||(e.button&&e.button!==0))return;const n=e.target.closest&&e.target.closest(".bco [data-bkcat]");if(!n||e.target.closest("[data-bid],[data-bnew],[data-bnewgrp],[data-bdg],input,select,.bco-plus,.bk-add,.bl-add,[data-bmockx],[data-bpp]"))return;
  bGDP={n,x:e.clientX,y:e.clientY};clearTimeout(bGDT);bGDT=setTimeout(()=>{if(bGDP){bGDStart(bGDP.n,bGDP.x,bGDP.y);bGDP=null}},380)},true);
document.addEventListener("pointermove",e=>{if(bGD){e.preventDefault();bGDMove(e.clientX,e.clientY);return}if(bGDP&&Math.hypot(e.clientX-bGDP.x,e.clientY-bGDP.y)>8){clearTimeout(bGDT);bGDP=null}},{capture:true,passive:false});
["pointerup","pointercancel"].forEach(t=>document.addEventListener(t,e=>{clearTimeout(bGDT);bGDP=null;if(bGD){bGDEnd(t==="pointerup");e.preventDefault();e.stopPropagation()}},true));
document.addEventListener("click",e=>{if(Date.now()-bGDJust<400){e.preventDefault();e.stopImmediatePropagation()}},true);
document.addEventListener("touchmove",e=>{if(bGD)e.preventDefault()},{passive:false,capture:true});

/* v1767: a new group can be fetched from the other world (mockup <-> real). The two copies are then linked (.lid) and share their
   name, colour and limit: rename or recolour one and the other follows. Only income groups show under income, only expense groups under expenses */
function bOtherWorld(){return bMockLive()?data.budget:data.budgetMock}
function bFetchHTML(v){const O=bOtherWorld(),b=B();if(!O||!Array.isArray(O.cats))return "";const inc=!!v.inc,L=O.cats.filter(c=>!!c.inc===inc&&!b.cats.some(x=>(c.lid&&x.lid===c.lid)||x.n===c.n));if(!L.length)return "";
  return `<div class="tp-lab">${bMockLive()?"From your real budget":"From your mockup"}<div class="bsh-sug">${L.map(c=>`<button type="button" data-befetch="${esc(c.n)}" style="--cc:${esc(c.c||"#7c8cff")}"><i></i>${esc(c.n)}</button>`).join("")}</div></div>`}
function bFetchGroup(n){const O=bOtherWorld(),b=B();if(!O)return;const src=(O.cats||[]).find(c=>c.n===n);if(!src||!bEdit)return;if(!src.lid)src.lid="g"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  if(b.cats.some(x=>x.lid===src.lid||x.n===src.n))return toast(n+" already exists here");const cp={n:src.n,c:src.c,lim:src.lim||0,inc:!!src.inc,own:true,mine:1,lid:src.lid};if(src.groups&&src.groups.length)cp.groups=src.groups.slice();
  b.cats.push(cp);bEdit=null;bSheet();save();try{render()}catch(_){}toast(n+" added · linked with your "+(bMockLive()?"real budget":"mockup"))}
/* keep linked groups the same in both worlds (runs with every save, from the world you're in) */
function bShareCats(){try{const R=data.budget,M=data.budgetMock;if(!R||!M||!Array.isArray(R.cats)||!Array.isArray(M.cats))return;const mk=bMockLive(),A=mk?M:R,O=mk?R:M;
  A.cats.forEach(a=>{if(!a.lid)return;const o=O.cats.find(x=>x.lid===a.lid);if(!o)return;if(o.n!==a.n&&!O.cats.some(x=>x!==o&&x.n===a.n)){const old=o.n;O.items.forEach(i=>{if(i.cat===old&&!!(i.kind==="inc")===!!o.inc)i.cat=a.n});if(!o.k)o.k=old;o.n=a.n}o.c=a.c;o.lim=a.lim||0})}catch(e){console.error(e)}}
if(typeof save==="function"&&!save.__shareCats){const s1=save;save=function(){bShareCats();return s1.apply(this,arguments)};save.__shareCats=1}

/* v1769: tap a date bubble (e.g. November 7) to jump there: the graph switches to that Sunday-Saturday week with the day picked, and the panel shows it */
function bGoDay(ds){if(!/^\d{4}-\d{2}-\d{2}$/.test(ds||""))return;bLSset("aot-bch-tl","W");bxOff=Math.round((bSunday(bDate(ds))-bSunday(bDate(today())))/(7*864e5));bSelK=ds;try{bChartRe()}catch(_){}bSelRe();setTimeout(()=>{try{bSelMark()}catch(_){}},60)}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-bpgo]");if(!t)return;e.preventDefault();e.stopImmediatePropagation();bGoDay(t.dataset.bpgo)},true);
["pointerdown","mousedown","touchstart"].forEach(ev=>document.addEventListener(ev,e=>{if(e.target.closest&&e.target.closest("[data-bpgo]"))e.stopPropagation()},true));
document.addEventListener("keydown",e=>{if((e.key===" "||e.key==="Enter")&&e.target.dataset&&e.target.dataset.bpgo){e.preventDefault();e.stopImmediatePropagation();bGoDay(e.target.dataset.bpgo)}},true);

/* v1770: show every income and expense at one rate - weekly, biweekly, monthly or yearly - or "As set" (each item at its own frequency) */
const BRATE={as:["As set",1,"/mo"],wk:["Weekly",12/52,"/wk"],bw:["Biweekly",12/26,"/2 wk"],mo:["Monthly",1,"/mo"],yr:["Yearly",12,"/yr"]};
/* v2059: no tab of its own any more (was: As set / Weekly / Biweekly / Monthly / Yearly) - the graph's Week / Month / Year decides */
const bRate=()=>({D:"wk",M:"mo",Y:"yr"})[bSelUnit()]||"mo",bRateOn=()=>true;

function bPhoneAmt(v){if(!bSelF)return bPX(v);if(!bRateOn())return v;return v*(bSelUnit()==="Y"?1/12:1)*BRATE[bRate()][1]}

/* v1771: like passions, each item gets a small dot on its top-left corner in its group's colour */
function bGroupDot(h){const b=B();return h.replace(/(<button type="button" class="(?:bco-r|bi-card|bl-row|bpx-r)[^"]*"[^>]*?data-bedit="([^"]+)"[^>]*>)/g,(all,open,id)=>{const it=b.items.find(i=>String(i.id)===id);if(!it)return all;const c=bCat(bItCat(it));const col=c&&/^#[0-9a-f]{3,8}$/i.test(c.c||"")?c.c:"";return col?open+`<span class="bgdot" style="--gcc:${col}" aria-hidden="true"></span>`:all})}

/* v1772: each Income / Expenses section can total what's planned (default) or only what's checked off for the picked period */
const bChkOn=id=>{try{return localStorage.getItem("aot-bchk-"+id)==="1"}catch(_){return false}};
function bPaidFrac(it){try{const st=bPPState(it);return st.of?st.n/st.of:0}catch(_){return 0}}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-bchkv]");if(!t)return;e.preventDefault();e.stopImmediatePropagation();const id=t.dataset.bchkv;try{localStorage.setItem("aot-bchk-"+id,bChkOn(id)?"0":"1")}catch(_){}bSelRe()},true);

/* v1773: Income / Expenses (and each group) show what's still to receive / to pay for the picked period: a checked-off item drops to 0 */
function bRemaining(inc){const b=B();return b.items.filter(i=>(i.kind==="inc")===inc&&!i.paused&&!i.muted).reduce((a,i)=>a+bLeftAmt(i),0)}
/* v1774: income counts up from 0 as payments are checked off (received); expenses count down as they're paid */
function bLeftFrac(it){const f=bPaidFrac(it);return it.kind==="inc"?f:1-f}

/* v1774: with dates known, received / still-to-pay use the real payments in the period (2 paychecks of $1,500 = $3,000, 1 received = $1,500) */
function bLeftAmt(it){if(bMockLive())return bMo(it);/* v1775: mockup totals are plain planned totals */if(!BCHK)return bPlanAmt(it);try{const u=bSelUnit();if(u==="D"||!it.start||it.cyc==="cus")return bMo(it)*bLeftFrac(it);const [a,z]=bSelRange(),P=B().paid||{};let L=[];try{L=bOcc(it,a,z)}catch(_){}
  /* only payments that fall inside the picked month / year count; a yearly bill due in March owes nothing in December */
  const per=bMo(it)/(bCycF(it)||1),n=L.filter(d=>P[it.id+"|"+d]).length,cnt=it.kind==="inc"?n:L.length-n;return cnt*per/(u==="Y"?12:1)}catch(_){return bMo(it)*bLeftFrac(it)}}

/* v1776: a little calculator on every real item: amount x how many (e.g. pay 3 months of rent today) */
const BCALC=`<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7h7M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01M8.5 15h.01M12 15h.01M15.5 15h.01M8.5 18h.01M12 18h.01M15.5 18h.01" stroke-width="2.2"/></svg>`;
function bCalcMark(h){return bCalcFq(((x)=>x)(h.replace(/<button type="button" class="(?:bco-r|bi-card|bl-row|bpx-r)[^"]*"[^>]*?data-bedit="([^"]+)"[^>]*>/g,(open,id)=>open+`<!--bcx:${id}-->`).replace(/<!--bcx:([^>]+?)-->([\s\S]*?)(<span class="bi-x[^"]*"[^>]*data-bxt="\1")/g,(all,id,mid,x)=>mid+bCalcBtn(id)+x).replace(/<!--bcx:([^>]+?)-->/g,(all,id)=>bCalcBtn(id))))}
/* v2041: the frequency itself opens the calculator - v2043: \u00d7N (when set), calculator icon, frequency */
/* v2064: top line of an item = \u00d7N (paying ahead), calculator, then the months it covers. Without \u00d7N: how often it really comes, only when that isn't what you're looking at (Month view: nothing on monthly items, "Yearly" on a yearly one) */
function bFqTop(it){try{const q=bWinInfo(it);if(q)return {n:q.W.n,t:it.cyc==="none"?"":bWinMon(it,q)};const own={wk:"wk",bw:"bw",mo:"mo",qtr:"qtr",yr:"yr"}[it.cyc];return {t:it.cyc==="none"||own===bRate()?"":bPerLblI00(it)}}catch(e){console.error(e);return {t:""}}}
function bWinMon(it,q){const m=d=>bFmtD(bDate(d),{month:"short"}),a=m(q.W.s),z=m(q.end);return a===z?bWeekLbl(q.W.s,q.end):a+" \u2192 "+z}
function bCalcFq(h){return h.replace(/(<button type="button" class="bco-r[^"]*"[^>]*?data-bedit="([^"]+)"[^>]*>)([\s\S]*?)(<\/button>)/g,(all,open,id,mid,close)=>open+mid.replace(/<em class="bco-fq">[\s\S]*?<\/em>/,()=>{const it=B().items.find(i=>String(i.id)===String(id)),F=it?bFqTop(it):{t:""};return `<em class="bco-fq bcfq" role="button" tabindex="0" data-bcalc="${id}" aria-label="Calculator">${F.n?`<i class="bcalc-tag bcalc-fq">\u00d7${F.n}</i>`:""}<i class="bcfq-i${F.t?"":" solo"}">${BCALC}</i>${esc(F.t)}</em>`})+close)}
const bCalcBtn=id=>`<span class="bcalc-b" role="button" tabindex="0" data-bcalc="${id}" aria-label="Calculator" title="How much for several payments?">${BCALC}</span>`;
/* v1777: a calculation sticks to the item - its amount shows payment x number until reset */
const bCalcN=(()=>{try{return JSON.parse(localStorage.getItem("aot-bcalcm")||"{}")||{}}catch(_){return {}}})();
const bCalcSave=()=>{try{localStorage.setItem("aot-bcalcm",JSON.stringify(bCalcN))}catch(_){}};
const bCalcW=(()=>{try{return JSON.parse(localStorage.getItem("aot-bcalcw")||"{}")||{}}catch(_){return {}}})();/* v1998: each ×N covers a window of N due periods */
const bCalcWSave=()=>{try{localStorage.setItem("aot-bcalcw",JSON.stringify(bCalcW))}catch(_){}};
const BCRS=`<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>`;
const bCK=id=>(bMockLive()?"m:":"")+id;/* v1785: mockup calculations are kept apart from real ones */
const bCalcRaw=id=>Object.prototype.hasOwnProperty.call(bCalcN,bCK(id));
/* v2047: ×N counts only while the period picked in the graph touches its window (Nov -> Dec means nothing in September) */
const bCalcHas=id=>{if(!bCalcRaw(id))return false;try{const it=B().items.find(i=>String(i.id)===String(id));return it?!!bCalcWin(it):true}catch(_){return true}};
/* the stretch the panel is showing: the picked week, month or year */
function bViewRange(){return bSelRange()}
const bViewNow=()=>{const [a,z]=bViewRange(),T=today();return a<=T&&T<=z};
const bViewStart=it=>bViewNow()?bPerStart(it,today()):bViewRange()[0].slice(0,8)+"01";
function bCalcVal(it){const n=bCalcN[bCK(it.id)];return {n,txt:(it.kind==="inc"?"+":"\u2212")+bMoney(bMo(it)/(bCycF(it)||1)*n)}}
function bCalcAmt(h){return h.replace(/(<button type="button" class="(?:bco-r|bi-card|bl-row|bpx-r)[^"]*"[^>]*?data-bedit="([^"]+)"[^>]*>)([\s\S]*?)(<\/button>)/g,(all,open,id,mid,close)=>{if(!bCalcHas(id))return all;const it=B().items.find(i=>String(i.id)===String(id));if(!it)return all;const v=bCalcVal(it);
  mid=mid.replace(/(<span class="(?:bco-v|bpx-a|bi-amt|bl-v)(?:\s[^"]*)?">)[\s\S]*?(<\/span>)/,(m,a,b)=>a+v.txt+b);{/* v1981: ×N sits just left of the frequency text */const tg=`<i class="bcalc-tag bcalc-fq" role="button" tabindex="0" data-bcalc="${id}" aria-label="Change how many payments" title="Change how many payments">\u00d7${v.n}</i>`;if(/<em class="bco-fq">/.test(mid))mid=mid.replace(/<em class="bco-fq">/,'<em class="bco-fq">'+tg);else if(/<small class="bi-cy">/.test(mid))mid=mid.replace(/<small class="bi-cy">/,'<small class="bi-cy">'+tg);else if(/(<span class="bl-t">[\s\S]*?)<small>/.test(mid))mid=mid.replace(/(<span class="bl-t">[\s\S]*?)<small>/,'$1<small>'+tg);else mid=mid.replace(/(<span class="(?:bco-v|bpx-a|bi-amt|bl-v)(?:\s[^"]*)?">[\s\S]*?)(<\/span>)/,'$1'+tg+'$2')}mid=mid.replace(/(<span class="bcalc-b)"/,`<span class="bcalc-rs" role="button" tabindex="0" data-bcalcrs="${id}" aria-label="Reset calculation" title="Reset">${BCRS}</span>$1 on"`);return open+mid+close})}
/* v1788: redraws keep scroll positions - including the Income / Expenses columns' own scroll, which get replaced by the redraw */
function bScrollSnap(){const out=[],cnt={};document.querySelectorAll("*").forEach(n=>{const k=n.id?"#"+n.id:n.tagName+"."+String(n.className||"").trim().split(/\s+/).sort().join(".")+"|"+(n.getAttribute("data-bsec")||n.getAttribute("data-bsecid")||"");cnt[k]=(cnt[k]||0)+1;if(n.scrollTop||n.scrollLeft)out.push([k,cnt[k]-1,n.scrollTop,n.scrollLeft])});return {out,sx:scrollX,sy:scrollY}}
function bScrollPut(S){const cnt={},want={};S.out.forEach(([k,i,t,l])=>{want[k+"#"+i]=[t,l]});document.querySelectorAll("*").forEach(n=>{const k=n.id?"#"+n.id:n.tagName+"."+String(n.className||"").trim().split(/\s+/).sort().join(".")+"|"+(n.getAttribute("data-bsec")||n.getAttribute("data-bsecid")||"");cnt[k]=(cnt[k]||0)+1;const w=want[k+"#"+(cnt[k]-1)];if(w){if(n.scrollTop!==w[0])n.scrollTop=w[0];if(n.scrollLeft!==w[1])n.scrollLeft=w[1]}});if(scrollX!==S.sx||scrollY!==S.sy)scrollTo(S.sx,S.sy)}
function bKeepScroll(fn){const S=bScrollSnap();try{fn()}finally{bScrollPut(S);requestAnimationFrame(()=>bScrollPut(S))}}
function bCalcRedraw(){bKeepScroll(()=>{try{if(typeof bSelRe==="function")bSelRe();else render()}catch(_){try{render()}catch(__){}}})}
function bCalcReset(id){delete bCalcN[bCK(id)];bCalcSave();delete bCalcW[bCK(id)];bCalcWSave();bCalcRedraw()}
function bCalcUnit(it,n){const c=it.cyc==="cus"?(it.cp||"mo"):it.cyc,w={wk:["week","weeks"],bw:["payment","payments"],mo:["month","months"],qtr:["quarter","quarters"],yr:["year","years"]}[c]||["payment","payments"];return w[n===1?0:1]}
function bCalcOpen(id,anchor){bCalcClose();const it=B().items.find(i=>String(i.id)===String(id));if(!it)return;const per=bMo(it)/(bCycF(it)||1),W0=bCalcWin(it),n=W0?bCalcN[bCK(id)]:3,el=document.createElement("div");let lazy=!W0&&bCalcRaw(id),boot=true;/* v2047: opened in a month its ×N does not cover - nothing is stored until a number is picked */el.id="bCalc";el.setAttribute("role","dialog");el.setAttribute("aria-label","Calculator for "+bTitle(it));
  el.innerHTML=`<div class="bc-h"><b>${esc(bTitle(it))}</b><button type="button" class="bc-x" aria-label="Close">\u00d7</button></div><div class="bc-row"><span class="bc-a">${bMoney(per)}</span><span class="bc-op">\u00d7</span><span class="bc-step"><button type="button" class="bc-dn" data-bcstep="-1" aria-label="One less">−</button><input id="bCalcIn" type="number" inputmode="numeric" min="0" step="1" value="${n}" aria-label="How many"><button type="button" class="bc-up" data-bcstep="1" aria-label="One more">+</button></span><button type="button" class="bc-lock" data-bclock="${id}" aria-pressed="${!!(W0&&W0.lock)}" aria-label="Keep this number after the window ends" title="Keep this number for the next window"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg></button><span class="bc-u"></span></div><label class="bc-st"><span>Starts</span><input type="date" id="bCalcSt" data-bcst="${id}" value="${W0?W0.s:bViewStart(it)}"></label><div class="bc-q">${[2,3,6,12].map(q=>`<button type="button" data-bcq="${q}">${q}</button>`).join("")}</div><div class="bc-r"><span>= <b></b></span>${lazy?"":`<button type="button" class="bc-rs" data-bcalcrs="${id}">Reset</button>`}</div>`;
  document.body.appendChild(el);const inp=el.querySelector("#bCalcIn"),upd=()=>{const v=Math.max(0,parseFloat(inp.value)||0);if(!(boot&&lazy)){if(lazy){lazy=false;delete bCalcW[bCK(id)];bCalcWSave()}bCalcN[bCK(id)]=v;bCalcSave()}el.__dirty=1;el.querySelector(".bc-r b").textContent=bMoney(per*v);el.querySelector(".bc-u").textContent=bCalcUnit(it,v)};upd();boot=false;
  inp.addEventListener("input",upd);/* v1787: typing near the bottom of the page - the keyboard made Safari scroll the page. Move the box to the top while typing and put every scroll back afterwards */
  let saved=null;const snap=()=>{const L=[[document.scrollingElement||document.documentElement]];document.querySelectorAll("*").forEach(n=>{if(n.scrollTop)L.push([n])});return L.map(([n])=>[n,n.scrollTop])},back=()=>{if(saved)saved.forEach(([n,t])=>{if(n.isConnected&&n.scrollTop!==t)n.scrollTop=t})};
  inp.addEventListener("pointerdown",()=>{saved=snap()},true);
  inp.addEventListener("focus",()=>{el.__noScrollClose=1;if(!saved)saved=snap();back();setTimeout(back,60);setTimeout(back,300)});
  inp.addEventListener("blur",()=>{back();setTimeout(back,60);setTimeout(back,350);setTimeout(()=>{el.__noScrollClose=0},400)});
  if(window.visualViewport){const vv=()=>{if(el.__noScrollClose)back()};visualViewport.addEventListener("resize",vv);visualViewport.addEventListener("scroll",vv)}el.querySelectorAll("[data-bcq]").forEach(b=>b.addEventListener("click",e=>{e.stopPropagation();inp.value=b.dataset.bcq;upd()}));el.querySelector(".bc-x").addEventListener("click",e=>{e.stopPropagation();bCalcClose()});
  const r=anchor.getBoundingClientRect(),W=Math.min(300,innerWidth-24);el.style.width=W+"px";let left=Math.min(innerWidth-W-12,Math.max(12,r.right-W)),top=r.bottom+8;el.style.left=left+"px";el.style.top=top+"px";
  requestAnimationFrame(()=>{const h=el.offsetHeight;if(top+h>innerHeight-12)el.style.top=Math.max(12,r.top-h-8)+"px";el.classList.add("on")/* v1786: no auto focus - opening the keyboard scrolled the page */})}
function bCalcClose(){const el=document.getElementById("bCalc");if(el){el.remove();bCalcRedraw()}}
document.addEventListener("click",e=>{const rs=e.target.closest&&e.target.closest("[data-bcalcrs]");if(rs){e.preventDefault();e.stopImmediatePropagation();bCalcClose();bCalcReset(rs.dataset.bcalcrs);return}const t=e.target.closest&&e.target.closest("[data-bcalc]");if(t){e.preventDefault();e.stopImmediatePropagation();bCalcOpen(t.dataset.bcalc,t);return}if(document.getElementById("bCalc")&&!(e.target.closest&&e.target.closest("#bCalc")))bCalcClose()},true);
["pointerdown","mousedown","touchstart"].forEach(ev=>document.addEventListener(ev,e=>{if(e.target.closest&&e.target.closest("[data-bcalc],[data-bcalcrs],#bCalc,.bpan .bpa.act"))e.stopPropagation()},true));
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&document.getElementById("bCalc")){e.stopImmediatePropagation();bCalcClose();return}if((e.key===" "||e.key==="Enter")&&e.target.dataset&&e.target.dataset.bcalc){e.preventDefault();e.stopImmediatePropagation();bCalcOpen(e.target.dataset.bcalc,e.target)}},true);
addEventListener("scroll",e=>{const el=document.getElementById("bCalc");if(el&&!el.contains(e.target)&&!el.__noScrollClose)bCalcClose()},{passive:true,capture:true});
/* v1788: every in-place panel redraw (checks, calculator, picks) keeps the columns' scroll */
try{if(typeof bSelRe==="function"&&!bSelRe.__keep){const _o=bSelRe;bSelRe=function(){const a=arguments;let r;bKeepScroll(()=>{r=_o.apply(this,a)});return r};bSelRe.__keep=1}}catch(_){}
/* v1795: Transactions - the user's own record of every expense and income. List to add to, Cards to see it by category */
const LG=()=>{data.txns=data.txns||[];return data.txns};
let bLgForm=null,bLgOpen=null,bLgPage=0;
const bLgView=()=>{try{return localStorage.getItem("aot-blgview")||"list"}catch(_){return "list"}};
const bLgK=k=>k==="nt"?"nt":k==="inc";
const bLgCats=inc=>((data.budget&&data.budget.cats)||[]).filter(c=>inc==="nt"||!!c.inc===!!inc);
const bLgCol=(nm,inc)=>{const c=bLgCats(inc).find(c=>c.n===nm);return c&&c.c||"#8a93ad"};
const bLgDate=ds=>{try{return new Date(ds+"T12:00").toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"})}catch(_){return ds}};
const bLgAmt=t=>(t.kind==="inc"?"+":t.kind==="nt"?"":"\u2212")+bMoney(+t.amt||0);
const bLgAC=t=>t.kind==="inc"?"in":t.kind==="nt"?"nt":"out";
const BLGP=7;
/* v1795b: adding / editing looks like a transaction row - type straight into it, Enter saves */
function bLgFormHTML(){const f=bLgForm,inc=bLgK(f.kind),C=bLgCats(inc),col=f.cat?bLgCol(f.cat,inc):"#8a93ad";return `<form class="blg-r blg-edit" id="bLgForm" autocomplete="off">
  <label class="blg-dt blg-dtl"><span class="blg-d" id="lgDl">${esc(bLgDate(f.date||today()).replace(/,? \d{4}$/,""))}</span><span class="blg-d blg-tl" id="lgTl">${f.time?bLgT12(f.time):f.id?"no time":bLgT12(bLgNow())}</span><input id="lgDT" type="datetime-local" value="${(f.date||today())+"T"+(f.time||bLgNow())}" aria-label="Date and time"><input id="lgD" type="hidden" value="${f.date||today()}"><input id="lgT" type="hidden" value="${f.time||(f.id?"":bLgNow())}"></label>
  <span class="blg-t"><input id="lgN" class="blg-in-n" value="${esc(f.name||"")}" placeholder="Name" aria-label="Name" enterkeyhint="done"><input id="lgNk" class="blg-in-nk" value="${esc(f.nick||"")}" placeholder="Nickname (optional)" aria-label="Nickname" enterkeyhint="done"><input id="lgNt" class="blg-in-nk blg-in-nt" value="${esc(f.note||"")}" placeholder="Details (optional)" aria-label="Details" maxlength="1000" enterkeyhint="done"><small><input id="lgM" class="blg-in-m" value="${esc(f.merchant||"")}" placeholder="Merchant" aria-label="Merchant" enterkeyhint="done"><i>·</i><select id="lgC" class="blg-in-c" style="--c:${col}" aria-label="Category"><option value="">No category</option>${C.map(c=>`<option value="${esc(c.n)}"${c.n===f.cat?" selected":""}>${esc(c.n)}</option>`).join("")}</select><span class="blg-itslot">${bLgItemTag(f)}</span></small></span>
  <span class="blg-a ${f.kind==="nt"?"nt":inc?"in":"out"}"><span class="blg-ty" data-lgty role="button" tabindex="0">${esc(bLgTyName(f))}</span><button type="button" class="blg-sign" data-lgk="${f.kind==="nt"?"exp":inc?"nt":"inc"}" aria-label="${f.kind==="nt"?"Doesn't count - tap for expense":inc?"Income - tap for doesn't count":"Expense - tap for income"}">${f.kind==="nt"?"":inc?"+":"\u2212"}$</button><input id="lgA" class="blg-in-a" type="number" inputmode="decimal" step="0.01" min="0" value="${f.amt!=null&&f.amt!==""?(typeof f.amt==="number"?f.amt.toFixed(2):f.amt):""}" placeholder="0.00" aria-label="Amount" enterkeyhint="done"></span>
  <span class="blg-ex">${f.id?`<button type="button" class="blg-ic del" data-lgdel="${f.id}" aria-label="Delete">${BLGTR}</button>`:""}<button type="button" class="blg-ic" data-lgcancel aria-label="Cancel">✕</button></span><button type="submit" hidden></button></form>`}
const BLGTR=`<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>`;
function bLgListHTML(L){const top=bLgForm&&!bLgForm.id?`<div class="blg-new">${bLgFormHTML()}</div>`:"";if(!L.length)return top+(top?"":`<p class="blg-empty">No transactions in ${bPerLab()}. Tap <b>＋ Add</b> to record one.</p>`);return top+bLgListHTML0(L)}
function bLgListHTML0(L){const S=L.slice().sort((a,b)=>(b.date||"").localeCompare(a.date||"")||(b.at||0)-(a.at||0)),G=[];
  S.forEach(t=>{const k=(t.date||"").slice(0,7);let g=G.find(x=>x[0]===k);if(!g)G.push(g=[k,[]]);g[1].push(t)});
  return G.map(([k,A])=>{const out=A.filter(t=>t.kind!=="inc").reduce((s,t)=>s+(+t.amt||0),0),inn=A.filter(t=>t.kind==="inc").reduce((s,t)=>s+(+t.amt||0),0);let mn=k;try{mn=new Date(k+"-15T12:00").toLocaleDateString(undefined,{month:"long",year:"numeric"})}catch(_){}
    return `<div class="blg-m"><div class="blg-mh"><span>${esc(mn)}</span><i>${inn?`<em class="in">+${bMoney(inn)}</em>`:""}${out?`<em class="out">\u2212${bMoney(out)}</em>`:""}</i></div>${A.map(t=>bLgForm&&bLgForm.id===t.id?bLgFormHTML():`<button type="button" class="blg-r" data-lged="${t.id}"><span class="blg-d">${esc(bLgDate(t.date).replace(/,? \d{4}$/,""))}</span><span class="blg-t"><b>${esc(bLgNm(t))}</b><small class="blg-sub">${bLgCatTag(t)}<span class="blg-subt">${[bLgNickOn()&&t.nick?esc(t.name):"",t.merchant?esc(t.merchant):"",t.bank?`<i class="blg-bank">${esc(t.bank)}</i>`:""].filter(Boolean).join(" · ")}</span></small></span><span class="blg-a ${bLgAC(t)}">${bLgAmt(t)}</span></button>`).join("")}</div>`}).join("")}
function bLgGroups(L){const G=[];L.forEach(t=>{const inc=bLgK(t.kind),k=bLgKey2(t);let g=G.find(x=>x.k===k);if(!g)G.push(g={k,inc,cat:t.cat||"",n:0,sum:0,last:""});g.n++;g.sum+=+t.amt||0;if((t.date||"")>g.last)g.last=t.date||""});return G.sort((a,b)=>({false:0,true:1,nt:2}[a.inc]-{false:0,true:1,nt:2}[b.inc])||b.sum-a.sum)}
function bLgCardsHTML(L){if(!L.length)return `<p class="blg-empty">No transactions in ${bPerLab()}.</p>`;const G=bLgGroups(L);
  return `<div class="blg-cards">${G.map(g=>`<button type="button" class="blg-card ${g.inc==="nt"?"nt":g.inc?"in":"out"}" data-lgcard="${esc(g.k)}" style="--c:${bLgCol(g.cat,g.inc)}"><span class="blg-ch"><i></i><b>${esc(g.cat||"No category")}</b><small>${g.inc==="nt"?"Doesn't count":g.inc?"Income":"Expense"}</small></span><span class="blg-ct">${g.inc==="nt"?"":g.inc?"+":"\u2212"}${bMoney(g.sum)}</span><span class="blg-cn">${g.n} transaction${g.n===1?"":"s"}${g.last?" · last "+esc(bLgDate(g.last).replace(/,? \d{4}$/,"")):""}</span></button>`).join("")}</div>`}
/* v1933: the Transactions / Organized toggle's icons (iPad): three lines = list, four squares = tiles */
var bLgVIco=['<svg class="blg-vi" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>','<svg class="blg-vi" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></svg>','<svg class="blg-vi" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Full list"><path d="M6 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6z"/><path d="M9.5 3v18M3.5 7.5H6M3.5 12H6M3.5 16.5H6M12.5 8.5h3.5M12.5 12.5h3.5"/></svg>'];
function bLgInner(){const L=bLgMonth(),v=bLgView();return `<div class="ph blg-h"><span>Transactions<i>${L.length}</i></span><span class="blg-tools"><span class="seg2 blg-v" role="group" aria-label="View"><button type="button" data-lgview="list" aria-pressed="${v==="list"}">List</button><button type="button" data-lgview="cards" aria-pressed="${v==="cards"}">Cards</button></span>${bLgForm&&!bLgForm.id?"":`<button type="button" class="btn blg-add" data-lgadd>＋ Add</button>`}</span></div>${bLgMonths()}${v==="cards"?bLgCardsHTML(L):bLgListHTML(L)}`}
function bLedger(){return `<div class="panel blg" id="bLedger" style="margin-top:18px">${bLgInner()}</div>`}
function bLgRe(){const el=document.getElementById("bLedger");if(el){bKeepScroll(()=>{el.innerHTML=bLgInner()})}}
function bLgWin(){let w=document.getElementById("bLgWin");if(!bLgOpen){if(w)w.remove();return}const g=bLgGroups(bLgMonth()).find(x=>x.k===bLgOpen);if(!g){bLgOpen=null;if(w)w.remove();return}
  const A=bLgMonth().filter(t=>bLgKey2(t)===bLgOpen&&bLgItemOk(t)).sort((a,b)=>(b.date||"").localeCompare(a.date||"")||(b.at||0)-(a.at||0)),P=Math.max(1,Math.ceil(A.length/BLGP));bLgPage=Math.min(Math.max(0,bLgPage),P-1);const pg=A.slice(bLgPage*BLGP,bLgPage*BLGP+BLGP);
  const h=`<div class="blw-bg" data-lgwx></div><div class="blw" role="dialog" aria-label="${esc(g.cat||"No category")}" style="--c:${bLgCol(g.cat,g.inc)}"><div class="blw-h"><span><i></i><b>${bLgOpenItem?esc(bLgItemName(bLgOpenItem))+`<em class="blw-in"> · ${esc(g.cat||"No category")}</em>`:esc(g.cat||"No category")}</b><small>${A.length} transaction${A.length===1?"":"s"}</small></span><span class="blw-tot ${g.inc==="nt"?"nt":g.inc?"in":"out"}">${g.inc==="nt"?"":g.inc?"+":"\u2212"}${bMoney(A.reduce((s,t)=>s+(+t.amt||0),0))}</span><button type="button" class="blw-x" data-lgwx aria-label="Close">✕</button></div>
    <div class="blw-list">${pg.map(t=>`<div class="blw-r" data-lgwte="${t.id}" role="button" tabindex="0" aria-label="Edit ${esc(bLgNm(t))}"><div class="blw-t"><b${bLgLinked(t)?` style="color:${bLgCol(t.cat,bLgK(t.kind))}"`:""}>${esc(bLgNm(t))}</b><span class="${bLgAC(t)}">${bLgAmt(t)}</span></div><div class="blw-d">${esc(bLgDate(t.date))}${t.time?", "+bLgT12(t.time):""}<i>·</i>${bLgMerch(t)?esc(bLgMerch(t)):"No merchant"}<i>·</i>${t.kind==="inc"?"Income":"Expense"}</div></div>`).join("")}</div>
    <div class="blw-f"><button type="button" class="btn ghost" data-lgpg="-1"${bLgPage<=0?" disabled":""}>‹ Prev</button><span>Page ${bLgPage+1} of ${P}</span><button type="button" class="btn ghost" data-lgpg="1"${bLgPage>=P-1?" disabled":""}>Next ›</button></div></div>`;
  if(!w){w=document.createElement("div");w.id="bLgWin";document.body.appendChild(w)}w.innerHTML=h}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-lgadd],[data-lgcancel],[data-lgk],[data-lgview],[data-lged],[data-lgdel],[data-lgcard],[data-lgwx],[data-lgpg]");if(!t)return;e.preventDefault();e.stopImmediatePropagation();const d=t.dataset;
  if(d.lgadd!=null){try{localStorage.setItem("aot-blgview","list")}catch(_){}bLgForm={kind:"exp",date:bLgLastDate()};bLgRe();setTimeout(()=>{const i=document.getElementById("lgN");i&&i.focus({preventScroll:true})},30);return}
  if(d.lgcancel!=null){bLgForm=null;bLgRe();return}
  if(d.lgk){const f=bLgForm;if(!f)return;bLgRead();f.kind=d.lgk;f.cat="";bLgRe();const a=document.getElementById("lgA");if(a)a.focus({preventScroll:true});return}
  if(d.lgview){try{localStorage.setItem("aot-blgview",d.lgview)}catch(_){}bLgRe();return}
  if(d.lged){const x=LG().find(t=>t.id===d.lged);if(!x)return;/* v1845: save the row you were editing before opening another */if(bLgForm&&bLgForm.id&&bLgForm.id!==x.id){try{bLgAutoSave();save()}catch(_){}}bLgForm=Object.assign({},x);bLgRe();const f=document.getElementById("bLgForm");f&&f.scrollIntoView({block:"nearest"});return}
  if(d.lgdel){const i=LG().findIndex(t=>t.id===d.lgdel);if(i>=0){LG().splice(i,1);try{save()}catch(_){}toast("Deleted")}bLgForm=null;bLgRe();return}
  if(d.lgcard){/* v1915: the ▾ button beside the category name shows/hides its Income & expenses items; tapping anywhere else on the row opens its transactions */if(e.target.closest("[data-lgexpk]")){bLgExp.has(d.lgcard)?bLgExp.delete(d.lgcard):bLgExp.add(d.lgcard);bLgRe();return}bLgOpen=d.lgcard;bLgOpenItem=null;bLgPage=0;bLgWin();return}
  if(d.lgwx!=null){bLgOpen=null;bLgWin();return}
  if(d.lgpg){bLgPage+=+d.lgpg;bLgWin();return}},true);
function bLgRead(){const f=bLgForm;if(!f)return;const v=id=>{const x=document.getElementById(id);return x?x.value:""};f.time=v("lgT")||f.time||"";f.name=v("lgN");f.nick=v("lgNk");if(document.getElementById("lgNt"))f.note=v("lgNt");f.amt=v("lgA");f.date=v("lgD");f.merchant=v("lgM");f.cat=v("lgC")}
document.addEventListener("submit",e=>{if(!e.target||e.target.id!=="bLgForm")return;e.preventDefault();e.stopImmediatePropagation();bLgRead();const f=bLgForm,name=(f.name||"").trim(),amt=Math.round((parseFloat(f.amt)||0)*100)/100;
  if(!name){toast("Add a name");return}if(!(amt>0)){toast("Add an amount");return}
  const rec={name,nick:(f.nick||"").trim(),amt,date:f.date||today(),merchant:(f.merchant||"").trim(),kind:f.kind==="inc"?"inc":f.kind==="nt"?"nt":"exp",cat:f.cat||"",item:f.cat&&f.item?f.item:"",time:f.time||"",ty:f.ty||"",...((f.note||"").trim()||f.id?{note:(f.note||"").trim()}:{})};
  if(f.id){const x=LG().find(t=>t.id===f.id);if(x)Object.assign(x,rec);toast("Saved")}else{LG().push(Object.assign({id:uid(),at:Date.now()},rec));toast("Added")}
  try{save()}catch(_){}bLgForm=f.id?null:{kind:rec.kind,date:rec.date,cat:rec.cat};bLgRe();if(!f.id)setTimeout(()=>{const i=document.getElementById("lgN");i&&i.focus({preventScroll:true})},30)},true);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&bLgOpen){bLgOpen=null;bLgWin()}});

document.addEventListener("change",e=>{const t=e.target;if(t&&t.id==="lgC"&&bLgForm){t.style.setProperty("--c",t.value?bLgCol(t.value,bLgK(bLgForm.kind)):"#8a93ad")}});
document.addEventListener("keydown",e=>{const t=e.target;if(!t||!t.closest||!t.closest("#bLgForm"))return;if(e.key==="Escape"){e.preventDefault();bLgForm=null;bLgRe()}});
/* tapping away from the row saves it when it has a name and amount; an empty new row just closes */
document.addEventListener("focusout",e=>{const f=document.getElementById("bLgForm");if(!f||!f.contains(e.target))return;setTimeout(()=>{const g=document.getElementById("bLgForm");if(!g||g.contains(document.activeElement)||document.getElementById("bLgItemWin")||document.getElementById("bLgTyWin")||Date.now()-(window.__lgSub||0)<800)return;bLgRead();const F=bLgForm;if(!F)return;const ok=(F.name||"").trim()&&parseFloat(F.amt)>0;if(ok){g.requestSubmit?g.requestSubmit():g.dispatchEvent(new Event("submit",{cancelable:true,bubbles:true}))}/* v1811: an empty new row just stays open (close it with ✕) - closing it on its own was cutting the next row off right after saving */},120)});
document.addEventListener("change",e=>{const t=e.target;if(t&&t.id==="lgD"){const l=document.getElementById("lgDl");if(l)l.textContent=bLgDate(t.value||today()).replace(/,? \d{4}$/,"")}});
/* the merchant and amount fields are as wide as what's typed, so the row reads like a normal row */
function bLgFit(){["lgM","lgA"].forEach(id=>{const x=document.getElementById(id);if(!x)return;const v=x.value||x.placeholder||"";x.style.setProperty("width",Math.max(id==="lgA"?3:6,v.length+(id==="lgA"?0.6:1))+"ch","important")})}
document.addEventListener("input",e=>{if(e.target&&(e.target.id==="lgM"||e.target.id==="lgA"))bLgFit()});
new MutationObserver(()=>{const f=document.getElementById("bLgForm");if(f&&!f.__fit){f.__fit=1;bLgFit()}}).observe(document.documentElement,{childList:true,subtree:true});

/* v2065: one period for the whole Budget page - the graph's. Transactions has no month of its own any more (was: a year and Jan - Dec tabs): it shows the week / month / year picked in the graph, and its arrows move the graph */
const bPerIn=d=>{const [a,z]=bSelRange();return (d||"")>=a&&(d||"")<=z};
function bPerLab(){return bSelWhen().txt}
const bPerSig=()=>bSelUnit()+bSelRange()[0];
function bLgMonth(){return LG().filter(t=>t.filed&&bPerIn(t.date))}
const bPerNav=()=>`<div class="blg-mo"><div class="blg-yr blg-per"><button type="button" data-lgyr="-1" aria-label="Earlier">‹</button><b>${esc(bPerLab())}</b><button type="button" data-lgyr="1" aria-label="Later">›</button></div></div>`;
function bLgMonths(){return bPerNav()}
/* go to the period of a date; unit = keep the graph's own (Week / Month / Year) unless given */
function bGoDate(ds,unit,force){if(!/^\d{4}-\d{2}/.test(ds||""))return;if(ds.length===7)ds+="-01";const T={D:"W",M:"M",Y:"Y"};if(unit&&unit!==bSelUnit())bLSset("aot-bch-tl",T[unit]);else if(!force&&bPerIn(ds))return;const u=bSelUnit();
  bSelK=u==="D"?ds.slice(0,10):u==="M"?ds.slice(0,7):ds.slice(0,4);if(u==="D")bxOff=Math.round((bSunday(bDate(bSelK))-bSunday(bDate(today())))/(7*864e5));bLgForm=null;
  const n0=document.querySelector("#bLedger .blg-per"),y0=n0?n0.getBoundingClientRect().top:0;try{bChartRe()}catch(_){}bSelRe();
  const v=document.getElementById("view"),n1=document.querySelector("#bLedger .blg-per");if(window.__perKeep&&v&&n0&&n1){bPerHold(v,y0)}}
/* the arrow stays under the finger while things above it get taller or shorter */
function bPerHold(v,y0,sel){sel=sel||"#bLedger .blg-per";let live=true;const stop=()=>{live=false};const fix=()=>{const n=document.querySelector(sel);if(!n)return;const d=n.getBoundingClientRect().top-y0,z=v.offsetWidth?v.getBoundingClientRect().width/v.offsetWidth:1;if(Math.abs(d)>1)v.scrollTop+=d/(z||1)};fix();["touchstart","wheel","pointerdown","pointercancel"].forEach(k=>addEventListener(k,stop,{once:true,passive:true,capture:true}));const t0=performance.now();(function loop(){if(!live)return;fix();if(performance.now()-t0<650)requestAnimationFrame(loop)})()}
function bPerStep(n){const u=bSelUnit(),k=bSelKey();window.__perKeep=true;try{if(u==="D")bGoDate(ymd(bAddD(bDate(k),7*n)),null,true);else if(u==="M")bGoDate(bAddM(k+"-01",n),null,true);else bGoDate((+k+n)+"-01-01",null,true)}finally{window.__perKeep=false}}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-lgyr]");if(!t)return;e.preventDefault();e.stopImmediatePropagation();bPerStep(+t.dataset.lgyr)},true);
/* a new transaction dated outside the period: go there so you see it */
document.addEventListener("submit",e=>{if(!e.target||e.target.id!=="bLgForm")return;const d=(document.getElementById("lgD")||{}).value||"";setTimeout(()=>{try{bGoDate(d)}catch(_){}},0)},true);

/* v1798: the flow is: a plain list you keep adding to (no months, no categories grouping). One "Organize" button sorts it all into Jan-Dec and category cards. "Back to list" returns. */
const bLgOrg=()=>{try{return localStorage.getItem("aot-blgorg")==="1"}catch(_){return false}};
const BLGSP=`<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M12 2l1.8 5.2L19 9l-5.2 1.8L12 16l-1.8-5.2L5 9l5.2-1.8zM19 14l.9 2.6 2.6.9-2.6.9L19 21l-.9-2.6-2.6-.9 2.6-.9zM5 15l.7 1.8 1.8.7-1.8.7L5 20l-.7-1.8L2.5 17.5l1.8-.7z"/></svg>`;
function bLgPlain(){const k=bPerSig(),L0=LG().filter(t=>bPerIn(t.date)),nHid=L0.filter(bLgHidden).length,L=L0.filter(t=>bLgShowHid||!bLgHidden(t)||(bLgForm&&bLgForm.id===t.id)).sort(bLgSortCmp());const PG=BLGPG,pc=Math.max(1,Math.ceil(L.length/PG)),pk=k+"|"+bLgSortBy;if(bLgPgKey!==pk){bLgPgKey=pk;bLgPg=0}if(bLgForm&&bLgForm.id){const fi=L.findIndex(t=>t.id===bLgForm.id);if(fi>=0)bLgPg=Math.floor(fi/PG)}bLgPg=Math.min(Math.max(0,bLgPg),pc-1);const LP=L.slice(bLgPg*PG,bLgPg*PG+PG);const rows=LP.map(t=>bLgForm&&bLgForm.id===t.id?bLgFormHTML():`<button type="button" class="blg-r" data-lged="${t.id}"><span class="blg-d">${esc(bLgDate(t.date).replace(/,? \d{4}$/,""))}${t.time?`<small class="blg-tm">${bLgT12(t.time)}</small>`:""}</span><span class="blg-t"><b${bLgLinked(t)?` class="blg-lk" style="color:${bLgCol(t.cat,bLgK(t.kind))}"`:""}>${esc(bLgNm(t))}</b><small class="blg-sub">${bLgCatTag(t)}<span class="blg-subt">${[bLgNickOn()&&t.nick?esc(t.name):"",t.merchant?esc(t.merchant):"",t.bank?`<i class="blg-bank">${esc(t.bank)}</i>`:""].filter(Boolean).join(" · ")}</span></small></span><span class="blg-a ${bLgAC(t)}">${t.ty?`<em class="blg-tyl">${esc(bLgTyName(t))}</em>`:""}${bLgAmt(t)}</span></button>`).join("");
  const add=bLgForm&&!bLgForm.id?`<div class="blg-new">${bLgFormHTML()}</div>`:`<button type="button" class="blg-plus" data-lgadd aria-label="Add a transaction">＋ Add transaction</button>`;
  return `${L0.length>1||nHid?bLgSortBar():""}${bLgHidPanel()}${nHid?`<p class="blg-hidn">${nHid} hidden${bLgShowHid?" (showing them now)":""} <button type="button" data-lghidshow>${bLgShowHid?"Hide them again":"Show"}</button></p>`:""}${pc>1?bLgPager(pc,L.length,true):""}${L.length?`<div class="blg-plain">${rows}</div>${pc>1?bLgPager(pc,L.length,false):""}`:(bLgForm?"":`<p class="blg-empty">No transactions listed for ${bPerLab()} yet.</p>`)}${add}`}
bLgInner=function(){const org=bLgOrg(),L=org?bLgMonth():LG();
  return `<div class="ph blg-h"><span>Transactions<i>${LG().length}</i></span><span class="blg-tools">${org?`<button type="button" class="btn ghost blg-back" data-lgorg="0">‹ Back to list</button>`:`<button type="button" class="btn blg-org" data-lgorg="1"${LG().length?"":" disabled"}>${BLGSP} Organize</button>`}</span></div>${org?bLgMonths()+bLgCardsHTML(L):bLgPlain()}`};
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-lgorg]");if(!t)return;e.preventDefault();e.stopImmediatePropagation();const on=t.dataset.lgorg==="1";try{localStorage.setItem("aot-blgorg",on?"1":"0")}catch(_){}
  /* v1904: switching views keeps the month you are on (it used to jump to the newest transaction's month) */bLgForm=null;bLgRe()},true);
/* keep the picked month tab in view (phones show only a few tabs at once) */
function bLgTabsCenter(){const c=document.querySelector("#bLedger .blg-tabs"),a=c&&c.querySelector('[aria-selected="true"]');if(c&&a)c.scrollLeft=Math.max(0,a.offsetLeft-c.offsetLeft-(c.clientWidth-a.offsetWidth)/2)}
{const _re=bLgRe;bLgRe=function(){_re();bLgTabsCenter()}}
new MutationObserver(()=>{const c=document.querySelector("#bLedger .blg-tabs");if(c&&!c.__ct){c.__ct=1;bLgTabsCenter()}}).observe(document.documentElement,{childList:true,subtree:true});

/* v1800: the list is an inbox. Organize files everything in it into the ledger below (by month, then category cards) - like posting to a ledger. Nothing toggles back. */
bLgInner=function(){const inbox=LG().filter(t=>!t.filed).length,filed=LG().filter(t=>t.filed).length;
  return `<div class="ph blg-h"><span>Transactions</span><span class="blg-tools"><button type="button" class="btn blg-org" data-lgfile${inbox?"":" disabled"}>${BLGSP} Organize${inbox?`<i>${inbox}</i>`:""}</button></span></div>${bLgPlain()}
  <div class="blg-ledger"><div class="blg-lh"><b>Ledger</b><small>${filed?filed+" filed":"Nothing filed yet"}</small></div>${bLgMonths()}${bLgCardsHTML(bLgMonth())}</div>`};
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-lgfile]");if(!t)return;e.preventDefault();e.stopImmediatePropagation();const now=Date.now(),A=bLgInboxMonth();if(!A.length)return;
  A.forEach(x=>{x.filed=now});try{localStorage.setItem("aot-blgorg","1")}catch(_){}bLgForm=null;try{save()}catch(_){}toast(A.length+" transaction"+(A.length===1?"":"s")+" filed");bLgRe()},true);

/* v1802: one view at a time again. Top right switches between adding transactions and the organized ledger; Organize sits at the bottom of the list */
bLgInner=function(){const org=bLgOrg(),inbox=LG().filter(t=>!t.filed).length;
  return `<div class="ph blg-h"><span>Transactions</span><span class="blg-tools"><span class="seg2 blg-v" role="group" aria-label="View"><button type="button" data-lgorg="0" aria-label="Transactions" title="Transactions" aria-pressed="${!org}">${bLgVIco[0]}<span class="blg-vt">Transactions</span>${inbox?`<i>${inbox}</i>`:""}</button><button type="button" data-lgorg="1" aria-label="Organized" title="Organized" aria-pressed="${org}">${bLgVIco[1]}<span class="blg-vt">Organized</span></button></span></span></div>
  ${org?bLgMonths()+bLgCardsHTML(bLgMonth()):bLgPlain()+(inbox?`<button type="button" class="btn blg-org blg-orgb" data-lgfile>${BLGSP} Organize ${inbox} transaction${inbox===1?"":"s"}</button>`:"")}`};
{const _f=document.addEventListener.bind(document);}

/* v1803: a transaction can be linked to one of your budget items in its category (e.g. Skydiving in Fun). Linked = a known, regular payment, so its name shows in the category colour */
const bLgItems=(cat,inc)=>{if(!cat||inc==="nt")return [];const b=data.budget||{};return (b.items||[]).filter(i=>(i.kind==="inc")===!!inc&&(()=>{try{return bItCat(i)===cat}catch(_){return i.cat===cat}})())};
const bLgLinked=t=>!!(t&&t.item&&t.cat&&((data.budget&&data.budget.items)||[]).some(i=>String(i.id)===String(t.item)));
function bLgItemTag(f){const L=bLgItems(f.cat,bLgK(f.kind));if(!L.length)return "";const it=L.find(i=>String(i.id)===String(f.item));return `<i>·</i><span class="blg-it${it?" on":""}" data-lgitem role="button" tabindex="0" style="--c:${bLgCol(f.cat,bLgK(f.kind))}">${it?"↳ "+esc(it.name):"Link an item"}</span>`}
function bLgItemWin(){const f=bLgForm;if(!f)return;const L=bLgItems(f.cat,bLgK(f.kind)),col=bLgCol(f.cat,bLgK(f.kind));let w=document.getElementById("bLgItemWin");if(w)w.remove();w=document.createElement("div");w.id="bLgItemWin";
  w.innerHTML=`<div class="rpw-bg" data-lgitx></div><div class="rpw" role="dialog" aria-label="Link an item" style="--c:${col}"><div class="rpw-h"><b>${esc(f.cat)} items</b><button type="button" class="rpw-x" data-lgitx aria-label="Close">✕</button></div><div class="rpw-l">${[{id:"",name:"Not an item"}].concat(L).map(i=>{const on=String(i.id||"")===String(f.item||"");return `<button type="button" class="rpw-o${on?" on":""}" data-lgitset="${esc(String(i.id||""))}"><span class="bliw-n"${i.id?` style="color:${col}"`:""}>${esc(i.name)}${i.id?`<small>${bMoney(bMo(i)/(bCycF(i)||1))} · ${esc(bCycLbl?bCycLbl(i):(i.cyc||""))}</small>`:""}</span>${on?`<i>✓</i>`:""}</button>`}).join("")}</div></div>`;document.body.appendChild(w)}
const bCycLbl=i=>({wk:"weekly",bw:"biweekly",mo:"monthly",qt:"quarterly",yr:"yearly",y:"yearly",m:"monthly",w:"weekly"})[i.cyc]||i.cyc||"";
window.addEventListener("mousedown",e=>{if(e.target.closest&&e.target.closest("[data-lgitem],#bLgItemWin"))e.preventDefault()},true);
window.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-lgitem],[data-lgitset],[data-lgitx]");if(!t)return;e.preventDefault();e.stopImmediatePropagation();const d=t.dataset;
  if(d.lgitem!=null){bLgRead();bLgItemWin();return}
  const w=document.getElementById("bLgItemWin");if(d.lgitx!=null){if(w)w.remove();return}
  if(d.lgitset!=null){const f=bLgForm;if(f){f.item=d.lgitset;/* v1845: the link is saved the moment you pick it */setTimeout(()=>{try{if(bLgForm&&bLgForm.id){const x=LG().find(t=>t.id===bLgForm.id);if(x){x.cat=bLgForm.cat||x.cat;x.item=bLgForm.cat&&bLgForm.item?bLgForm.item:"";save()}}}catch(_){}},0);const it=bLgItems(f.cat,bLgK(f.kind)).find(i=>String(i.id)===d.lgitset);if(it){const n=document.getElementById("lgN"),a=document.getElementById("lgA");if(n&&!n.value.trim()){n.value=it.name;f.name=it.name}if(a&&!a.value){const v=(bMo(it)/(bCycF(it)||1)).toFixed(2);a.value=v;f.amt=v;try{bLgFit()}catch(_){}}}const sl=document.querySelector("#bLgForm .blg-itslot");if(sl)sl.innerHTML=bLgItemTag(f);bLgNameCol()}if(w)w.remove();const n=document.getElementById("lgN");n&&n.focus({preventScroll:true})}},true);
/* picking a category updates the item link in place (no redraw, so typing isn't interrupted) */
document.addEventListener("change",e=>{const t=e.target;if(t&&t.id==="lgC"&&bLgForm){bLgForm.cat=t.value;bLgForm.item="";const sl=document.querySelector("#bLgForm .blg-itslot");if(sl)sl.innerHTML=bLgItemTag(bLgForm)}});

/* v1804: the name being typed turns the category colour as soon as it's linked to an item */
function bLgNameCol(){const f=bLgForm,n=document.getElementById("lgN");if(!f||!n)return;const ok=f.item&&bLgItems(f.cat,bLgK(f.kind)).some(i=>String(i.id)===String(f.item));if(ok)n.style.setProperty("color",bLgCol(f.cat,bLgK(f.kind)),"important");else n.style.removeProperty("color")}
new MutationObserver(()=>{const n=document.getElementById("lgN");if(n&&!n.__nc){n.__nc=1;bLgNameCol()}}).observe(document.documentElement,{childList:true,subtree:true});
window.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("[data-lgitset]"))setTimeout(bLgNameCol,0)});
document.addEventListener("change",e=>{if(e.target&&e.target.id==="lgC")setTimeout(bLgNameCol,0)});

/* v1805: the date you last used becomes the default for the next transaction (pick Nov 1 once, every new row starts on Nov 1) */
function bLgLastDate(){try{const d=localStorage.getItem("aot-blgdate");if(/^\d{4}-\d{2}-\d{2}$/.test(d||""))return d}catch(_){}return today()}
function bLgSetDate(d){try{if(/^\d{4}-\d{2}-\d{2}$/.test(d||""))localStorage.setItem("aot-blgdate",d)}catch(_){}}
document.addEventListener("change",e=>{if(e.target&&e.target.id==="lgD"){bLgSetDate(e.target.value);if(bLgForm)bLgForm.date=e.target.value}});
document.addEventListener("submit",e=>{if(e.target&&e.target.id==="bLgForm"){const d=(document.getElementById("lgD")||{}).value;bLgSetDate(d)}},true);
/* tapping the date opens the calendar */
window.addEventListener("click",e=>{const l=e.target.closest&&e.target.closest(".blg-dl");if(!l)return;const i=l.querySelector("input");if(!i)return;try{if(i.showPicker){e.preventDefault();i.showPicker()}}catch(_){i.focus()}},true);

/* v1806: transactions have a time (12-hour clock), under the date. Tap it to set it */
function bLgNow(){const d=new Date();return String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")}
function bLgT12(t){const m=/^(\d{1,2}):(\d{2})/.exec(t||"");if(!m)return "";let h=+m[1];const ap=h>=12?"PM":"AM";h=h%12||12;return h+":"+m[2]+" "+ap}
document.addEventListener("change",e=>{if(e.target&&e.target.id==="lgT"){const l=document.getElementById("lgTl");if(l)l.textContent=bLgT12(e.target.value);if(bLgForm)bLgForm.time=e.target.value}});
document.addEventListener("input",e=>{if(e.target&&e.target.id==="lgT"){const l=document.getElementById("lgTl");if(l)l.textContent=bLgT12(e.target.value)}});
/* v1807: editing a transaction saves as you go - every change is written straight away (no Save / Cancel needed) */
let bLgAutoT=0;
function bLgAutoSave(){const f=bLgForm;if(!f||!f.id)return;bLgRead();const x=LG().find(t=>t.id===f.id);if(!x)return;const name=(f.name||"").trim(),amt=Math.round((parseFloat(f.amt)||0)*100)/100;
  if(name)x.name=name;x.nick=(f.nick||"").trim();if(amt>0)x.amt=amt;x.date=f.date||x.date;x.time=f.time||x.time||"";x.merchant=(f.merchant||"").trim();x.kind=f.kind==="inc"?"inc":f.kind==="nt"?"nt":"exp";x.cat=f.cat||"";x.item=f.cat&&f.item?f.item:"";x.ty=f.ty||"";
  clearTimeout(bLgAutoT);bLgAutoT=setTimeout(()=>{try{save()}catch(_){}},300)}
["input","change"].forEach(ev=>document.addEventListener(ev,e=>{if(e.target&&e.target.closest&&e.target.closest("#bLgForm"))setTimeout(bLgAutoSave,0)}));
window.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("[data-lgitset],[data-lgk]"))setTimeout(bLgAutoSave,0)});
/* closing an edited row keeps what was typed (it's already saved) */
window.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-lgcancel]");if(!t||!bLgForm||!bLgForm.id)return;e.preventDefault();e.stopImmediatePropagation();bLgAutoSave();try{save()}catch(_){}bLgForm=null;bLgRe()},true);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&bLgForm&&bLgForm.id&&e.target&&e.target.closest&&e.target.closest("#bLgForm")){e.preventDefault();e.stopImmediatePropagation();bLgAutoSave();try{save()}catch(_){}bLgForm=null;bLgRe()}},true);

/* v1808: key for a card = kind + category */
const bLgKey2=t=>(t.kind==="inc"?"i:":t.kind==="nt"?"n:":"e:")+(t.cat||"");

/* v1809: a type for each transaction - Deposit, Withdrawal, Savings, Checking, Transaction. Tap the tag next to the amount to pick.
   Deposit counts as income (+), Withdrawal and Transaction as expenses (-), Savings and Checking don't count (blue). The +/- sign still works on its own too. */
const BLGTY=[["dep","Deposit","inc"],["wd","Withdrawal","exp"],["sav","Savings","nt"],["chk","Checking","nt"],["tx","Transaction","exp"]];
function bLgTyName(x){const k=x&&x.ty;const r=BLGTY.find(y=>y[0]===k);return r?r[1]:"Transaction"}
function bLgTyWin(){const f=bLgForm;if(!f)return;let w=document.getElementById("bLgTyWin");if(w)w.remove();w=document.createElement("div");w.id="bLgTyWin";const cur=f.ty||"tx";
  w.innerHTML=`<div class="rpw-bg" data-lgtyx></div><div class="rpw" role="dialog" aria-label="Type" style="--c:rgb(var(--tL))"><div class="rpw-h"><b>Type</b><button type="button" class="rpw-x" data-lgtyx aria-label="Close">✕</button></div><div class="rpw-l">${BLGTY.map(([k,n,kd])=>`<button type="button" class="rpw-o${k===cur?" on":""}" data-lgtyset="${k}"><span class="bliw-n">${n}<small>${kd==="inc"?"Counts as income (+)":kd==="nt"?"Doesn't count":"Counts as an expense (−)"}</small></span>${k===cur?`<i>✓</i>`:""}</button>`).join("")}</div></div>`;document.body.appendChild(w)}
window.addEventListener("mousedown",e=>{if(e.target.closest&&e.target.closest("[data-lgty],#bLgTyWin"))e.preventDefault()},true);
window.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-lgty],[data-lgtyset],[data-lgtyx]");if(!t)return;e.preventDefault();e.stopImmediatePropagation();const d=t.dataset,w=document.getElementById("bLgTyWin");
  if(d.lgty!=null){bLgRead();bLgTyWin();return}
  if(d.lgtyx!=null){if(w)w.remove();return}
  if(d.lgtyset){const f=bLgForm;if(w)w.remove();if(!f)return;bLgRead();const r=BLGTY.find(y=>y[0]===d.lgtyset);f.ty=r[0];const nk=r[2];if(nk!==f.kind){f.kind=nk;if(!bLgCats(bLgK(nk)).some(c=>c.n===f.cat))f.cat="";f.item=""}bLgRe();try{bLgAutoSave()}catch(_){}const a=document.getElementById("lgA");a&&a.focus({preventScroll:true})}},true);

/* v1810: the list is always in date order - oldest at the top, newest at the bottom (time breaks ties, then when it was added).
   An older transaction slides up to its place. */
function bLgByDate(a,b){return (a.date||"").localeCompare(b.date||"")||(a.imp&&a.imp===b.imp&&a.no&&b.no?a.no-b.no:0)||(a.time||"").localeCompare(b.time||"")||((a.no&&b.no)?a.no-b.no:0)||(a.at||0)-(b.at||0)}
document.addEventListener("submit",e=>{if(e.target&&e.target.id==="bLgForm")window.__lgSub=Date.now()},true);
{const _re=bLgRe;bLgRe=function(){if(window.__lgNoFlip&&Date.now()-window.__lgNoFlip<1500){_re();return}const el=document.getElementById("bLedger");const before={};if(el)el.querySelectorAll("[data-lged]").forEach(r=>{before[r.dataset.lged]=r.getBoundingClientRect().top});const had=new Set(Object.keys(before));
  _re();const now=document.getElementById("bLedger");if(!now)return;
  /* v1896: slide only when the order actually changed - not when a row opens or closes and the rest just move down/up */
  const ordB=Object.keys(before).sort((x,y)=>before[x]-before[y]),ordA=[...now.querySelectorAll("[data-lged]")].map(r=>r.dataset.lged);const keep=new Set(ordA);const fB=ordB.filter(x=>keep.has(x)),fA=ordA.filter(x=>had.has(x));const moved=fB.join("|")!==fA.join("|");
  now.querySelectorAll("[data-lged]").forEach(r=>{const id=r.dataset.lged,top=r.getBoundingClientRect().top;
    if(had.has(id)){const dy=before[id]-top;if(moved&&Math.abs(dy)>1){r.animate([{transform:`translateY(${dy}px)`},{transform:"translateY(0)"}],{duration:420,easing:"cubic-bezier(.2,.8,.2,1)"})}}
    else if(Object.keys(before).length||window.__lgSub&&Date.now()-window.__lgSub<1500){r.animate([{opacity:0,transform:"translateY(-6px) scale(.98)",background:"rgba(var(--tL),.25)"},{opacity:1,transform:"none",background:"rgba(var(--tL),.12)",offset:.5},{opacity:1,transform:"none",background:"transparent"}],{duration:900,easing:"ease-out"})}})}}

/* v1811: one picker for date and time together (tap the date or the time) */
document.addEventListener("change",e=>{const t=e.target;if(!t||t.id!=="lgDT")return;const m=/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/.exec(t.value||"");if(!m)return;const d=document.getElementById("lgD"),h=document.getElementById("lgT");if(d)d.value=m[1];if(h)h.value=m[2];
  const dl=document.getElementById("lgDl"),tl=document.getElementById("lgTl");if(dl)dl.textContent=bLgDate(m[1]).replace(/,? \d{4}$/,"");if(tl)tl.textContent=bLgT12(m[2]);bLgSetDate(m[1]);if(bLgForm){bLgForm.date=m[1];bLgForm.time=m[2]}try{bLgAutoSave()}catch(_){}});
window.addEventListener("click",e=>{const l=e.target.closest&&e.target.closest(".blg-dtl");if(!l)return;const i=l.querySelector("#lgDT");if(!i)return;try{if(i.showPicker){e.preventDefault();i.showPicker()}}catch(_){i.focus()}},true);

/* v1812: Jan-Dec tabs on both views. Transactions view lists what you've added for that month (Organize files that month's list).
   Organized view: Cards, or the Full list of the month with numbered pages. */
const BLGMN=["January","February","March","April","May","June","July","August","September","October","November","December"];
const bLgInboxMonth=()=>LG().filter(t=>!t.filed&&bPerIn(t.date));
const bLgOrgV=()=>{try{return localStorage.getItem("aot-blgorgv")||"cards"}catch(_){return "cards"}};
let bLgFlPage=0;const BLGFL=8;
function bLgMonths2(){return bPerNav()}
function bLgFull(L){const A=L.slice().sort(bLgByDate),P=Math.max(1,Math.ceil(A.length/BLGFL));bLgFlPage=Math.min(Math.max(0,bLgFlPage),P-1);if(!A.length)return `<p class="blg-empty">Nothing filed for ${bPerLab()}.</p>`;
  const pg=A.slice(bLgFlPage*BLGFL,bLgFlPage*BLGFL+BLGFL);
  return `<div class="blg-full">${pg.map(t=>`<div class="blg-r blg-fr"><span class="blg-d">${esc(bLgDate(t.date).replace(/,? \d{4}$/,""))}${t.time?`<small class="blg-tm">${bLgT12(t.time)}</small>`:""}</span><span class="blg-t"><b${bLgLinked(t)?` style="color:${bLgCol(t.cat,bLgK(t.kind))}"`:""}>${esc(bLgNm(t))}</b><small class="blg-sub">${bLgCatTag(t)}<span class="blg-subt">${[bLgNickOn()&&t.nick?esc(t.name):"",t.merchant?esc(t.merchant):"",t.bank?`<i class="blg-bank">${esc(t.bank)}</i>`:""].filter(Boolean).join(" · ")}</span></small></span><span class="blg-a ${bLgAC(t)}">${t.ty?`<em class="blg-tyl">${esc(bLgTyName(t))}</em>`:""}${bLgAmt(t)}</span></div>`).join("")}</div>
  <div class="blg-pages">${P>1?`<button type="button" data-lgfp="${bLgFlPage-1}"${bLgFlPage?"":" disabled"} aria-label="Previous page">‹</button>${Array.from({length:P},(_,i)=>`<button type="button" data-lgfp="${i}" aria-current="${i===bLgFlPage}">${i+1}</button>`).join("")}<button type="button" data-lgfp="${bLgFlPage+1}"${bLgFlPage<P-1?"":" disabled"} aria-label="Next page">›</button>`:""}<span>${A.length} transaction${A.length===1?"":"s"}</span></div>`}
bLgInner=function(){const org=bLgOrg(),inboxAll=LG().filter(t=>!t.filed).length,inbox=bLgInboxMonth().length,ov=bLgOrgV();
  return `<div class="ph blg-h"><span>Transactions</span><span class="blg-tools"><span class="seg2 blg-v" role="group" aria-label="View"><button type="button" data-lgorg="0" aria-label="Transactions" title="Transactions" aria-pressed="${!org}">${bLgVIco[0]}<span class="blg-vt">Transactions</span>${inboxAll?`<i>${inboxAll}</i>`:""}</button><button type="button" data-lgorg="1" aria-label="Organized" title="Organized" aria-pressed="${org}">${bLgVIco[1]}<span class="blg-vt">Organized</span></button></span></span></div>
  ${bLgMonths2(!org)}${org?`<div class="blg-ov seg2" role="group" aria-label="Organized view"><button type="button" data-lgov="cards" aria-pressed="${ov!=="list"}">Cards</button><button type="button" data-lgov="list" aria-pressed="${ov==="list"}">Full list</button></div>${ov==="list"?bLgFull(bLgMonth()):bLgCardsHTML(bLgMonth())}`:bLgPlain()+(inbox?`<button type="button" class="btn blg-org blg-orgb" data-lgfile>${BLGSP} Organize ${inbox} transaction${inbox===1?"":"s"}</button>`:"")}`};
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-lgov],[data-lgfp]");if(!t)return;e.preventDefault();e.stopImmediatePropagation();if(t.dataset.lgov){try{localStorage.setItem("aot-blgorgv",t.dataset.lgov)}catch(_){}bLgFlPage=0}else bLgFlPage=+t.dataset.lgfp;bLgRe()},true);
window.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("[data-lgmo],[data-lgyr]"))bLgFlPage=0},true);
/* v1813: Organized view = the cards. A "Full list" button opens a window with the month's whole list, page by page (1 2 3). */
let bLgFwOpen=false;
const _bLgInner1812=bLgInner;
bLgInner=function(){const org=bLgOrg();if(!org)return _bLgInner1812();const inboxAll=LG().filter(t=>!t.filed).length,M=bLgMonth();
  return `<div class="ph blg-h"><span>Transactions</span><span class="blg-tools"><span class="seg2 blg-v" role="group" aria-label="View"><button type="button" data-lgorg="0" aria-label="Transactions" title="Transactions" aria-pressed="false">${bLgVIco[0]}<span class="blg-vt">Transactions</span>${inboxAll?`<i>${inboxAll}</i>`:""}</button><button type="button" data-lgorg="1" aria-label="Organized" title="Organized" aria-pressed="true">${bLgVIco[1]}<span class="blg-vt">Organized</span></button></span></span></div>
  ${bLgMonths2(false)}<div class="blg-fwbar"><button type="button" class="btn ghost blg-fwb" data-lgfw${M.length?"":" disabled"}>${bLgVIco[2]}<span class="blg-vt">☰ Full list</span>${M.length?`<i>${M.length}</i>`:""}</button></div>${bLgCardsHTML(M)}`};
function bLgFullWin(){let w=document.getElementById("bLgWin");if(!bLgFwOpen){return}const A=bLgFwList().sort(bLgByDate),P=Math.max(1,Math.ceil(A.length/BLGP));bLgFlPage=Math.min(Math.max(0,bLgFlPage),P-1);const pg=A.slice(bLgFlPage*BLGP,bLgFlPage*BLGP+BLGP);
  const inn=A.filter(t=>t.kind==="inc").reduce((s,t)=>s+(+t.amt||0),0),out=A.filter(t=>t.kind!=="inc"&&t.kind!=="nt").reduce((s,t)=>s+(+t.amt||0),0);
  const h=`<div class="blw-bg" data-lgfwx></div><div class="blw" role="dialog" aria-label="Full list" style="--c:rgb(var(--tL))"><div class="blw-h"><span><b>${bPerLab()}</b><small>${A.length} transaction${A.length===1?"":"s"}</small></span><span class="blw-tot">${inn?`<em class="in">+${bMoney(inn)}</em>`:""}${out?`<em class="out">\u2212${bMoney(out)}</em>`:""}</span><button type="button" class="blw-x" data-lgfwx aria-label="Close">✕</button></div>
    <div class="blw-list">${pg.map(t=>`<div class="blw-r" data-lgwte="${t.id}" role="button" tabindex="0" aria-label="Edit ${esc(bLgNm(t))}"><div class="blw-t"><b${bLgLinked(t)?` style="color:${bLgCol(t.cat,bLgK(t.kind))}"`:""}>${esc(bLgNm(t))}</b><span class="${bLgAC(t)}">${bLgAmt(t)}</span></div><div class="blw-d">${esc(bLgDate(t.date))}${t.time?", "+bLgT12(t.time):""}<i>·</i>${bLgMerch(t)?esc(bLgMerch(t)):"No merchant"}<i>·</i><em style="color:${bLgCol(t.cat,bLgK(t.kind))};font-style:normal">${esc(t.cat||"No category")}</em><i>·</i>${esc(bLgTyName(t))}</div></div>`).join("")}</div>
    <div class="blw-f blw-pg"><button type="button" class="btn ghost" data-lgfwp="${bLgFlPage-1}"${bLgFlPage<=0?" disabled":""}>‹</button><span class="blw-nums">${Array.from({length:P},(_,i)=>`<button type="button" data-lgfwp="${i}" aria-current="${i===bLgFlPage}">${i+1}</button>`).join("")}</span><button type="button" class="btn ghost" data-lgfwp="${bLgFlPage+1}"${bLgFlPage>=P-1?" disabled":""}>›</button></div></div>`;
  if(!w){w=document.createElement("div");w.id="bLgWin";document.body.appendChild(w)}w.innerHTML=h}
window.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-lgfw],[data-lgfwx],[data-lgfwp]");if(!t)return;e.preventDefault();e.stopImmediatePropagation();const d=t.dataset;
  if(d.lgfw!=null){bLgFwOpen=true;bLgFlPage=0;bLgFullWin();return}
  if(d.lgfwx!=null){bLgFwOpen=false;const w=document.getElementById("bLgWin");if(w)w.remove();return}
  if(d.lgfwp!=null){bLgFlPage=+d.lgfwp;bLgFullWin()}},true);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&bLgFwOpen){bLgFwOpen=false;const w=document.getElementById("bLgWin");if(w)w.remove()}});
/* v1812: Import a bank / card statement PDF into Transactions. Read on this device (nothing uploaded), pick the bank, review, then import. */
const BLGBANKS=[["auto","Auto-detect"],["boa","Bank of America"],["chase","Chase"],["wf","Wells Fargo"],["truist","Truist"],["alpine","Alpine Bank"],["citi","Citi"],["cap1","Capital One"],["paypal","PayPal"],["cashapp","Cash App"],["other","Other bank"]];
let bLgImp=null;/* {bank, rows:[{on,date,name,amt,kind,dup}], file, msg} */
function bLgPdfLib(){if(window.pdfjsLib)return Promise.resolve(window.pdfjsLib);return new Promise((ok,no)=>{const s=document.createElement("script");s.src="js/vendor/pdf.min.js";s.onload=()=>{try{window.pdfjsLib.GlobalWorkerOptions.workerSrc="js/vendor/pdf.worker.min.js"}catch(_){}ok(window.pdfjsLib)};s.onerror=()=>no(new Error("load"));document.head.appendChild(s)})}
async function bLgPdfLines(buf){const lib=await bLgPdfLib();const doc=await lib.getDocument({data:buf}).promise;const out=[];
  for(let pn=1;pn<=doc.numPages;pn++){const pg=await doc.getPage(pn);const tc=await pg.getTextContent();const items=tc.items.filter(i=>i.str&&i.str.trim()).map(i=>({s:i.str,x:i.transform[4],y:i.transform[5],w:i.width||0}));
    items.sort((a,b)=>b.y-a.y||a.x-b.x);const L=[];items.forEach(it=>{let l=L.find(l=>Math.abs(l.y-it.y)<3);if(!l)L.push(l={y:it.y,items:[]});l.items.push(it)});
    L.sort((a,b)=>b.y-a.y).forEach(l=>{l.items.sort((a,b)=>a.x-b.x);out.push({page:pn,items:l.items,text:l.items.map(i=>i.s).join(" ").replace(/\s+/g," ").trim()})})}
  try{doc.destroy()}catch(_){}return out}
const BLGMON={jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,sept:9,oct:10,nov:11,dec:12};
const BLGAMT=/^\(?[-+]?\s?\$?\s?-?\d{1,3}(?:,\d{3})*\.\d{2}\)?-?(?:\s?(?:CR|DR))?$/i;
function bLgParseAmt(s){let t=s.replace(/\s/g,"");const neg=/^\(.*\)$/.test(t)||/^-/.test(t)||/-$/.test(t)||/^\$?-/.test(t)||/DR$/i.test(t);const cr=/CR$/i.test(t);const v=parseFloat(t.replace(/[^\d.]/g,""));return {v,neg:neg&&!cr,cr}}
/* v1885: statement year - only from text that is clearly a date: "Oct 3, 2026", "10/03/2026", "October 2026", "2026-10-03".
   The most common such year wins; years more than 10 back or more than 1 ahead are ignored. */
function bLgYearOk(y){const Y=+today().slice(0,4);return y>=Y-10&&y<=Y+1}
function bLgStmtYear(all){const c={};const add=y=>{y=+y;if(y<100)y+=2000;if(bLgYearOk(y))c[y]=(c[y]||0)+1};
  const MO="(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\\.?";
  (all.match(new RegExp(MO+"\\s*\\d{1,2}(?:st|nd|rd|th)?,?\\s+(20\\d{2})\\b","gi"))||[]).forEach(x=>add(x.match(/(20\d{2})\b/)[1]));
  (all.match(new RegExp(MO+"\\s+(20\\d{2})\\b","gi"))||[]).forEach(x=>add(x.match(/(20\d{2})\b/)[1]));
  (all.match(/\b\d{1,2}\/\d{1,2}\/(20\d{2}|\d{2})\b/g)||[]).forEach(x=>add(x.split("/")[2]));
  (all.match(/\b(20\d{2})-\d{2}-\d{2}\b/g)||[]).forEach(x=>add(x.slice(0,4)));
  const best=Object.entries(c).sort((a,b)=>b[1]-a[1]||b[0]-a[0])[0];return best?+best[0]:+today().slice(0,4)}
function bLgStatement(lines,bank){const all=lines.map(l=>l.text).join("\n");
  if(bank==="auto"){bank=/paypal/i.test(all)?"paypal":/cash app|cash\.app|date\s+description\s+details\s+fee\s+amount/i.test(all)?"cashapp":/truist/i.test(all)?"truist":/alpine bank/i.test(all)?"alpine":/bank of america/i.test(all)?"boa":/wells fargo/i.test(all)?"wf":/\bchase\b|jpmorgan/i.test(all)?"chase":/capital one/i.test(all)?"cap1":/citi(bank|cards?|\b)/i.test(all)?"citi":"other"}
  const credit=/new balance|minimum payment|credit limit|payment due date/i.test(all)||bank==="cap1"&&!/checking|360 performance savings/i.test(all);
  /* statement year + period end month (for Dec -> Jan statements) */
  const yr=bLgStmtYear(all);/* v1885: the year comes from real dates only (not store numbers / IDs) */
  let endMo=12,yr2=yr;const pm=all.match(/(?:to|through|thru|-|–)\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+\d{1,2},?\s+(20\d{2})/i)||all.match(/(?:to|through|thru|-|–)\s*(\d{1,2})\/\d{1,2}\/((?:20)?\d{2})/i);if(!pm){const ao=all.match(/new balance as of\s*(\d{1,2})\/\d{1,2}\/((?:20)?\d{2})/i);if(ao){endMo=+ao[1];yr2=+ao[2]<100?2000+ +ao[2]:+ao[2]}}if(pm){endMo=isNaN(+pm[1])?BLGMON[pm[1].toLowerCase()]:+pm[1];yr2=+pm[2]<100?2000+ +pm[2]:+pm[2]}
  /* column positions for banks that split deposits / withdrawals into two columns */
  let colIn=null,colOut=null,colBal=null;
  const rows=[];let sect="";let anyNeg=false;
  lines.forEach(l=>{const t=l.text,lt=t.toLowerCase();
    const hdr=l.items.length<=8&&!/\d{1,3}(?:,\d{3})*\.\d{2}/.test(t);
    if(hdr){if(/deposit|credit|addition|payments? (?:and|&) credits|payments?, credits|refund/.test(lt)&&!/withdraw|debit|subtraction/.test(lt))sect="in";else if(/withdraw|debit|subtraction|purchase|checks? paid|fees?|charges|card transactions|electronic payments|atm/.test(lt)&&!/deposit|credit/.test(lt))sect="out";else if(/payments?/.test(lt)&&credit)sect="pay";else if(/transactions/.test(lt)&&credit)sect="out";
      l.items.forEach(i=>{const s=i.s.toLowerCase();if(/deposits?|credits?|additions/.test(s)&&/^(deposits?|credits?|deposits\/credits|additions)/.test(s.trim()))colIn=i.x+i.w;if(/^(withdrawals?|debits?|withdrawals\/debits|subtractions)/.test(s.trim()))colOut=i.x+i.w;if(/balance/.test(s))colBal=i.x+i.w})}
    if(/beginning balance|ending balance|balance forward|previous balance|new balance|daily (ending )?balance|total |^total|subtotal|statement balance|minimum payment|available credit|credit limit|interest charged|year-to-date|ytd/i.test(t))return;
    const toks=l.items.map(i=>i.s.trim()).filter(Boolean);if(toks.length<2)return;
    /* date at the start */
    let m=/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?$/.exec(toks[0]);let mo,dd,yy=null,used=1;
    if(m){mo=+m[1];dd=+m[2];if(m[3])yy=+m[3]<100?2000+ +m[3]:+m[3];if(yy&&!bLgYearOk(yy))yy=null}
    else{const m2=/^(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|0ct|nov|dec)[a-z]*\.?(?:\s*(\d{1,2}))?,?$/i.exec(toks[0]);if(!m2)return;mo=BLGMON[m2[1].toLowerCase().replace(/^0/,"o")];/* v1884: "Oct3", "0ct3", "Oct.3," are the date column too - so they never end up in the name */if(m2[2])dd=+m2[2];else{dd=+toks[1];used=2;if(!dd)return}}
    if(!(mo>=1&&mo<=12&&dd>=1&&dd<=31))return;
    /* a second date (posting date) right after - skip it */
    if(toks[used]&&(/^\d{1,2}\/\d{1,2}(\/\d{2,4})?$/.test(toks[used])||/^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{1,2}$/i.test(toks[used])))used++;
    else if(toks[used]&&/^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?$/i.test(toks[used])&&/^\d{1,2}$/.test(toks[used+1]||""))used+=2;
    /* amounts = money-looking tokens (with their x) */
    const amts=[];const desc=[];l.items.forEach((it,ix)=>{const s=it.s.trim();if(!s)return;if(BLGAMT.test(s))amts.push({...bLgParseAmt(s),x:it.x+it.w});});
    if(!amts.length)return;
    const words=toks.slice(used).filter(s=>!BLGAMT.test(s)&&!/^(USD|EUR|GBP|CAD|AUD|MXN|\+|-|=)$/.test(s)&&!/^[+-]?\s?\$\d+$/.test(s));let name=words.join(" ").replace(/\s+/g," ").replace(/\s*[\$+=-]\s*$/,"").trim();if(/^\d{3,6}$/.test(name))name="Check #"+name;if(!name||/^balance$/i.test(name))return;
    let a=amts[0],kind="";
    if(colIn!=null&&colOut!=null){const cand=amts.filter(q=>colBal==null||Math.abs(q.x-colBal)>Math.abs(q.x-Math.min(Math.abs(q.x-colIn)<Math.abs(q.x-colOut)?colIn:colOut)));const q=cand[0]||amts[0];a=q;kind=Math.abs(q.x-colIn)<Math.abs(q.x-colOut)?"inc":"exp"}
    else if(bank==="paypal"){a=amts[0]}else if(bank==="cashapp"){a=amts[amts.length-1]}else{if(amts.length>=2&&(colBal!=null||lines.some(x=>/balance/i.test(x.text)&&x.items.length<=8)))a=amts[amts.length-2];else a=amts[amts.length-1]}
    if(a.neg)anyNeg=true;
    if(!yy){yy=yr2;if(endMo<=2&&mo>=11)yy=yr2-1}
    const date=yy+"-"+String(mo).padStart(2,"0")+"-"+String(dd).padStart(2,"0");
    rows.push({date,name,amt:Math.round(a.v*100)/100,neg:a.neg,cr:a.cr,pos:/^\+/.test((l.items.find(i=>i.x+i.w===a.x)||{s:""}).s.trim())||toks.includes("+")||/\+\s*\$?\s*[\d,]+\.\d{2}\s*$/.test(t),sect,kind})});
  const wallet=bank==="paypal"||bank==="cashapp";const anyPos=rows.some(r=>r.pos);
  rows.forEach(r=>{if(r.kind)return;
    if(wallet){const mv=/transfer (to|from) (your )?bank|cash ?out|add(ed)? cash|bank deposit to pp|deposit from bank|standard (deposit|transfer)|instant (deposit|transfer)|general (card deposit|withdrawal)|withdraw(al)? to bank|transfer to debit|savings transfer|\bsavings\b.*transfer|transfer\b.*\bsavings|round ups|stock (buy|sell)|bitcoin (buy|sell)|paper money deposit/i.test(r.name)/* v1820: a transfer to/from a PERSON counts; only moves with your own savings/bank don't */;
      r.kind=mv?"nt":bank==="cashapp"?(r.pos?"inc":"exp"):(r.neg?"exp":"inc");return}
    if(credit){r.kind=r.sect==="pay"||r.sect==="in"||r.neg||r.cr?(/payment|thank you|autopay/i.test(r.name)?"nt":"inc"):"exp";return}
    if(r.sect==="in")r.kind="inc";else if(r.sect==="out")r.kind="exp";else if(anyPos)r.kind=r.pos?"inc":r.neg?"exp":"exp";else if(anyNeg)r.kind=r.neg?"exp":"inc";else r.kind="exp"});
  rows.forEach(r=>{if(!r.bank)r.bank=bank});return {bank,credit,rows:rows.filter(r=>r.amt>0)}}
function bLgImpWin(){let w=document.getElementById("bLgImpWin");if(!bLgImp){if(w)w.remove();return}const I=bLgImp,R=I.rows||[],on=R.filter(r=>r.on).length;
  const kindLbl=k=>k==="inc"?"In":k==="nt"?"Doesn't count":"Out";
  const h=`<div class="blw-bg" data-lgimpx></div><div class="blw blim" role="dialog" aria-label="Import statement" style="--c:rgb(var(--tL))"><div class="blw-h"><span><b>Import statement</b><small>${I.file?esc(I.file):"PDF from your bank"}</small></span><button type="button" class="blw-x" data-lgimpx aria-label="Close">✕</button></div>
    <div class="blim-top"><div class="blim-banks">${BLGBANKS.map(([k,n])=>`<button type="button" data-lgbank="${k}" aria-pressed="${I.bank===k}">${n}</button>`).join("")}</div>
    <label class="btn blim-pick">${R.length?"Choose another PDF":"Choose statement PDF"}<input type="file" id="lgImpFile" accept="application/pdf,.pdf" hidden></label>${I.msg?`<p class="blim-msg">${I.msg}</p>`:""}</div>
    <div class="blw-list blim-list">${R.length?R.map((r,i)=>`<div class="blim-r${r.on?"":" off"}"><button type="button" class="blim-ck" data-lgimpck="${i}" aria-pressed="${r.on}" aria-label="Include">${r.on?"✓":""}</button><span class="blim-d">${esc(bLgDate(r.date).replace(/,? \d{4}$/,""))}<small class="blim-y">${esc((r.date||"").slice(0,4))}</small></span><span class="blim-n"><span class="blim-nt" contenteditable="true" spellcheck="false" enterkeyhint="done" data-lgimpn="${i}">${esc(r.name)}</span>${r.dup?`<small>Already in your transactions</small>`:""}</span><button type="button" class="blim-k ${r.kind}" data-lgimpk="${i}">${kindLbl(r.kind)}</button><span class="blim-a ${r.kind==="inc"?"in":r.kind==="nt"?"nt":"out"}">${r.kind==="inc"?"+":r.kind==="nt"?"":"\u2212"}$<span class="blim-at" contenteditable="true" inputmode="decimal" enterkeyhint="done" data-lgimpa="${i}">${(+r.amt).toFixed(2)}</span></span></div>`).join(""):`<p class="blg-empty">Pick your bank (or leave Auto-detect), then choose the statement PDF you downloaded from your bank. It's read on this device - nothing is uploaded.</p>`}</div>
    <div class="blw-f">${R.length?`<span>${R.length} found · ${on} selected</span><button type="button" class="btn" data-lgimpgo${on?"":" disabled"}>Import ${on}</button>`:`<span></span>`}</div></div>`;
  if(!w){w=document.createElement("div");w.id="bLgImpWin";document.body.appendChild(w)}w.innerHTML=h}
async function bLgImpRead(file){bLgImp.file=file.name;bLgImp.msg="Reading…";bLgImp.rows=[];bLgImp.__silent||bLgImpWin();try{const buf=await file.arrayBuffer();bLgImp.buf=buf;const lines=await bLgPdfLines(buf);bLgImpParse(lines)}catch(e){bLgImp.msg="Couldn't read that PDF. If it's a scan or photo of a paper statement, download the statement from your bank's website instead.";bLgImpWin()}}
function bLgImpParse(lines){bLgImp.lines=lines;const S=bLgStatement(lines,bLgImp.bank);const have=new Set(LG().map(t=>t.date+"|"+(+t.amt).toFixed(2)+"|"+(t.name||"").toLowerCase().slice(0,12)));
  bLgImp.rows=bLgDupMark(S.rows);
  const bn=S.bname!=null?S.bname||"a bank I don't recognize":(BLGBANKS.find(b=>b[0]===S.bank)||["","Other bank"])[1];bLgImp.msg=bLgImp.rows.length?`${bLgImp.bank==="auto"?"Looks like "+bn+". ":""}Check the list - untick anything that isn't a transaction, tap In / Out to fix a type.`:`No transactions found. If it's a scan or photo, download the statement from your bank's website instead${bLgImp.bank==="auto"?", or pick your bank above":""}.`;bLgImp.__silent||bLgImpWin()}
window.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-lgimp],[data-lgimpx],[data-lgbank],[data-lgimpck],[data-lgimpk],[data-lgimpgo]");if(!t)return;e.preventDefault();e.stopImmediatePropagation();const d=t.dataset;
  if(d.lgimp!=null){bLgImp={bank:"auto",rows:[]};bLgImpWin();return}
  if(d.lgimpx!=null){bLgImp=null;bLgImpWin();return}
  if(!bLgImp)return;
  if(d.lgbank){if(bLgImp.multi||bLgImp.__silent)return;bLgImp.bank=d.lgbank;if(bLgImp.groups&&bLgImp.groups.some(g=>g.file&&!g.img)){bLgBankAll();return}if(bLgImp.lines)bLgImpParse(bLgImp.lines);else bLgImpWin();return}
  if(d.lgimpck!=null){const r=bLgRows()[+d.lgimpck];r.on=!r.on;bLgImpWin();return}
  if(d.lgimpk!=null){const r=bLgRows()[+d.lgimpk];r.kind=r.kind==="exp"?"inc":r.kind==="inc"?"nt":"exp";bLgImpWin();return}
  if(d.lgimpgo!=null){window.__lgNoFlip=Date.now();const A=bLgImp.rows.filter(r=>r.on);A.forEach(r=>{try{bLgNameDate(r)}catch(_){}});{const c={};A.forEach(r=>{const y=+(r.date||"").slice(0,4);if(bLgYearOk(y))c[y]=(c[y]||0)+1});const b=Object.entries(c).sort((x,y)=>y[1]-x[1])[0],Yb=b?+b[0]:+today().slice(0,4);A.forEach(r=>{if(/^\d{4}-/.test(r.date||"")&&!bLgYearOk(+r.date.slice(0,4)))r.date=Yb+r.date.slice(4)})}let at=Date.now();let no=LG().reduce((m,t)=>Math.max(m,t.no||0),0);const imp=uid(),ibank=bLgImp.bank||"auto";const G=bLgImp.groups&&bLgImp.groups.length>1?bLgImp.groups:null;const gImp=G?G.map(()=>uid()):null;if(G)G.forEach(g=>{if(g.n)bLgImpSize(ibank,g.n)});else bLgImpSize(ibank,bLgImp.rows.length);A.forEach(r=>LG().push({id:uid(),no:++no,imp:G&&r.g!=null?gImp[r.g]:imp,ibank,bank:r.bname!=null?r.bname:bLgBankName(ibank!=="auto"?ibank:r.bank),at:at++,name:r.name,amt:r.amt,date:r.date,time:"",merchant:"",kind:r.kind,cat:"",item:"",ty:r.kind==="inc"?"dep":r.kind==="nt"?"":"tx"}));try{bLgRulesRun(LG().slice(-A.length))}catch(_){}try{const NW=LG().slice(-A.length);NW.forEach(t=>{t.lkAsk=1});const ids=new Set(NW.map(t=>t.id));setTimeout(()=>{try{bTxMOpen(ids,"imp")}catch(_){}},900)}catch(_){}
    try{save()}catch(_){}const last=A.map(r=>r.date).sort().pop();if(last)setTimeout(()=>{try{bGoDate(last,"M",true)}catch(e){console.error(e)}},0);/* v2065: the whole page goes to the statement's month */try{localStorage.setItem("aot-blgorg","0")}catch(_){}bLgImp=null;bLgImpWin();toast(A.length+" transaction"+(A.length===1?"":"s")+" imported");bLgRe()}},true);
document.addEventListener("change",e=>{if(e.target&&e.target.id==="lgImpFile"&&e.target.files&&e.target.files[0]&&bLgImp)bLgImpRead(e.target.files[0])});
/* the Import button sits next to + Add transaction */
{const _p=bLgPlain;bLgPlain=function(){return _p().replace(`<button type="button" class="blg-plus" data-lgadd aria-label="Add a transaction">＋ Add transaction</button>`,`<div class="blg-adds"><button type="button" class="blg-plus" data-lgadd aria-label="Add a transaction">＋ Add transaction</button><button type="button" class="blg-plus blg-impb" data-lgimp aria-label="Import a statement PDF">⇪ Import statement</button></div>`)}}
/* v1815: import a screenshot or photo too - the words are read off the picture on this device, then the same bank rules run.
   Screenshots of banking apps put the date as a heading ("Dec 18", "Today") with transactions under it - that's handled too. */
function bLgOcrLib(){if(window.Tesseract)return Promise.resolve(window.Tesseract);return new Promise((ok,no)=>{const s=document.createElement("script");s.src="js/vendor/tesseract/tesseract.min.js";s.onload=()=>ok(window.Tesseract);s.onerror=()=>no(new Error("load"));document.head.appendChild(s)})}
let bLgOcrW=null;
async function bLgOcrLines(file,onp){const T=await bLgOcrLib();const base=new URL("js/vendor/tesseract/",location.href).href;
  if(!bLgOcrW)bLgOcrW=await T.createWorker("eng",1,{workerPath:base+"worker.min.js",corePath:base,langPath:base,gzip:true,logger:m=>{if(onp&&m&&m.status==="recognizing text")onp(m.progress)}});
  const {data}=await bLgOcrW.recognize(file);const fix=s=>{let t=s.trim();if(/^[+-]?S\d/.test(t))t=t.replace(/S(?=\d)/,"$");if(/^[+-]?\$?\d{1,3}(?:[.,]\d{3})*,\d{2}$/.test(t))t=t.replace(/,(\d{2})$/,".$1");t=t.replace(/^\$\s+/,"$");return t};
  return (data.lines||[]).map(l=>{const items=(l.words||[]).filter(w=>w.text&&w.text.trim()&&(w.confidence==null||w.confidence>20)).map(w=>({s:fix(w.text),x:w.bbox.x0,w:w.bbox.x1-w.bbox.x0,y:-w.bbox.y0}));return {page:1,items,text:items.map(i=>i.s).join(" ")}}).filter(l=>l.items.length)}
/* screenshot rule: a line that is only a date sets the date for the lines under it */
{const _st=bLgStatement;bLgStatement=function(lines,bank){const S=_st(lines,bank);if(S.rows.length||!bLgImp||!bLgImp.img)return S;
  const now=new Date(),T0=today(),rows=[];let cur="";const MON="(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*";
  const asDate=t=>{t=t.trim().replace(/^(mon|tue|wed|thu|fri|sat|sun)[a-z]*,?\s*/i,"");let m;
    if(/^today$/i.test(t))return T0;if(/^yesterday$/i.test(t)){const d=new Date(now);d.setDate(d.getDate()-1);return d.toISOString().slice(0,10)}
    if((m=new RegExp("^"+MON+"\\.?\\s*(\\d{1,2})(?:,?\\s*(20\\d{2}))?$","i").exec(t))){const mo=BLGMON[m[1].toLowerCase().slice(0,m[1].toLowerCase()==="sept"?4:3)]||BLGMON[m[1].toLowerCase()];let y=m[3]?+m[3]:now.getFullYear();let ds=y+"-"+String(mo).padStart(2,"0")+"-"+String(+m[2]).padStart(2,"0");if(!m[3]&&ds>T0)ds=(y-1)+ds.slice(4);return ds}
    if((m=/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?$/.exec(t))){let y=m[3]?(+m[3]<100?2000+ +m[3]:+m[3]):now.getFullYear();let ds=y+"-"+String(+m[1]).padStart(2,"0")+"-"+String(+m[2]).padStart(2,"0");if(!m[3]&&ds>T0)ds=(y-1)+ds.slice(4);return ds}
    return ""};
  lines.forEach(l=>{const t=l.text.trim();const amts=l.items.filter(i=>BLGAMT.test(i.s));if(!amts.length){const d=asDate(t);if(d)cur=d;return}
    if(/balance|available|total|pending total/i.test(t))return;if(!cur)return;
    const a=bLgParseAmt(amts[amts.length-1].s);const name=l.items.filter(i=>!BLGAMT.test(i.s)&&!/^[+=-]$/.test(i.s)).map(i=>i.s).join(" ").replace(/\s+/g," ").trim();if(!name||a.v<=0)return;
    rows.push({date:cur,name,amt:Math.round(a.v*100)/100,neg:a.neg,cr:a.cr,pos:/^\+/.test(amts[amts.length-1].s.trim())||l.items.some(i=>i.s==="+"),sect:"",kind:""})});
  const anyNeg=rows.some(r=>r.neg),anyPos=rows.some(r=>r.pos);rows.forEach(r=>{r.kind=anyPos&&!anyNeg?(r.pos?"inc":"exp"):(r.neg?"exp":anyNeg?"inc":"exp")});
  return {bank:S.bank,credit:S.credit,rows}}}
async function bLgImpReadImg(file){bLgImp.file=file.name;bLgImp.img=true;bLgImp.msg="Reading the picture… 0%";bLgImp.rows=[];bLgImpWin();
  try{const lines=await bLgOcrLines(file,p=>{if(!bLgImp)return;bLgImp.msg="Reading the picture… "+Math.round(p*100)+"%";const m=document.querySelector("#bLgImpWin .blim-msg");if(m)m.textContent=bLgImp.msg});if(!bLgImp)return;bLgImpParse(lines);if(bLgImp.rows.length)bLgImp.msg+=" Read from a picture - double-check the amounts."}
  catch(e){if(!bLgImp)return;bLgImp.msg="Couldn't read that picture. Try a sharper screenshot, or the PDF from your bank.";bLgImpWin()}}
document.addEventListener("change",e=>{const t=e.target;if(!t||t.id!=="lgImpFile"||!t.files||!t.files[0]||!bLgImp)return;const f=t.files[0];if(/^image\//.test(f.type)||/\.(png|jpe?g|heic|heif|webp)$/i.test(f.name)){e.stopImmediatePropagation();bLgImpReadImg(f)}else{bLgImp.img=false}},true);
{const _w=bLgImpWin;bLgImpWin=function(){_w();const i=document.getElementById("lgImpFile");if(i){i.setAttribute("accept","application/pdf,.pdf,image/*");const l=i.closest("label");if(l&&l.firstChild&&l.firstChild.nodeType===3)l.firstChild.textContent=(bLgImp&&bLgImp.rows&&bLgImp.rows.length)?"Choose another file":"Choose PDF, screenshot or photo"}const e=document.querySelector("#bLgImpWin .blg-empty");if(e&&bLgImp&&!bLgImp.rows.length&&!bLgImp.msg)e.innerHTML="Pick your bank (or leave Auto-detect), then choose the statement PDF from your bank - or a screenshot / photo of it or of your banking app. It's read on this device - nothing is uploaded."}}
/* v1816: tougher PDF reading.
   1) Some banks write a whole row as one piece of text ("12/04 ACME PAYROLL 1,500.00") - split those into words so the date and amount are found.
   2) Some PDFs are just pictures of pages (scanned) - if there's no text, read each page as a picture instead. */
{const _pl=bLgPdfLines;bLgPdfLines=async function(buf){let lines=await _pl(buf.slice(0));
  lines=lines.map(l=>{const items=[];l.items.forEach(it=>{const parts=it.s.split(/\s+/).filter(Boolean);if(parts.length<=1){items.push(it);return}const tot=it.s.length||1;let off=0;parts.forEach(w=>{const i=it.s.indexOf(w,off);items.push({s:w,x:it.x+(it.w||0)*(i/tot),w:(it.w||0)*(w.length/tot),y:it.y});off=i+w.length})});
    /* glue a lone "-" / "$" / "+" to the number after it */
    const out=[];items.forEach(it=>{const pv=out[out.length-1];if(pv&&/^[-+$]$|^-\$$/.test(pv.s)&&/^\$?\d[\d,]*\.\d{2}$/.test(it.s)){pv.s=pv.s+it.s;pv.w=it.x+it.w-pv.x}else out.push({...it})});
    return {page:l.page,items:out,text:out.map(i=>i.s).join(" ")}});
  const hasText=lines.some(l=>/\d/.test(l.text));if(hasText)return lines;
  /* scanned PDF - OCR each page */
  const lib=await bLgPdfLib();const doc=await lib.getDocument({data:buf.slice(0)}).promise;let all=[];
  for(let pn=1;pn<=Math.min(doc.numPages,12);pn++){const pg=await doc.getPage(pn);const vp=pg.getViewport({scale:2});const cv=document.createElement("canvas");cv.width=vp.width;cv.height=vp.height;await pg.render({canvasContext:cv.getContext("2d"),viewport:vp}).promise;
    if(bLgImp){bLgImp.msg="This PDF is a scan - reading page "+pn+" of "+doc.numPages+"…";const m=document.querySelector("#bLgImpWin .blim-msg");if(m)m.textContent=bLgImp.msg}
    const blob=await new Promise(r=>cv.toBlob(r,"image/png"));cv.width=cv.height=0;const L=await bLgOcrLines(blob);all=all.concat(L.map(l=>({...l,page:pn})))}
  try{doc.destroy()}catch(_){}if(bLgImp)bLgImp.img=true;return all}}
/* v1817: picture reading - review fixes.
   - Rebuild rows from the words' positions ourselves: the reader sometimes treats the amount column as a separate block, which split merchants from their amounts and lost those rows.
   - Keep low-confidence words (amounts were being thrown away), fix common misreads (O→0, S→$, long dashes → minus).
   - Use both rules on every picture (date at the start of the row AND date headings) and keep every transaction found. */
bLgOcrLines=async function(file,onp){const T=await bLgOcrLib();const base=new URL("js/vendor/tesseract/",location.href).href;
  if(!bLgOcrW)bLgOcrW=await T.createWorker("eng",1,{workerPath:base+"worker.min.js",corePath:base,langPath:base,gzip:true,logger:m=>{if(onp&&m&&m.status==="recognizing text")onp(m.progress)}});
  try{await bLgOcrW.setParameters({tessedit_pageseg_mode:window.__psm||"11",preserve_interword_spaces:"1"})}catch(_){}
  const {data}=await bLgOcrW.recognize(file);
  const fix=s=>{let t=s.trim().replace(/[\u2012\u2013\u2014\u2212]/g,"-");
    if(/^[+-]?[S$5]?\$?[\dOolI,]+[.,][\dOolI]{2}$/.test(t)&&/[.,][\dOolI]{2}$/.test(t)){t=t.replace(/^([+-]?)S(?=[\dOolI])/,"$1$").replace(/[Oo](?=[\d,.]|$)/g,"0").replace(/(?<=\d)[lI]|[lI](?=\d)/g,"1")}
    if(/^\d{1,2}\/[\dOolI]{1,2}(\/[\dOolI]{2,4})?$/.test(t)||/^[\dOolI]{1,2}\/\d{1,2}(\/\d{2,4})?$/.test(t))t=t.replace(/[Oo]/g,"0").replace(/[lI]/g,"1");
    if(/^[+-]?\$?\d{1,3}(?:[.,]\d{3})*,\d{2}$/.test(t))t=t.replace(/,(\d{2})$/,".$1");
    t=t.replace(/^\$\s+/,"$").replace(/^([+-])\s*\$\s*/,"$1$");return t};
  /* photos are often a little tilted: measure the tilt from the reader's own lines and straighten before grouping */
  const sl=[];(data.lines||[]).forEach(l=>{const b=l.baseline;if(b&&b.x1-b.x0>80)sl.push((b.y1-b.y0)/(b.x1-b.x0))});sl.sort((a,b)=>a-b);const k=sl.length?sl[sl.length>>1]:0;
  const words=[];(data.words||[]).forEach(w=>{if(!w.text||!w.text.trim())return;const dy=k*((w.bbox.x0+w.bbox.x1)/2);words.push({s:fix(w.text),x:w.bbox.x0,w:w.bbox.x1-w.bbox.x0,top:w.bbox.y0-dy,bot:w.bbox.y1-dy,c:w.confidence||0})});
  {const hs=words.map(w=>w.bot-w.top).sort((a,b)=>a-b);window.__ocrLH=hs.length?hs[hs.length>>1]:0}
  words.sort((a,b)=>(a.top+a.bot)/2-(b.top+b.bot)/2);const rows=[];
  words.forEach(w=>{const cy=(w.top+w.bot)/2,h=w.bot-w.top;const r=rows.find(r=>Math.abs(r.cy-cy)<Math.max(5,Math.min(r.h,h)*0.55));if(r){r.items.push(w);r.cy=(r.cy*(r.items.length-1)+cy)/r.items.length;r.h=Math.max(r.h,h)}else rows.push({cy,h,items:[w]})});
  rows.sort((a,b)=>a.cy-b.cy);
  return rows.map(r=>{r.items.sort((a,b)=>a.x-b.x);const items=[];r.items.forEach(it=>{const pv=items[items.length-1];if(pv&&/^[-+$]$|^-\$$|^\+\$$/.test(pv.s)&&/^\$?\d[\d,]*\.\d{2}$/.test(it.s)){pv.s=pv.s+it.s;pv.w=it.x+it.w-pv.x;pv.c=Math.min(pv.c,it.c)}else items.push({s:it.s,x:it.x,w:it.w,y:-r.cy,c:it.c})});return {page:1,items,text:items.map(i=>i.s).join(" ")}}).filter(l=>l.items.length)};
/* run both rules on pictures and keep everything (no doubles) */
{const _st=bLgStatement;bLgStatement=function(lines,bank){if(!bLgImp||!bLgImp.img)return _st(lines,bank);
  const A=_st(lines,bank);const save=bLgImp.img;bLgImp.img=true;
  /* force the date-heading rule by asking with no statement rows: run it on the lines that the statement rule didn't use */
  const used=new Set(A.rows.map(r=>r.date+"|"+r.amt+"|"+r.name));
  const B=bLgHeadRule(lines);const rows=A.rows.slice();B.forEach(r=>{const m=rows.find(a=>a.amt===r.amt&&a.name===r.name&&a.date===r.date);if(m)m.kind=r.kind});/* v1825: count, don't just match - if B found two "From Savings $20" and A found one, the second one is real too */
  {const ka=r=>r.amt.toFixed(2)+"|"+(r.name||"").toLowerCase();const cA={},cB={};A.rows.forEach(r=>{cA[ka(r)]=(cA[ka(r)]||0)+1});B.forEach(r=>{const k=ka(r);cB[k]=(cB[k]||0)+1;if(cB[k]>(cA[k]||0))rows.push(r)})}bLgImp.img=save;
  /* v1824: order by where each row sits on the page */
  const lineOf=new Map(),taken=new Set();rows.forEach(r=>{const a=r.amt.toFixed(2),w=(r.name||"").split(" ")[0].toLowerCase();let li=lines.findIndex((l,i)=>!taken.has(i)&&l.text.replace(/,/g,"").includes(a)&&l.text.toLowerCase().includes(w));if(li<0)li=lines.findIndex((l,i)=>!taken.has(i)&&l.text.replace(/,/g,"").includes(a));if(li>=0)taken.add(li);lineOf.set(r,li<0?1e9:li)});
  rows.map((r,i)=>[r,i]).sort((x,y)=>(lineOf.get(x[0])-lineOf.get(y[0]))||(x[1]-y[1])).forEach((x,i)=>rows[i]=x[0]);return {bank:A.bank,credit:A.credit,rows}}}
function bLgHeadRule(lines){const now=new Date(),T0=today(),rows=[];let cur="";const MON="(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*";
  const asDate=t=>{t=t.trim().replace(/^(mon|tue|wed|thu|fri|sat|sun)[a-z]*,?\s*/i,"");let m;
    if(/^today$/i.test(t))return T0;if(/^yesterday$/i.test(t)){const d=new Date(now);d.setDate(d.getDate()-1);return d.toISOString().slice(0,10)}
    if((m=new RegExp("^"+MON+"\\.?\\s*(\\d{1,2})(?:,?\\s*(20\\d{2}))?$","i").exec(t))){const key=m[1].toLowerCase();const mo=BLGMON[key]||BLGMON[key.slice(0,3)];let y=m[3]?+m[3]:now.getFullYear();let ds=y+"-"+String(mo).padStart(2,"0")+"-"+String(+m[2]).padStart(2,"0");if(!m[3]&&ds>T0)ds=(y-1)+ds.slice(4);return ds}
    if((m=/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?$/.exec(t))){let y=m[3]?(+m[3]<100?2000+ +m[3]:+m[3]):now.getFullYear();let ds=y+"-"+String(+m[1]).padStart(2,"0")+"-"+String(+m[2]).padStart(2,"0");if(!m[3]&&ds>T0)ds=(y-1)+ds.slice(4);return ds}
    return ""};
  lines.forEach(l=>{const t=l.text.trim();const amts=l.items.filter(i=>BLGAMT.test(i.s));if(!amts.length){const d=asDate(t);if(d)cur=d;return}
    if(/balance|available|total/i.test(t))return;if(!cur)return;
    const last=amts[amts.length-1];const a=bLgParseAmt(last.s);const name=l.items.filter(i=>!BLGAMT.test(i.s)&&!/^[+=-]$/.test(i.s)).map(i=>i.s).join(" ").replace(/\s+/g," ").trim();if(!name||a.v<=0)return;
    rows.push({date:cur,name,amt:Math.round(a.v*100)/100,neg:a.neg,cr:a.cr,pos:/^\+/.test(last.s.trim())||l.items.some(i=>i.s==="+"),sect:"",kind:""})});
  const anyNeg=rows.some(r=>r.neg),anyPos=rows.some(r=>r.pos);rows.forEach(r=>{r.kind=r.pos?"inc":r.neg?"exp":anyPos?"exp":anyNeg?"inc":"exp"});return rows}
/* v1818: "Find missed" - the user draws a box around ONE transaction on their own statement/screenshot.
   We learn the layout from it (where the amount column is, which line holds the name, whether the date is in the row
   or a heading above), find every row laid out the same way, and remember the layout for that bank. */
const BLGTPLK="aot-imptpl";
function bLgTplGet(){try{return JSON.parse(localStorage.getItem(BLGTPLK)||"{}")}catch(_){return {}}}
function bLgTplSet(bank,t){try{const a=bLgTplGet();a[bank]=t;localStorage.setItem(BLGTPLK,JSON.stringify(a))}catch(_){}}
const BLGDATERX=/(today|yesterday|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s*\d{1,2}(?!\d)(?:(?:st|nd|rd|th))?(?:,?\s*20\d{2})?|\b\d{1,2}\/\d{1,2}(?:\/\d{2,4})?\b|\b20\d{2}-\d{2}-\d{2}\b)/i;
function bLgAsDate(t){t=(t||"").trim().replace(/^(mon|tue|wed|thu|fri|sat|sun)[a-z]*,?\s*/i,"").replace(/(\d)(st|nd|rd|th)\b/i,"$1");const now=new Date(),T0=today();let m;
  if(/^today$/i.test(t))return T0;if(/^yesterday$/i.test(t)){const d=new Date(now);d.setDate(d.getDate()-1);return d.toISOString().slice(0,10)}
  if((m=/^(20\d{2})-(\d{2})-(\d{2})$/.exec(t)))return t;
  const back=(y,mo,d,given)=>{let ds=y+"-"+String(mo).padStart(2,"0")+"-"+String(d).padStart(2,"0");if(!given&&ds>T0)ds=(y-1)+ds.slice(4);return ds};
  if((m=/^([a-z]+)\.?\s*(\d{1,2})(?:,?\s*(20\d{2}))?$/i.exec(t))){const k=m[1].toLowerCase();const mo=BLGMON[k]||BLGMON[k.slice(0,3)];if(!mo||+m[2]>31)return "";return back(m[3]?+m[3]:now.getFullYear(),mo,+m[2],!!m[3])}
  if((m=/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?$/.exec(t))){if(+m[1]>12||+m[2]>31)return "";return back(m[3]?(+m[3]<100?2000+ +m[3]:+m[3]):now.getFullYear(),+m[1],+m[2],!!m[3])}
  return ""}
/* words with positions, in the same pixels as the picture we show */
function bLgGlueWords(ws){ws.sort((a,b)=>(a.y0+a.y1)/2-(b.y0+b.y1)/2||a.x0-b.x0);const out=[];
  ws.forEach(w=>{const pv=out[out.length-1];if(pv&&/^[-+$]$|^[-+]\$$/.test(pv.s)&&/^\$?\d[\d,]*\.\d{2}$/.test(w.s)&&Math.abs((pv.y0+pv.y1)/2-(w.y0+w.y1)/2)<(w.y1-w.y0)*.6&&w.x0-pv.x1<(w.y1-w.y0)*1.5){pv.s=pv.s+w.s.replace(/^\$/,pv.s.endsWith("$")?"":"$");pv.x1=w.x1;pv.y0=Math.min(pv.y0,w.y0);pv.y1=Math.max(pv.y1,w.y1)}else out.push({...w})});return out}
async function bLgTraceSrc(){const I=bLgImp;if(!I)return null;if(I.tsrc)return I.tsrc;
  if(I.img&&I.fileObj){const url=URL.createObjectURL(I.fileObj);const im=await new Promise((r,j)=>{const x=new Image();x.onload=()=>r(x);x.onerror=j;x.src=url});
    if(!I.words){if(!bLgOcrW)await bLgOcrLines(I.fileObj);try{await bLgOcrW.setParameters({tessedit_pageseg_mode:I.ocrPsm||"11"})}catch(_){}const {data}=await bLgOcrW.recognize(await bLgPrepImg(I.fileObj,I.ocrK||1));const K=bLgPrepImg.k||1;const fx=s=>s.trim().replace(/[\u2012\u2013\u2014\u2212]/g,"-").replace(/^([+-]?)S(?=\d)/,"$1$").replace(/,(\d{2})$/,".$1");
      I.words=bLgGlueWords((data.words||[]).filter(w=>w.text&&w.text.trim()).map(w=>({s:fx(w.text),x0:w.bbox.x0/K,x1:w.bbox.x1/K,y0:w.bbox.y0/K,y1:w.bbox.y1/K})))}
    return I.tsrc={url,W:im.naturalWidth,H:im.naturalHeight,words:I.words||[]}}
  if(I.buf){const lib=await bLgPdfLib();const doc=await lib.getDocument({data:I.buf.slice(0)}).promise;const n=Math.min(doc.numPages,6),sc=1.6;const pages=[];let W=0,H=0;
    for(let pn=1;pn<=n;pn++){const pg=await doc.getPage(pn);const vp=pg.getViewport({scale:sc});const cv=document.createElement("canvas");cv.width=vp.width;cv.height=vp.height;await pg.render({canvasContext:cv.getContext("2d"),viewport:vp}).promise;pages.push({pg,vp,cv,off:H});W=Math.max(W,vp.width);H+=vp.height+12}
    const all=document.createElement("canvas");all.width=W;all.height=H;const cx=all.getContext("2d");cx.fillStyle="#fff";cx.fillRect(0,0,W,H);let words=[];
    for(const P of pages){cx.drawImage(P.cv,0,P.off);let ws=[];if(I.ocrPages&&I.ocrPages[P.pg.pageNumber]){ws=I.ocrPages[P.pg.pageNumber].map(w=>({...w,y0:w.y0*0.8+P.off,y1:w.y1*0.8+P.off,x0:w.x0*0.8,x1:w.x1*0.8}))}
      else{const tc=await P.pg.getTextContent();tc.items.forEach(it=>{if(!it.str||!it.str.trim())return;const [x,y]=P.vp.convertToViewportPoint(it.transform[4],it.transform[5]);const fh=Math.hypot(it.transform[2],it.transform[3])*sc||10;const tw=(it.width||0)*sc;
        const parts=it.str.split(/\s+/).filter(Boolean);const tot=it.str.length||1;let o=0;parts.forEach(p=>{const i=it.str.indexOf(p,o);ws.push({s:p,x0:x+tw*(i/tot),x1:x+tw*((i+p.length)/tot),y0:y-fh+P.off,y1:y+fh*0.2+P.off});o=i+p.length})})}
      words=words.concat(ws)}
    return I.tsrc={url:all.toDataURL("image/jpeg",.85),W,H,words:bLgGlueWords(words)}}
  return null}
/* learn from the box */
function bLgLearn(src,box){const W=src.W;const inb=src.words.filter(w=>{const cx=(w.x0+w.x1)/2,cy=(w.y0+w.y1)/2;return cx>=box.x0&&cx<=box.x1&&cy>=box.y0&&cy<=box.y1});
  if(!inb.length)return {err:"There's no text inside that box - draw it around the whole transaction."};
  const amts=inb.filter(w=>BLGAMT.test(w.s));if(!amts.length)return {err:"I can't see an amount (like 12.34) in that box - make sure it includes the amount."};
  const hs=src.words.map(w=>w.y1-w.y0).sort((a,b)=>a-b);const lh=Math.max(6,hs[hs.length>>1]||12);
  const amt=amts.sort((a,b)=>b.x1-a.x1)[0];const acy=(amt.y0+amt.y1)/2;
  /* lines inside the box */
  const lines=[];inb.slice().sort((a,b)=>(a.y0+a.y1)/2-(b.y0+b.y1)/2).forEach(w=>{const cy=(w.y0+w.y1)/2;let l=lines.find(l=>Math.abs(l.cy-cy)<lh*.6);if(!l)lines.push(l={cy,ws:[]});l.ws.push(w)});
  lines.forEach(l=>{l.ws.sort((a,b)=>a.x0-b.x0);l.text=l.ws.map(w=>w.s).join(" ")});
  let dLine=lines.find(l=>{const m=BLGDATERX.exec(l.text);return m&&bLgAsDate(m[1])});
  const nameOf=l=>l.ws.filter(w=>w!==amt&&!BLGAMT.test(w.s)).map(w=>w.s).join(" ").replace(BLGDATERX,"").replace(/\s+/g," ").trim();
  const nLine=lines.find(l=>/[a-z]{2,}/i.test(nameOf(l)))||lines[0];
  const t={v:1,ar:amt.x1/W,x0:box.x0/W,x1:box.x1/W,top:(box.y0-acy)/lh,bot:(box.y1-acy)/lh,dn:(nLine.cy-acy)/lh,dd:dLine?(dLine.cy-acy)/lh:null};
  return {t}}
/* find every row like it */
function bLgApplyTpl(src,t){const W=src.W,words=src.words;const hs=words.map(w=>w.y1-w.y0).sort((a,b)=>a-b);const lh=Math.max(6,hs[hs.length>>1]||12);const tol=Math.max(W*.05,lh*2);
  const isDateLine=(cy)=>{const ws=words.filter(w=>Math.abs((w.y0+w.y1)/2-cy)<lh*.6).sort((a,b)=>a.x0-b.x0);if(ws.some(w=>BLGAMT.test(w.s)))return "";const tx=ws.map(w=>w.s).join(" ").trim();const m=BLGDATERX.exec(tx);return m&&tx.length<=m[1].length+14?bLgAsDate(m[1]):""};
  const heads=[];const seen=new Set();words.forEach(w=>{const cy=Math.round((w.y0+w.y1)/2);const key=Math.round(cy/(lh*.6));if(seen.has(key))return;seen.add(key);const d=isDateLine(cy);if(d)heads.push({cy,d})});heads.sort((a,b)=>a.cy-b.cy);
  const DOTLESS=/^([+-]?\s?\$)(\d{3,7})$/;const anchors=words.filter(w=>(BLGAMT.test(w.s)||DOTLESS.test(w.s))&&Math.abs(w.x1-t.ar*W)<tol).map(w=>{const m=DOTLESS.exec(w.s);return m?{...w,s:m[1]+m[2].slice(0,-2)+"."+m[2].slice(-2)}:w}).sort((a,b)=>a.y0-b.y0);const rows=[];let lastBot=-1e9,lastDate="";
  anchors.forEach(a=>{const acy=(a.y0+a.y1)/2;const y0=acy+t.top*lh,y1=acy+t.bot*lh;if(y0<lastBot-lh*.4)return;
    const x0=t.x0*W-lh,x1=t.x1*W+lh;const inr=words.filter(w=>{const cx=(w.x0+w.x1)/2,cy=(w.y0+w.y1)/2;return cx>=x0&&cx<=x1&&cy>=y0&&cy<=y1});
    const nl=inr.filter(w=>Math.abs((w.y0+w.y1)/2-(acy+t.dn*lh))<lh*.7&&w!==a&&w.x1!==a.x1&&!BLGAMT.test(w.s)&&!/^[+\-\u2212=|$]+$/.test(w.s)&&!/^[+-]?\s?\$\d{3,7}$/.test(w.s)).sort((p,q)=>p.x0-q.x0);
    let name=nl.map(w=>w.s).join(" ");let date="";
    if(t.dd!=null){const dl=inr.filter(w=>Math.abs((w.y0+w.y1)/2-(acy+t.dd*lh))<lh*.7).sort((p,q)=>p.x0-q.x0).map(w=>w.s).join(" ");const m=BLGDATERX.exec(dl);if(m)date=bLgAsDate(m[1]);
      /* v1831: your example had its date in the row - a line with no date there (a summary total) isn't a transaction */
      if(!date)return}
    name=name.replace(BLGDATERX,"").replace(/^[\s\-–|·•]+|[\s\-–|·•]+$/g,"").replace(/\s+/g," ").trim();
    if(!date){const h=heads.filter(h=>h.cy<y0+lh*.3).pop();date=h?h.d:lastDate}
    if(!name||/^(beginning|ending|total|available|current)?\s*balance|^total\b|^subtotal/i.test(name))return;
    /* v1823: use the amount all the reads agreed on (Find missed reads the picture once) */
    let as=a.s,vit=null;if(bLgImp&&bLgImp.vL){const vk=bLgImp.vK||1;let bestD=1e9;bLgImp.vL.forEach(l=>l.items.forEach(it=>{if(!BLGAMT.test(it.s))return;const dx=Math.abs((it.x+it.w)/vk-a.x1),dy=Math.abs(-it.y/vk-acy);if(dx<Math.max(14,(a.x1-a.x0)*.6)&&dy<Math.max(10,lh*.7)&&dx+dy<bestD){bestD=dx+dy;as=it.s;vit=it}}))}
    /* a separate + or - just left of the amount is its sign */
    if(!/^[+-]/.test(as.trim())){const sg=words.find(w=>/^[+\-\u2212]$/.test(w.s)&&Math.abs((w.y0+w.y1)/2-acy)<lh*.7&&w.x1<=a.x0+2&&a.x0-w.x1<lh*2.5);if(sg)as=(sg.s==="+"?"+":"-")+as}
    const p=bLgParseAmt(as);if(!(p.v>0))return;lastBot=y1;if(date)lastDate=date;
    const ac=vit&&vit.c!=null?vit.c:null;const uns=bLgImp&&bLgImp.img&&(ac==null?1:ac<65||(vit.agree!=null&&vit.agree<.6)||!!vit.fixed||!date);
    rows.push({loc:{y:acy,x:Math.max(0,t.x0*W),kind:src.pdf?"stack":"img"},unsure:uns?1:0,why:uns?(!date?"no date found for it":ac==null?"amount only read once":vit&&vit.fixed?"the decimal point was missing - I put it back":ac<65?"amount was hard to read":"different reads disagreed on the amount"):"",conf:ac,date:date||today(),name,amt:Math.round(p.v*100)/100,neg:p.neg,cr:p.cr,pos:/^\+/.test(as.trim()),sect:"",kind:""})});
  const anyNeg=rows.some(r=>r.neg),anyPos=rows.some(r=>r.pos);rows.forEach(r=>{r.kind=r.pos?"inc":r.neg?"exp":anyPos?"exp":anyNeg?"inc":"exp";
    if(bLgImp&&/^(cashapp|paypal)$/.test(bLgImp.bank)&&/\b(from|to)\s+savings\b|\bround\s?ups?\b/i.test(r.name))r.kind="nt"});return rows}
function bLgImpSetRows(rows,msg){const have=new Set(LG().map(t=>t.date+"|"+(+t.amt).toFixed(2)+"|"+(t.name||"").toLowerCase().slice(0,12)));
  bLgImp.rows=bLgDupMark(rows);bLgImp.msg=msg;bLgImp.trace=null;bLgImpWin()}
/* keep the file, and the words with their positions, for tracing */
window.addEventListener("change",e=>{const t=e.target;if(t&&t.id==="lgImpFile"&&t.files&&t.files[0]&&bLgImp){bLgImp.fileObj=t.files[0];bLgImp.words=null;bLgImp.tsrc=null;bLgImp.trace=null}},true);
async function bLgPrepImg(file,K){bLgPrepImg.k=1;try{const bm=await createImageBitmap(file);
    /* enlarge so text is big enough for the reader (phone screenshots of small print misread a lot) */
    let k=K||1;if(bm.width*k*bm.height*k>24e6)k=Math.max(1,Math.sqrt(24e6/(bm.width*bm.height)));
    const cv=document.createElement("canvas");cv.width=Math.round(bm.width*k);cv.height=Math.round(bm.height*k);const cx=cv.getContext("2d");cx.imageSmoothingQuality="high";cx.drawImage(bm,0,0,cv.width,cv.height);
    const id=cx.getImageData(0,0,cv.width,cv.height),d=id.data;let sum=0,n=0;const g=new Uint8ClampedArray(d.length/4);
    for(let i=0,j=0;i<d.length;i+=4,j++){const v=.299*d[i]+.587*d[i+1]+.114*d[i+2];g[j]=v;if((j&15)===0){sum+=v;n++}}
    const dark=sum/n<110;const hist=new Uint32Array(256);for(let j=0;j<g.length;j+=7)hist[dark?255-g[j]:g[j]]++;
    let tot=0;for(const h of hist)tot+=h;let lo=0,hi=255,c=0;for(let v=0;v<256;v++){c+=hist[v];if(c>tot*.01){lo=v;break}}c=0;for(let v=255;v>=0;v--){c+=hist[v];if(c>tot*.01){hi=v;break}}const span=Math.max(40,hi-lo);
    for(let i=0,j=0;i<d.length;i+=4,j++){let v=dark?255-g[j]:g[j];v=(v-lo)*255/span;d[i]=d[i+1]=d[i+2]=v}cx.putImageData(id,0,0);bLgPrepImg.k=cv.width/bm.width;
    const B=await new Promise(r=>cv.toBlob(r,"image/png"));cv.width=cv.height=0;return B}catch(_){}return file}
/* dark-mode screenshots: flip to dark text on light before reading - the reader is much better at that */
/* v1821: read the picture a couple of ways and keep the best:
   - two layout modes: "sparse" (finds every word, good for statement tables with wide gaps) and "block"
   - if the print is small, the same again enlarged
   Best = most amounts + dates found. */
{const _o=bLgOcrLines;const score=L=>L.reduce((n,l)=>n+l.items.filter(i=>BLGAMT.test(i.s)).length,0)*2+L.reduce((n,l)=>n+(/(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s*\d{1,2}(?!\d)|\b\d{1,2}\/\d{1,2}\b|today|yesterday/i.test(l.text)?1:0),0);
  const say=t=>{if(bLgImp){bLgImp.msg=t;const m=document.querySelector("#bLgImpWin .blim-msg");if(m)m.textContent=t}};
  bLgOcrLines=async function(file,onp){let best=null,bs=-1,bk=1,bp="11",bestLH=0;
    const P=[];const run=async(k,psm,prog)=>{window.__psm=psm;try{const L=await _o(await bLgPrepImg(file,k),prog);const kk=bLgPrepImg.k||k;const lh0=window.__ocrLH||0;P.push({L,k:kk});const sc=score(L);if(sc>bs){best=L;bs=sc;bk=kk;bp=psm;bestLH=lh0/kk}return window.__ocrLH||0}catch(_){return 0}finally{window.__psm=null}};
    const lh=await run(1,"11",onp);say("Reading it another way…");await run(1,"6");
    const nA=()=>best?best.reduce((n,l)=>n+l.items.filter(i=>BLGAMT.test(i.s)).length,0):0;
    if((lh&&lh<22)||nA()<4){const k=lh&&lh<22?Math.max(1.6,Math.min(3,30/lh)):2;say("Reading it again bigger (small print)…");await run(k,"11");await run(k,"6");
      if(nA()<4&&k<2.9){await run(3,"11");await run(3,"6")}}
    if(best)bLgVote(best,bk,P);if(bLgImp){bLgImp.ocrK=bk;bLgImp.ocrPsm=bp;bLgImp.vL=best;bLgImp.vK=bk;bLgImp.ocrLH=bestLH}return best||[]}}
/* use a saved layout automatically when the usual rules find nothing (or find fewer rows) */
{const _ri=bLgImpReadImg,_rp=bLgImpRead;
  const after=async()=>{if(!bLgImp)return;const t=bLgTplGet()[bLgImp.bank];if(!t)return;try{const src=await bLgTraceSrc();if(!src)return;const rows=bLgApplyTpl(src,t);if(rows.length>(bLgImp.rows||[]).length)bLgImpSetRows(rows,`Read with the layout you showed me before - found ${rows.length}. Check the list, then import.`)}catch(_){}};
  bLgImpReadImg=async function(f){await _ri(f);await after()};bLgImpRead=async function(f){await _rp(f);await after()}}
/* the trace screen inside the import window */
function bLgTraceHTML(){const I=bLgImp,T=I.trace;if(!T.src)return `<div class="bltr"><p class="blim-msg">Getting the page ready…</p></div>`;
  return `<div class="bltr"><p class="bltr-tip"><b>Draw a box around one transaction</b> - include its name, amount and date (if the date is on that row).</p>
  <div class="bltr-view"><div class="bltr-pg" style="aspect-ratio:${T.src.W}/${T.src.H}"><img src="${T.src.url}" alt="" draggable="false"><div class="bltr-box"${T.box?"":" hidden"}></div>${(T.found||[]).map(b=>`<i class="bltr-f" style="left:${b.x0/T.src.W*100}%;top:${b.y0/T.src.H*100}%;width:${(b.x1-b.x0)/T.src.W*100}%;height:${(b.y1-b.y0)/T.src.H*100}%"></i>`).join("")}</div></div>
  ${T.err?`<p class="bltr-err">${esc(T.err)}</p>`:""}
  <div class="bltr-act"><button type="button" class="btn" data-lgtrx>Back</button><button type="button" class="btn primary" data-lgtrgo${T.box?"":" disabled"}>Find all like this</button></div></div>`}
{const _w=bLgImpWin;bLgImpWin=function(){_w();const w=document.getElementById("bLgImpWin");if(!w||!bLgImp)return;
  if(bLgImp.trace){const top=w.querySelector(".blim-top"),list=w.querySelector(".blim-list"),foot=w.querySelector(".blim-f,.blw-f");if(top)top.hidden=true;if(foot)foot.hidden=true;if(list){list.outerHTML=bLgTraceHTML()}bLgTraceBox();return}
  /* the "Find missed" button: once a file is loaded */
  if(bLgImp.file&&!/Reading/.test(bLgImp.msg||"")){const top=w.querySelector(".blim-top");if(top&&!top.querySelector("[data-lgtr]")){const none=!(bLgImp.rows||[]).length;top.insertAdjacentHTML("beforeend",`<div class="bltr-ask${none?" none":""}">${none?"<span>It didn't find any. Draw a box around one transaction and it'll find the rest.</span>":"<span>Missing some? Draw a box around one.</span>"}<button type="button" class="btn${none?" primary":""}" data-lgtr>Find missed</button></div>`)}}}}
function bLgTraceBox(){const T=bLgImp&&bLgImp.trace;const b=document.querySelector("#bLgImpWin .bltr-box");if(!T||!b||!T.box||!T.src)return;const B=T.box;b.hidden=false;b.style.left=B.x0/T.src.W*100+"%";b.style.top=B.y0/T.src.H*100+"%";b.style.width=(B.x1-B.x0)/T.src.W*100+"%";b.style.height=(B.y1-B.y0)/T.src.H*100+"%"}
window.addEventListener("click",async e=>{const t=e.target.closest&&e.target.closest("[data-lgtr],[data-lgtrx],[data-lgtrgo]");if(!t||!bLgImp)return;e.preventDefault();e.stopImmediatePropagation();
  if(t.dataset.lgtr!=null){bLgImp.trace={};bLgImpWin();try{const src=await bLgTraceSrc();if(!bLgImp||!bLgImp.trace)return;bLgImp.trace.src=src;if(!src)bLgImp.trace.err="Couldn't show this file."}catch(_){if(bLgImp&&bLgImp.trace)bLgImp.trace.err="Couldn't show this file."}bLgImpWin();return}
  if(t.dataset.lgtrx!=null){bLgImp.trace=null;bLgImpWin();return}
  const T=bLgImp.trace;if(!T||!T.box||!T.src)return;if(T.add!=null){bLgTraceAdd();return}const L=bLgLearn(T.src,T.box);if(L.err){T.err=L.err;bLgImpWin();return}
  const rows=bLgApplyTpl(T.src,L.t);if(!rows.length){T.err="That box didn't match any rows. Try drawing it again around the name, date and amount.";bLgImpWin();return}
  bLgTplSet(bLgImp.bank,L.t);const bn=(BLGBANKS.find(b=>b[0]===bLgImp.bank)||["","this bank"])[1];
  bLgImpSetRows(rows,`Found ${rows.length} laid out like the one you showed me. ${bLgImp.bank==="auto"?"":"Saved for "+bn+" - next time it reads this layout by itself. "}Check the list, then import.`)},true);
/* drawing the box (mouse, finger, pen) */
{let drag=null;window.addEventListener("pointerdown",e=>{if(bLgCropDown(e))return;const pg=e.target.closest&&e.target.closest("#bLgImpWin .bltr-pg");if(!pg||!bLgImp||!bLgImp.trace||!bLgImp.trace.src)return;e.preventDefault();const r=pg.getBoundingClientRect(),S=bLgImp.trace.src;const P=ev=>({x:Math.max(0,Math.min(S.W,(ev.clientX-r.left)/r.width*S.W)),y:Math.max(0,Math.min(S.H,(ev.clientY-r.top)/r.height*S.H))});drag={P,a:P(e)};try{pg.setPointerCapture(e.pointerId)}catch(_){}bLgImp.trace.err="";},true);
  window.addEventListener("pointermove",e=>{if(!drag||!bLgImp||!bLgImp.trace)return;const b=drag.P(e),a=drag.a;bLgImp.trace.box={x0:Math.min(a.x,b.x),y0:Math.min(a.y,b.y),x1:Math.max(a.x,b.x),y1:Math.max(a.y,b.y)};bLgTraceBox();const g=document.querySelector("#bLgImpWin [data-lgtrgo]");if(g)g.disabled=false},true);
  window.addEventListener("pointerup",()=>{if(!drag)return;drag=null;const T=bLgImp&&bLgImp.trace;if(T&&T.box&&(T.box.x1-T.box.x0<4||T.box.y1-T.box.y0<4)){T.box=null;bLgImpWin()}else{const er=document.querySelector("#bLgImpWin .bltr-err");if(er)er.remove()}},true)}

/* v1819: the review list goes oldest first (like your transactions); names and amounts can be fixed by tapping them */
{const _w=bLgImpWin;bLgImpWin=function(){const I=bLgImp;if(I&&I.rows&&I.rows.length&&I._sorted!==I.rows){if(I.groups&&I.groups.length>1){I._sorted=I.rows;_w();return}let R=I.rows.slice();let up=0,dn=0;for(let k=1;k<R.length;k++){if(R[k].date>R[k-1].date)up++;else if(R[k].date<R[k-1].date)dn++}
    /* v1824: keep the document's own order - only flip the whole list when the document runs newest-first (an app screenshot) */
    if(dn>0&&dn>=up*3)R.reverse();I.rows=R;I._sorted=R}_w()}}
document.addEventListener("input",e=>{const t=e.target;if(!bLgImp||!t||!t.dataset)return;if(t.dataset.lgimpn!=null){const r=bLgRows()[+t.dataset.lgimpn];if(r)r.name=t.textContent.replace(/\s+/g," ").trim()}},true);
document.addEventListener("keydown",e=>{const t=e.target;if(t&&t.dataset&&(t.dataset.lgimpn!=null||t.dataset.lgimpa!=null)&&e.key==="Enter"){e.preventDefault();t.blur()}},true);
document.addEventListener("focusout",e=>{const t=e.target;if(!bLgImp||!t||!t.dataset||t.dataset.lgimpa==null)return;const r=bLgRows()[+t.dataset.lgimpa];if(!r)return;const v=parseFloat(t.textContent.replace(/[^\d.]/g,""));if(v>0)r.amt=Math.round(v*100)/100;t.textContent=(+r.amt).toFixed(2)},true);
/* v1822: delete transactions by swiping left (row slides away, then closes up), and Clear with a confirmation.
   Both can be undone for 10 seconds. */
const bLgUndoSt=[];let bLgUndoT=0,bLgUndoN=0;
function bLgUndoShow(txt){let el=document.getElementById("bLgUndo");if(!el){el=document.createElement("div");el.id="bLgUndo";el.setAttribute("role","status");el.innerHTML='<span class="bu-t"></span><button type="button" class="bu-b">Undo <span class="bu-n"></span></button><button type="button" class="bu-x" aria-label="Dismiss">\u00d7</button>';document.body.appendChild(el);
    el.querySelector(".bu-b").addEventListener("click",e=>{e.preventDefault();e.stopPropagation();bLgUndoOne()});el.querySelector(".bu-x").addEventListener("click",e=>{e.preventDefault();e.stopPropagation();bLgUndoClear()})}
  el.querySelector(".bu-t").textContent=txt;bLgUndoN=10;el.querySelector(".bu-n").textContent=bLgUndoN;el.querySelector(".bu-b").hidden=false;el.classList.add("on");el.classList.remove("bump");void el.offsetWidth;el.classList.add("bump");clearInterval(bLgUndoT);
  bLgUndoT=setInterval(()=>{bLgUndoN--;const c=el.querySelector(".bu-n");if(c)c.textContent=bLgUndoN;if(bLgUndoN<=0)bLgUndoClear()},1000)}
function bLgUndoOne(){const u=bLgUndoSt.pop();if(!u)return bLgUndoClear();const L=LG();u.items.slice().sort((a,b)=>a.i-b.i).forEach(x=>{if(!L.some(t=>t.id===x.t.id))L.splice(Math.min(x.i,L.length),0,x.t)});try{save()}catch(_){}bLgRe();
  if(bLgUndoSt.length){const top=bLgUndoSt[bLgUndoSt.length-1];bLgUndoShow(top.label)}else{const el=document.getElementById("bLgUndo");if(el){el.querySelector(".bu-t").textContent=u.items.length>1?u.items.length+" transactions are back":"Transaction is back";el.querySelector(".bu-b").hidden=true;clearInterval(bLgUndoT);setTimeout(bLgUndoClear,1400)}}}
function bLgUndoClear(){clearInterval(bLgUndoT);bLgUndoSt.length=0;const el=document.getElementById("bLgUndo");if(el)el.classList.remove("on")}
function bLgRemove(ids,label){const L=LG(),set=new Set(ids.map(String)),items=[];for(let i=0;i<L.length;i++)if(set.has(String(L[i].id)))items.push({t:L[i],i});if(!items.length)return;
  for(let k=items.length-1;k>=0;k--)L.splice(items[k].i,1);try{save()}catch(_){}bLgUndoSt.push({items,label});bLgUndoShow(label)}
/* swipe */
/* v2037: 1. swipe shows a Delete button (never deletes by itself)  2. tap it  3. it asks  4. only a yes plays the delete animation. Cancel slides the row back */
{let S=null;const DW=112,/* v2041: the row slides 20px past the 92px Delete button, so the amount has room */BIN='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg><span>Delete</span>';
  const reset=(r,anim)=>{if(!r)return;r.style.transition=anim?"transform .22s ease":"";r.style.transform="";const w=r.parentElement;setTimeout(()=>{if(w&&w.classList.contains("blg-sw")&&!r.style.transform){w.replaceWith(r)}},anim?240:0)};
  const wrap=r=>{let w=r.parentElement;if(!w.classList.contains("blg-sw")){w=document.createElement("div");w.className="blg-sw";r.before(w);w.append(r);w.insertAdjacentHTML("afterbegin",`<button type="button" class="blg-swd" aria-label="Delete">${BIN}</button>`)}return w};
  const kill=r=>{const w=wrap(r),id=r.dataset.lged;w.classList.add("go");void w.offsetHeight;r.style.transition="transform .2s ease-in";r.style.transform="translateX(-110%)";
    setTimeout(()=>{w.style.height=w.offsetHeight+"px";void w.offsetHeight;w.style.transition="height .22s ease, opacity .22s ease";w.style.height="0px";w.style.opacity="0";
      setTimeout(()=>{const t=LG().find(x=>String(x.id)===String(id));bLgRemove([id],(t&&t.name?t.name:"Transaction")+" deleted");bLgRe()},230)},200)};
  const close=w=>{w.classList.remove("open");reset(w.querySelector(".blg-r"),true)};
  window.addEventListener("pointerdown",e=>{if(document.querySelector(".aconf"))return;const r=e.target.closest&&e.target.closest(".blg-r[data-lged]");document.querySelectorAll(".blg-sw.open").forEach(w=>{if(!w.contains(e.target))close(w)});
    if(!r||e.button>0||e.target.closest(".blg-swd"))return;const k=r.offsetWidth?r.getBoundingClientRect().width/r.offsetWidth:1;S={r,k:k||1,t:Date.now(),x:e.clientX,y:e.clientY,lock:null,dx:0,id:e.pointerId,base:r.parentElement&&r.parentElement.classList.contains("open")?-DW:0}},true);
  window.addEventListener("pointermove",e=>{if(!S||e.pointerId!==S.id)return;const dx=e.clientX-S.x,dy=e.clientY-S.y;
    if(!S.lock&&(Math.abs(dx)>6||Math.abs(dy)>8))S.lock=bSideways(dx,dy)?"x":"y";if(S.lock!=="x")return;e.preventDefault();
    if(!S.wrap){if(!S.base&&dx>0)return;S.wrap=wrap(S.r);S.r.style.transition="";try{S.r.setPointerCapture(e.pointerId)}catch(_){}}
    S.dx=Math.max(-DW,Math.min(0,S.base+dx/S.k));S.r.style.transform=`translateX(${S.dx}px)`},{capture:true,passive:false});
  const up=e=>{if(!S||e.pointerId!==S.id)return;const s=S;S=null;if(s.lock!=="x")return;window.__lgSwSkip=Date.now();if(!s.wrap)return;
    const o=s.base?-s.dx>DW*.7:-s.dx>DW*.4||(-s.dx>16&&Date.now()-s.t<280);if(o){s.wrap.classList.add("open");s.r.style.transition="transform .2s ease";s.r.style.transform=`translateX(${-DW}px)`}else close(s.wrap)};
  window.addEventListener("pointerup",up,true);window.addEventListener("pointercancel",up,true);
  /* no edit-open right after a swipe */
  window.addEventListener("click",e=>{const d=e.target.closest&&e.target.closest(".blg-swd");if(d){e.preventDefault();e.stopImmediatePropagation();const w=d.parentElement,r=w.querySelector(".blg-r"),id=r&&r.dataset.lged,t=LG().find(x=>String(x.id)===String(id));if(!t||document.querySelector(".aconf"))return;
      aotConfirm({title:"Delete this transaction?",text:`${bLgNm(t)||"Transaction"} \u00b7 ${bLgAmt(t)} \u00b7 ${bLgDate(t.date)}`,ok:"Delete",no:"Cancel",danger:true}).then(ok=>{const n=document.querySelector(`#bLedger .blg-r[data-lged="${CSS.escape(String(id))}"]`);if(ok){if(n)kill(n);else{bLgRemove([id],(t.name||"Transaction")+" deleted");bLgRe()}}else if(n&&n.parentElement.classList.contains("blg-sw"))close(n.parentElement)});return}
    if(e.target.closest&&e.target.closest(".blg-r[data-lged]")&&(Date.now()-(window.__lgSwSkip||0)<450||e.target.closest(".blg-sw.open"))){e.preventDefault();e.stopImmediatePropagation();const w=e.target.closest(".blg-sw.open");if(w&&Date.now()-(window.__lgSwSkip||0)>=450)close(w)}},true)}
/* Clear */
{const _i=bLgInner;bLgInner=function(){let h=_i.apply(this,arguments);if(LG().length&&h.indexOf('data-lgclr')<0)h=h.replace(/(<button type="button" class="blg-plus blg-impb" data-lgimp[^>]*>[^<]*<\/button>)/,'$1<button type="button" class="blg-plus blg-clrb" data-lgclr aria-label="Clear transactions">Clear</button>');return h}}
function bLgClrWin(){let w=document.getElementById("bLgClrWin");if(w)w.remove();const mn=bPerLab(),nM=LG().filter(t=>bPerIn(t.date)).length,nA=LG().length;
  w=document.createElement("div");w.id="bLgClrWin";w.innerHTML=`<div class="blw-bg" data-lgclrx></div><div class="blw blclr" role="dialog" aria-label="Clear transactions"><div class="blw-h"><span><b>Clear transactions?</b><small>You can undo for 10 seconds after.</small></span><button type="button" class="blw-x" data-lgclrx aria-label="Close">✕</button></div>
    <div class="blclr-b">${nM?`<button type="button" class="btn blclr-o" data-lgclrgo="m"><b>Clear ${esc(mn)}</b><small>${nM} transaction${nM===1?"":"s"}</small></button>`:""}<button type="button" class="btn blclr-o danger" data-lgclrgo="a"><b>Clear all</b><small>${nA} transaction${nA===1?"":"s"}, everything</small></button><button type="button" class="btn" data-lgclrx>Cancel</button></div></div>`;document.body.appendChild(w)}
window.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-lgclr],[data-lgclrx],[data-lgclrgo]");if(!t)return;e.preventDefault();e.stopImmediatePropagation();const d=t.dataset;
  if(d.lgclr!=null){bLgClrWin();return}const w=document.getElementById("bLgClrWin");if(w)w.remove();if(d.lgclrx!=null)return;
  const ids=LG().filter(t=>d.lgclrgo==="a"||bPerIn(t.date)).map(t=>t.id);bLgRemove(ids,ids.length+" transaction"+(ids.length===1?"":"s")+" cleared");bLgForm=null;bLgRe()},true);

/* v1823: every amount is checked against all the reads of the picture; the reading the reader was most sure of wins.
   And if the column writes "$" on its amounts but one came out with a 5/S where the $ should be, that's the $. */
function bLgVote(best,bk,P){const am=[];P.forEach(p=>p.L.forEach(l=>l.items.forEach(it=>{if(BLGAMT.test(it.s))am.push({s:it.s,xr:(it.x+it.w)/p.k,cy:-it.y/p.k,c:it.c||0,h:1})})));
  const key=s=>{const a=bLgParseAmt(s);return (/^\+/.test(s.trim())?"+":a.neg?"-":"")+a.v.toFixed(2)};
  best.forEach(l=>l.items.forEach(it=>{if(!BLGAMT.test(it.s))return;const xr=(it.x+it.w)/bk,cy=-it.y/bk;const tol=Math.max(10,(it.w/bk)*.6);
    const C=am.filter(a=>Math.abs(a.xr-xr)<tol&&Math.abs(a.cy-cy)<12);if(C.length<2)return;const T={};C.forEach(a=>{const k=key(a.s);(T[k]=T[k]||{s:a.s,t:0,n:0});T[k].t+=a.c+10;T[k].n++});
    const win=Object.values(T).sort((a,b)=>b.t-a.t)[0];if(win){const agree=C.filter(a=>key(a.s)===key(win.s));it.c=Math.max(...agree.map(a=>a.c));it.agree=agree.length/C.length;if(key(win.s)!==key(it.s)){it.s=win.s;it.voted=1}}}));
  /* $ read as 5 / S */
  const col={};best.forEach(l=>l.items.forEach(it=>{if(!BLGAMT.test(it.s))return;const b=Math.round(((it.x+it.w)/bk)/40);(col[b]=col[b]||[]).push(it)}));
  Object.values(col).forEach(C=>{if(C.length<3)return;const withD=C.filter(i=>/\$/.test(i.s)).length;if(withD<C.length*.6)return;
    C.forEach(i=>{if(/\$/.test(i.s))return;const m=/^([+-]?\s?)[5S](\d[\d,]*\.\d{2})$/.exec(i.s.trim());if(m)i.s=m[1]+"$"+m[2]})});
  /* lost decimal point: "$987" in a column of "$x.xx" amounts is $9.87 */
  const cols=[];best.forEach(l=>l.items.forEach(it=>{if(BLGAMT.test(it.s))cols.push((it.x+it.w)/bk)}));
  best.forEach(l=>l.items.forEach(it=>{const m=/^([+-]?\s?\$)(\d{3,7})$/.exec(it.s.trim());if(!m)return;const xr=(it.x+it.w)/bk;const near=cols.filter(c=>Math.abs(c-xr)<Math.max(14,it.w/bk*.6)).length;if(near<2)return;
    it.s=m[1]+m[2].slice(0,-2)+"."+m[2].slice(-2);it.fixed=1}));
  best.forEach(l=>{l.text=l.items.map(i=>i.s).join(" ")})}

/* v1825: rows are numbered 1, 2, 3… top to bottom. Nothing is a duplicate on its own - two identical
   transactions on the same day are two transactions. Only a RUN of rows that matches the same run already in your
   list (same date, amount, name, in the same order) is suspected, and then you decide: skip them, or import anyway. */
function bLgDupMark(rows){const K=t=>t.date+"|"+(+t.amt).toFixed(2)+"|"+(t.name||"").toLowerCase().replace(/[^a-z0-9]/g,"").slice(0,10);
  const L=LG().slice().sort(bLgByDate).map(K),B=rows.map(K);let best={len:0};
  for(let i=0;i<B.length;i++)for(let j=0;j<L.length;j++){if(B[i]!==L[j])continue;let n=0;while(i+n<B.length&&j+n<L.length&&B[i+n]===L[j+n])n++;if(n>best.len)best={len:n,from:i}}
  const typ=bLgImpTypical(bLgImp&&bLgImp.bank);const need=Math.max(1,Math.min(3,typ||3,B.length));let run=best.len>=need?{from:best.from,to:best.from+best.len-1,ask:1}:null;
  /* scrolling: the new screenshot starts with the last rows of the previous one (or ends with its first rows) */
  const bank=bLgImp&&bLgImp.bank;const prev=LG().filter(t=>t.imp&&(!bank||bank==="auto"||t.ibank===bank||t.ibank==="auto"));
  if(prev.length){const lastImp=prev.reduce((a,t)=>(t.at||0)>(a.at||0)?t:a,prev[0]).imp;const P=prev.filter(t=>t.imp===lastImp).sort((a,b)=>(a.no||0)-(b.no||0)).map(K);
    let k=0;for(let n=Math.min(P.length,B.length);n>=1;n--){if(B.slice(0,n).every((x,i)=>x===P[P.length-n+i])){k=n;break}}
    let k2=0;for(let n=Math.min(P.length,B.length);n>=1;n--){if(B.slice(B.length-n).every((x,i)=>x===P[i])){k2=n;break}}
    if(k&&k<B.length&&(!run||k>run.to-run.from+1))run={from:0,to:k-1,ask:1,edge:"top"};else if(k2&&k2<B.length&&(!run||k2>run.to-run.from+1))run={from:B.length-k2,to:B.length-1,ask:1,edge:"end"}}
  if(bLgImp)bLgImp.dupRun=run;
  return rows.map((r,i)=>({...r,n:i+1,on:true,dup:false}))}
/* the question, at the top of the review */
{const _w=bLgImpWin;bLgImpWin=function(){_w();const w=document.getElementById("bLgImpWin"),I=bLgImp;if(!w||!I||!I.dupRun||I.trace||(I.groups&&I.groups.length>1))return;const top=w.querySelector(".blim-top");if(!top||top.querySelector(".bldup"))return;const D=I.dupRun,n=D.to-D.from+1,all=n===I.rows.length;
  const R0=I.rows[D.from],R1=I.rows[D.to];const d0=bLgDate(R0.date).replace(/,? \d{4}$/,""),d1=bLgDate(R1.date).replace(/,? \d{4}$/,"");
  top.insertAdjacentHTML("beforeend",D.ask?`<div class="bldup" role="alert"><span><b>${D.edge?`The ${D.edge==="top"?"first":"last"} ${n===1?"row":n+" rows"} here ${n===1?"was":"were"} already in your last screenshot.`:all?`These ${n} look already imported.`:`Rows ${D.from+1}–${D.to+1} look already imported.`}</b> ${D.edge?`Looks like the screenshots overlap where you scrolled (${esc(d0)}${d1!==d0?" – "+esc(d1):""}).`:`The same ${n} transaction${n===1?"":"s"} (${esc(d0)}${d1!==d0?" – "+esc(d1):""}) are already in your list, in the same order.`}</span><div><button type="button" class="btn primary" data-lgdup="skip">Oops, skip ${all?"them":"those "+n}</button><button type="button" class="btn" data-lgdup="keep">Import anyway</button></div></div>`
    :`<div class="bldup done"><span>${D.skip?`Skipped ${n} already-imported row${n===1?"":"s"}.`:`Importing all, including the ${n} that match.`}</span><button type="button" class="btn" data-lgdup="undo">Change</button></div>`)}}
window.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-lgdup]");if(!t||!bLgImp||!bLgImp.dupRun)return;e.preventDefault();e.stopImmediatePropagation();const D=bLgImp.dupRun,v=t.dataset.lgdup;
  if(v==="undo"){D.ask=1;bLgImp.rows.forEach((r,i)=>{if(i>=D.from&&i<=D.to)r.on=true})}else{D.ask=0;D.skip=v==="skip";bLgImp.rows.forEach((r,i)=>{if(i>=D.from&&i<=D.to)r.on=!D.skip})}bLgImpWin()},true);

/* v1826: remember how many rows each bank's screenshots usually have */
function bLgImpSize(bank,n){try{const a=JSON.parse(localStorage.getItem("aot-impsizes")||"{}");(a[bank]=a[bank]||[]).push(n);a[bank]=a[bank].slice(-10);localStorage.setItem("aot-impsizes",JSON.stringify(a))}catch(_){}}
function bLgImpTypical(bank){try{const v=(JSON.parse(localStorage.getItem("aot-impsizes")||"{}")[bank||"auto"]||[]).slice().sort((a,b)=>a-b);return v.length?v[v.length>>1]:0}catch(_){return 0}}

/* v1826: several screenshots / photos / PDFs at once. Each is read in turn and shown in its own section
   ("Screenshot 1 · IMG_3925.jpeg · 14 found"), with the overlap check done screenshot-to-screenshot (where scrolling repeats rows). */
const BLGKEY=t=>t.date+"|"+(+t.amt).toFixed(2)+"|"+(t.name||"").toLowerCase().replace(/[^a-z0-9]/g,"").slice(0,10);
function bLgGroupDups(){const I=bLgImp;if(!I||!I.groups)return;const L=LG().slice().sort(bLgByDate).map(BLGKEY);const old=I.dupRuns||[];I.dupRuns=[];
  const typ=bLgImpTypical(I.bank);const bank=I.bank;const prevImp=(()=>{const P=LG().filter(t=>t.imp&&(!bank||bank==="auto"||t.ibank===bank||t.ibank==="auto"));if(!P.length)return [];const li=P.reduce((a,t)=>(t.at||0)>(a.at||0)?t:a,P[0]).imp;return P.filter(t=>t.imp===li).sort((a,b)=>(a.no||0)-(b.no||0)).map(BLGKEY)})();
  I.groups.forEach((g,gi)=>{const B=I.rows.slice(g.from,g.from+g.n).map(BLGKEY);if(!B.length)return;let best={len:0};
    for(let i=0;i<B.length;i++)for(let j=0;j<L.length;j++){if(B[i]!==L[j])continue;let n=0;while(i+n<B.length&&j+n<L.length&&B[i+n]===L[j+n])n++;if(n>best.len)best={len:n,from:i}}
    const need=Math.max(1,Math.min(3,typ||3,B.length));let run=best.len>=need?{from:best.from,to:best.from+best.len-1}:null;
    const P=gi>0?I.rows.slice(I.groups[gi-1].from,I.groups[gi-1].from+I.groups[gi-1].n).map(BLGKEY):prevImp;
    if(P.length){let k=0;for(let n=Math.min(P.length,B.length);n>=1;n--){if(B.slice(0,n).every((x,i)=>x===P[P.length-n+i])){k=n;break}}
      let k2=0;for(let n=Math.min(P.length,B.length);n>=1;n--){if(B.slice(B.length-n).every((x,i)=>x===P[i])){k2=n;break}}
      if(k&&(k<B.length||gi>0)&&(!run||k>run.to-run.from+1))run={from:0,to:k-1,edge:"top",prevShot:gi>0};else if(k2&&(k2<B.length||gi>0)&&(!run||k2>run.to-run.from+1))run={from:B.length-k2,to:B.length-1,edge:"end",prevShot:gi>0}}
    if(run){const D={g:gi,from:g.from+run.from,to:g.from+run.to,edge:run.edge,prevShot:run.prevShot,ask:1};const o=old.find(x=>x.g===gi&&x.from===D.from&&x.to===D.to);if(o){D.ask=o.ask;D.skip=o.skip}I.dupRuns.push(D)}})}
/* v1881: while files are still loading, the import keeps reading the next file in the background; buttons act on the rows already on screen */
function bLgRows(){const I=bLgImp;if(!I)return [];return I.__silent&&I.allRows?I.allRows:(I.rows||[])}
async function bLgImpMulti(files){const I=bLgImp;if(!I)return;const groups=[],rows=[];I.allRows=rows;I.allGroups=groups;I.multi={at:0,n:files.length};I.groups=null;I.dupRun=null;I.dupRuns=null;
  for(let i=0;i<files.length;i++){if(!bLgImp)return;const f=files[i];I.multi.at=i+1;I.multi.name=f.name;
    /* v1831: what's already read stays on screen - this file is read quietly, then added as its own section */
    I.rows=rows;I._sorted=rows;I.groups=groups.length?groups.slice():null;if(I.groups)bLgGroupDups();I.msg=`Reading ${files.length} files…`;bLgImpWin();
    I.__silent=1;I.fileObj=f;I.words=null;I.tsrc=null;I.trace=null;I.vL=null;I.pdfP=null;I.pdfGarbled=0;I.ocrPages=null;I.rows=[];
    const img=/^image\//.test(f.type)||/\.(png|jpe?g|heic|heif|webp)$/i.test(f.name);
    const iv=setInterval(()=>{const m=document.querySelector("#bLgImpWin .blim-reading small");const pc=/(\d+)%/.exec(I.msg||"");if(m)m.textContent=pc?"reading… "+pc[1]+"%":/again|another/i.test(I.msg||"")?"reading… checking again":"reading…"},300);
    try{if(img)await bLgImpReadImg(f);else{I.img=false;await bLgImpRead(f)}}catch(_){}finally{clearInterval(iv)}
    if(!bLgImp)return;I.__silent=0;let R=(I.rows||[]).map(r=>({...r}));
    /* a newest-first screenshot reads oldest-first, inside its own section */
    let up=0,dn=0;for(let k=1;k<R.length;k++){if(R[k].date>R[k-1].date)up++;else if(R[k].date<R[k-1].date)dn++}if(dn>0&&dn>=up*3)R.reverse();
    groups.push({name:f.name,file:f,img,from:rows.length,n:R.length,lh:(img||I.pdfGarbled)?I.ocrLH:0,pdfGarbled:I.pdfGarbled||0,ocrPages:I.ocrPages||null});R.forEach(r=>rows.push({...r,g:i,on:true,dup:false}))}
  I.__silent=0;I.allRows=null;I.allGroups=null;I.multi=null;I.file=files.length+" files";I.rows=rows;I._sorted=rows;I.groups=groups;I.dupRun=null;bLgGroupDups();
  const none=groups.filter(g=>!g.n).length;I.msg=`Read ${files.length} files - found ${rows.length} transaction${rows.length===1?"":"s"}${none?` (nothing in ${none})`:""}. Each one is in its own section below. Check the list, then import.`;bLgImpWin()}
window.addEventListener("change",e=>{const t=e.target;if(!t||t.id!=="lgImpFile"||!t.files||t.files.length<2||!bLgImp)return;e.stopImmediatePropagation();bLgImpMulti([...t.files])},true);
/* the file picker takes several at once; sections in the review */
{const _w=bLgImpWin;bLgImpWin=function(){_w();const w=document.getElementById("bLgImpWin");if(!w||!bLgImp)return;const inp=document.getElementById("lgImpFile");if(inp)inp.multiple=true;const I=bLgImp;
  const top=w.querySelector(".blim-top");if(I.multi&&top&&!top.querySelector(".blim-multi"))top.insertAdjacentHTML("beforeend",`<p class="blim-multi">File ${I.multi.at} of ${I.multi.n}</p>`);
  if(!I.groups||!I.groups.length||I.trace)return;const list=w.querySelector(".blim-list");if(!list)return;const rowEl=i=>{const b=list.querySelector(`[data-lgimpck="${i}"]`);return b&&b.closest(".blim-r")};
  I.groups.forEach((g,gi)=>{const on=I.rows.slice(g.from,g.from+g.n).filter(r=>r.on).length;const kind=g.img?"Screenshot":"File";const D=(I.dupRuns||[]).find(d=>d.g===gi);
    let q="";if(D){const n=D.to-D.from+1;q=D.ask?`<div class="bldup" role="alert"><span><b>${D.edge?`The ${D.edge==="top"?"first":"last"} ${n===1?"row":n+" rows"} here ${n===1?"was":"were"} already in ${D.prevShot?`${kind.toLowerCase()} ${gi}`:"your last import"}.`:`${n===g.n?`These ${n}`:`${n} of these`} look already imported.`}</b> ${D.edge?"Looks like they overlap where you scrolled.":"The same transactions are already in your list, in the same order."}</span><div><button type="button" class="btn primary" data-lgdupg="skip" data-g="${gi}">Oops, skip ${n===1?"it":n===g.n?"them":"those "+n}</button><button type="button" class="btn" data-lgdupg="keep" data-g="${gi}">Import anyway</button></div></div>`
      :`<div class="bldup done"><span>${D.skip?`Skipped ${n} repeated row${n===1?"":"s"}.`:`Keeping all, including ${n} that match.`}</span><button type="button" class="btn" data-lgdupg="undo" data-g="${gi}">Change</button></div>`}
    const h=`<div class="blim-sec" data-g="${gi}"><div class="blim-sec-h"><b>${kind} ${gi+1}</b><span>${esc(g.name)}</span><small>${g.n?`${g.n} found${on!==g.n?` · ${on} selected`:""}`:"nothing found - try Find missed"}</small></div>${q}</div>`;
    const first=g.n?rowEl(g.from):null;if(first)first.insertAdjacentHTML("beforebegin",h);else{const nx=I.groups.slice(gi+1).find(x=>x.n);const ne=nx?rowEl(nx.from):null;if(ne)ne.insertAdjacentHTML("beforebegin",h);else list.insertAdjacentHTML("beforeend",h)}})}}
window.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-lgdupg]");if(!t||!bLgImp||!bLgImp.dupRuns)return;e.preventDefault();e.stopImmediatePropagation();const D=bLgImp.dupRuns.find(d=>d.g===+t.dataset.g);if(!D)return;const v=t.dataset.lgdupg;
  if(v==="undo"){D.ask=1;for(let i=D.from;i<=D.to;i++)bLgImp.rows[i].on=true}else{D.ask=0;D.skip=v==="skip";for(let i=D.from;i<=D.to;i++)bLgImp.rows[i].on=!D.skip}bLgImpWin()},true);
/* Find missed with several files: show the first one it found nothing in (or the first), then use the layout on all of them */
window.addEventListener("pointerdown",e=>{const t=e.target.closest&&e.target.closest("[data-lgtr]");if(!t||!bLgImp||!bLgImp.groups||bLgImp.groups.length<2)return;const g=bLgImp.groups.find(x=>!x.n&&x.img)||bLgImp.groups.find(x=>x.img)||bLgImp.groups[0];bLgImp.fileObj=g.file;bLgImp.img=g.img;bLgImp.words=null;bLgImp.tsrc=null;bLgImp.buf=g.img?null:bLgImp.buf},true);
{const _s=bLgImpSetRows;bLgImpSetRows=function(rows,msg){const I=bLgImp;if(!I||!I.groups||I.groups.length<2||I.__tplAll||I.multi)return _s(rows,msg);
  (async()=>{I.__tplAll=1;const t=bLgTplGet()[I.bank];const out=[],groups=[];I.trace=null;I.msg="Using that layout on every screenshot…";bLgImpWin();
    for(let gi=0;gi<I.groups.length;gi++){const g=I.groups[gi];let R=[];if(g.img&&t){try{I.fileObj=g.file;I.img=true;I.words=null;I.tsrc=null;const src=await bLgTraceSrc();R=bLgApplyTpl(src,t)}catch(_){R=[]}}
      if(!R.length)R=I.rows.filter(r=>r.g===gi).map(r=>({...r}));let up=0,dn=0;for(let k=1;k<R.length;k++){if(R[k].date>R[k-1].date)up++;else if(R[k].date<R[k-1].date)dn++}if(dn>0&&dn>=up*3)R.reverse();
      groups.push({...g,from:out.length,n:R.length});R.forEach(r=>out.push({...r,g:gi,on:true,dup:false}))}
    I.__tplAll=0;I.rows=out;I._sorted=out;I.groups=groups;bLgGroupDups();I.msg=`Found ${out.length} across ${groups.length} files using the layout you showed me. Check the list, then import.`;bLgImpWin()})()}}
/* v1827: see the screenshot behind each section. "View" = the picture alone, full size. "Compare" = picture + that
   section's transactions together: side by side on a wide screen (iPad, or a phone turned sideways), picture on top
   and transactions below on a phone held upright. Ticks / In-Out / edits in Compare are the same rows as the review. */
let bLgCmp=null;
function bLgGroupsUI(){const I=bLgImp;if(!I)return [];if(I.groups&&I.groups.length)return I.groups;if(I.fileObj&&I.rows&&I.rows.length)return [{name:I.file||I.fileObj.name,file:I.fileObj,img:!!I.img,from:0,n:I.rows.length,single:1}];return []}
async function bLgPreview(g){if(g.purl)return g.purl;const f=g.file;if(!f)return "";
  if(g.img||/^image\//.test(f.type))return g.purl=URL.createObjectURL(f);
  try{const lib=await bLgPdfLib();const doc=await lib.getDocument({data:await f.arrayBuffer()}).promise;const n=Math.min(doc.numPages,8),sc=1.6;const cvs=[];let W=0,H=0;
    for(let i=1;i<=n;i++){const pg=await doc.getPage(i);const vp=pg.getViewport({scale:sc});const cv=document.createElement("canvas");cv.width=vp.width;cv.height=vp.height;await pg.render({canvasContext:cv.getContext("2d"),viewport:vp}).promise;cvs.push(cv);W=Math.max(W,vp.width);H+=vp.height+12}
    const all=document.createElement("canvas");all.width=W;all.height=H;const cx=all.getContext("2d");cx.fillStyle="#e9ebf0";cx.fillRect(0,0,W,H);let y=0;cvs.forEach(c=>{cx.drawImage(c,0,y);y+=c.height+12});return g.purl=all.toDataURL("image/jpeg",.88)}catch(_){return ""}}
function bLgCmpWide(){return innerWidth>=700||innerWidth>innerHeight}
function bLgCmpRender(){const C=bLgCmp,I=bLgImp;let w=document.getElementById("bLgCmp");if(!C||!I){if(w)w.remove();return}const G=bLgGroupsUI(),g=G[C.g];if(!g){bLgCmp=null;if(w)w.remove();return}
  if(!w){w=document.createElement("div");w.id="bLgCmp";document.body.appendChild(w)}
  const kind=g.img?"Screenshot":"File",label=g.single?kind:kind+" "+(C.g+1);const view=C.mode==="view";
  w.className=(bLgCmpWide()?"wide":"tall")+(view?" view":"");
  const keep={};const im=w.querySelector(".blc-img"),li=w.querySelector(".blc-list");if(im)keep.i=[im.scrollTop,im.scrollLeft];if(li)keep.l=li.scrollTop;
  w.innerHTML=`<div class="blc-bg" data-lgcmpx></div><div class="blc" role="dialog" aria-label="${esc(label)}"><div class="blc-h"><span><b>${esc(label)}</b><small>${esc(g.name)}${g.n?` · ${g.n} found`:""}</small></span>
    <div class="blc-hb"><button type="button" class="blw-x" data-lgcmpx aria-label="Close">✕</button></div></div>
    <div class="blc-b"><div class="blc-imgw"><div class="blc-img${C.zoom?" z":""}">${C.url?(C.url===BPGK?bPgHTML(g,"data-lgcmpz"):`<img src="${C.url}" alt="${esc(label)}" data-lgcmpz>`):`<p class="blim-msg">Getting the picture ready…</p>`}</div><button type="button" class="blc-fs" ${view?"data-lgcmpx":`data-lgcmp="${C.g}" data-m="view"`} aria-label="${view?"Exit full screen":"Full screen"}" title="${view?"Exit full screen":"Full screen"}">${view?'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>':'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>'}</button></div>${view?"":`<div class="blc-list"></div>`}</div>
    ${view?"":`<div class="blc-f"><span>${I.rows.slice(g.from,g.from+g.n).filter(r=>r.on).length} of ${g.n} selected</span><button type="button" class="btn primary" data-lgcmpx>Done</button></div>`}</div>`;
  if(!view){const L=w.querySelector(".blc-list");const src=document.querySelectorAll("#bLgImpWin .blim-list .blim-r");const rows=[];src.forEach(r=>{const b=r.querySelector("[data-lgimpck]");if(b){const i=+b.dataset.lgimpck;if(i>=g.from&&i<g.from+g.n)rows.push(r.cloneNode(true))}});
    if(rows.length)rows.forEach(r=>L.appendChild(r));else L.innerHTML=`<p class="blg-empty">Nothing found in this one${g.img?" - close this and try Find missed":""}.</p>`}
  const im2=w.querySelector(".blc-img"),li2=w.querySelector(".blc-list");if(keep.i&&im2){im2.scrollTop=keep.i[0];im2.scrollLeft=keep.i[1]}if(keep.l!=null&&li2)li2.scrollTop=keep.l}
async function bLgCmpOpen(gi,mode){const G=bLgGroupsUI(),g=G[gi];if(!g)return;bLgCmp={g:gi,mode,url:g.purl||"",zoom:false};bLgCmpRender();if(!g.purl){const u=await bLgPreview(g);if(bLgCmp&&bLgCmp.g===gi){bLgCmp.url=u;bLgCmpRender()}}}
window.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-lgcmp],[data-lgcmpx],[data-lgcmpz]");if(!t)return;e.preventDefault();e.stopImmediatePropagation();
  if(t.dataset.lgcmpz!=null){if(bLgCmp){bLgCmp.zoom=!bLgCmp.zoom;bLgCmpRender()}return}
  if(t.dataset.lgcmpx!=null){bLgCmp=null;bLgCmpRender();return}bLgCmpOpen(+t.dataset.lgcmp,t.dataset.m||"cmp")},true);
addEventListener("resize",()=>{if(bLgCmp)bLgCmpRender()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&bLgCmp){bLgCmp=null;bLgCmpRender()}});
/* the buttons on each section (and a header for a single file), and keep Compare in step with the review */
{const _w=bLgImpWin;bLgImpWin=function(){_w();const w=document.getElementById("bLgImpWin");const I=bLgImp;if(bLgCmp)bLgCmpRender();if(!w||!I||I.trace)return;const G=bLgGroupsUI();if(!G.length)return;
  const btns=gi=>"";
  if(G.length===1&&G[0].single){const list=w.querySelector(".blim-list");if(list&&!list.querySelector(".blim-sec")){const g=G[0];list.insertAdjacentHTML("afterbegin",`<div class="blim-sec" data-g="0"><div class="blim-sec-h"><b>${g.img?"Screenshot":"File"}</b><span>${esc(g.name)}</span><small>${g.n} found</small>${btns(0)}</div></div>`)}return}
  w.querySelectorAll(".blim-sec").forEach(s=>{const h=s.querySelector(".blim-sec-h");if(h&&!h.querySelector(".blim-vb"))h.insertAdjacentHTML("beforeend",btns(+s.dataset.g))})}}
/* leaving the import closes Compare too */
window.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("[data-lgimpx],[data-lgimpgo]")&&bLgCmp){bLgCmp=null;const w=document.getElementById("bLgCmp");if(w)w.remove()}},true);
/* v1828: the import window keeps its scroll position when it redraws (Oops skip, ticks, In/Out, sections) */
{const _w=bLgImpWin;bLgImpWin=function(){const w=document.getElementById("bLgImpWin");const keep=[];if(w){w.querySelectorAll("*").forEach(el=>{if(el.scrollTop>0)keep.push([el.className&&typeof el.className==="string"?el.className.split(" ")[0]:"",el.tagName,el.scrollTop])})}
  _w.apply(this,arguments);const w2=document.getElementById("bLgImpWin");if(!w2||!keep.length)return;
  const A=window.__lgAnchor;window.__lgAnchor=null;
  const put=()=>{keep.forEach(([c,t,y])=>{const el=c?w2.querySelector(t.toLowerCase()+"."+CSS.escape(c)):null;if(el)el.scrollTop=y});
    /* keep the section you tapped exactly where it was on screen */
    if(A){const sec=w2.querySelector(`.blim-sec[data-g="${A.g}"]`);const sc=sec&&sec.closest(".blw-list");if(sec&&sc){const d=sec.getBoundingClientRect().top-A.top;if(Math.abs(d)>0.5)sc.scrollTop+=d}}};put();requestAnimationFrame(put)}}
window.addEventListener("pointerdown",e=>{const t=e.target.closest&&e.target.closest("[data-lgdupg],[data-lgdup]");if(!t)return;const sec=t.closest(".blim-sec");if(sec)window.__lgAnchor={g:sec.dataset.g,top:sec.getBoundingClientRect().top}},true);

/* v1829: be honest about how sure the picture read is.
   Every letter the reader picks is a guess with a confidence score. A row is marked "Check" when the reader wasn't
   confident about its amount (or the whole line), or when its different reads disagreed. The picture gets a plain
   verdict when its text is too small to read reliably. */
function bLgRowConf(rows,lines){if(!lines||!lines.length)return;const taken=new Set();
  rows.forEach(r=>{const a=r.amt.toFixed(2),w=(r.name||"").split(" ")[0].toLowerCase();let li=lines.findIndex((l,i)=>!taken.has(i)&&l.text.replace(/,/g,"").includes(a)&&l.text.toLowerCase().includes(w));if(li<0)li=lines.findIndex((l,i)=>!taken.has(i)&&l.text.replace(/,/g,"").includes(a));
    if(li<0){r.unsure=1;r.why="couldn't match it to a line";return}taken.add(li);const L=lines[li];
    try{const k=L.norm?1:(bLgImp.vK||1);const it0=L.items[0];r.loc={y:-it0.y/k,x:it0.x/k,pg:L.page||1,kind:bLgImp.pdfGarbled?"ocr2":"img"}}catch(_){}const am=L.items.find(i=>BLGAMT.test(i.s)&&i.s.replace(/,/g,"").includes(a));
    const ac=am&&am.c!=null?am.c:100,lc=L.items.length?L.items.reduce((s,i)=>s+(i.c!=null?i.c:100),0)/L.items.length:100;r.conf=Math.round(Math.min(ac,lc+10));
    if(ac<65){r.unsure=1;r.why="amount was hard to read"}else if(am&&am.agree!=null&&am.agree<.6){r.unsure=1;r.why="different reads disagreed on the amount"}else if(am&&am.fixed){r.unsure=1;r.why="the decimal point was missing - I put it back"}else if(lc<55){r.unsure=1;r.why="text was hard to read"}})}
{const _st=bLgStatement;bLgStatement=function(lines,bank){const S=_st(lines,bank);try{if(bLgImp&&bLgImp.img&&S&&S.rows)bLgRowConf(S.rows,lines)}catch(_){}return S}}
function bLgVerdict(rows,lh){const n=rows.length,u=rows.filter(r=>r.unsure).length;const tiny=lh&&lh<11,small=lh&&lh<15;
  if(!n&&!lh)return null;if(!tiny&&!small&&!u)return {ok:1,t:`Read clearly${lh?` (text about ${Math.round(lh)}px tall)`:""}.`};
  const lvl=tiny||u>n*.3?"bad":"warn";
  const size=tiny?`The text in this picture is very small (about ${Math.round(lh)}px tall) - too small to read reliably, so I'm guessing more. It may also have missed rows - compare the count with your screenshot.`:small?`The text in this picture is small (about ${Math.round(lh)}px tall), so some of this is a best guess.`:"";
  const rowsT=u?`${u} of ${n} row${n===1?"":"s"} I'm not sure about - they're marked Check.`:"";
  return {lvl,t:[size,rowsT].filter(Boolean).join(" "),tip:tiny||small?"For a better read: zoom in on the statement before taking the screenshot (bigger text), or import your bank's PDF - PDFs aren't guessed.":"Tap a name or amount to fix it."}}
/* rows: Check tag; picture / section: the verdict */
{const _w=bLgImpWin;bLgImpWin=function(){_w();const w=document.getElementById("bLgImpWin"),I=bLgImp;if(!w||!I||I.trace||!I.rows)return;
  w.querySelectorAll(".blim-r").forEach(el=>{const b=el.querySelector("[data-lgimpck]");if(!b)return;const r=I.rows[+b.dataset.lgimpck];if(!r||!r.unsure||el.querySelector(".blim-chk"))return;el.classList.add("unsure");const n=el.querySelector(".blim-n");if(n)n.insertAdjacentHTML("beforeend",`<span class="blim-chk" title="${esc(r.why||"not sure")}">Check · ${esc(r.why||"not sure")}</span>`)});
  const G=I.groups&&I.groups.length>1?I.groups:null;
  const put=(host,V,from,n,gi)=>{if(!V||!host||host.querySelector(".blverd"))return;host.insertAdjacentHTML("beforeend",`<div class="blverd ${V.ok?"ok":V.lvl}">${V.ok?"✓ ":""}${esc(V.t)}${V.tip&&!V.ok?`<small>${esc(V.tip)}</small>`:""}${bLgFixHTML(from,n,gi)}</div>`)};
  if(G)G.forEach((g,gi)=>{if(!g.img)return;put(w.querySelector(`.blim-sec[data-g="${gi}"]`),bLgVerdict(I.rows.slice(g.from,g.from+g.n),g.lh),g.from,g.n,gi)});
  else if(I.img&&I.rows.length)put(w.querySelector(".blim-sec[data-g=\"0\"]")||w.querySelector(".blim-top"),bLgVerdict(I.rows,I.ocrLH),0,I.rows.length,0)}}

/* v1830: fix the unsure ones right in their section: "Row 2 · amount was hard to read  [date] [name] [amount] [In/Out]  Looks right".
   And "+ Add a row it missed" for anything it skipped. */
function bLgFixHTML(from,n,gi){const I=bLgImp;const R=[];for(let i=from;i<from+n;i++){const r=I.rows[i];if(r&&r.unsure)R.push([i,r])}
  const rowH=([i,r])=>`<div class="blfix-r" data-lgfix="${i}"><div class="blfix-t"><b>Row ${i-from+1}</b><span>${esc(r.why||"not sure")}</span></div>
    <div class="blfix-f"><input type="date" data-lgfx="date" value="${esc(r.date||"")}" aria-label="Date"><input type="text" data-lgfx="name" value="${esc(r.name||"")}" placeholder="Name" aria-label="Name"><input type="text" inputmode="decimal" data-lgfx="amt" value="${r.amt?(+r.amt).toFixed(2):""}" placeholder="0.00" aria-label="Amount">
    <select data-lgfx="kind" aria-label="Type"><option value="exp"${r.kind==="exp"?" selected":""}>Out</option><option value="inc"${r.kind==="inc"?" selected":""}>In</option><option value="nt"${r.kind==="nt"?" selected":""}>Doesn't count</option></select>
    <button type="button" class="btn primary" data-lgfixok="${i}">Looks right</button><button type="button" class="btn ghost blfix-no" data-lgfixno="${i}">Wrong, skip it</button></div></div>`;
  return `${R.length?`<div class="blfix"><div class="blfix-top"><p class="blfix-h">Not sure about ${R.length===1?"this one":"these "+R.length} - check against the screenshot:</p>${R.length>1?`<div class="blfix-all"><button type="button" class="btn ghost" data-lgfixall="ok" data-from="${from}" data-n="${n}">All look right</button><button type="button" class="btn ghost blfix-no" data-lgfixall="skip" data-from="${from}" data-n="${n}">Skip all</button></div>`:""}</div>${R.map(rowH).join("")}</div>`:""}<div class="blfix-adds"><button type="button" class="btn primary blfix-tr" data-lgtradd="${gi}">Trace one it missed</button><button type="button" class="btn blfix-add" data-lgfixadd="${gi}">Type one in</button></div>`}
document.addEventListener("input",e=>{const t=e.target;if(!t||!t.dataset||!t.dataset.lgfx||!bLgImp)return;const box=t.closest("[data-lgfix]");if(!box)return;const r=bLgRows()[+box.dataset.lgfix];if(!r)return;const k=t.dataset.lgfx;
  if(k==="amt"){const v=parseFloat(t.value.replace(/[^\d.]/g,""));if(v>0)r.amt=Math.round(v*100)/100}else if(k==="name")r.name=t.value;else if(k==="date"){if(t.value)r.date=t.value}else if(k==="kind")r.kind=t.value;
  /* keep the row in the list in step without redrawing (so typing isn't interrupted) */
  const ck=document.querySelector(`#bLgImpWin [data-lgimpck="${box.dataset.lgfix}"]`);const row=ck&&ck.closest(".blim-r");if(row){const nt=row.querySelector(".blim-nt");if(nt&&k==="name")nt.textContent=r.name;const at=row.querySelector(".blim-at");if(at&&k==="amt")at.textContent=(+r.amt).toFixed(2)}},true);
document.addEventListener("change",e=>{const t=e.target;if(t&&t.dataset&&(t.dataset.lgfx==="kind"||t.dataset.lgfx==="date")&&t.closest("[data-lgfix]"))bLgImpWin()},true);
document.addEventListener("keydown",e=>{const t=e.target;if(e.key==="Enter"&&t&&t.dataset&&t.dataset.lgfx){e.preventDefault();const box=t.closest("[data-lgfix]");const b=box&&box.querySelector("[data-lgfixok]");if(b)b.click()}},true);
window.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-lgfixok],[data-lgfixadd]");if(!t||!bLgImp)return;e.preventDefault();e.stopImmediatePropagation();const I=bLgImp;
  if(t.dataset.lgfixok!=null){const r=bLgRows()[+t.dataset.lgfixok];if(r){if(!(r.amt>0)||!r.date){const b=t.closest("[data-lgfix]");const f=b&&b.querySelector(!(r.amt>0)?'[data-lgfx="amt"]':'[data-lgfx="date"]');if(f){f.focus();f.classList.add("bad")}return}r.unsure=0;r.checked=1;r.on=true}window.__lgAnchor=null;bLgImpWin();return}
  /* add a row it missed, at the end of that screenshot's section */
  const gi=+t.dataset.lgfixadd;const G=I.groups&&I.groups.length>1?I.groups:null;const g=G?G[gi]:{from:0,n:I.rows.length};const at=g.from+g.n;const prev=I.rows[at-1];
  const nr={date:prev?prev.date:today(),name:"",amt:0,kind:"exp",on:true,dup:false,unsure:1,why:"added by you - fill it in",manual:1,g:G?gi:undefined};I.rows.splice(at,0,nr);
  if(G){g.n++;G.forEach((x,k)=>{if(k>gi)x.from++});(I.dupRuns||[]).forEach(d=>{if(d.from>=at){d.from++;d.to++}})}else if(I.dupRun&&I.dupRun.from>=at){I.dupRun.from++;I.dupRun.to++}
  I._sorted=I.rows;bLgImpWin();setTimeout(()=>{const f=document.querySelector(`#bLgImpWin [data-lgfix="${at}"] [data-lgfx="name"]`);if(f){f.scrollIntoView({block:"center"});f.focus()}},60)},true);
/* v1831: tracing on a PDF - turn the pages. One page at a time (‹ Page 2 of 15 ›), starting on the first page with
   amounts on it. The box can go on any page; the layout learned from it is then used on every page. */
async function bLgPdfPages(){const I=bLgImp;if(I.pdfP)return I.pdfP;const lib=await bLgPdfLib();const doc=await lib.getDocument({data:I.buf.slice(0)}).promise;const n=Math.min(doc.numPages,40),sc=1.6;const pages=[];let off=0,W=0;
  for(let pn=1;pn<=n;pn++){const pg=await doc.getPage(pn);const vp=pg.getViewport({scale:sc});let ws=[];
    if(I.ocrPages&&I.ocrPages[pn]){ws=I.ocrPages[pn].map(w=>({...w,y0:w.y0*0.8,y1:w.y1*0.8,x0:w.x0*0.8,x1:w.x1*0.8}))}
    else{const tc=await pg.getTextContent();tc.items.forEach(it=>{if(!it.str||!it.str.trim())return;const [x,y]=vp.convertToViewportPoint(it.transform[4],it.transform[5]);const fh=Math.hypot(it.transform[2],it.transform[3])*sc||10;const tw=(it.width||0)*sc;
      const parts=it.str.split(/\s+/).filter(Boolean);const tot=it.str.length||1;let o=0;parts.forEach(p=>{const i=it.str.indexOf(p,o);ws.push({s:p,x0:x+tw*(i/tot),x1:x+tw*((i+p.length)/tot),y0:y-fh,y1:y+fh*0.2});o=i+p.length})})}
    ws=bLgGlueWords(ws);pages.push({pg,vp,W:vp.width,H:vp.height,words:ws,off,url:""});off+=vp.height+12;W=Math.max(W,vp.width)}
  return I.pdfP={doc,n:doc.numPages,shown:n,pages,W,H:off,words:[].concat(...pages.map(p=>p.words.map(w=>({...w,y0:w.y0+p.off,y1:w.y1+p.off}))))}}
async function bLgPdfPageUrl(P){if(P.url)return P.url;const cv=document.createElement("canvas");cv.width=P.vp.width;cv.height=P.vp.height;await P.pg.render({canvasContext:cv.getContext("2d"),viewport:P.vp}).promise;return P.url=cv.toDataURL("image/jpeg",.88)}
/* PDFs: the trace source is all pages' words stacked (for finding rows), shown one page at a time */
{const _ts=bLgTraceSrc;bLgTraceSrc=async function(){const I=bLgImp;if(!I||(I.img&&!I.pdfGarbled)||!I.buf)return _ts();if(I.tsrc&&I.tsrc.pdf)return I.tsrc;const D=await bLgPdfPages();
  const pgOK=p=>{const tx=p.words.map(w=>w.s).join(" ");return p.words.filter(w=>BLGAMT.test(w.s)).length>=2&&BLGDATERX.test(tx)};let first=D.pages.findIndex(pgOK);if(first<0)first=Math.max(0,D.pages.findIndex(p=>p.words.some(w=>BLGAMT.test(w.s))));const P=D.pages[first];await bLgPdfPageUrl(P);
  return I.tsrc={pdf:true,D,page:first,url:P.url,W:D.W,H:D.H,words:D.words}}}
const bLgTP=()=>{const T=bLgImp&&bLgImp.trace;if(!T||!T.src)return null;if(!T.src.pdf)return {W:T.src.W,H:T.src.H,url:T.src.url,off:0};const P=T.src.D.pages[T.src.page];return {W:P.W,H:P.H,url:P.url,off:P.off,P}};
{const _h=bLgTraceHTML;bLgTraceHTML=function(){const T=bLgImp.trace;if(!T.src||!T.src.pdf)return _h();const S=T.src,D=S.D,cur=bLgTP();
  return `<div class="bltr"><p class="bltr-tip"><b>Draw a box around one transaction</b> - on any page. Use the arrows to find a page with transactions.</p>
  <div class="bltr-pgnav"><button type="button" class="btn" data-lgtrpg="-1"${S.page<=0?" disabled":""} aria-label="Previous page">‹ Prev</button><span>Page ${S.page+1} of ${D.n}${D.n>D.shown?` (first ${D.shown} shown)`:""}</span><button type="button" class="btn" data-lgtrpg="1"${S.page>=D.pages.length-1?" disabled":""} aria-label="Next page">Next ›</button></div>
  <div class="bltr-view"><div class="bltr-pg" style="aspect-ratio:${cur.W}/${cur.H}">${cur.url?`<img src="${cur.url}" alt="" draggable="false">`:`<p class="blim-msg">Loading page…</p>`}<div class="bltr-box"${T.box&&T.box.page===S.page?"":" hidden"}></div></div></div>
  ${T.err?`<p class="bltr-err">${esc(T.err)}</p>`:""}
  <div class="bltr-act"><button type="button" class="btn" data-lgtrx>Back</button><button type="button" class="btn primary" data-lgtrgo${T.box?"":" disabled"}>Find all like this</button></div></div>`}}
/* box drawing / showing works in the shown page's own size; the box remembers its page */
bLgTraceBox=function(){const T=bLgImp&&bLgImp.trace;const b=document.querySelector("#bLgImpWin .bltr-box");const cur=bLgTP();if(!T||!b||!T.box||!cur)return;if(T.src.pdf&&T.box.page!==T.src.page){b.hidden=true;return}const B=T.box;b.hidden=false;b.style.left=B.x0/cur.W*100+"%";b.style.top=B.y0/cur.H*100+"%";b.style.width=(B.x1-B.x0)/cur.W*100+"%";b.style.height=(B.y1-B.y0)/cur.H*100+"%"};
window.addEventListener("pointerdown",e=>{if(bLgCropDown(e))return;const pg=e.target.closest&&e.target.closest("#bLgImpWin .bltr-pg");const T=bLgImp&&bLgImp.trace;if(!pg||!T||!T.src||!T.src.pdf)return;e.preventDefault();e.stopImmediatePropagation();const r=pg.getBoundingClientRect(),cur=bLgTP();
  const P=ev=>({x:Math.max(0,Math.min(cur.W,(ev.clientX-r.left)/r.width*cur.W)),y:Math.max(0,Math.min(cur.H,(ev.clientY-r.top)/r.height*cur.H))});const a=P(e);T.err="";try{pg.setPointerCapture(e.pointerId)}catch(_){}
  const mv=ev=>{const b=P(ev);T.box={page:T.src.page,x0:Math.min(a.x,b.x),y0:Math.min(a.y,b.y),x1:Math.max(a.x,b.x),y1:Math.max(a.y,b.y)};bLgTraceBox();const g=document.querySelector("#bLgImpWin [data-lgtrgo]");if(g)g.disabled=false};
  const up=()=>{removeEventListener("pointermove",mv,true);removeEventListener("pointerup",up,true);if(T.box&&(T.box.x1-T.box.x0<4||T.box.y1-T.box.y0<4)){T.box=null;bLgImpWin()}};addEventListener("pointermove",mv,true);addEventListener("pointerup",up,true)},true);
window.addEventListener("click",async e=>{const t=e.target.closest&&e.target.closest("[data-lgtrpg],[data-lgtrgo]");const T=bLgImp&&bLgImp.trace;if(!t||!T||!T.src||!T.src.pdf)return;
  if(t.dataset.lgtrpg!=null){e.preventDefault();e.stopImmediatePropagation();const S=T.src;S.page=Math.max(0,Math.min(S.D.pages.length-1,S.page+ +t.dataset.lgtrpg));const P=S.D.pages[S.page];bLgImpWin();if(!P.url){await bLgPdfPageUrl(P);if(bLgImp&&bLgImp.trace&&bLgImp.trace.src===S)bLgImpWin()}const v=document.querySelector("#bLgImpWin .bltr-view");if(v)v.scrollTop=0;return}
  },true);
/* Find all: a box drawn on page N is turned into the stacked coordinates before learning */
{const _l=bLgLearn;bLgLearn=function(src,box){if(src&&src.pdf&&box&&box.page!=null&&!box.stacked){const P=src.D.pages[box.page];box={x0:box.x0,x1:box.x1,y0:box.y0+P.off,y1:box.y1+P.off,stacked:1}}return _l(src,box)}}
/* a new file starts fresh */
window.addEventListener("change",e=>{const t=e.target;if(t&&t.id==="lgImpFile"&&bLgImp){bLgImp.pdfP=null;bLgImp.pdfGarbled=0;bLgImp.ocrPages=null}},true);

/* v1831: while several files are being read: don't redraw away the finished sections; show the one being read */
{const _w=bLgImpWin;bLgImpWin=function(){const I=bLgImp;if(I&&I.__silent)return;_w.apply(this,arguments);
  const w=document.getElementById("bLgImpWin");if(!w||!I||!I.multi)return;const list=w.querySelector(".blim-list")||w.querySelector(".blw-list");const host=list||w.querySelector(".blim-top");if(!host||host.querySelector(".blim-reading"))return;
  const img=/\.(png|jpe?g|heic|heif|webp)$/i.test(I.multi.name||"");
  host.insertAdjacentHTML("beforeend",`<div class="blim-sec blim-reading"><div class="blim-sec-h"><b>${img?"Screenshot":"File"} ${I.multi.at}</b><span>${esc(I.multi.name||"")}</span><small>reading…</small></div><div class="blim-spin" aria-hidden="true"></div></div>`)}}
/* the reader's own progress updates go to the "reading…" line instead of the top message */
{const _ri=bLgImpReadImg;bLgImpReadImg=async function(f){return _ri(f)}}

/* v1833: the picture is just there - each section shows its screenshot beside its transactions (side by side when
   wide, picture on top on an upright phone). Full screen button on the picture's corner. */
{const _w=bLgImpWin;bLgImpWin=function(){_w.apply(this,arguments);const w=document.getElementById("bLgImpWin"),I=bLgImp;if(!w||!I||I.trace||I.__silent)return;const G=bLgGroupsUI();const list=w.querySelector(".blim-list");if(!list||!G.length)return;
  const wide=false;w.classList.toggle("pics",true);w.classList.toggle("pics-wide",false);w.classList.toggle("pics-tall",true);
  G.forEach((g,gi)=>{if(!g.file)return;const sec=list.querySelector(`.blim-sec[data-g="${gi}"]`)||(g.single?list.querySelector(".blim-sec"):null);if(!sec||sec.nextElementSibling&&sec.nextElementSibling.classList.contains("blim-grp"))return;
    const grp=document.createElement("div");grp.className="blim-grp";grp.innerHTML=`<div class="blim-pic"><div class="blim-picw">${g.purl?bPgPic(g):`<p class="blim-msg">Loading picture…</p>`}</div><button type="button" class="blc-fs" data-lgcmp="${gi}" data-m="view" aria-label="Full screen" title="Full screen"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div><div class="blim-rows"></div>`;
    sec.after(grp);const rowsBox=grp.querySelector(".blim-rows");
    /* the question / verdict / fixes go beside the picture too, above the rows - so the picture is right there to check against */

    list.querySelectorAll(".blim-r").forEach(r=>{const b=r.querySelector("[data-lgimpck]");if(!b)return;const i=+b.dataset.lgimpck;if(i>=g.from&&i<g.from+g.n)rowsBox.appendChild(r)});
    if(!rowsBox.children.length)rowsBox.innerHTML=`<p class="blg-empty">Nothing found in this one${g.img?" - try Find missed":""}.</p>`;
    if(!g.purl)bLgPreview(g).then(u=>{if(!u)return;const pw=grp.isConnected?grp.querySelector(".blim-picw"):null;if(pw){pw.innerHTML=bPgPic(g);bPgWatch()}})})}}
addEventListener("resize",()=>{const w=document.getElementById("bLgImpWin");if(w&&w.classList.contains("pics")){const wide=bLgCmpWide();if(w.classList.contains("pics-wide")!==wide)bLgImpWin()}});
/* v1835: some PDFs (Cash App among them) store text in pieces - single letters, or "$" "303" "." "40" - instead of
   words. Pieces that sit right next to each other on a line (no space gap) are joined back into words, so amounts and
   dates are recognised. Also: the real minus sign (−), non-breaking spaces and full-width $ count as normal. */
const bLgNorm=s=>s.replace(/[\u2212\u2012\u2013\u2014]/g,"-").replace(/\uFF04/g,"$").replace(/[\u00A0\u2009\u202F]/g," ");
function bLgJoinFrags(items,X0,X1,setX1){/* items on one line, sorted by x; returns joined copy */
  const out=[];const cw=it=>{const L=Math.max(1,it.s.length);return (X1(it)-X0(it))/L};
  items.forEach(it=>{const pv=out[out.length-1];if(pv){const gap=X0(it)-X1(pv);const w=Math.max(.5,Math.min(cw(pv),cw(it))||1);if(gap<w*.32&&gap>-w*1.5){pv.s=pv.s+it.s;setX1(pv,Math.max(X1(pv),X1(it)));return}}out.push({...it})});return out}
{const _pl=bLgPdfLines;bLgPdfLines=async function(buf){const lines=await _pl(buf);return lines.map(l=>{if(!l.items||l.items.length<2)return l;
  let items=l.items.map(it=>({...it,s:bLgNorm(it.s)})).sort((a,b)=>a.x-b.x);
  items=bLgJoinFrags(items,i=>i.x,i=>i.x+(i.w||0),(i,v)=>{i.w=v-i.x});
  /* glue a lone sign / $ to its number again after joining */
  const out=[];items.forEach(it=>{const pv=out[out.length-1];if(pv&&/^[-+$]$|^[-+]\$$/.test(pv.s)&&/^\$?\d[\d,]*\.\d{2}$/.test(it.s)){pv.s=pv.s+it.s.replace(/^\$/,pv.s.endsWith("$")?"":"$");pv.w=it.x+(it.w||0)-pv.x}else out.push(it)});
  return {...l,items:out,text:out.map(i=>i.s).join(" ").replace(/\s+/g," ").trim()}})}}
/* v1835: a PDF whose text can't be read directly. Some PDFs use their own internal font codes - the page looks normal
   but the stored text comes out as gibberish, so not one amount (not even "$0.00") is found. Then read the pages as
   pictures instead, and keep each word's position so Find missed works on any page. */
async function bLgPdfOcrAll(buf){const lib=await bLgPdfLib();const doc=await lib.getDocument({data:buf.slice(0)}).promise;let all=[];const n=Math.min(doc.numPages,20);if(bLgImp){bLgImp.ocrPages={};bLgImp.pdfGarbled=1}
  for(let pn=1;pn<=n;pn++){const pg=await doc.getPage(pn);const vp=pg.getViewport({scale:2});const cv=document.createElement("canvas");cv.width=vp.width;cv.height=vp.height;await pg.render({canvasContext:cv.getContext("2d"),viewport:vp}).promise;
    if(bLgImp){bLgImp.msg=`This PDF's text can't be read directly, so I'm reading its pages as pictures - page ${pn} of ${n}…`;const m=document.querySelector("#bLgImpWin .blim-msg");if(m)m.textContent=bLgImp.msg}
    const blob=await new Promise(r=>cv.toBlob(r,"image/png"));cv.width=cv.height=0;const L=await bLgOcrLines(blob);const kk=bLgImp?(bLgImp.vK||bLgImp.ocrK||1):1;all=all.concat(L.map(l=>({...l,page:pn,norm:1,items:l.items.map(it=>({...it,x:it.x/kk,w:it.w/kk,y:it.y/kk}))})));
    if(bLgImp){const k=bLgImp.vK||bLgImp.ocrK||1,h=Math.max(8,bLgImp.ocrLH||14);bLgImp.ocrPages[pn]=[].concat(...L.map(l=>l.items.map(it=>({s:it.s,x0:it.x/k,x1:(it.x+it.w)/k,y0:-it.y/k-h/2,y1:-it.y/k+h/2,c:it.c}))))}}
  try{doc.destroy()}catch(_){}if(bLgImp){bLgImp.img=true;bLgImp.pdfP=null;bLgImp.tsrc=null}return all}
{const _pl=bLgPdfLines;bLgPdfLines=async function(buf){const keep=buf.slice(0);const lines=await _pl(buf);
  const amts=lines.reduce((n,l)=>n+l.items.filter(i=>BLGAMT.test(i.s)).length,0);const text=lines.some(l=>/[a-z0-9]/i.test(l.text));
  if(!amts&&text&&!(bLgImp&&bLgImp.img))return await bLgPdfOcrAll(keep);return lines}}
{const _pp=bLgPdfPages;bLgPdfPages=async function(){const D=await _pp();if(D.__joined)return D;
  D.pages.forEach(P=>{const ws=P.words.map(w=>({...w,s:bLgNorm(w.s)})).sort((a,b)=>(a.y0+a.y1)/2-(b.y0+b.y1)/2||a.x0-b.x0);const lines=[];
    ws.forEach(w=>{const cy=(w.y0+w.y1)/2,h=w.y1-w.y0;let l=lines.find(l=>Math.abs(l.cy-cy)<Math.max(2,h*.35));if(!l)lines.push(l={cy,ws:[]});l.ws.push(w)});
    P.words=bLgGlueWords([].concat(...lines.map(l=>bLgJoinFrags(l.ws.sort((a,b)=>a.x0-b.x0),i=>i.x0,i=>i.x1,(i,v)=>{i.x1=v})))) });
  D.words=[].concat(...D.pages.map(p=>p.words.map(w=>({...w,y0:w.y0+p.off,y1:w.y1+p.off}))));D.__joined=1;return D}}

/* v1836: per-section tools - Find missed (just this file), Replace (another photo), Remove - and "+ Add more" files.
   Pages don't always hold the same number of rows: if one section came out wrong, trace that one and only it is redone. */
function bLgToGroups(){const I=bLgImp;if(!I)return;if(I.groups&&I.groups.length)return;if(!I.fileObj||!I.rows)return;I.groups=[{name:I.file||I.fileObj.name,file:I.fileObj,img:!!I.img,from:0,n:I.rows.length,lh:I.ocrLH||0,pdfGarbled:I.pdfGarbled||0,ocrPages:I.ocrPages||null}];I.rows.forEach(r=>r.g=0);I._sorted=I.rows;I.dupRun=null}
function bLgGroupSetRows(gi,R){const I=bLgImp,G=I.groups,g=G[gi];if(!g)return;const d=R.length-g.n;R=R.map(r=>({...r,g:gi,on:r.on!==false,dup:false}));I.rows.splice(g.from,g.n,...R);g.n=R.length;G.forEach((x,k)=>{if(k>gi)x.from+=d});I._sorted=I.rows;bLgGroupDups()}
async function bLgReadOneQuiet(f){const I=bLgImp;const save={rows:I.rows,groups:I.groups,file:I.file,msg:I.msg,dupRuns:I.dupRuns};I.__silent=1;I.allRows=save.rows;I.allGroups=save.groups;I.fileObj=f;I.words=null;I.tsrc=null;I.trace=null;I.vL=null;I.pdfP=null;I.pdfGarbled=0;I.ocrPages=null;I.rows=[];I.groups=null;
  const img=/^image\//.test(f.type)||/\.(png|jpe?g|heic|heif|webp)$/i.test(f.name);try{if(img)await bLgImpReadImg(f);else{I.img=false;await bLgImpRead(f)}}catch(_){}
  let R=(I.rows||[]).map(r=>({...r}));let up=0,dn=0;for(let k=1;k<R.length;k++){if(R[k].date>R[k-1].date)up++;else if(R[k].date<R[k-1].date)dn++}if(dn>0&&dn>=up*3)R.reverse();
  const meta={name:f.name,file:f,img,lh:(img||I.pdfGarbled)?I.ocrLH:0,pdfGarbled:I.pdfGarbled||0,ocrPages:I.ocrPages||null};Object.assign(I,save);I.__silent=0;I.allRows=null;I.allGroups=null;return {R,meta}}
async function bLgAddFiles(files){const I=bLgImp;if(!I)return;bLgToGroups();if(!I.groups)I.groups=[];if(!I.rows)I.rows=[];const n0=I.groups.length;
  for(let k=0;k<files.length;k++){const f=files[k];I.multi={at:n0+k+1,n:n0+files.length,name:f.name};I.msg=`Adding ${files.length} file${files.length===1?"":"s"}…`;bLgImpWin();
    const {R,meta}=await bLgReadOneQuiet(f);if(!bLgImp)return;const gi=I.groups.length;I.groups.push({...meta,from:I.rows.length,n:R.length});R.forEach(r=>I.rows.push({...r,g:gi,on:true,dup:false}))}
  I.multi=null;I.file=I.groups.length+" files";I._sorted=I.rows;bLgGroupDups();I.msg=`Added ${files.length} - ${I.rows.length} transaction${I.rows.length===1?"":"s"} in ${I.groups.length} section${I.groups.length===1?"":"s"}. Check the list, then import.`;bLgImpWin()}
/* v2145: picking a bank reads every PDF again with it (it used to keep only the last file's transactions). Photos stay as they are */
async function bLgBankAll(){const I=bLgImp,G=I.groups;for(let gi=0;gi<G.length;gi++){const g=G[gi];if(!g.file||g.img||g.pdfGarbled)continue;I.multi={at:gi+1,n:G.length,name:g.name};const {R}=await bLgReadOneQuiet(g.file);if(bLgImp!==I)return;bLgGroupSetRows(gi,R)}
  I.multi=null;const n=I.rows.length;I.msg=n?`Read ${G.length} file${G.length===1?"":"s"} - found ${n} transaction${n===1?"":"s"}. Check the list, then import.`:"No transactions found. Try Auto-detect, or another bank.";bLgImpWin()}
async function bLgReplaceGroup(gi,f){const I=bLgImp;const g=I.groups&&I.groups[gi];if(!g)return;I.multi={at:gi+1,n:I.groups.length,name:f.name};I.msg="Replacing…";bLgImpWin();
  const {R,meta}=await bLgReadOneQuiet(f);if(!bLgImp)return;if(g.purl&&/^blob:/.test(g.purl))try{URL.revokeObjectURL(g.purl)}catch(_){}bPgDrop(g);Object.assign(g,meta,{purl:"",fk:""});bLgGroupSetRows(gi,R);I.multi=null;I.msg=`Replaced ${meta.img?"screenshot":"file"} ${gi+1} - found ${R.length}.`;bLgImpWin()}
function bLgRemoveGroup(gi){const I=bLgImp,G=I.groups,g=G&&G[gi];if(!g)return;I.rows.splice(g.from,g.n);G.splice(gi,1);G.forEach((x,k)=>{if(k>=gi)x.from-=g.n});I.rows.forEach(r=>{if(r.g>gi)r.g--});I._sorted=I.rows;bLgGroupDups();
  I.msg=G.length?`Removed it - ${I.rows.length} transaction${I.rows.length===1?"":"s"} left in ${G.length} section${G.length===1?"":"s"}.`:"Removed it. Choose a file to start again.";if(!G.length){I.groups=null;I.file="";I.fileObj=null}bLgImpWin()}
/* trace one section */
async function bLgTraceGroup(gi){const I=bLgImp,g=I.groups[gi];I.traceG=gi;I.fileObj=g.file;I.img=g.img;I.words=null;I.tsrc=null;I.pdfP=null;I.pdfGarbled=g.pdfGarbled||0;I.ocrPages=g.ocrPages||null;I.buf=g.img?null:await g.file.arrayBuffer();
  I.trace={};bLgImpWin();try{const src=await bLgTraceSrc();if(!bLgImp||!bLgImp.trace)return;bLgImp.trace.src=src;if(!src)bLgImp.trace.err="Couldn't show this file."}catch(_){if(bLgImp&&bLgImp.trace)bLgImp.trace.err="Couldn't show this file."}bLgImpWin()}
{const _s=bLgImpSetRows;bLgImpSetRows=function(rows,msg){const I=bLgImp;if(I&&I.traceG==null&&I.groups&&I.groups.length===1&&!I.multi&&!I.__silent&&I.trace)I.traceG=0;if(I&&I.traceG!=null&&I.groups){const gi=I.traceG;I.traceG=null;I.trace=null;bLgGroupSetRows(gi,rows);const g=I.groups[gi];
  I.msg=`${g.img?"Screenshot":"File"} ${gi+1}: found ${rows.length} laid out like the one you showed me. The other sections weren't changed.`;bLgImpWin();return}return _s(rows,msg)}}
window.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-lgtrx]");if(t&&bLgImp)bLgImp.traceG=null},true);
/* the buttons */
{const _w=bLgImpWin;bLgImpWin=function(){const I0=bLgImp;if(I0&&!I0.groups&&I0.fileObj&&I0.rows&&I0.rows.length&&!I0.multi&&!I0.__silent&&!I0.trace&&!/Reading|reading/.test(I0.msg||"")){bLgToGroups();bLgGroupDups()}
  _w.apply(this,arguments);const w=document.getElementById("bLgImpWin"),I=bLgImp;if(!w||!I||I.trace||I.__silent)return;
  const acc="application/pdf,.pdf,image/*";const lab=w.querySelector("#lgImpFile");const host=lab&&lab.closest("label");
  if(host&&(I.rows&&I.rows.length||I.groups&&I.groups.length)&&!w.querySelector(".blim-more")&&!I.multi){const row=document.createElement("div");row.className="blim-files";host.before(row);row.appendChild(host);row.insertAdjacentHTML("beforeend",`<label class="btn blim-more">+ Add more<input type="file" id="lgImpMore" accept="${acc}" multiple hidden></label>`)}
  if(!I.groups||!I.groups.length||I.multi)return;
  w.querySelectorAll(".blim-sec[data-g]").forEach(sec=>{const h=sec.querySelector(".blim-sec-h");if(!h||h.querySelector(".blim-sa"))return;const gi=+sec.dataset.g;const conf=I.delAsk===gi;
    h.insertAdjacentHTML("beforeend",`<span class="blim-sa"><button type="button" class="btn" data-lgsec="trace" data-g="${gi}">Find missed</button><label class="btn">Replace<input type="file" data-lgrep="${gi}" accept="${acc}" hidden></label><button type="button" class="btn${conf?" danger":""}" data-lgsec="del" data-g="${gi}">${conf?"Remove it?":"Remove"}</button></span>`)})}}
window.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-lgsec]");if(!t||!bLgImp)return;e.preventDefault();e.stopImmediatePropagation();const gi=+t.dataset.g,I=bLgImp;
  if(t.dataset.lgsec==="trace"){I.delAsk=null;bLgTraceGroup(gi);return}
  if(t.dataset.lgsec==="del"){if(I.delAsk===gi){I.delAsk=null;bLgRemoveGroup(gi)}else{I.delAsk=gi;bLgImpWin();clearTimeout(I.__delT);I.__delT=setTimeout(()=>{if(bLgImp&&bLgImp.delAsk===gi){bLgImp.delAsk=null;bLgImpWin()}},4000)}}},true);
window.addEventListener("change",e=>{const t=e.target;if(!t||!bLgImp||!t.files||!t.files.length)return;
  if(t.id==="lgImpMore"){e.stopImmediatePropagation();bLgAddFiles([...t.files]);return}
  if(t.dataset&&t.dataset.lgrep!=null){e.stopImmediatePropagation();bLgReplaceGroup(+t.dataset.lgrep,t.files[0])}},true);

/* v1837: numbered markers. Each section's picture gets 1, 2, 3… at each transaction it found, and the list under it is
   numbered the same, top to bottom - so marker 3 on the picture is row 3 in the list. */
/* 3) PDF text rows: page + position on the page */
{const _st=bLgStatement;bLgStatement=function(lines,bank){const S=_st(lines,bank);try{if(bLgImp&&!bLgImp.img&&S&&S.rows){const taken=new Set();S.rows.forEach(r=>{if(r.loc)return;const a=r.amt.toFixed(2),w=(r.name||"").split(" ")[0].toLowerCase();
  let li=lines.findIndex((l,i)=>!taken.has(i)&&l.text.replace(/,/g,"").includes(a)&&l.text.toLowerCase().includes(w));if(li<0)li=lines.findIndex((l,i)=>!taken.has(i)&&l.text.replace(/,/g,"").includes(a));if(li<0)return;taken.add(li);const it0=lines[li].items[0];r.loc={pg:lines[li].page||1,yPt:it0.y,xPt:it0.x,kind:"pdf"}})}}catch(_){}return S}}
/* the PDF preview remembers where each page sits */
{const _pv=bLgPreview;bLgPreview=function(g){return g.purl||g.img||!g.file||/^image\//.test(g.file.type)?_pv(g):bPgGeo(g)}}
function bLgPosPx(g,p){if(!p)return null;if(p.kind==="img"||p.kind==="stack")return {x:p.x,y:p.y};const G=g.pgeo&&g.pgeo[(p.pg||1)-1];if(!G)return null;
  if(p.kind==="pdf"){const [x,y]=G.vp.convertToViewportPoint(p.xPt,p.yPt);return {x,y:G.off+y-6}}if(p.kind==="ocr2")return {x:p.x*.8,y:G.off+p.y*.8};return null}
function bLgMarks(grp,g){const I=bLgImp;const im=bPgEl(grp);if(!im)return;const W=g.pw||im.naturalWidth,H=g.ph||im.naturalHeight;if(!W||!H)return;
  let box=grp.querySelector(".blim-marks");if(!box){const wrap=document.createElement("div");wrap.className="blim-pimg";im.before(wrap);wrap.appendChild(im);wrap.insertAdjacentHTML("beforeend",'<div class="blim-marks"></div>');box=wrap.querySelector(".blim-marks")}
  let h="";for(let i=g.from;i<g.from+g.n;i++){const r=I.rows[i];const P=bLgPosPx(g,r&&r.loc);if(!P)continue;const k=i-g.from+1;
    h+=`<button type="button" class="blim-mk${r.on?"":" off"}${r.unsure?" uns":""}" data-lgmk="${i}" style="top:${Math.max(0,Math.min(100,P.y/H*100))}%;left:max(32px,calc(${Math.max(0,Math.min(100,P.x/W*100))}% - 6px))" aria-label="Transaction ${k}">${k}</button>`}box.innerHTML=h}
{const _w=bLgImpWin;bLgImpWin=function(){_w.apply(this,arguments);const w=document.getElementById("bLgImpWin"),I=bLgImp;if(!w||!I||I.trace||I.__silent)return;const G=bLgGroupsUI();
  w.querySelectorAll(".blim-grp").forEach(grp=>{const sec=grp.previousElementSibling;const gi=sec&&sec.dataset?+sec.dataset.g:0;const g=G[gi]||G[0];if(!g)return;
    /* numbers on the rows */
    grp.querySelectorAll(".blim-r").forEach(r=>{const b=r.querySelector("[data-lgimpck]");if(!b||r.querySelector(".blim-no"))return;const i=+b.dataset.lgimpck;r.insertAdjacentHTML("afterbegin",`<b class="blim-no" data-lgno="${i}">${i-g.from+1}</b>`)});
    const im=bPgEl(grp);if(!im)return;if(bPgOK(im))bLgMarks(grp,g);else im.addEventListener("load",()=>bLgMarks(grp,g),{once:true})});
  /* the picture loads after the first draw - put the markers on when it arrives */
  if(!w.__mkObs){w.__mkObs=new MutationObserver(()=>{w.querySelectorAll(".blim-grp").forEach(grp=>{const im=bPgEl(grp);if(im&&!grp.querySelector(".blim-marks")){const sec=grp.previousElementSibling;const gi=sec&&sec.dataset?+sec.dataset.g:0;const g=bLgGroupsUI()[gi];if(g){if(bPgOK(im))bLgMarks(grp,g);else im.addEventListener("load",()=>bLgMarks(grp,g),{once:true})}}})});w.__mkObs.observe(w,{childList:true,subtree:true})}}}
/* tap a marker -> its row; tap a row number -> its marker */
window.addEventListener("click",e=>{const m=e.target.closest&&e.target.closest("[data-lgmk],[data-lgno]");if(!m||!bLgImp)return;e.preventDefault();e.stopImmediatePropagation();const i=m.dataset.lgmk!=null?m.dataset.lgmk:m.dataset.lgno;const w=document.getElementById("bLgImpWin");if(!w)return;
  const flash=el=>{if(!el)return;el.classList.remove("blim-flash");void el.offsetWidth;el.classList.add("blim-flash")};
  if(m.dataset.lgmk!=null){const b=w.querySelector(`[data-lgimpck="${i}"]`);const row=b&&b.closest(".blim-r");if(row){row.scrollIntoView({block:"center",behavior:"smooth"});flash(row)}}
  else{const mk=w.querySelector(`[data-lgmk="${i}"]`);if(mk){const pw=mk.closest(".blim-picw");if(pw){const t=mk.offsetTop-pw.clientHeight/2;pw.scrollTo({top:Math.max(0,t),behavior:"smooth"})}mk.closest(".blim-pic").scrollIntoView({block:"nearest",behavior:"smooth"});flash(mk)}}},true);

/* v1838: Find & change. Search every transaction (all months) by name or merchant - "taco bell", or several at once
   "taco bell, mcdonald, wendy" - then change all the ticked ones at once: rename, category, link a budget item, type.
   Optional: "do this automatically" saves it as a rule that runs on future imports. Undo right after. */
let bLgFind=null;
const bLgFNorm=s=>(s||"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
/* v2025: with nothing typed, every transaction shows, newest on top. There nothing is ticked until you tick it (off = the opposite set), so Change can't hit everything by accident */
const bLgFAll=q=>!(q||"").split(",").map(bLgFNorm).some(Boolean);
const bLgFOff=q=>{if(!bLgFAll(q))return new Set();const on=new Set();return {has:x=>!on.has(x),add:x=>on.delete(x),delete:x=>on.add(x)}};
function bLgFindMatches(q){const T=(q||"").split(",").map(bLgFNorm).filter(Boolean);if(!T.length)return LG().slice().sort((a,b)=>-bLgByDate(a,b));const byN=bLgFind&&bLgFind.by==="nick";return LG().filter(t=>{if(byN&&!t.nick)return false;const h=" "+bLgFNorm(byN?t.nick:((t.name||"")+" "+(t.merchant||"")))+" ",h2=h.replace(/ /g,"");return T.some(x=>h.includes(x)||h2.includes(x.replace(/ /g,"")))}).sort((a,b)=>-bLgByDate(a,b))}
function bLgRules(){if(!Array.isArray(data.txnRules))data.txnRules=[];return data.txnRules}
function bLgRuleApply(t,R){if(Array.isArray(R.set)){R.set.forEach(k=>{if(k==="kind"){t.kind=R.kind;t.ty=R.kind==="inc"?"dep":R.kind==="nt"?"":"tx"}else if(k==="cat"){t.cat=R.cat;if(!R.set.includes("item"))t.item=R.cat&&t.cat===R.cat?t.item:""}else if(k==="bank"){t.bank=R.bank||"";t.bk=R.bank?coId(R.bank,!t.__pv,true):""}else t[k]=R[k]});return}if(R.name)t.name=R.name;if(R.nick)t.nick=R.nick;if(R.cat)t.cat=R.cat;if(R.item){t.item=R.item;if(R.cat)t.cat=R.cat}if(R.kind){t.kind=R.kind;t.ty=R.kind==="inc"?"dep":R.kind==="nt"?"":"tx"}}
function bLgRulesRun(list){const RS=bLgRules();if(!RS.length)return 0;let n=0;list.forEach(t=>{const h=" "+bLgFNorm((t.name||"")+" "+(t.merchant||""))+" ";const h2=h.replace(/ /g,"");const hn=" "+bLgFNorm(t.nick||"")+" ",hn2=hn.replace(/ /g,"");const R=RS.find(R=>R.by==="nick"?(!!t.nick&&(R.terms||[]).some(x=>hn.includes(x)||hn2.includes(x.replace(/ /g,"")))):(R.terms||[]).some(x=>h.includes(x)||h2.includes(x.replace(/ /g,""))));if(R){bLgRuleApply(t,R);n++}});if(n)try{save()}catch(_){}return n}
/* 60 rows at a time; the next ones load as you get near the end of the list */
const BLFPAGE=60;
function bLgFRows(M,a,z){const F=bLgFind,all=bLgFAll(F.q);const row=t=>`<label class="blf-r${F.off.has(t.id)?" off":""}"><input type="checkbox" data-lgfck="${t.id}"${F.off.has(t.id)?"":" checked"}><span class="blf-d">${esc(bLgDate(t.date).replace(/,? \d{4}$/,""))}</span><span class="blf-n">${F.by==="nick"&&t.nick?`${esc(t.nick)} <em class="blf-real">${esc(t.name||"")}</em>`:esc(t.name||"")}${t.cat?`<small style="--c:${bLgCol(t.cat,bLgK(t.kind))}">${esc(t.cat)}${bLgLinked(t)?" · linked":""}${t.bank?`<em class="blf-bk"> · ${esc(t.bank)}</em>`:""}</small>`:`<small>No category${t.bank?" · "+esc(t.bank):""}</small>`}</span><span class="blf-a ${t.kind==="inc"?"in":t.kind==="nt"?"nt":"out"}">${t.kind==="inc"?"+":t.kind==="nt"?"":"\u2212"}${bMoney(+t.amt||0)}</span><button type="button" class="blf-open" data-lgfopen="${t.id}" aria-label="Open details">›</button></label>`;const mk=t=>(t.date||"").slice(0,7);
  return M.slice(a,z).map((t,k)=>{const m=mk(t),pr=a+k?mk(M[a+k-1]):null;return (all&&m!==pr?`<div class="blf-m">${m?new Date(+m.slice(0,4),+m.slice(5)-1,1).toLocaleDateString(undefined,{month:"long",year:"numeric"}):"No date"}</div>`:"")+row(t)}).join("")}
let bLgFIO=null;
function bLgFMore(){const F=bLgFind,L=document.querySelector("#bLgFindWin .blf-list");if(bLgFIO){bLgFIO.disconnect();bLgFIO=null}if(!F||!L)return;const e=L.querySelector(".blf-more");if(!e)return;
  bLgFIO=new IntersectionObserver(x=>{if(!bLgFind||!x.some(y=>y.isIntersecting))return;const M=bLgFindMatches(bLgFind.q),a=bLgFind.lim||BLFPAGE,z=Math.min(M.length,a+BLFPAGE);e.insertAdjacentHTML("beforebegin",bLgFRows(M,a,z));bLgFind.lim=z;bLgFIO.disconnect();if(z<M.length)bLgFIO.observe(e);else e.remove()},{root:L,rootMargin:"600px 0px"});bLgFIO.observe(e)}
function bLgFindHTML(){const F=bLgFind,all=bLgFAll(F.q),M=bLgFindMatches(F.q),on=M.filter(t=>!F.off.has(t.id));const tot=on.reduce((a,t)=>a+(t.kind==="inc"?1:t.kind==="nt"?0:-1)*(+t.amt||0),0);
  const catsE=bLgCats(false),catsI=bLgCats(true);const catInc=F.cat?(catsI.some(c=>c.n===F.cat)&&!catsE.some(c=>c.n===F.cat)):false;const items=F.cat?bLgItems(F.cat,catInc):[];
  
  const RS=bLgRules();
  return `<div class="blw-bg" data-lgfx></div><div class="blw blf" role="dialog" aria-label="Find and change"><div class="blw-h"><span><b>Find &amp; change</b><small>Every month · ${F.by==="nick"?"nickname":"real name or merchant"}</small></span><button type="button" class="blw-x" data-lgfx aria-label="Close">✕</button></div>
  <div class="blf-body"><p class="blf-by">Search by <span class="blg-hidby"><button type="button" data-lgfby="name" aria-pressed="${F.by!=="nick"}">real name</button><button type="button" data-lgfby="nick" aria-pressed="${F.by==="nick"}">nickname</button></span></p><input type="search" class="blf-q" id="lgFQ" value="${esc(F.q)}" placeholder="e.g. taco bell   (several: taco bell, mcdonald, wendy)" aria-label="Find" autocomplete="off" enterkeyhint="search">
  ${F.q?`<p class="blf-count">${M.length?`<b>${on.length}</b> of ${M.length} found · ${tot<0?"\u2212":"+"}${bMoney(Math.abs(tot))}`:"Nothing matches."}</p>`:`<p class="blf-count">${on.length?`<b>${on.length}</b> ticked \u00b7 ${tot<0?"\u2212":"+"}${bMoney(Math.abs(tot))}`:M.length?`All <b>${M.length.toLocaleString()}</b> transactions, newest first. Tick the ones to change, or type a name.`:"No transactions yet."}</p>`}
  ${M.length?`<label class="blf-sa"><input type="checkbox" id="lgFAll"${on.length===M.length?" checked":""}> <span>Select all ${M.length.toLocaleString()}</span></label><div class="blf-list${all?" all":""}">${F.keep?"":bLgFRows(M,0,F.lim=Math.min(M.length,Math.max(F.lim||0,BLFPAGE)))+(F.lim<M.length?'<div class="blf-more">Loading more\u2026</div>':"")}</div>`:""}
  ${M.length&&(!all||on.length)?`
  <div class="blf-ch"><p class="blf-h">Change the ${on.length} ticked to:</p>
    <label><span>Name</span><input id="lgFN" value="${esc(F.name)}" autocomplete="off"></label>
    <label><span>Nickname</span><input id="lgFNk" value="${esc(F.nick||"")}" placeholder="none" autocomplete="off"></label>
    <label><span>Category</span><select id="lgFC"><option value=""${F.cat?"":" selected"}>${all&&on.some(x=>x.cat)&&!(F.base&&F.base.cat)?"Leave as is":"No category"}</option><optgroup label="Expenses">${catsE.map(c=>`<option${c.n===F.cat?" selected":""}>${esc(c.n)}</option>`).join("")}</optgroup><optgroup label="Income">${catsI.map(c=>`<option${c.n===F.cat?" selected":""}>${esc(c.n)}</option>`).join("")}</optgroup></select></label>
    <label><span>Link to item</span><select id="lgFI"${F.cat&&items.length?"":" disabled"}><option value="">${!F.cat?"Pick a category first":items.length?"Not linked":"No items in this category"}</option>${items.map(i=>`<option value="${esc(String(i.id))}"${String(i.id)===String(F.item)?" selected":""}>${esc(i.name)}</option>`).join("")}</select></label>
    <label><span>Type</span><select id="lgFK">${F.base&&F.base.kind===""?`<option value=""${F.kind===""?" selected":""}>Leave as is</option>`:""}<option value="exp"${F.kind==="exp"?" selected":""}>Out</option><option value="inc"${F.kind==="inc"?" selected":""}>In</option><option value="nt"${F.kind==="nt"?" selected":""}>Doesn't count</option></select></label>
    ${coField(F,on)}
    ${all?"":`<label class="blf-auto"><input type="checkbox" id="lgFA"${F.auto?" checked":""}> <span>Do this automatically for future imports with “${esc(F.q)}”</span></label>`}</div>`:""}
  ${F.done?`<div class="blf-done">${esc(F.done.msg)} <button type="button" class="btn" data-lgfundo>Undo</button></div>`:""}
  ${RS.length?`<details class="blf-rules"><summary>Your automatic rules (${RS.length})</summary>${RS.map((R,i)=>`<div class="blf-rule"><span>“${esc(R.terms.join(", "))}” → ${esc([R.name&&"name "+R.name,R.nick&&"nickname "+R.nick,R.cat&&"category "+R.cat,R.itemName&&"item "+R.itemName,R.bank&&"bank "+R.bank,R.kind&&({exp:"Out",inc:"In",nt:"Doesn't count"})[R.kind]].filter(Boolean).join(", ")||"nothing")}</span><button type="button" class="btn" data-lgfrdel="${i}">Delete</button></div>`).join("")}</details>`:""}</div>
  <div class="blw-f"><span></span><span class="blw-fb"><button type="button" class="btn" data-lgfmatch${on.length?"":" disabled"} title="Fill these from your saved Transaction items">✓ Match</button><button type="button" class="btn primary" data-lgfgo${on.length&&bLgFindDiff(F).length?"":" disabled"}>Change ${on.length||""}</button></span></div></div>`}
function bLgFindRender(keepFocus){let w=document.getElementById("bLgFindWin");if(!bLgFind){if(w)w.remove();return}if(!w){w=document.createElement("div");w.id="bLgFindWin";document.body.appendChild(w)}
  const a=document.activeElement,id=a&&a.id,ss=a&&a.selectionStart;const L=w.querySelector(".blf-list"),st=L?L.scrollTop:0;const B0=w.querySelector(".blf-body"),bs=B0?B0.scrollTop:0,kp=!!(bLgFind.keep&&L);if(!kp)bLgFind.keep=false;w.innerHTML=bLgFindHTML();let L2=w.querySelector(".blf-list");if(kp&&L2){L2.replaceWith(L);L2=L}if(L2)L2.scrollTop=bLgFind.lq===bLgFind.q?st:0;bLgFind.lq=bLgFind.q;const B1=w.querySelector(".blf-body");if(B1)B1.scrollTop=bs;bLgFMore();bLgFind.sure=0;{const c=document.getElementById("lgFAll");if(c&&!c.checked)c.indeterminate=bLgFindMatches(bLgFind.q).some(t=>!bLgFind.off.has(t.id))}
  if(keepFocus&&id){const f=document.getElementById(id);if(f){f.focus();try{if(ss!=null)f.setSelectionRange(ss,ss)}catch(_){}}}}
{const _i=bLgInner;bLgInner=function(){let h=_i.apply(this,arguments);if(LG().length&&h.indexOf("data-lgfind")<0)h=h.replace(/(<button type="button" class="blg-plus blg-impb" data-lgimp[^>]*>[^<]*<\/button>)/,'$1<button type="button" class="blg-plus blg-findb" data-lgfind aria-label="Find and change transactions">⌕ Find &amp; change</button>');return h}}
document.addEventListener("input",e=>{const t=e.target;if(!bLgFind||!t)return;if(t.id==="lgFQ"){const F=bLgFind;F.q=t.value;F.off=bLgFOff(F.q);F.lock=null;F.lim=0;if(F.done)F.auto=false;F.done=null;bLgFindBase(F);bLgFindRender(true)}else if(t.id==="lgFN"||t.id==="lgFNk"){if(t.id==="lgFN")bLgFind.name=t.value;else bLgFind.nick=t.value;const g=document.querySelector("#bLgFindWin [data-lgfgo]");if(g)g.disabled=!(bLgFindMatches(bLgFind.q).some(x=>!bLgFind.off.has(x.id))&&bLgFindDiff(bLgFind).length)}},true);
document.addEventListener("change",e=>{const t=e.target;if(!bLgFind||!t)return;if(t.id==="lgFC"){bLgFind.cat=t.value;bLgFind.item="";bLgFindRender()}else if(t.id==="lgFI"){bLgFind.item=t.value;bLgFindRender()}else if(t.id==="lgFK"){bLgFind.kind=t.value;bLgFindRender()}else if(t.id==="lgFA"){bLgFind.auto=t.checked}
  else if(t.id==="lgFAll"){/* v2026: select all / none of what's listed */const F=bLgFind,ed=F.base&&["name","nick","cat","item","bank","kind"].some(k=>String(F[k]||"")!==String(F.base[k]||""));bLgFindMatches(F.q).forEach(x=>t.checked?F.off.delete(x.id):F.off.add(x.id));if(bLgFAll(F.q)&&!ed)bLgFindBase(F);bLgFindRender()}
  else if(t.dataset&&t.dataset.lgfck){const F=bLgFind,ed=F.base&&["name","nick","cat","item","bank","kind"].some(k=>String(F[k]||"")!==String(F.base[k]||""));if(t.checked)F.off.delete(t.dataset.lgfck);else F.off.add(t.dataset.lgfck);if(bLgFAll(F.q)&&!ed)bLgFindBase(F);const r=t.closest(".blf-r");if(r)r.classList.toggle("off",!t.checked);F.keep=true;try{bLgFindRender()}finally{F.keep=false}if(r&&r.isConnected){const L=r.closest(".blf-list"),q=r.getBoundingClientRect(),l=L.getBoundingClientRect();/* the list gets shorter when the Change box appears - keep the ticked row in sight */if(q.bottom>l.bottom)L.scrollTop+=q.bottom-l.bottom+6;else if(q.top<l.top+30)L.scrollTop-=l.top+30-q.top}}},true);
window.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-lgfind],[data-lgfx],[data-lgfgo],[data-lgfundo],[data-lgfrdel]");if(!t)return;e.preventDefault();e.stopImmediatePropagation();
  if(t.dataset.lgfind!=null){bLgFind={q:"",off:bLgFOff(""),name:"",cat:"",item:"",kind:"",auto:false,done:null};bLgFindBase(bLgFind);bLgFindRender();/* no keyboard over the list on touch screens */if(matchMedia("(hover:hover)").matches)setTimeout(()=>{const q=document.getElementById("lgFQ");if(q)q.focus()},50);return}
  if(t.dataset.lgfx!=null){bLgFind=null;bLgFindRender();return}
  if(t.dataset.lgfrdel!=null){bLgRules().splice(+t.dataset.lgfrdel,1);try{save()}catch(_){}bLgFindRender();return}
  const F=bLgFind;if(!F)return;
  if(t.dataset.lgfundo!=null&&F.done){F.done.before.forEach(b=>{const x=LG().find(y=>y.id===b.id);if(x)Object.assign(x,b.v)});if(F.done.rule)bLgRules().pop();try{save()}catch(_){}bLgRe();F.done=null;bLgFindRender();return}
  if(t.dataset.lgfgo!=null){let M=bLgFindMatches(F.q).filter(x=>!F.off.has(x.id));if(!M.length)return;/* v2028: Change first shows every change, old -> new; only the button there does it */if(!F.rev){F.rev=1;F.rl=0;bLgFindRender();return}F.rev=0;const set=bLgFindDiff(F);const R={set,name:F.name.trim(),nick:(F.nick||"").trim(),cat:F.cat,item:F.cat?F.item:"",kind:F.kind};if(set.includes("bank")){R.bank=coTyped(F.bank);F.bank=R.bank;F.bnew=false}M=bLgFRev(F).list.map(x=>x.t);if(!M.length&&!F.auto){bLgFindRender();return}
    const before=M.map(x=>({id:x.id,v:{name:x.name,nick:x.nick||"",cat:x.cat,item:x.item,kind:x.kind,ty:x.ty,bank:x.bank,bk:x.bk}}));M.forEach(x=>bLgRuleApply(x,R));let rule=false;
    if(F.auto&&!bLgFAll(F.q)){const it=F.item?((data.budget&&data.budget.items)||[]).find(i=>String(i.id)===String(F.item)):null;bLgRules().push({terms:F.q.split(",").map(bLgFNorm).filter(Boolean),...R,by:F.by==="nick"?"nick":"name",itemName:it?it.name:""});rule=true}
    try{save()}catch(_){}bLgRe();F.done={before,rule,msg:`Changed ${M.length} transaction${M.length===1?"":"s"}${rule?" · rule saved for future imports":""}.`};bLgFindRender()}},true);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&bLgFind){bLgFind=null;bLgFindRender()}});
/* v1839: switching month or Transactions/Organized doesn't move the page. When the list gets shorter the page used to
   shrink under your finger; now the panel keeps its height and the button you tapped stays exactly where it was. */
window.addEventListener("pointerdown",e=>{const t=e.target.closest&&e.target.closest("[data-lgmo],[data-lgorg],[data-lgyr],[data-lgsort],#bLedger .blg-tabs button");const L=document.getElementById("bLedger");if(!t||!L)return;
  const key=t.dataset.lgmo!=null?'[data-lgmo="'+t.dataset.lgmo+'"]':t.dataset.lgorg!=null?'[data-lgorg="'+t.dataset.lgorg+'"]':t.dataset.lgsort!=null?'.blg-sort':null;window.__lgAnc={key,top:t.getBoundingClientRect().top,h:L.getBoundingClientRect().height}},true);
{const _re=bLgRe;bLgRe=function(){const A=window.__lgAnc;_re.apply(this,arguments);if(!A)return;window.__lgAnc=null;const L=document.getElementById("bLedger");if(!L)return;
  const fix=()=>{const h=L.getBoundingClientRect().height;/* v1940: not on iPad side by side - there it left a gap under a short list */if(document.documentElement.classList.contains("tablet")&&L.closest(".bsplit"))L.style.minHeight="";else if(h<A.h)L.style.minHeight=Math.round(A.h)+"px";const el=A.key?L.querySelector(A.key):null;if(el){const d=el.getBoundingClientRect().top-A.top;if(Math.abs(d)>.5){const v=document.getElementById("view");if(v&&v.scrollHeight>v.clientHeight)v.scrollTop+=d;else window.scrollBy(0,d)}}};fix();requestAnimationFrame(fix)}}
/* the kept height is let go when you leave Budget or edit/add (normal list changes) */
window.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("[data-tab],[data-lgadd]")){const L=document.getElementById("bLedger");if(L)L.style.minHeight=""}},true);

/* v1840: sort the Transactions list for a look - Date (natural), Name, In/Out, Category. Only changes what you see,
   never the stored order; Reset puts it back. */
let bLgSortBy="";
const BLGSORTS=[["","Date"],["name","Name"],["io","In / Out"],["cat","Category"]];
function bLgSortCmp(){const by=bLgSortBy;if(!by)return bLgByDate;const ioR=t=>t.kind==="inc"?0:t.kind==="nt"?2:1;
  if(by==="name")return (a,b)=>(a.name||"").localeCompare(b.name||"",undefined,{sensitivity:"base",numeric:true})||bLgByDate(a,b);
  if(by==="io")return (a,b)=>ioR(a)-ioR(b)||bLgByDate(a,b);
  if(by==="cat")return (a,b)=>((a.cat?0:1)-(b.cat?0:1))||(a.cat||"").localeCompare(b.cat||"",undefined,{sensitivity:"base"})||bLgByDate(a,b);return bLgByDate}
function bLgSortBar(){return `<div class="blg-sort" role="group" aria-label="Sort"><span>Sort</span>${BLGSORTS.map(([k,n])=>`<button type="button" data-lgsort="${k}" aria-pressed="${bLgSortBy===k}">${n}</button>`).join("")}${bLgSortBy?`<button type="button" class="blg-sort-x" data-lgsort="" aria-label="Reset to natural order">↺ Reset</button>`:""}</div><div class="blg-sort blg-sort2"><span>Names</span><button type="button" data-lgnick="0" aria-pressed="${!bLgNickOn()}">Real</button><button type="button" data-lgnick="1" aria-pressed="${bLgNickOn()}">Nickname</button><button type="button" class="blg-hidb" data-lghidp aria-pressed="${bLgHidOpen}">Hide${bLgHid().length?` (${bLgHid().length})`:""}…</button></div>`}
window.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-lgsort]");if(!t)return;e.preventDefault();e.stopImmediatePropagation();bLgSortBy=t.dataset.lgsort;bLgForm=null;bLgRe()},true);

/* v1841: nicknames ("Shaws Inc" → "BANANA") with a Real / Nickname switch, and hiding transactions by name. */
const bLgNickOn=()=>{try{return localStorage.getItem("aot-blgnick")==="1"}catch(_){return false}};
const bLgNm=t=>bLgNickOn()&&t&&t.nick?t.nick:(t&&t.name)||"";
function bLgHid(){if(!Array.isArray(data.txnHide))data.txnHide=[];return data.txnHide}
const bLgHidden=t=>{const H=bLgHid();if(!H.length)return false;const mk=v=>{const h=" "+bLgFNorm(v)+" ";return [h,h.replace(/ /g,"")]};const [hn,hn2]=mk((t.name||"")+" "+(t.merchant||"")),[hk,hk2]=mk(t.nick||"");
  return H.some(e=>{const x=typeof e==="string"?e:e.t,by=typeof e==="string"?"name":e.by;if(!x)return false;const y=x.replace(/ /g,"");return by==="nick"?(!!t.nick&&(hk.includes(x)||hk2.includes(y))):(hn.includes(x)||hn2.includes(y))})};
let bLgShowHid=false,bLgHidOpen=false;
let bLgHidBy="name";function bLgHidPanel(){if(!bLgHidOpen)return "";const H=bLgHid();return `<div class="blg-hidp"><p>Hide transactions whose <span class="blg-hidby"><button type="button" data-lghidby="name" aria-pressed="${bLgHidBy==="name"}">real name</button><button type="button" data-lghidby="nick" aria-pressed="${bLgHidBy==="nick"}">nickname</button></span> contains:</p><div class="blg-hidin"><input id="lgHidIn" placeholder="e.g. venmo" autocomplete="off" enterkeyhint="done"><button type="button" class="btn" data-lghidadd>Hide</button></div>
  ${H.length?`<div class="blg-hidch">${H.map((e,i)=>{const x=typeof e==="string"?e:e.t,by=typeof e==="string"?"name":e.by;return `<span><em>${by==="nick"?"nickname":"real name"}</em>${esc(x)}<button type="button" data-lghiddel="${i}" aria-label="Stop hiding ${esc(x)}">✕</button></span>`}).join("")}</div>`:"<small>Nothing hidden yet.</small>"}<small>Hidden ones still count in your totals - they're just out of this list.</small></div>`}
window.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-lgnick],[data-lghidp],[data-lghidadd],[data-lghiddel],[data-lghidshow],[data-lghidby]");if(!t)return;e.preventDefault();e.stopImmediatePropagation();
  if(t.dataset.lghidby!=null){bLgHidBy=t.dataset.lghidby;const keep=(document.getElementById("lgHidIn")||{}).value||"";bLgRe();const j=document.getElementById("lgHidIn");if(j){j.value=keep;j.focus({preventScroll:true})}return}
  if(t.dataset.lgnick!=null){try{localStorage.setItem("aot-blgnick",t.dataset.lgnick)}catch(_){}bLgRe();return}
  if(t.dataset.lghidp!=null){bLgHidOpen=!bLgHidOpen;bLgRe();if(bLgHidOpen)setTimeout(()=>{const i=document.getElementById("lgHidIn");if(i)i.focus({preventScroll:true})},40);return}
  if(t.dataset.lghidshow!=null){bLgShowHid=!bLgShowHid;bLgRe();return}
  if(t.dataset.lghiddel!=null){bLgHid().splice(+t.dataset.lghiddel,1);try{save()}catch(_){}bLgRe();return}
  const i=document.getElementById("lgHidIn");const v=bLgFNorm(i&&i.value);if(!v)return;if(!bLgHid().some(e=>(typeof e==="string"?e:e.t)===v&&(typeof e==="string"?"name":e.by)===bLgHidBy))bLgHid().push({t:v,by:bLgHidBy});try{save()}catch(_){}bLgShowHid=false;bLgRe();setTimeout(()=>{const j=document.getElementById("lgHidIn");if(j)j.focus({preventScroll:true})},40)},true);
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target&&e.target.id==="lgHidIn"){e.preventDefault();const b=document.querySelector("[data-lghidadd]");if(b)b.click()}},true);

/* v1842: Find & change fields show the transaction's own values (name, nickname, category, item, type) - change only
   what you want; only the fields you change are applied. */
function bLgFindBase(F){if(bLgFAll(F.q)){const P=LG().filter(x=>!F.off.has(x.id)),same=f=>{const v=P.length?f(P[0]):"";return P.every(x=>f(x)===v)?v:""};const cat=same(x=>x.cat||"");F.base={name:same(x=>x.name||""),nick:same(x=>x.nick||""),cat,item:cat?same(x=>String(x.item||"")):"",bank:same(x=>x.bank||""),kind:P.length?same(x=>x.kind||"exp"):"exp"/* "" = mixed: left as is */};Object.assign(F,F.base);return}
  const M=bLgFindMatches(F.q);const t=M[0];F.base=t?{name:t.name||"",nick:t.nick||"",cat:t.cat||"",item:t.cat?(t.item||""):"",bank:M.every(x=>(x.bank||"")===(t.bank||""))?t.bank||"":"",kind:t.kind||"exp"}:{name:"",nick:"",cat:"",item:"",bank:"",kind:"exp"};F.bnew=false;Object.assign(F,F.base)}
function bLgFindDiff(F){const B=F.base||{};const d=[];const M=bLgFindMatches(F.q).filter(x=>!F.off.has(x.id));const nk=(F.nick||"").trim(),ct=F.cat||"",it=F.cat?F.item||"":"";
  /* v1909: nickname / category / item also count when any selected transaction differs from what's in the box (not just
     from the first match that pre-filled it). Empty boxes never clear anything; real name and in/out only when edited. */
  if(F.name.trim()&&F.name.trim()!==B.name)d.push("name");
  if(nk!==(B.nick||"")||(nk&&M.some(x=>(x.nick||"").trim()!==nk)))d.push("nick");
  if(ct!==(B.cat||"")||(ct&&M.some(x=>(x.cat||"")!==ct)))d.push("cat");
  if(it!==(B.item||"")||(it&&M.some(x=>String(x.item||"")!==String(it))))d.push("item");
  /* v2027: company = the bank. Only when you change it here; mixed ones stay as they are */
  {const bv=(F.bank||"").trim();if(!(F.bnew&&!bv)&&bv!==(B.bank||""))d.push("bank")}
  /* v1918: Type (Out / In / Doesn't count) counts too when any ticked transaction is different from the box */
  if(F.kind===""&&bLgFAll(F.q));else if((F.kind||"exp")!==(B.kind||"exp")||M.some(x=>(x.kind||"exp")!==(F.kind||"exp")))d.push("kind");return d}
/* v1843: the Transactions list in pages of 20 - "Page 2 of 3 ‹ ›" on top, "‹ 1 2 3 ›" under the list. */
const BLGPG=20;let bLgPg=0,bLgPgKey="";
function bLgPager(pc,n,top){const p=bLgPg,a=p*BLGPG+1,b=Math.min(n,(p+1)*BLGPG);
  if(top)return `<div class="blg-pgr top"><span>${a}–${b} of ${n}</span><button type="button" data-lgpgn="${p-1}"${p<=0?" disabled":""} aria-label="Previous page">‹</button><b>Page ${p+1} of ${pc}</b><button type="button" data-lgpgn="${p+1}"${p>=pc-1?" disabled":""} aria-label="Next page">›</button></div>`;
  const nums=[];for(let i=0;i<pc;i++){if(pc<=7||i===0||i===pc-1||Math.abs(i-p)<=1)nums.push(i);else if(nums[nums.length-1]!=="…")nums.push("…")}
  return `<div class="blg-pgr"><button type="button" data-lgpgn="${p-1}" data-lgpgb${p<=0?" disabled":""} aria-label="Previous page">‹ Prev</button>${nums.map(i=>i==="…"?`<span class="dots">…</span>`:`<button type="button" data-lgpgn="${i}" data-lgpgb aria-pressed="${i===p}">${i+1}</button>`).join("")}<button type="button" data-lgpgn="${p+1}" data-lgpgb${p>=pc-1?" disabled":""} aria-label="Next page">Next ›</button></div>`}
window.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-lgpgn]");if(!t||t.disabled)return;e.preventDefault();e.stopImmediatePropagation();const fromBottom=t.dataset.lgpgb!=null;bLgPg=+t.dataset.lgpgn;bLgForm=null;bLgRe();bLgListTop();
  /* from the bottom pager: start the new page at its first row (only if that's above the screen) */
  if(fromBottom){const top=document.querySelector("#bLedger .blg-pgr.top")||document.querySelector("#bLedger .blg-plain");if(top){const r=top.getBoundingClientRect();if(r.top<70){const v=document.getElementById("view");const d=r.top-90;if(v&&v.scrollHeight>v.clientHeight)v.scrollTo({top:v.scrollTop+d,behavior:"smooth"});else window.scrollBy({top:d,behavior:"smooth"})}}}},true);

/* v1846: the category is a coloured tag (like the passion tags on reminders), always first on the line - real name /
   merchant come after it, so nothing pushes it to the right. */
function bLgCatTag(t){return t.cat?`<span class="rf-src blg-ctag" style="--cc:${bLgCol(t.cat,bLgK(t.kind))}">${esc(t.cat)}</span>`:`<span class="rf-src blg-ctag none">No category</span>`}

/* v1847: new item sheet - grab an item from the other world (mockup <-> real), same kind only:
   income items when adding income, expense items (bills/subscriptions) when adding an expense. Never crossed.
   The copy keeps the same id, so it is shared/linked like every item in both worlds (v1760). It lands in the group you're adding to. */
function bFetchItHTML(v){try{const O=bOtherWorld(),b=B();if(!O||!Array.isArray(O.items))return "";const inc=v.kind==="inc",have=new Set((b.items||[]).map(i=>String(i.id)));
  const L=O.items.filter(i=>(i.kind==="inc")===inc&&!have.has(String(i.id)));if(!L.length)return "";
  return `<div class="tp-lab">${bMockLive()?"From your real budget":"From your mockup"}<div class="bsh-sug">${L.map(i=>`<button type="button" data-befetchit="${esc(String(i.id))}" style="--cc:${esc(((O.cats||[]).find(c=>c.n===i.cat)||{}).c||"#9db0d0")}"><i></i>${esc(i.coTitle&&i.co?i.co:(i.name||i.co||"Item"))}</button>`).join("")}</div></div>`}catch(e){console.error(e);return ""}}
function bFetchItem(id){const O=bOtherWorld(),b=B();if(!O||!bEdit)return;const src=(O.items||[]).find(i=>String(i.id)===String(id));if(!src)return;
  const inc=bEdit.v&&bEdit.v.kind==="inc";if((src.kind==="inc")!==inc)return;if((b.items||[]).some(i=>String(i.id)===String(src.id)))return toast("Already here");
  const cp=JSON.parse(JSON.stringify(src));const g=bEdit.v&&bEdit.v.cat;if(g&&b.cats.some(c=>c.n===g))cp.cat=g;
  b.items.push(cp);bEdit=null;bSheet();save();try{render()}catch(_){}toast((cp.name||cp.co||"Item")+" added · linked with your "+(bMockLive()?"real budget":"mockup"))}

/* v1848: adding an item whose name already exists (same side: income or expense) no longer saves a silent copy / does nothing.
   The window says so, in the window itself, with Open existing / Save anyway. */
function bDupNote(){try{const e=bEdit;if(!e||e.t!=="item"||!e.dupOf)return;const x=B().items.find(i=>i.id===e.dupOf);const o=document.querySelector('#bSheet .bsh-g');if(!x||!o||o.querySelector('.bdup-n'))return;
  const g=x.cat?` in <b>${esc(x.cat)}</b>`:"";o.insertAdjacentHTML("afterbegin",`<div class="bdup-n" role="alert"><div><b>${esc(bTitle(x))}</b> already exists${g}.</div><div class="bdup-a"><button type="button" class="btn ghost" data-bedup="open">Open existing</button><button type="button" class="btn ghost" data-bedup="ok">Save anyway</button></div></div>`);
  const r=o.querySelector('.bdup-n');r&&r.scrollIntoView({block:"nearest"})}catch(err){console.error(err)}}
if(typeof bSheet==="function"&&!bSheet.__dup){const s0=bSheet;bSheet=function(){const r=s0.apply(this,arguments);bDupNote();return r};bSheet.__dup=1}
function bDupAct(a){const e=bEdit;if(!e||!e.dupOf)return;const x=B().items.find(i=>i.id===e.dupOf);
  if(a==="open"){if(!x)return;bEdit=null;bSheet();setTimeout(()=>bOpen("item",x,false),200);return}
  e.dupOk=e.dupOf;delete e.dupOf;const sv=document.querySelector('#bSheet [data-bsave]');if(sv)sv.click();else{const n=document.querySelector('#bSheet .bdup-n');n&&n.remove()}}
/* v1849: Organized view - two panels: Income (green) on one side, Expenses (red) on the other, category cards inside each.
   The category name keeps its own colour; the only other colour is the numbers: income green, expense red. "Doesn't count" sits under both. */
bLgCardsHTML=function(L){if(!L.length)return `<p class="blg-empty">No transactions in ${bPerLab()}.</p>`;
  const G=bLgGroups(L),card=g=>`<button type="button" class="blg-card ${g.inc==="nt"?"nt":g.inc?"in":"out"}" data-lgcard="${esc(g.k)}" style="--c:${bLgCol(g.cat,g.inc)}"><span class="blg-ch"><i></i><b>${esc(g.cat||"No category")}</b></span><span class="blg-ct">${g.inc==="nt"?"":g.inc?"+":"\u2212"}${bMoney(g.sum)}</span><span class="blg-cn">${g.n} transaction${g.n===1?"":"s"}${g.last?" · last "+esc(bLgDate(g.last).replace(/,? \d{4}$/,"")):""}</span></button>`;
  const side=(k,lab,sign)=>{const A=G.filter(g=>k==="in"?g.inc===true:g.inc===false),tot=A.reduce((s,g)=>s+(+g.sum||0),0);
    return `<section class="blg-side ${k}"><div class="blg-sh"><b>${lab}</b><span class="blg-st">${sign}${bMoney(tot)}</span></div>${A.length?`<div class="blg-cards">${A.map(card).join("")}</div>`:`<p class="blg-sempty">No ${lab.toLowerCase()} ${bSelWhen().ph}</p>`}</section>`};
  const N=G.filter(g=>g.inc==="nt");
  return `<div class="blg-sides">${side("in","Income","+")}${side("out","Expenses","\u2212")}</div>${N.length?`<section class="blg-side nt"><div class="blg-sh"><b>Doesn't count</b></div><div class="blg-cards">${N.map(card).join("")}</div></section>`:""}`};
/* v1850: an item can be "tracked by transactions" instead of checked off.
   Its number = the total of the transactions linked to it (Transactions -> link an item) in the picked period (day / week / month / year).
   No paid check, no due bubbles. Only the amounts are taken. Mockup keeps planned amounts (it has no transactions). */
const bTrk=it=>false;/* v1860: "tracked by transactions" is merged into every item (plan + actual). Old src:"txn" flags are left in the data but no longer change anything. */
function bTrkTx(it){const [a,z]=bSelRange(),id=String(it.id);return (data.txns||[]).filter(t=>String(t.item||"")===id&&(t.date||"")>=a&&(t.date||"")<=z)}
function bTrkSum(it){return bTrkTx(it).reduce((s,t)=>s+(+t.amt||0),0)}
if(typeof bPaidMark1==="function"&&!bPaidMark1.__trk){const f0=bPaidMark1;bPaidMark1=function(h){const T=new Set(B().items.filter(bTrk).map(i=>String(i.id)));if(!T.size)return f0.call(this,h);
  h=h.replace(/data-bedit="([^"]+)"/g,(m,id)=>T.has(id)?`data-bedtk="${id}"`:m);h=f0.call(this,h);return h.replace(/data-bedtk="([^"]+)"/g,'data-bedit="$1"')};bPaidMark1.__trk=1}
if(typeof bPaidMark0==="function"&&!bPaidMark0.__trk){const g0=bPaidMark0;bPaidMark0=function(h){h=g0.call(this,h);if(bMockLive())return h;const b=B();
  return h.replace(/(<button type="button" class="(?:bco-r|bi-card|bl-row|bpx-r)[^"]*"[^>]*?data-bedit="([^"]+)"[^>]*>)([\s\S]*?)(<\/button>)/g,(all,open,id,mid,close)=>{const it=b.items.find(i=>String(i.id)===String(id));if(!bTrk(it))return all;const L=bTrkTx(it),sum=L.reduce((s,t)=>s+(+t.amt||0),0);
    mid=mid.replace(/(<span class="(?:bco-v|bpx-a|bi-amt|bl-v)(?:\s[^"]*)?">)[\s\S]*?(<\/span>)/,(m,x,y)=>x+(it.kind==="inc"?"+":"\u2212")+bMoney(sum)+`<i class="btrk-tag">${L.length} txn${L.length===1?"":"s"}</i>`+y);mid=mid.replace(/(<b(?:\s[^>]*)?>)/,'$1<span class="btrk-ic" title="Tracked by transactions" aria-hidden="true"><svg viewBox="0 0 24 24" width="10" height="10"><path d="M7 7h10M7 12h10M7 17h6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></span>');return open.replace(/class="/,'class="is-trk ')+mid+close})};bPaidMark0.__trk=1}
if(typeof bLeftAmt==="function"&&!bLeftAmt.__trk){const l0=bLeftAmt;bLeftAmt=function(it){if(bTrk(it)&&!bMockLive()){try{return bTrkSum(it)}catch(_){return 0}}return l0.apply(this,arguments)};bLeftAmt.__trk=1}
/* the choice in the item window */
function bTrkNote(){return;try{const e=bEdit;if(!e||e.t!=="item")return;const o=document.querySelector('#bSheet .bsh-g');if(!o||o.querySelector('.btrk-f'))return;const on=bTrk(e.v);
  o.insertAdjacentHTML("beforeend",`<div class="tp-lab btrk-f">Track it by<div class="bsh-seg"><button type="button" data-btrk="chk" aria-pressed="${!on}">Checking it off</button><button type="button" data-btrk="txn" aria-pressed="${on}">Transactions</button></div><p class="note bsh-gn btrk-h"${on?"":" hidden"}>No check needed. Its number is the total of the transactions you link to it. The amount above is optional.</p></div>`)}catch(err){console.error(err)}}
if(typeof bSheet==="function"&&!bSheet.__trk){const s0=bSheet;bSheet=function(){const r=s0.apply(this,arguments);bTrkNote();return r};bSheet.__trk=1}
document.addEventListener("click",ev=>{const t=ev.target.closest&&ev.target.closest("[data-btrk]");if(!t||!bEdit)return;ev.preventDefault();ev.stopPropagation();const on=t.dataset.btrk==="txn";if(on)bEdit.v.src="txn";else delete bEdit.v.src;
  t.parentNode.querySelectorAll("[data-btrk]").forEach(x=>x.setAttribute("aria-pressed",String(x===t)));const h=document.querySelector('#bSheet .btrk-h');if(h)h.hidden=!on},true);
/* v1850: tracked items have no due dates - their line says "From transactions" instead of "Monthly · next Jan 1" */
if(typeof bPerLblI==="function"&&!bPerLblI.__trk){const p0=bPerLblI;bPerLblI=function(it){if(bTrk(it)&&!bMockLive())return "From transactions";return p0.apply(this,arguments)};bPerLblI.__trk=1}
/* v1852: a missing amount is shown in the window itself - the Amount box is highlighted with a note, and focused */
function bAmtMiss(){try{const i=document.getElementById("beAmt");if(!i)return;const box=i.closest(".tp-lab")||i.parentNode;box.classList.add("bamt-miss");const g=document.querySelector("#bSheet .bsh-g");
  if(g&&!g.querySelector(".bamt-note"))g.insertAdjacentHTML("afterbegin",`<p class="bamt-note" role="alert">Enter an amount to save. Items you check off need one${bEdit&&bEdit.v&&!bTrk(bEdit.v)?" (only items tracked by transactions can be left empty)":""}.</p>`);
  box.scrollIntoView({block:"center",behavior:"smooth"});setTimeout(()=>{try{i.focus()}catch(_){}},250);
  i.addEventListener("input",function f(){box.classList.remove("bamt-miss");const n=document.querySelector("#bSheet .bamt-note");n&&n.remove();i.removeEventListener("input",f)})}catch(e){console.error(e)}}
/* v1853: Find & change can search by nickname too (toggle above the search box). Rules saved from it remember which name they look at. */
document.addEventListener("click",ev=>{const t=ev.target.closest&&ev.target.closest("[data-lgfby]");if(!t||!bLgFind)return;ev.preventDefault();ev.stopPropagation();
  const q=document.getElementById("lgFQ");if(q)bLgFind.q=q.value;bLgFind.by=t.dataset.lgfby;bLgFind.off=bLgFOff(bLgFind.q);bLgFind.lock=null;bLgFind.lim=0;bLgFind.done=null;bLgFindBase(bLgFind);bLgFindRender();
  setTimeout(()=>{const j=document.getElementById("lgFQ");if(j){j.focus({preventScroll:true});try{j.setSelectionRange(j.value.length,j.value.length)}catch(_){}}},30)},true);
/* v1854: Organized - inside the Income / Expenses panels the categories are a list (Category · Transactions · Latest · Amount), not cards.
   Each row still opens its full transaction window. */
bLgCardsHTML=function(L){if(!L.length)return `<p class="blg-empty">No transactions in ${bPerLab()}.</p>`;
  const G=bLgGroups(L);
  const row=g=>`<button type="button" class="blg-tr ${g.inc==="nt"?"nt":g.inc?"in":"out"}" data-lgcard="${esc(g.k)}" style="--c:${bLgCol(g.cat,g.inc)}"><span class="blg-tc"><i></i><b>${esc(g.cat||"No category")}</b></span><span class="blg-tn${g.n===1?" one":""}">${g.n}</span><span class="blg-tl">${g.last?esc(bLgDate(g.last).replace(/,? \d{4}$/,"")):"—"}</span><span class="blg-ta">${g.inc==="nt"?"":g.inc?"+":"\u2212"}${bMoney(g.sum)}</span></button>`;
  const head=`<div class="blg-th"><span>Category</span><span>Transactions</span><span>Latest</span><span>Amount</span></div>`;
  const side=(k,lab,sign)=>{const A=G.filter(g=>k==="in"?g.inc===true:g.inc===false).sort((a,b)=>b.sum-a.sum),tot=A.reduce((s,g)=>s+(+g.sum||0),0);
    return `<section class="blg-side ${k}"><div class="blg-sh"><b>${lab}</b><span class="blg-st">${sign}${bMoney(tot)}</span></div>${A.length?`<div class="blg-tbl">${head}${A.map(row).join("")}</div>`:`<p class="blg-sempty">No ${lab.toLowerCase()} ${bSelWhen().ph}</p>`}</section>`};
  const N=G.filter(g=>g.inc==="nt");
  return `<div class="blg-sides">${side("in","Income","+")}${side("out","Expenses","\u2212")}</div>${N.length?`<section class="blg-side nt"><div class="blg-sh"><b>Doesn't count</b></div><div class="blg-tbl">${head}${N.map(row).join("")}</div></section>`:""}`};
/* v1854: the four top cards (Income, Expenses, Spent, Savings) stay - they just don't stick to the top while scrolling */
bStickChk=function(){const el=document.getElementById("bStick");if(el){el.classList.remove("stuck");el.style.height=""}};
bStickInit=function(){bStickChk()};
/* v1855: "Where it goes" donut reads the Organized transactions (filed) - expenses by category, for the month the calendar shows. */
function bDonutYM(){return bSelRange()[0].slice(0,7)}
if(typeof bDonut==="function"&&!bDonut.__org){const d0=bDonut;bDonut=function(S){if(bMockLive())return d0.call(this,S);return bDonutOrg()};bDonut.__org=1}
/* v1856: the donut animates - arcs sweep in one after another and the total counts up.
   Plays when the donut first shows or its numbers / month change (not on every redraw). */
let bDonutSig="",bDonutT=0;
if(typeof bDonut==="function"&&!bDonut.__anim){const a0=bDonut;bDonut=function(S){let h=a0.apply(this,arguments);const sig=h.replace(/\s+/g,""),now=Date.now();if(sig!==bDonutSig||now-bDonutT<80){if(sig!==bDonutSig){bDonutSig=sig;bDonutT=now}h=h.replace('class="bd-donut"','class="bd-donut bd-anim"');setTimeout(bDonutPlay,0)}return h};bDonut.__anim=1}
function bDonutPlay(){document.querySelectorAll("svg.bd-donut.bd-anim").forEach(svg=>{svg.classList.remove("bd-anim");if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const arcs=[...svg.querySelectorAll("circle[stroke-dasharray]")],C=2*Math.PI*58,D=900;let t0=0;const tot=arcs.reduce((a,c)=>a+parseFloat(c.getAttribute("stroke-dasharray")),0)||1;
  arcs.forEach(c=>{const len=parseFloat(c.getAttribute("stroke-dasharray")),dur=Math.max(120,D*len/tot);try{c.animate([{strokeDasharray:`0 ${C}`},{strokeDasharray:`${len} ${C}`}],{duration:dur,delay:t0,easing:"cubic-bezier(.3,.7,.3,1)",fill:"backwards"})}catch(_){}t0+=dur});
  const tx=[...svg.querySelectorAll("text")].pop();if(tx){const fin=tx.textContent,m=fin.match(/[\d,.]+/);if(m){const tgt=parseFloat(m[0].replace(/,/g,""));if(tgt>0){const st=performance.now(),run=now=>{const k=Math.min(1,(now-st)/D),e=1-Math.pow(1-k,3);tx.textContent=k<1?fin.replace(m[0],Math.round(tgt*e).toLocaleString()):fin;if(k<1)requestAnimationFrame(run)};requestAnimationFrame(run)}}}
  const leg=svg.closest(".bd-wrap")&&svg.closest(".bd-wrap").querySelectorAll(".bd-leg>button");leg&&leg.forEach((b,i)=>{try{b.animate([{opacity:0,transform:"translateY(6px)"},{opacity:1,transform:"none"}],{duration:350,delay:150+i*70,easing:"ease-out",fill:"backwards"})}catch(_){}})})}

/* v1857: donut shows income and expenses - income categories together on one side, expenses on the other, a gap between,
   and a thin green / red outer ring marking each side. Switch: Both · Income · Expenses (remembered on this device). */
let bDV=(()=>{try{return localStorage.getItem("aot-bdv")||"both"}catch(_){return "both"}})();
function bDonutOrg(){const ym=bDonutYM(),u0=bSelUnit(),mo=u0==="M"?bDate(ym+"-15").toLocaleDateString(undefined,{month:"long"}):u0==="Y"?bSelKey():bWeekLbl(...bSelRange()),I={},E={};/* v2065: follows the graph */
  (data.txns||[]).filter(t=>t.filed&&bPerIn(t.date)).forEach(t=>{const k=bLgK(t.kind);if(k==="nt")return;const c=t.cat||"No category",o=k?I:E;o[c]=(o[c]||0)+(+t.amt||0)});
  const srt=o=>Object.entries(o).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]),SI=srt(I),SE=srt(E),ti=SI.reduce((a,x)=>a+x[1],0),te=SE.reduce((a,x)=>a+x[1],0);
  const show=bDV,useI=show!=="out",useE=show!=="in",segs=[...(useI?SI.map(x=>[...x,1]):[]),...(useE?SE.map(x=>[...x,0]):[])],tot=(useI?ti:0)+(useE?te:0);
  const R=58,C=2*Math.PI*R,R2=71,C2=2*Math.PI*R2,both=useI&&useE&&ti>0&&te>0,GAP=0,gapN=segs.length>1?2:0;
  let off=0,arcs="",side="";const avail=C-(both?2*GAP:0);
  const arc=(r,c,len,o,col,w)=>`<circle cx="80" cy="80" r="${r}" fill="none" stroke="${col}" stroke-width="${w}" stroke-dasharray="${Math.max(0,len).toFixed(1)} ${c.toFixed(1)}" stroke-dashoffset="${(-o).toFixed(1)}" transform="rotate(-90 80 80)"/>`;
  let startI=0,lenI=0,startE=0,lenE=0;
  segs.forEach(([c,v,inc],n)=>{if(both&&!inc&&segs[n-1]&&segs[n-1][2])off+=GAP;if(inc&&n===0)startI=off;if(!inc&&(n===0||segs[n-1][2]))startE=off;const len=tot?avail*v/tot:0;arcs+=arc(R,C,len-gapN,off,bNameCol(c),18);off+=len;if(inc)lenI=off-startI;else lenE=off-startE});
  if(useI&&ti>0)side+=arc(R2,C2,lenI/C*C2-1,startI/C*C2,"#3ddc84",3);if(useE&&te>0)side+=arc(R2,C2,lenE/C*C2-1,startE/C*C2,"#ff6b6b",3);
  if(both){const ln=o=>{const a=(o/C)*2*Math.PI-Math.PI/2,x1=80+46*Math.cos(a),y1=80+46*Math.sin(a),x2=80+75*Math.cos(a),y2=80+75*Math.sin(a);return `<line class="bd-sep" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#000" stroke-width="3" stroke-linecap="butt"/>`};side+="";arcs+=ln(startE)+ln(0)}
  const mid=show==="in"?[`in ${mo}`,"+"+bMoney(ti,0),"#3ddc84"]:show==="out"?[`out in ${mo}`,bMoney(te,0),"#eef3ff"]:[`left in ${mo}`,(ti-te<0?"\u2212":"")+bMoney(Math.abs(ti-te),0),ti-te<0?"#ff6b6b":"#3ddc84"];
  const leg=(L,t,lab,cls,sg)=>L.length?`<div class="bd-lg ${cls}"><div class="bd-lgh"><b>${lab}</b><span>${sg}${bMoney(t,0)}</span></div>${L.map(([c,v])=>`<button type="button" ${bCat(c)?`data-bcat="${esc(c)}"`:""} style="--cc:${bNameCol(c)}"><i></i><span>${esc(c)}</span><b>${bMoney(v,0)}</b><em>${t?Math.round(v/t*100):0}%</em></button>`).join("")}</div>`:"";
  const sw=`<div class="bd-sw" role="group" aria-label="Show">${[["both","Both"],["in","Income"],["out","Expenses"]].map(([k,n])=>`<button type="button" data-bdv="${k}" aria-pressed="${show===k}">${n}</button>`).join("")}</div>`;
  const none=!segs.length?`<p class="note" style="margin:0">No organized ${show==="in"?"income":show==="out"?"expenses":"transactions"} in ${esc(mo)} yet. Organize your transactions to see where your money goes.</p>`:"";
  return `${sw}<div class="bd-wrap"><svg class="bd-donut" viewBox="0 0 160 160" aria-hidden="true"><circle cx="80" cy="80" r="${R}" fill="none" stroke="rgba(150,180,240,.12)" stroke-width="18"/>${side}${arcs}<text x="80" y="74" text-anchor="middle" font-size="10.5" fill="#9fb0d0">${mid[0]}</text><text x="80" y="95" text-anchor="middle" font-size="19" font-weight="700" fill="${mid[2]}" font-family="var(--mono)">${mid[1]}</text></svg>
    <div class="bd-leg">${none}${useI?leg(SI,ti,"Income","in","+"):""}${useE?leg(SE,te,"Expenses","out","\u2212"):""}</div></div>`}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-bdv]");if(!t)return;e.preventDefault();e.stopPropagation();bDV=t.dataset.bdv;try{localStorage.setItem("aot-bdv",bDV)}catch(_){}try{render()}catch(_){}},true);
/* v1858: how far the calendar must reach on each side to fill its area (panel edge -> divider, or panel edge -> panel edge) */
function bCalFill(){try{const bc=document.querySelector(".panel.bm>.bc");if(!bc||document.documentElement.classList.contains("phone"))return;const P=bc.parentElement,pr=P.getBoundingClientRect(),cs=getComputedStyle(P),sep=P.querySelector(".bm-sep");
  bc.style.setProperty("--bcl","0px");bc.style.setProperty("--bcr","0px");const r=bc.getBoundingClientRect(),bl=parseFloat(cs.borderLeftWidth)||0,br=parseFloat(cs.borderRightWidth)||0;
  const L=r.left-(pr.left+bl),sr=sep&&sep.getBoundingClientRect(),R=(sr&&sr.width>0?sr.left:pr.right-br)-r.right;bc.style.setProperty("--bcl",Math.max(0,L)+"px");bc.style.setProperty("--bcr",Math.max(0,R)+"px")}catch(e){console.error(e)}}
if(typeof bStickInit==="function"&&!bStickInit.__cal){const s0=bStickInit;bStickInit=function(){const r=s0.apply(this,arguments);bCalFill();return r};bStickInit.__cal=1}
addEventListener("resize",()=>{if(tab==="budget")setTimeout(bCalFill,50)});

/* v1860: every item = plan + reality. The plan is the amount you set (and the check-off). The reality is what its linked
   transactions add up to in the picked period - shown under the amount as "Actual $400" (red if an expense went over plan,
   green if under; income green when it reached the plan). Shown once an item has any linked transaction. */
function bActOf(it){const id=String(it.id),all=(data.txns||[]).filter(t=>String(t.item||"")===id&&!t.extra);if(!all.length)return null;const [a,z]=bSelRange(),L=all.filter(t=>(t.date||"")>=a&&(t.date||"")<=z);return {n:L.length,sum:L.reduce((s,t)=>s+(+t.amt||0),0)}}
/* v2105: does this item have its check? One rule, used by the item rows and by the donuts on the graph. Income: goal reached. Expenses: exactly on the goal. Paid ahead (Covered) counts; money for the next payments is not "over" */
function bItCheck(it,sum){const W=bWinInfo(it);if(Math.abs(sum)<.005)return !!(W&&W.cov);let p=bActPlan(it);if(W&&sum>p)p=Math.max(p,sum-Math.max(0,W.paid-W.total));return p>0&&(it.kind==="inc"?sum>=p-.005:Math.abs(sum-p)<.005)}
function bActPlan(it){/* the Goal compared against is the Goal shown. v2061: at least one whole payment - a monthly bill paid in full is not "over" just because the week's share of it is small */const g=bItGoal(it);return g>0?Math.max(g,Math.round(bMo(it)/(bCycF(it)||1)*100)/100):0}
if(typeof bPaidMark0==="function"&&!bPaidMark0.__act){const q0=bPaidMark0;bPaidMark0=function(h){h=q0.call(this,h);if(bMockLive())return h;const b=B();
  return h.replace(/(<button type="button" class="(?:bco-r|bi-card|bl-row|bpx-r)[^"]*"[^>]*?data-bedit="([^"]+)"[^>]*>)([\s\S]*?)(<\/button>)/g,(all,open,id,mid,close)=>{const it=b.items.find(i=>String(i.id)===String(id));if(!it)return all;const A=null;/* v1870: the actual moved to the group header */if(!A)return all;
    const plan=bActPlan(it),inc=it.kind==="inc",cls=!plan?"":inc?(A.sum>=plan-0.005?"good":"under"):(A.sum>plan+0.005?"over":"good");
    const tip=plan?(inc?(A.sum>=plan-0.005?"reached":`${bMoney(plan-A.sum)} to go`):(A.sum>plan+0.005?`${bMoney(A.sum-plan)} over`:`${bMoney(plan-A.sum)} left`)):"";
    const tag=`<span class="bact ${cls}" title="${A.n} linked transaction${A.n===1?"":"s"}"><em>Actual</em> ${bMoney(A.sum)}${tip?` <small>· ${tip}</small>`:""}</span>`;
    const m2=mid.replace(/(<span class="(?:bco-v|bpx-a|bi-amt|bl-v)(?:\s[^"]*)?">[\s\S]*?)(<\/span>)/,(m,x,y)=>x+tag+y);return open.replace(/class="/,'class="has-act ')+(m2===mid?mid:m2)+close})};bPaidMark0.__act=1}
/* v1862 (demo): wide screens - Income & expenses on the left, Transactions on the right. Inside Income & expenses, income and expenses stack. */
let bSplitOn=(()=>{try{return localStorage.getItem("aot-bsplit")!=="0"}catch(_){return true}})();/* v1863: on (approved) */
function bSplit(){try{if(tab!=="budget")return;if(!bSplitOn&&!document.querySelector(".bsplit"))return;const v=document.getElementById("view"),wide=bSplitOn&&!document.documentElement.classList.contains("phone")&&v&&v.getBoundingClientRect().width>=1000;const ie=v&&v.querySelector(".panel.bco"),lg=document.getElementById("bLedger");if(!ie||!lg)return;
  let w=v.querySelector(".bsplit");if(!wide){if(w){w.replaceWith(ie);const ex=ie.nextElementSibling;(ex&&ex.classList.contains("panel")?ex:ie).after(lg)}return}
  if(w&&w.contains(ie)&&w.contains(lg))return;if(!w){w=document.createElement("div");w.className="bsplit"}ie.before(w);w.append(ie,lg)}catch(e){console.error(e)}}
if(typeof render==="function"&&!render.__split){const r0=render;render=function(){const r=r0.apply(this,arguments);bSplit();return r};render.__split=1}
addEventListener("resize",()=>setTimeout(bSplit,60));
/* v1864: wide screens - right column = Transactions on top, Extras below it; Extras' bottom lines up with the bottom of Income & expenses */
function bExtrasPanel(v){return [...v.querySelectorAll(".panel.bpan:not(.bco)")].find(p=>{const s=p.querySelector(".bstrip>b,.bstrip b");return s&&/^\s*Extras\s*$/.test(s.textContent)})||null}
bSplit=function(){try{if(tab!=="budget")return;const v=document.getElementById("view");if(!v)return;const vw=v.getBoundingClientRect().width,wide=bSplitOn&&!document.documentElement.classList.contains("phone")&&vw>=(document.documentElement.classList.contains("tablet")?700:1000);/* v1926: iPads too (was: 1000px and up only, which an 11-inch iPad never reaches) */
  const ie=v.querySelector(".panel.bco"),lg=document.getElementById("bLedger"),ex=bExtrasPanel(v);if(!ie||!lg)return;let w=v.querySelector(".bsplit");
  if(!wide){if(w){w.replaceWith(ie);if(ex)ie.after(ex);(ex||ie).after(lg)}return}
  if(!w){w=document.createElement("div");w.className="bsplit"}w.classList.toggle("bsplit-n",vw<1000);let r=w.querySelector(":scope>.bsplit-r");if(!r){r=document.createElement("div");r.className="bsplit-r"}
  if(w.parentNode!==v)ie.before(w);if(ie.parentNode!==w)w.prepend(ie);if(r.parentNode!==w)w.append(r);if(lg.parentNode!==r)r.prepend(lg);if(ex&&ex.parentNode!==r)r.append(ex)}catch(e){console.error(e)}};
/* v1865: picking a point (which only redraws Income & expenses) also updates the graph's title */
function bChTitle(){try{const b=document.querySelector("#view .panel.bchart .bstrip>b");if(!b)return;const W=bSelWhen(),mk=b.querySelector(".bch-mock");b.innerHTML=esc(W.txt)+(W.now?`<span class="bch-now">${esc(W.tag)}</span>`:"");if(mk)b.append(mk)}catch(e){console.error(e)}}
if(typeof bSelRe==="function"&&!bSelRe.__title){const t0=bSelRe;bSelRe=function(){const r=t0.apply(this,arguments);bChTitle();return r};bSelRe.__title=1}
/* v1868: phone - group each INCOME / EXPENSES header with its rows into a bordered box */
function bPxBox(){try{const P=document.querySelector("#view .panel.bpx");if(!P||P.querySelector(":scope>.bpx-box"))return;[...P.querySelectorAll(":scope>.bpx-h")].forEach(h=>{const box=document.createElement("div");box.className="bpx-box "+(h.classList.contains("pos")?"inc":"exp");h.before(box);let n=h,next;while(n){next=n.nextElementSibling;box.append(n);if(!next||next.classList.contains("bpx-h")||!/(^|\s)bpx-/.test(next.className))break;n=next}})}catch(e){console.error(e)}}
if(typeof render==="function"&&!render.__pxbox){const r2=render;render=function(){const r=r2.apply(this,arguments);bPxBox();return r};render.__pxbox=1}
if(typeof bSelRe==="function"&&!bSelRe.__pxbox){const s2=bSelRe;bSelRe=function(){const r=s2.apply(this,arguments);bPxBox();return r};bSelRe.__pxbox=1}

/* v1870: a group's header shows what was actually spent / received (its items' linked transactions, picked period) instead of the planned figure.
   Groups with no linked transactions keep their usual number. */
function bGrpAct(name){return null;/* v1871: actual is shown per item, next to the plan - headers keep the plan */const b=B(),ids=new Set(b.items.filter(i=>{try{return bItCat(i)===name}catch(_){return i.cat===name}}).map(i=>String(i.id)));if(!ids.size)return null;const all=(data.txns||[]).filter(t=>ids.has(String(t.item||"")));if(!all.length)return null;const [a,z]=bSelRange();return all.filter(t=>(t.date||"")>=a&&(t.date||"")<=z).reduce((s,t)=>s+(+t.amt||0),0)}
if(typeof bPaidMark0==="function"&&!bPaidMark0.__gact){const g0=bPaidMark0;bPaidMark0=function(h){h=g0.call(this,h);if(bMockLive())return h;const b=B(),inc=n=>{const c=b.cats.find(c=>c.n===n);return !!(c&&c.inc)};
  h=h.replace(/(<div class="bco-c" data-bkcat="([^"]+)"[^>]*>[\s\S]*?<\/button>)<b>[^<]*<\/b>/g,(all,pre,nm)=>{const n=nm.replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#39;/g,"'");const v=bGrpAct(n);if(v==null)return all;return pre+`<b class="bgrp-act" title="Actual, from linked transactions">${inc(n)?"+":"\u2212"}${bMoney(v)}</b>`});
  h=h.replace(/(<div class="bpx-ch"[^>]*><i><\/i><span>([^<]+)<\/span>)<b>[^<]*<\/b>/g,(all,pre,nm)=>{const n=nm.replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#39;/g,"'");const v=bGrpAct(n);if(v==null)return all;return pre+`<b class="bgrp-act" title="Actual, from linked transactions">${inc(n)?"+":"\u2212"}${bMoney(v)}</b>`});
  return h};bPaidMark0.__gact=1}

/* v1871: per item - ACTUAL and PLAN side by side (actual = linked transactions in the picked period; red when over plan, green when under) */
if(typeof bPaidMark0==="function"&&!bPaidMark0.__pa){const pa0=bPaidMark0;bPaidMark0=function(h){h=pa0.call(this,h);if(bMockLive())return h;const b=B();
  return h.replace(/(<button type="button" class="(?:bco-r|bi-card|bl-row|bpx-r)[^"]*"[^>]*?data-bedit="([^"]+)"[^>]*>)([\s\S]*?)(<\/button>)/g,(all,open,id,mid,close)=>{const it=b.items.find(i=>String(i.id)===String(id));if(!it)return all;const A=bActOf(it),WI=bWinInfo(it);const nol=!(+it.amt>0);if(!A||!A.n){/* v1982: no linked transactions in this period - Actual says so */const sg0=it.kind==="inc"?"+":"\u2212";
      const m0=mid.replace(/(<span class="(?:bco-v|bpx-a|bi-amt|bl-v)(?:\s[^"]*)?">)([\s\S]*?)(<\/span>)/,(m,x,val,y)=>x+`<span class="bpa plan"><small>Goal</small><b style="--nl:${bNLen(nol?"No limit":val,nol?"No limit":val)}">${nol?'<i class="bnol">No limit</i>':String(val).replace(/^((?:\s*<[^>]+>)*)\s*[\u2212+\-]\s*/,"$1")}</b></span><span class="bpa act none"><small>Actual</small><b style="--nl:${bNLen(nol?"No limit":val,nol?"No limit":val)}">${WI&&WI.cov?'<i class="bcov">Covered</i>':'<i class="bnotx">None</i>'}</b></span>`+y);
      if(WI&&WI.cov)return open.replace(/class="/,'class="has-pa bgoal ')+m0.replace(/(<span class="(?:bco-t|bl-t)"><b>)([\s\S]*?)(<\/b>)/,'$1<span class="bnm">$2</span>$3').replace(/(<b class="bi-nm">)([\s\S]*?)(<\/b>)/,'$1<span class="bnm">$2</span>$3')+close;
      return open.replace(/class="/,'class="has-pa ')+m0+close}
    const plan=(p0=>WI&&A.sum>p0?Math.max(p0,A.sum-Math.max(0,WI.paid-WI.total)):p0)(bActPlan(it))/* v2061: money for the next payments is not "over" */,inc=it.kind==="inc",sg=inc?"+":"\u2212",cls=(inc?"inc":"exp")+((plan&&A.sum>plan+0.005)||(!plan&&A.sum>0.005)?" over":plan&&A.sum<plan-0.005?" under":"");/* v1990: under the goal = a darker shade of the group colour *//* v1986: over the goal = green (income) / red (expense); at or under = the group colour *//* v1985: Actual is just how much - red for expenses, green for income */
    const m2=mid.replace(/(<span class="(?:bco-v|bpx-a|bi-amt|bl-v)(?:\s[^"]*)?">)([\s\S]*?)(<\/span>)/,(m,x,val,y)=>x+`<span class="bpa plan"><small>Goal</small><b style="--nl:${bNLen(sg+bMoney(A.sum),nol?"No limit":val)}">${nol?'<i class="bnol">No limit</i>':String(val).replace(/^((?:\s*<[^>]+>)*)\s*[\u2212+\-]\s*/,"$1")}</b></span><span class="bpa act ${cls}"><small>Actual</small><b style="--nl:${bNLen(sg+bMoney(A.sum),nol?"No limit":val)}">${/ over/.test(cls)?sg:""}${bMoney(A.sum)}</b></span>`+y);
    /* v1991: goal met - a soft glow in the group colour */const hit=bItCheck(it,A.sum);/* v1995: expenses get the check only when they land exactly on the goal (over = red, no check) */
    /* v2007 (demo): income over its goal - mark the row and add a "+$X over" badge after the name */const up=inc&&plan>0&&A.sum>plan+0.005;let m2b=m2,tg="";if(up){tg=`<span class="binc-up" aria-label="${bMoney(A.sum-plan)} over the goal">+${bMoney(A.sum-plan)}</span>`;}/* v2007: an overlay badge - nothing else moves */
    let m3=hit?m2b.replace(/(<span class="(?:bco-t|bl-t)"><b>)([\s\S]*?)(<\/b>)/,'$1<span class="bnm">$2</span>$3').replace(/(<b class="bi-nm">)([\s\S]*?)(<\/b>)/,'$1<span class="bnm">$2</span>$3'):m2b;
    if(tg)m3=m3.replace(/(<span class="(?:bco-t|bl-t)"><b>[\s\S]*?)(<\/b>)/,(z,x,y)=>x+tg+y);
    return open.replace(/class="/,'class="has-pa '+(hit?'bgoal ':''))+m3+close})};bPaidMark0.__pa=1}
/* v1875: item buttons (calculator, hide, reset, remove-from-mockup) go into a ⋮ menu to the right of the check */
const BKM_SVG=`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="5" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="19" r="2" fill="currentColor"/></svg>`;
function bKebab(){try{document.querySelectorAll("#view .bco-r").forEach(r=>{const bs=[...r.querySelectorAll(":scope>.bcalc-b,:scope>.bcalc-rs,:scope>.bi-x,:scope>.bmock-x")];let m=r.querySelector(":scope>.bkm-menu");if(!bs.length&&!m)return;
  if(!m){m=document.createElement("span");m.className="bkm-menu";m.setAttribute("role","menu");const k=document.createElement("span");k.className="bkm";k.setAttribute("role","button");k.tabIndex=0;k.setAttribute("aria-label","More");k.title="More";k.innerHTML=BKM_SVG;r.append(k,m)}
  bs.forEach(b=>m.append(b))})}catch(e){console.error(e)}}
document.addEventListener("click",e=>{const k=e.target.closest&&e.target.closest(".bkm");const open=document.querySelector(".bkm-menu.open");
  if(k){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();const m=k.nextElementSibling;const was=m&&m.classList.contains("open");if(open)open.classList.remove("open");if(m&&!was)m.classList.add("open");return}
  if(open&&!(e.target.closest&&e.target.closest(".bkm-menu")))open.classList.remove("open");
  if(open&&e.target.closest&&e.target.closest(".bkm-menu"))setTimeout(()=>{const o=document.querySelector(".bkm-menu.open");o&&o.classList.remove("open")},0)},true);
(()=>{let t=0;const go=()=>{clearTimeout(t);t=setTimeout(bKebab,0)};const start=()=>{const v=document.getElementById("view");if(!v)return setTimeout(start,300);new MutationObserver(go).observe(v,{childList:true,subtree:true});go()};start()})();
window.addEventListener("click",e=>{if(e.target.closest&&e.target.closest(".bkm-menu>*"))setTimeout(()=>{document.querySelectorAll(".bkm-menu.open").forEach(m=>m.classList.remove("open"))},0)},true);

/* v1876: Extras entries can be an expense (default) or income */
var bSpKind="exp";
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-bskind]");if(!t)return;e.preventDefault();e.stopPropagation();bSpKind=t.dataset.bskind==="inc"?"inc":"exp";document.querySelectorAll("[data-bskind]").forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.bskind===bSpKind)));const n=document.getElementById("bsNote");if(n)n.placeholder=bSpKind==="inc"?"From what?":"What for?"},true);
const bSpIncBetween=(a,z)=>(B().spends||[]).filter(x=>(x.d||"")>=a&&(x.d||"")<=z).reduce((s,x)=>s+bSpInc(x),0);
if(typeof bStats==="function"&&!bStats.__xi){const s0=bStats;bStats=function(){const r=s0.apply(this,arguments);try{const M=today().slice(0,7),x=bSpIncBetween(M+"-01",M+"-31");if(x){r.inc+=x;if("left" in r)r.left+=x}}catch(_){}return r};bStats.__xi=1}
if(typeof bStatsM==="function"&&!bStatsM.__xi){const s1=bStatsM;bStatsM=function(M){const r=s1.apply(this,arguments);try{const x=bSpIncBetween(M+"-01",M+"-31");if(x)r.inc+=x}catch(_){}return r};bStatsM.__xi=1}
if(typeof bStatsFor==="function"&&!bStatsFor.__xi){const s2=bStatsFor;bStatsFor=function(k,u){const r=s2.apply(this,arguments);try{const a=u==="D"?k:u==="M"?k+"-01":k+"-01-01",z=u==="D"?k:u==="M"?k+"-31":k+"-12-31",x=bSpIncBetween(a,z);if(x){r.inc+=x;r.left+=x}}catch(_){}return r};bStatsFor.__xi=1}
/* v1876: Extras lives in a popup opened from a sticky button in the bottom-right corner (Budget tab) */
let bxOpen=false;
function bxEnsure(){let f=document.getElementById("bxFab");if(!f){f=document.createElement("button");f.type="button";f.id="bxFab";f.setAttribute("aria-label","Extras");f.innerHTML=`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><span>Extras</span>`;document.body.append(f)}
  let p=document.getElementById("bxPop");if(!p){p=document.createElement("div");p.id="bxPop";p.setAttribute("role","dialog");p.setAttribute("aria-label","Extras");p.innerHTML=`<div class="bx-h"><b>Extras</b><small id="bxTot"></small><button type="button" class="bx-x" aria-label="Close" title="Close"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="bx-b panel bpan"></div>`;document.body.append(p)}return [f,p]}
function bxFill(){const [f,p]=bxEnsure();const on=tab==="budget";f.hidden=!on||bxOpen;p.hidden=!on||!bxOpen;document.documentElement.classList.toggle("bx-on",on&&bxOpen);if(!on||!bxOpen)return;
  const body=p.querySelector(".bx-b"),st=body.scrollTop,ae=document.activeElement,aid=ae&&p.contains(ae)?ae.id:"";let S;try{S=bStats()}catch(_){S={}}
  try{body.innerHTML=bSpend(S)}catch(e){console.error(e);body.innerHTML='<p class="note">Couldn\u2019t load Extras.</p>'}body.scrollTop=st;
  try{const M=today().slice(0,7),L=(B().spends||[]).filter(s=>(s.d||"").slice(0,7)===M),out=L.reduce((a,s)=>a+bSpAmt(s),0),inn=L.reduce((a,s)=>a+bSpInc(s),0);document.getElementById("bxTot").innerHTML=`${bMoney(out)} spent${inn?` · <span class="bs-pos">+${bMoney(inn)}</span> in`:""} this month`}catch(_){}
  if(aid){const n=document.getElementById(aid);n&&n.focus({preventScroll:true})}}
function bxDropPanel(){if(tab!=="budget")return;const v=document.getElementById("view");const ex=v&&bExtrasPanel(v);if(ex)ex.remove()}
if(typeof render==="function"&&!render.__bx){const r3=render;render=function(){const r=r3.apply(this,arguments);try{bxDropPanel();bxFill()}catch(e){console.error(e)}return r};render.__bx=1}
document.addEventListener("click",e=>{const t=e.target;if(t.closest&&t.closest("#bxFab")){e.preventDefault();bxOpen=true;bxFill();setTimeout(()=>{const a=document.getElementById("bsAmt");a&&a.focus()},60);return}
  if(t.closest&&t.closest("#bxPop .bx-x")){e.preventDefault();bxOpen=false;bxFill()}},true);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&bxOpen){bxOpen=false;bxFill()}});
/* v1876: Organized "what if" - hide a category row to see the month without it. Hidden rows are dimmed and left out of that side's total.
   Only a view: transactions are untouched. Remembered on this device. */
let bLgWif=(()=>{try{return new Set(JSON.parse(localStorage.getItem("aot-lgwif")||"[]"))}catch(_){return new Set()}})();
const bLgWifSave=()=>{try{localStorage.setItem("aot-lgwif",JSON.stringify([...bLgWif]))}catch(_){}};
const BLG_EYE=on=>on?`<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>`:`<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18M10.6 5.1A10.9 10.9 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.1M6.6 6.6C3.9 8.4 2 12 2 12s3.6 7 10 7a9.8 9.8 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>`;
bLgCardsHTML=function(L){if(!L.length)return `<p class="blg-empty">No transactions in ${bPerLab()}.</p>`;
  const G=bLgGroups(L),off=g=>bLgWif.has(g.k);
  const row=g=>`<button type="button" class="blg-tr ${g.inc==="nt"?"nt":g.inc?"in":"out"}${off(g)?" wif-off":""}" data-lgcard="${esc(g.k)}" style="--c:${bLgCol(g.cat,g.inc)}"><span class="blg-tc"><i></i><b>${esc(g.cat||"No category")}</b><span class="blg-expb${bLgExp.has(g.k)?" open":""}" role="button" tabindex="0" data-lgexpk="${esc(g.k)}" aria-expanded="${bLgExp.has(g.k)}" aria-label="${bLgExp.has(g.k)?"Hide":"Show"} items in ${esc(g.cat||"No category")}">▾</span></span><span class="blg-tn${g.n===1?" one":""}">${g.n}</span><span class="blg-tl">${g.last?esc(bLgDate(g.last).replace(/,? \d{4}$/,"")):"—"}</span><span class="blg-ta">${g.inc==="nt"?"":g.inc?"+":"\u2212"}${bMoney(g.sum)}</span><span class="blg-wif" role="button" tabindex="0" data-lgwif="${esc(g.k)}" aria-pressed="${off(g)}" title="${off(g)?"Show it again":"What if I hadn\u2019t? Hide it"}" aria-label="${off(g)?"Show":"Hide"} ${esc(g.cat||"No category")}">${BLG_EYE(!off(g))}</span></button>`;
  const head=`<div class="blg-th"><span>Category</span><span>Transactions</span><span>Latest</span><span>Amount</span><span></span></div>`;
  const side=(k,lab,sign)=>{const A=G.filter(g=>k==="in"?g.inc===true:g.inc===false).sort((a,b)=>b.sum-a.sum),tot=A.filter(g=>!off(g)).reduce((s,g)=>s+(+g.sum||0),0),full=A.reduce((s,g)=>s+(+g.sum||0),0);
    return `<section class="blg-side ${k}"><div class="blg-sh"><b>${lab}</b><span class="blg-st">${sign}${bMoney(tot)}${tot!==full?`<s class="blg-was">${sign}${bMoney(full)}</s>`:""}</span></div>${A.length?`<div class="blg-tbl">${head}${A.map(g=>row(g)+bLgExpRows(g,L)).join("")}</div>`:`<p class="blg-sempty">No ${lab.toLowerCase()} ${bSelWhen().ph}</p>`}</section>`};
  const N=G.filter(g=>g.inc==="nt"),H=G.filter(off);
  let banner="";if(H.length){const hx=H.filter(g=>g.inc===false).reduce((s,g)=>s+g.sum,0),hi=H.filter(g=>g.inc===true).reduce((s,g)=>s+g.sum,0),net=hx-hi;
    banner=`<div class="blg-wifbar"><span><b>What if</b> you hadn\u2019t ${H.every(g=>g.inc===false)?"spent on":H.every(g=>g.inc===true)?"received":"had"} ${H.map(g=>`<em style="--c:${bLgCol(g.cat,g.inc)}">${esc(g.cat||"No category")}</em>`).join(", ")}: you\u2019d have <b class="${net>=0?"pos":"neg"}">${bMoney(Math.abs(net))} ${net>=0?"more":"less"}</b> left this month.</span><button type="button" class="btn ghost" data-lgwifall>Show all</button></div>`}
  return `${banner}<div class="blg-sides">${side("in","Income","+")}${side("out","Expenses","\u2212")}</div>${N.length?`<section class="blg-side nt"><div class="blg-sh"><b>Doesn't count</b></div><div class="blg-tbl">${head}${N.map(row).join("")}</div></section>`:""}`};
window.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-lgwif],[data-lgwifall]");if(!t)return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  if(t.hasAttribute("data-lgwifall"))bLgWif.clear();else{const k=t.dataset.lgwif;bLgWif.has(k)?bLgWif.delete(k):bLgWif.add(k)}bLgWifSave();try{bLgRe()}catch(_){try{render()}catch(__){}}},true);

/* v1877: guessed rows - "Wrong, skip it" (leave it out of the import) and section-wide "All look right" / "Skip all" */
window.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-lgfixno],[data-lgfixall]");if(!t||!bLgImp)return;e.preventDefault();e.stopImmediatePropagation();const I=bLgImp;
  const skip=r=>{r.unsure=0;r.checked=1;r.on=false;r.skipped=1},ok=r=>{if(r.amt>0&&r.date){r.unsure=0;r.checked=1;r.on=true;return true}return false};
  if(t.dataset.lgfixno!=null){const r=bLgRows()[+t.dataset.lgfixno];if(r)skip(r)}
  else{const from=+t.dataset.from,n=+t.dataset.n;let left=0;for(let i=from;i<from+n;i++){const r=bLgRows()[i];if(!r||!r.unsure)continue;if(t.dataset.lgfixall==="skip")skip(r);else if(!ok(r))left++}if(left)toast(left+" still need a date or amount")}
  window.__lgAnchor=null;bLgImpWin()},true);
/* v1878: never auto-update (reload) while you're in the middle of something - importing, editing, a popup open, a file being picked */
let bFilePickAt=0;document.addEventListener("click",e=>{const t=e.target;if(t&&(t.matches&&t.matches('input[type="file"]')||t.closest&&t.closest('label')&&t.closest('label').querySelector('input[type="file"]')))bFilePickAt=Date.now()},true);
document.addEventListener("change",e=>{if(e.target&&e.target.type==="file")bFilePickAt=Date.now()},true);
function bBusy(){try{if(typeof bLgImp!=="undefined"&&bLgImp)return true;if(document.querySelector("#bLgImpWin,#bLgFindWin,#bLgCmp,#bLgClrWin,#bCalc"))return true;if(typeof bLgForm!=="undefined"&&bLgForm)return true;
  if(typeof bEdit!=="undefined"&&bEdit)return true;if(typeof bxOpen!=="undefined"&&bxOpen)return true;if(bFilePickAt&&Date.now()-bFilePickAt<10*60000)return true;
  const sh=document.getElementById("bSheet");if(sh&&sh.childElementCount&&getComputedStyle(sh).display!=="none")return true}catch(_){}return false}
setTimeout(()=>{const a0=window.attHold;window.attHold=()=>{try{if(a0&&a0())return true}catch(_){}return bBusy()}},0);
/* v1880: import window - on touch (iPhone / iPad), buttons and checkboxes act on finger-up instead of waiting for the tap Safari can drop.
   The touch's own click is cancelled (touchend preventDefault) so nothing fires twice. A drag/scroll (moved > 10px) is ignored. Mouse clicks are unchanged. */
(()=>{const SEL="[data-lgimpck],[data-lgfixok],[data-lgfixno],[data-lgfixall],[data-lgfixadd],[data-lgtradd],[data-lgdupg],[data-lgdup],[data-lgimpgo],[data-lgimpk],[data-lgbank],[data-lgimpx]";
  let down=null,eat=0,fire=null;
  /* v2145: the button acts on touchend, not on pointerup: acting redraws the list, and then the touch's own click could no longer be cancelled and pressed the new copy again */
  const go=()=>{const el=fire;fire=null;if(el&&el.isConnected)el.click()};
  window.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"){down=null;return}const t=e.target.closest&&e.target.closest(SEL);down=t&&t.closest("#bLgImpWin,#bLgCmp")?{t,x:e.clientX,y:e.clientY,id:e.pointerId}:null},true);
  window.addEventListener("pointercancel",()=>{down=null},true);
  window.addEventListener("pointerup",e=>{const d=down;down=null;if(!d||e.pointerId!==d.id)return;if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>10)return;
    /* the window may have been redrawn while the finger was down (files still loading) - press the same button's new copy */
    let el=d.t;if(!el.isConnected){const a=[...el.attributes].find(x=>/^data-lg/.test(x.name));el=a?document.querySelector(`#bLgImpWin [${a.name}="${CSS.escape(a.value)}"],#bLgCmp [${a.name}="${CSS.escape(a.value)}"]`):null;if(!el)return}
    else{const t=document.elementFromPoint(e.clientX,e.clientY);const hit=t&&t.closest&&t.closest(SEL);if(hit!==el&&!(el.contains&&el.contains(t)))return}
    eat=Date.now();fire=el;setTimeout(go,80)},true);
  window.addEventListener("touchend",e=>{if(eat&&Date.now()-eat<400){e.preventDefault();eat=0;go()}},{capture:true,passive:false});
  /* v1893: if the button closed the window (Import, ✕), the finger-up never reaches the page, so the browser's own click
     would land on whatever is underneath (e.g. the Extras button). Swallow that one leftover click. */
  let eat2=0;window.addEventListener("pointerup",()=>{if(eat&&Date.now()-eat<50)eat2=Date.now()},true);
  window.addEventListener("click",e=>{if(eat2&&e.isTrusted&&Date.now()-eat2<600){e.preventDefault();e.stopImmediatePropagation();eat2=0}},true);
})();

/* v1881: redraws while a file is being read show the rows already loaded (not the half-read file), so taps change what you see */
{const _iw=bLgImpWin;bLgImpWin=function(){const I=bLgImp;if(I&&I.__silent&&I.allRows){const k={rows:I.rows,_sorted:I._sorted,groups:I.groups,s:I.__silent,msg:I.msg};I.rows=I.allRows;I._sorted=I.allRows;I.groups=I.allGroups&&I.allGroups.length?I.allGroups.slice():null;I.__silent=0;
  try{return _iw.apply(this,arguments)}finally{I.rows=k.rows;I._sorted=k._sorted;I.groups=k.groups;I.__silent=k.s;I.msg=k.msg}}return _iw.apply(this,arguments)}}
/* v1882: a date written in the row's name (e.g. "Oct19", "Oct 19") wins over a misread date column; the date is then taken out of the name */
const BLG_MON={jan:0,feb:1,mar:2,apr:3,may:4,jun:5,jul:6,aug:7,sep:8,oct:9,nov:10,dec:11};
const BLG_NDRX=/(^|[^a-z0-9])((?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|[o0]ct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.?\s*(\d{1,2})(?!\d)(?:\s*,?\s*(\d{4}))?)/i;
const BLG_NUMDRX=/^\s*((\d{1,2})[\/\-.](\d{1,2})(?:[\/\-.](\d{2,4}))?)(?!\d)/;
/* v1884: a date that ended up in the transaction's name ("Oct3 ...", "0ct 3", "10/3 ...") is moved out of the name into the date */
function bLgNameDate(r){try{if(!r||!r.name)return r;let mo=null,d=null,yr=null,tok=null;const m=BLG_NDRX.exec(r.name);
  if(m){mo=BLG_MON[m[2].slice(0,3).toLowerCase().replace(/^0/,"o")];d=+m[3];yr=m[4]?+m[4]:null;tok=m[2]}
  else{const n=BLG_NUMDRX.exec(r.name);if(n&&+n[2]>=1&&+n[2]<=12){mo=+n[2]-1;d=+n[3];yr=n[4]?(n[4].length===2?2000+ +n[4]:+n[4]):null;tok=n[1]}}
  if(mo==null||!(d>=1&&d<=31))return r;
  const base=/^\d{4}-\d{2}-\d{2}$/.test(r.date||"")?r.date:today();const by=+base.slice(0,4);let best=null;
  for(const y of yr?[yr]:[by-1,by,by+1]){const nd=`${y}-${String(mo+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;const diff=Math.abs(bDate(nd)-bDate(base));if(!best||diff<best.diff)best={nd,diff}}
  if(best&&best.nd!==r.date){r.date=best.nd;r.dateFromName=1}
  const rest=r.name.replace(tok," ").replace(/\s{2,}/g," ").replace(/^[\s\-–·,:|]+|[\s\-–·,:|]+$/g,"").trim();if(rest.length>=2)r.name=rest}catch(_){}return r}
{const _s3=bLgImpSetRows;bLgImpSetRows=function(rows,msg){try{(rows||[]).forEach(bLgNameDate)}catch(_){}return _s3.apply(this,arguments)}}
/* v1882: dates in the review list can be changed - tap the date for a date picker */
{const _iw2=bLgImpWin;bLgImpWin=function(){const I=bLgImp,w0=document.getElementById("bLgImpWin"),ae=document.activeElement;
  /* while you're typing a name/amount in the list, don't redraw under you (files still loading) - redraw once you're done */
  if(I&&w0&&ae&&w0.contains(ae)&&(ae.isContentEditable||/^(INPUT|SELECT|TEXTAREA)$/.test(ae.tagName))&&(I.multi||I.__silent)){bLgImpWin.__pend=1;return}
  const r=_iw2.apply(this,arguments);try{const w=document.getElementById("bLgImpWin");if(w&&bLgImp)w.querySelectorAll(".blim-r").forEach(row=>{const ck=row.querySelector("[data-lgimpck]"),d=row.querySelector(".blim-d");if(!ck||!d||d.querySelector(".blim-dx"))return;const i=+ck.dataset.lgimpck,rr=bLgRows()[i];if(!rr)return;
    d.insertAdjacentHTML("beforeend",`<input type="date" class="blim-dx" data-lgimpd="${i}" value="${esc(rr.date||"")}" aria-label="Change date">`);d.title="Change date"})}catch(e){console.error(e)}return r}}
document.addEventListener("focusout",e=>{const w=document.getElementById("bLgImpWin");if(!w||!w.contains(e.target)||!bLgImpWin.__pend)return;setTimeout(()=>{const ae=document.activeElement;if(ae&&w.contains(ae)&&(ae.isContentEditable||/^(INPUT|SELECT|TEXTAREA)$/.test(ae.tagName)))return;bLgImpWin.__pend=0;bLgImpWin()},60)},true);
document.addEventListener("change",e=>{const t=e.target;if(!t||!t.dataset||t.dataset.lgimpd==null||!bLgImp)return;const r=bLgRows()[+t.dataset.lgimpd];if(!r||!t.value)return;r.date=t.value;r.dateFromName=0;const sp=t.closest(".blim-d");if(sp&&sp.firstChild&&sp.firstChild.nodeType===3)sp.firstChild.textContent=bLgDate(t.value).replace(/,? \d{4}$/,"");try{bLgImpWin()}catch(_){}},true);

/* v1884: one-time clean-up of already imported transactions whose name starts with a date ("Oct3 Payment") - the date moves out of the name */
setTimeout(()=>{try{if(localStorage.getItem("aot-namefix1"))return;const L=(typeof data!=="undefined"&&data.txns)||[];let n=0;
  L.forEach(t=>{if(!t||!t.imp||!t.name)return;const lead=/^\s*(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|[o0]ct|nov|dec)[a-z]*\.?\s*\d{1,2}(?!\d)|\d{1,2}[\/\-.]\d{1,2}(?!\d))/i;if(!lead.test(t.name))return;const was=t.name;bLgNameDate(t);if(t.name!==was)n++});
  localStorage.setItem("aot-namefix1","1");if(n){save();try{bLgRe()}catch(_){}toast(n+" imported name"+(n===1?"":"s")+" had a date in front - moved it to the date")}}catch(e){console.error(e)}},2500);

/* v1885: last safety net - no imported transaction may land in an impossible year. A year outside (10 back .. 1 ahead) is replaced
   by the year most of the other rows have (or this year). */
{const _s4=bLgImpSetRows;bLgImpSetRows=function(rows){try{const L=rows||[];const c={};L.forEach(r=>{const y=+(r.date||"").slice(0,4);if(bLgYearOk(y))c[y]=(c[y]||0)+1});
  const best=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];const Yb=best?+best[0]:+today().slice(0,4);
  L.forEach(r=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(r.date||""))return;const y=+r.date.slice(0,4);if(!bLgYearOk(y)){r.date=Yb+r.date.slice(4);r.yearFixed=1}})}catch(_){}return _s4.apply(this,arguments)}}
/* v1885: one-time repair - imported transactions saved in an impossible year (e.g. 2067) move to the year the rest of their import batch has */
setTimeout(()=>{try{if(localStorage.getItem("aot-yearfix1"))return;const L=(typeof data!=="undefined"&&data.txns)||[];let n=0;const by={};
  L.forEach(t=>{if(!t||!t.imp)return;const y=+(t.date||"").slice(0,4);if(bLgYearOk(y)){(by[t.imp]=by[t.imp]||{})[y]=((by[t.imp]||{})[y]||0)+1}});
  L.forEach(t=>{if(!t||!t.imp||!/^\d{4}-/.test(t.date||""))return;const y=+t.date.slice(0,4);if(bLgYearOk(y))return;const c=by[t.imp]||{};const best=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];t.date=(best?best[0]:today().slice(0,4))+t.date.slice(4);n++});
  localStorage.setItem("aot-yearfix1","1");if(n){save();try{bLgRe()}catch(_){}try{render()}catch(_){}toast(n+" imported transaction"+(n===1?"":"s")+" had a wrong year - fixed")}}catch(e){console.error(e)}},3000);

/* v1886: "Trace one it missed" - draw a box around a transaction the reader skipped; it reads that box and adds it in its place */
function bLgTraceAdd(){const I=bLgImp,T=I&&I.trace;if(!T||!T.src||!T.box)return;const gi=T.add,g=I.groups&&I.groups[gi];const B=T.box,src=T.src;
  const inb=src.words.filter(w=>{const cx=(w.x0+w.x1)/2,cy=(w.y0+w.y1)/2;return cx>=B.x0&&cx<=B.x1&&cy>=B.y0&&cy<=B.y1}).sort((a,b)=>(a.y0-b.y0)||(a.x0-b.x0));
  if(!inb.length){T.err="There's no text inside that box - draw it around the whole transaction.";bLgImpWin();return}
  const amts=inb.filter(w=>BLGAMT.test(w.s));if(!amts.length){T.err="I can't see an amount (like 12.34) in that box - make sure it includes the amount.";bLgImpWin();return}
  const aw=amts.sort((a,b)=>b.x1-a.x1)[0];const A=bLgParseAmt(aw.s);
  const txt=inb.map(w=>w.s).join(" ");let date="",dtok="";const dm=BLGDATERX.exec(txt);if(dm){date=bLgAsDate(dm[1])||"";dtok=dm[1]}
  const cy=(B.y0+B.y1)/2;const ed=T.edit!=null&&g?T.edit:null;const ek=ed!=null?ed-g.from:-1;const was=ed!=null?I.rows[ed]:null;const gr=g?I.rows.slice(g.from,g.from+g.n).filter((_,k)=>k!==ek):I.rows;
  if(!date){/* no date in the box - use the row just above it on the picture */let best=null;gr.forEach(r=>{const y=r.loc&&r.loc.kind==="img"?r.loc.y:null;if(y!=null&&y<=cy&&(!best||y>best.y))best={y,d:r.date}});date=best?best.d:(gr[0]&&gr[0].date)||today()}
  /* stacked date (month word above/beside its day number, e.g. Cash App "Nov" over "1"): find the pair by position, use it, and keep both out of the name */
  const MRX=/^(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|0ct|nov|dec)[a-z]*\.?,?$/i;const skip=new Set();
  {const mw=inb.find(w=>w!==aw&&MRX.test(w.s));if(mw){const cxm=(mw.x0+mw.x1)/2,cym=(mw.y0+mw.y1)/2;let dw=null,bd=1e9;inb.forEach(w=>{if(w===mw||w===aw||!/^\d{1,2},?$/.test(w.s)||+w.s.replace(",","")<1||+w.s.replace(",","")>31)return;const dd=Math.hypot((w.x0+w.x1)/2-cxm,(w.y0+w.y1)/2-cym);if(dd<bd){bd=dd;dw=w}});
    if(dw&&bd<(mw.y1-mw.y0)*4+(mw.x1-mw.x0)*2){skip.add(mw);skip.add(dw);const mi=["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"].indexOf(mw.s.toLowerCase().replace(/^0/,"o").slice(0,3));const yr=((gr.find(r=>r.date)||{}).date||today()).slice(0,4);const dd2=`${yr}-${String(mi+1).padStart(2,"0")}-${String(+dw.s.replace(",","")).padStart(2,"0")}`;if(mi>=0&&!dtok){date=dd2}}}}
  const dWords=dtok?dtok.toLowerCase().split(/\s+/):[];
  let name=inb.filter(w=>w!==aw&&!skip.has(w)&&!BLGAMT.test(w.s)&&!(dWords.length&&dWords.includes(w.s.toLowerCase().replace(/,$/,"")))).map(w=>w.s).join(" ").replace(/\s+/g," ").replace(/^[\s\-–·,:|+]+|[\s\-–·,:|]+$/g,"").trim();
  if(dtok)name=name.replace(new RegExp(dtok.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"i"),"").trim();if(!name)name="Transaction";
  const kind=/^\+/.test(aw.s)||/\+\s*$/.test(txt.slice(0,txt.indexOf(aw.s)))?"inc":A.neg?"exp":(gr.find(r=>r.kind)||{}).kind==="inc"&&!A.neg?"exp":"exp";
  const row={date,name,amt:Math.round(A.v*100)/100,kind:/^\+/.test(aw.s)?"inc":kind,on:true,checked:1,traced:1,loc:{kind:"img",y:cy,x:Math.max(0,Math.min.apply(null,inb.map(w=>w.x0))-8)}};
  if(g){const L=gr.concat([row]).sort((a,b)=>{const ya=a.loc&&a.loc.kind==="img"?a.loc.y:null,yb=b.loc&&b.loc.kind==="img"?b.loc.y:null;return ya!=null&&yb!=null?ya-yb:0});I.traceG=null;I.trace=null;bLgGroupSetRows(gi,L)}
  else{I.rows.push(row);I.trace=null}
  if(was){row.on=was.on!==false;row.no=was.no}I.msg=was?`Updated ${esc(name)} · ${bMoney(row.amt)} · ${esc(bLgDate(date))}.`:`Added ${esc(name)} · ${bMoney(row.amt)} · ${esc(bLgDate(date))}. Trace another, or check it below.`;window.__lgAnchor=null;bLgImpWin()}
window.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-lgtradd]");if(!t||!bLgImp)return;e.preventDefault();e.stopImmediatePropagation();const gi=+t.dataset.lgtradd;
  const p=bLgTraceGroup(gi);if(bLgImp&&bLgImp.trace)bLgImp.trace.add=gi;Promise.resolve(p).then(()=>{if(bLgImp&&bLgImp.trace)bLgImp.trace.add=gi;bLgImpWin()})},true);
{const _th=bLgTraceHTML;bLgTraceHTML=function(){let h=_th.apply(this,arguments);const T=bLgImp&&bLgImp.trace;if(!T||T.add==null)return h;
  return h.replace(/<p class="bltr-tip">[\s\S]*?<\/p>/,'<p class="bltr-tip"><b>Draw a box around the transaction it missed</b> - its name and amount (and date, if it\u2019s on that row).</p>').replace(/>Find all like this</,'>Add this one<')}}
/* v1887: Transaction items - saved transactions (not income & expenses items). Save one from any transaction row with the
   bookmark; tap it above a new transaction to fill in every detail: real name, nickname, merchant, category, linked item,
   type, in/out and amount. Matched by real name, so saving again updates it. */
function bTxItems(){if(!Array.isArray(data.txnItems))data.txnItems=[];return data.txnItems}
function bTxItemOf(f){const n=((f&&f.name)||"").trim().toLowerCase();return n?bTxItems().find(x=>x.name.trim().toLowerCase()===n):null}
const BLGBM=`<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg>`;
{const _f=bLgFormHTML;bLgFormHTML=function(){let h=_f.apply(this,arguments);const f=bLgForm||{};
  const on=!!bTxItemOf(f);h=h.replace('<span class="blg-ex">',`<span class="blg-ex"><button type="button" class="blg-ic blg-tis${on?" on":""}" data-lgtisave aria-label="${on?"Saved as transaction item - tap to update":"Save as transaction item"}" title="${on?"Saved - tap to update":"Save as transaction item"}">${BLGBM}</button>`);
  const L=bTxItems();if(!f.id&&L.length){const chips=L.map(x=>{const inc=bLgK(x.kind);const c=x.cat?bLgCol(x.cat,inc):"#8a93ad";return `<span class="blg-tic" style="--c:${c}"><button type="button" data-lgtiuse="${x.id}">${esc(x.nick||x.name)}${x.amt!==""&&x.amt!=null?` <small>${bMoney(+x.amt)}</small>`:""}</button><button type="button" class="x" data-lgtidel="${x.id}" aria-label="Remove ${esc(x.nick||x.name)} from transaction items">×</button></span>`}).join("");
    h=h.replace(/(<form class="blg-r blg-edit" id="bLgForm"[^>]*>)/,`$1<div class="blg-tis-row"><span class="blg-tis-h">Transaction items</span>${chips}</div>`)}
  return h}}
window.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-lgtisave],[data-lgtiuse],[data-lgtidel]");if(!t||!bLgForm)return;e.preventDefault();e.stopPropagation();window.__lgSub=Date.now();setTimeout(()=>{const n=document.getElementById(document.activeElement&&document.activeElement.id||"")||null;if(!document.getElementById("bLgForm")||document.getElementById("bLgForm").contains(document.activeElement))return;const i=document.getElementById("lgA")||document.getElementById("lgN");if(i)try{i.focus({preventScroll:true})}catch(_){}},30);
  if(t.hasAttribute("data-lgtisave")){bLgRead();const f=bLgForm;const name=(f.name||"").trim();if(!name){toast("Give it a name first");return}
    const v={name,nick:(f.nick||"").trim(),merchant:(f.merchant||"").trim(),cat:f.cat||"",item:f.item||"",kind:f.kind||"exp",ty:f.ty||"",amt:f.amt===""||f.amt==null?"":Math.round(+f.amt*100)/100};
    const ex=bTxItemOf(f);if(ex){Object.assign(ex,v);toast(`Updated transaction item: ${v.nick||name}`)}else{bTxItems().push(Object.assign({id:uid()},v));toast(`Saved transaction item: ${v.nick||name}`)}
    save();setTimeout(bLgRe,0);return}
  if(t.hasAttribute("data-lgtiuse")){const x=bTxItems().find(y=>y.id===t.dataset.lgtiuse);if(!x)return;bLgRead();Object.assign(bLgForm,{name:x.name,nick:x.nick||"",merchant:x.merchant||"",cat:x.cat||"",item:x.item||"",kind:x.kind||"exp",ty:x.ty||"",amt:x.amt===""||x.amt==null?bLgForm.amt:x.amt});setTimeout(bLgRe,0);
    setTimeout(()=>{const a=document.getElementById("lgA");if(a){try{a.focus({preventScroll:true});a.select()}catch(_){}}},30);return}
  if(t.hasAttribute("data-lgtidel")){const i=bTxItems().findIndex(y=>y.id===t.dataset.lgtidel);if(i<0)return;const [x]=bTxItems().splice(i,1);save();bLgRead();setTimeout(bLgRe,0);toast(`Removed ${x.nick||x.name} from transaction items`)}
},true);

/* v1888: (1) re-trace a transaction in the import review - the box icon on a row opens its picture; draw a box around that
   transaction and its name, amount and date are read again from it. (2) while tracing, the numbers stay on the picture so
   you can see which transactions are already in. */
const BLGRT=`<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4"/><path d="M9 12h6"/></svg>`;
{const _w=bLgImpWin;bLgImpWin=function(){_w.apply(this,arguments);const w=document.getElementById("bLgImpWin"),I=bLgImp;if(!w||!I||I.trace||I.__silent||!I.groups)return;
  w.querySelectorAll(".blim-r").forEach(r=>{const b=r.querySelector("[data-lgimpck]");if(!b||r.querySelector("[data-lgretr]"))return;const i=+b.dataset.lgimpck;const g=I.groups.find(g=>i>=g.from&&i<g.from+g.n);if(!g||!g.file)return;
    r.insertAdjacentHTML("beforeend",`<button type="button" class="blim-retr" data-lgretr="${i}" aria-label="Trace this transaction again" title="Trace again">${BLGRT}</button>`)})}}
window.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-lgretr]");if(!t||!bLgImp||!bLgImp.groups)return;e.preventDefault();e.stopImmediatePropagation();
  const i=+t.dataset.lgretr,gi=bLgImp.groups.findIndex(g=>i>=g.from&&i<g.from+g.n);if(gi<0)return;
  const set=()=>{if(bLgImp&&bLgImp.trace){bLgImp.trace.add=gi;bLgImp.trace.edit=i}};const p=bLgTraceGroup(gi);set();Promise.resolve(p).then(()=>{set();bLgImpWin()})},true);
{const _th=bLgTraceHTML;bLgTraceHTML=function(){let h=_th.apply(this,arguments);const I=bLgImp,T=I&&I.trace;if(!T||!T.src)return h;const g=I.groups&&I.traceG!=null?I.groups[I.traceG]:null;
  if(T.edit!=null&&g){const k=T.edit-g.from+1;h=h.replace(/<p class="bltr-tip">[\s\S]*?<\/p>/,`<p class="bltr-tip"><b>Draw a box around transaction ${k} again</b> - its name and amount (and date, if it\u2019s on that row). It replaces what was read before.</p>`).replace(/(data-lgtrgo[^>]*>)[^<]*/,"$1Update "+k)}
  if(g){let mk="";for(let i=g.from;i<g.from+g.n;i++){const r=I.rows[i];const L=r&&r.loc;if(!L||(L.kind!=="img"&&L.kind!=="stack"))continue;
      mk+=`<i class="bltr-mk${i===T.edit?" ed":""}${r.on===false?" off":""}" style="top:${Math.max(0,Math.min(100,L.y/T.src.H*100))}%;left:max(32px,calc(${Math.max(0,Math.min(100,L.x/T.src.W*100))}% - 6px))">${i-g.from+1}</i>`}
    if(mk)h=h.replace('<div class="bltr-box"',`<div class="bltr-mks">${mk}</div><div class="bltr-box"`)}
  return h}}

/* v1889: the trace box works like a crop box (nothing is cropped). A box is always there - around the transaction being
   re-traced, or across the middle of what you can see. Drag inside it to move it, drag its corners or edges to resize it.
   A swipe anywhere else on the picture scrolls; a mouse can still draw a fresh box. */
let bLgCrop=null;
function bLgCropDims(){const T=bLgImp&&bLgImp.trace;if(!T||!T.src)return null;const d=bLgTP();return d?{W:d.W,H:d.H}:{W:T.src.W,H:T.src.H}}
function bLgCropDown(e){const T=bLgImp&&bLgImp.trace;const pg=e.target.closest&&e.target.closest("#bLgImpWin .bltr-pg");if(!pg||!T||!T.src)return false;
  const hb=e.target.closest(".bltr-box");if(hb&&T.box){e.preventDefault();e.stopImmediatePropagation();const D=bLgCropDims(),r=pg.getBoundingClientRect();
    bLgCrop={h:(e.target.closest("[data-crh]")||{}).dataset?.crh||"m",sx:e.clientX,sy:e.clientY,b0:Object.assign({},T.box),kx:D.W/r.width,ky:D.H/r.height,D};try{hb.setPointerCapture(e.pointerId)}catch(_){}T.err="";return true}
  if(e.pointerType!=="mouse"){/* a finger on the picture outside the box scrolls */e.stopImmediatePropagation();return true}
  return false}
window.addEventListener("pointermove",e=>{const C=bLgCrop,T=bLgImp&&bLgImp.trace;if(!C||!T||!T.box)return;e.preventDefault();const dx=(e.clientX-C.sx)*C.kx,dy=(e.clientY-C.sy)*C.ky,b=C.b0,W=C.D.W,H=C.D.H,M=8;let {x0,y0,x1,y1}=b;
  if(C.h==="m"){const w=x1-x0,h=y1-y0;x0=Math.max(0,Math.min(W-w,b.x0+dx));y0=Math.max(0,Math.min(H-h,b.y0+dy));x1=x0+w;y1=y0+h}
  else{if(C.h.includes("w"))x0=Math.max(0,Math.min(x1-M,b.x0+dx));if(C.h.includes("e"))x1=Math.min(W,Math.max(x0+M,b.x1+dx));if(C.h.includes("n"))y0=Math.max(0,Math.min(y1-M,b.y0+dy));if(C.h.includes("s"))y1=Math.min(H,Math.max(y0+M,b.y1+dy))}
  T.box=Object.assign({},T.box,{x0,y0,x1,y1});bLgTraceBox();const g=document.querySelector("#bLgImpWin [data-lgtrgo]");if(g)g.disabled=false},{capture:true,passive:false});
window.addEventListener("pointerup",()=>{bLgCrop=null},true);window.addEventListener("pointercancel",()=>{bLgCrop=null},true);
{const _th=bLgTraceHTML;bLgTraceHTML=function(){let h=_th.apply(this,arguments);const T=bLgImp&&bLgImp.trace;if(!T||!T.src)return h;
  const hs=["nw","n","ne","e","se","s","sw","w"].map(k=>`<i class="bltr-h ${k}" data-crh="${k}"></i>`).join("");
  return h.replace(/<div class="bltr-box"([^>]*)><\/div>/,`<div class="bltr-box"$1>${hs}</div>`).replace(/<p class="bltr-tip">([\s\S]*?)<\/p>/,(m,t)=>`<p class="bltr-tip">${t.replace(/Draw a box around/,"Fit the box around")} <span class="bltr-how">Drag the box to move it, its corners or edges to resize it. Swipe the picture to scroll.</span></p>`)}}
/* after the trace screen draws: no box yet -> put one in place */
{const _w=bLgImpWin;bLgImpWin=function(){_w.apply(this,arguments);const T=bLgImp&&bLgImp.trace;if(!T||!T.src||T.box)return;const v=document.querySelector("#bLgImpWin .bltr-view"),pg=document.querySelector("#bLgImpWin .bltr-pg");if(!v||!pg)return;
  const D=bLgCropDims();if(!D)return;const words=(T.src.words||[]).map(w=>w.y1-w.y0).filter(x=>x>0).sort((a,b)=>a-b);const lh=Math.max(D.H*.012,words.length?words[words.length>>1]:D.H*.02);
  let cy=null;const I=bLgImp,g=I.groups&&I.traceG!=null?I.groups[I.traceG]:null;
  if(T.edit!=null&&I.rows[T.edit]&&I.rows[T.edit].loc&&!T.src.pdf){cy=I.rows[T.edit].loc.y}
  const set=()=>{const r=pg.getBoundingClientRect(),vr=v.getBoundingClientRect();if(!r.height)return;const ky=D.H/r.height;
    if(cy==null){const mid=(Math.max(vr.top,r.top)+Math.min(vr.bottom,r.bottom))/2;cy=(mid-r.top)*ky}
    const hh=lh*1.6;T.box={x0:D.W*.02,x1:D.W*.98,y0:Math.max(0,cy-hh),y1:Math.min(D.H,cy+hh)};if(T.src.pdf)T.box.page=T.src.page;bLgTraceBox();
    const g2=document.querySelector("#bLgImpWin [data-lgtrgo]");if(g2)g2.disabled=false;
    if(T.edit!=null){const top=r.top-vr.top+v.scrollTop+T.box.y0/ky-vr.height/2+ (T.box.y1-T.box.y0)/ky/2;v.scrollTop=Math.max(0,top)}};
  const im=pg.querySelector("img");if(im&&!(im.complete&&im.naturalWidth))im.addEventListener("load",set,{once:true});else requestAnimationFrame(set)}}
/* v1891: no jumping while files load. Each redraw puts the pictures back before they've loaded (0 tall for a moment), so
   the list got shorter and the scroll position dropped. Now: (1) every picture keeps the height it had while it reloads,
   (2) the row (or section) you were looking at is pinned to the same spot on screen after every redraw, and kept there
   while pictures finish loading - (3) unless you touch or scroll, then it leaves the scroll alone. */
window.__lgPicH=window.__lgPicH||{};let bLgUserT=0;["pointerdown","wheel","touchmove","keydown"].forEach(ev=>window.addEventListener(ev,e=>{if(e.target&&e.target.closest&&e.target.closest("#bLgImpWin"))bLgUserT=Date.now()},{capture:true,passive:true}));
function bLgListEl(){return document.querySelector("#bLgImpWin .blw-list")}
function bLgAnchorGet(){const sc=bLgListEl();if(!sc||sc.scrollTop<2)return null;const R0=sc.getBoundingClientRect();const mid=(Math.max(R0.top,0)+Math.min(R0.bottom,innerHeight))/2;let best=null,bd=1e9;
  sc.querySelectorAll(".blim-r [data-lgimpck]").forEach(el=>{const r=el.closest(".blim-r").getBoundingClientRect();if(r.bottom<R0.top||r.top>R0.bottom)return;const d=Math.abs((r.top+r.bottom)/2-mid);if(d<bd){bd=d;const row=bLgRows()[+el.dataset.lgimpck];best={row,sig:row?[row.date,row.name,row.amt].join("|"):"",off:r.top}}});return best}
function bLgPicRemember(){const sc=bLgListEl();if(!sc)return;sc.querySelectorAll(".blim-grp").forEach(grp=>{const sec=grp.previousElementSibling,im=bPgEl(grp);if(sec&&sec.dataset&&im&&im.offsetHeight>20)window.__lgPicH[sec.dataset.g+"|"+(im.getAttribute("src")||"").slice(-40)]=im.offsetHeight})}
function bLgPicHold(){const sc=bLgListEl();if(!sc)return;sc.querySelectorAll(".blim-grp").forEach(grp=>{const sec=grp.previousElementSibling,im=bPgEl(grp);if(!sec||!sec.dataset||!im||bPgOK(im))return;const h=window.__lgPicH[sec.dataset.g+"|"+(im.getAttribute("src")||"").slice(-40)];const pw=im.closest(".blim-picw");
  if(h&&pw&&!(im.complete&&im.naturalWidth)){pw.style.minHeight=h+"px";im.addEventListener("load",()=>{pw.style.minHeight=""},{once:true})}})}
{const _w=bLgImpWin;bLgImpWin=function(){const I=bLgImp;if(!I||I.trace){return _w.apply(this,arguments)}
  bLgPicRemember();if(!window.__lgPin||window.__lgPin.u!==bLgUserT){const a0=bLgAnchorGet();window.__lgPin=a0?Object.assign(a0,{u:bLgUserT}):null}const A=window.__lgPin,t0=Date.now();const gen=window.__lgPinGen=(window.__lgPinGen||0)+1;const r=_w.apply(this,arguments);bLgPicHold();
  if(A&&!window.__lgAnchor){const fix=()=>{if(bLgUserT>t0||gen!==window.__lgPinGen&&Date.now()-t0>2000)return;const sc=bLgListEl();if(!sc)return;const R=bLgRows();let ix=R.indexOf(A.row);if(ix<0&&A.sig)ix=R.findIndex(r=>[r.date,r.name,r.amt].join("|")===A.sig);if(ix<0)return;const el=sc.querySelector(`.blim-r [data-lgimpck="${ix}"]`);if(!el)return;const box=el.classList&&el.classList.contains("blim-sec")?el:el.closest(".blim-r");const d=box.getBoundingClientRect().top-A.off;if(Math.abs(d)>0.5)sc.scrollTop+=d};
    fix();requestAnimationFrame(fix);[60,150,300,600,1000,1600].forEach(ms=>setTimeout(fix,ms));const sc=bLgListEl();if(sc)sc.querySelectorAll(".blim-picw img:not(.blim-pgs img)").forEach(im=>{if(!(im.complete&&im.naturalWidth))im.addEventListener("load",()=>{fix();requestAnimationFrame(fix)},{once:true})})}
  return r}}
/* v1892: Sort and Names are dropdowns (like house-search filters): one row - [Sort: Date ▾] [Names: Real ▾] [Hide…].
   The menu items are the same buttons as before (data-lgsort / data-lgnick), so everything they do stays the same. */
let bLgDD=null;
bLgSortBar=function(){const sN=(BLGSORTS.find(([k])=>k===bLgSortBy)||BLGSORTS[0])[1],nk=bLgNickOn();
  const chk=on=>`<span class="blg-dd-ck" aria-hidden="true">${on?"✓":""}</span>`;
  const sort=`<div class="blg-dd${bLgDD==="sort"?" open":""}"><button type="button" class="blg-dd-b${bLgSortBy?" on":""}" data-lgdd="sort" aria-haspopup="true" aria-expanded="${bLgDD==="sort"}"><span>Sort:</span> <b>${sN}</b> <i aria-hidden="true">▾</i></button>${bLgDD==="sort"?`<div class="blg-dd-m" role="menu">${BLGSORTS.map(([k,n])=>`<button type="button" role="menuitemradio" aria-checked="${bLgSortBy===k}" data-lgsort="${k}">${chk(bLgSortBy===k)}${n}${k===""?' <small>(natural order)</small>':""}</button>`).join("")}</div>`:""}</div>`;
  const names=`<div class="blg-dd${bLgDD==="nick"?" open":""}"><button type="button" class="blg-dd-b${nk?" on":""}" data-lgdd="nick" aria-haspopup="true" aria-expanded="${bLgDD==="nick"}"><span>Names:</span> <b>${nk?"Nickname":"Real"}</b> <i aria-hidden="true">▾</i></button>${bLgDD==="nick"?`<div class="blg-dd-m" role="menu"><button type="button" role="menuitemradio" aria-checked="${!nk}" data-lgnick="0">${chk(!nk)}Real name</button><button type="button" role="menuitemradio" aria-checked="${nk}" data-lgnick="1">${chk(nk)}Nickname</button></div>`:""}</div>`;
  return `<div class="blg-sort blg-ddrow">${sort}${names}<button type="button" class="blg-hidb" data-lghidp aria-pressed="${bLgHidOpen}">Hide${bLgHid().length?` (${bLgHid().length})`:""}…</button></div>`};
window.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-lgdd]");
  if(t){e.preventDefault();e.stopImmediatePropagation();bLgDD=bLgDD===t.dataset.lgdd?null:t.dataset.lgdd;bLgRe();return}
},true);
/* close on press: a pick closes it (the option's own handler then redraws), a press anywhere else just takes the menu away */
window.addEventListener("pointerdown",e=>{if(!bLgDD)return;const t=e.target;if(t.closest&&t.closest("[data-lgdd]"))return;bLgDD=null;
  if(!(t.closest&&t.closest(".blg-dd-m"))){document.querySelectorAll("#bLedger .blg-dd-m").forEach(m=>m.remove());document.querySelectorAll("#bLedger .blg-dd.open").forEach(d=>{d.classList.remove("open");const b=d.querySelector("[data-lgdd]");if(b)b.setAttribute("aria-expanded","false")})}},true);
window.addEventListener("keydown",e=>{if(e.key==="Escape"&&bLgDD){bLgDD=null;bLgRe()}});
/* v1893: Transaction items fill new transactions in by themselves.
   Each saved item has match words taken from its real name (store numbers dropped: "STARBUCKS STORE 0412" -> "starbucks
   store"). A transaction whose real name has those words gets the item's nickname, category, linked item and type -
   only where it's still empty; the bank's amount, date and in/out always stay. It happens on import and while typing a
   new one. Filled-in transactions carry a small "auto" mark until you change them yourself. Saving an item offers once to
   fill in past transactions like it. */
const BTXGEN=new Set("the a an of and pos debit credit purchase payment pmt card visa mc mastercard ach online web www com inc llc co corp sq tst dd paypal venmo zelle cash app from to transfer xfer recurring autopay bill store shop deposit direct dep check checkout order id ref trans transaction mobile".split(" "));
function bTxMatchOf(name){const W=bLgFNorm(name).split(" ").filter(w=>w&&!/\d/.test(w)&&w.length>1);return W.find(w=>!BTXGEN.has(w))||W[0]||""}
function bTxItemMatch(x){if(x.match==null)x.match=bTxMatchOf(x.name);return x.match}
function bTxFind(name){const h=" "+bLgFNorm(name)+" ",h2=h.replace(/ /g,"");let best=null;bTxItems().forEach(x=>{const m=bTxItemMatch(x).trim();if(!m)return;if(h.includes(" "+m+" ")||h2.includes(m.replace(/ /g,""))){if(!best||m.length>bTxItemMatch(best).length)best=x}});return best}
function bTxFill(t,x){let did=false;if(!t.nick&&x.nick){t.nick=x.nick;did=true}if(!t.cat&&x.cat){t.cat=x.cat;t.item=x.item||"";did=true}if(!t.merchant&&x.merchant){t.merchant=x.merchant}if(x.ty&&!t.ty)t.ty=x.ty;if(did)t.auto=x.id;return did}
function bTxAutoAll(list){let n=0;list.forEach(t=>{const x=bTxFind(t.name);if(x&&bTxFill(t,x))n++});return n}
/* import: after the rules run */
{const _push=Array.prototype.push;}

/* typing a new transaction: fill in as soon as the real name matches */
document.addEventListener("input",e=>{if(e.target.id!=="lgN"||!bLgForm||bLgForm.id)return;const x=bTxFind(e.target.value);const old=document.getElementById("lgAutoHint");
  if(!x){if(old&&!bLgForm.__autoKeep)old.remove();return}if(bLgForm.auto===x.id)return;const nk=document.getElementById("lgNk"),cs=document.getElementById("lgC");let did=false;
  if(nk&&!nk.value&&x.nick){nk.value=x.nick;did=true}if(cs&&!cs.value&&x.cat&&[...cs.options].some(o=>o.value===x.cat)){cs.value=x.cat;did=true;try{cs.dispatchEvent(new Event("change",{bubbles:true}))}catch(_){}if(x.item){bLgForm.item=x.item;const sl=document.querySelector("#bLgForm .blg-itslot");if(sl)sl.innerHTML=bLgItemTag(bLgForm)}}
  if(!did)return;bLgForm.auto=x.id;window.__lgAutoLast={id:x.id};const hint=`<div class="blg-autohint" id="lgAutoHint">✓ Filled in from your saved <b>${esc(x.nick||x.name)}</b></div>`;const fm=document.getElementById("bLgForm");if(old)old.remove();
  const row=fm&&fm.querySelector(".blg-tis-row");if(row){const hh=row.querySelector(".blg-tis-h");hh?hh.insertAdjacentHTML("beforebegin",hint):row.insertAdjacentHTML("afterbegin",hint)}else if(fm)fm.insertAdjacentHTML("afterbegin",hint);
  const n=document.getElementById("lgN");if(n&&document.activeElement!==n){n.focus({preventScroll:true})}});
{const _f=bLgFormHTML;bLgFormHTML=function(){let h=_f.apply(this,arguments);const f=bLgForm||{};
  if(!f.id&&f.auto){const x=bTxItems().find(y=>y.id===f.auto);if(x){const hint=`<div class="blg-autohint" id="lgAutoHint">✓ Filled in from your saved <b>${esc(x.nick||x.name)}</b></div>`;if(h.includes('<div class="blg-tis-row">'))h=h.replace(/(<div class="blg-tis-row">[\s\S]*?)(<\/div>)/,(m,a,b)=>a.replace(/(<span class="blg-tis-h">)/,hint+"$1")+b);else h=h.replace(/(<form class="blg-r blg-edit" id="bLgForm"[^>]*>)/,"$1"+hint)}}
  const ex=f.id||f.name?bTxItemOf(f):null;if(ex){const k=h.lastIndexOf("</form>");if(k>=0)h=h.slice(0,k)+`<label class="blg-tim">Fills in transactions named <input data-lgtimatch="${ex.id}" value="${esc(bTxItemMatch(ex))}" autocomplete="off" spellcheck="false"></label>`+h.slice(k)}
  return h}}
document.addEventListener("input",e=>{const i=e.target.closest&&e.target.closest("[data-lgtimatch]");if(!i)return;const x=bTxItems().find(y=>y.id===i.dataset.lgtimatch);if(x){x.match=bLgFNorm(i.value);save()}});
/* manual add keeps the auto mark; editing an auto-filled one by hand drops it */
{const P=Array.prototype.push;}
window.addEventListener("submit",e=>{if(!e.target||e.target.id!=="bLgForm")return;const A=window.__lgAutoLast;if(!A)return;const before=LG().length;setTimeout(()=>{if(LG().length>before){const t=LG()[LG().length-1];const x=bTxItems().find(y=>y.id===A.id);if(x&&t.cat===x.cat&&bTxFind(t.name)===x){t.auto=x.id;save();bLgRe()}}window.__lgAutoLast=null},40)},true);
/* "auto" mark on rows (drawn after any redraw of the list) */
function bTxDecorate(){if(!(data.txAutoV>=1)&&document.getElementById("bLedger"))setTimeout(bTxBackfill,0);document.querySelectorAll("#bLedger [data-lged]").forEach(el=>{const t=LG().find(t=>t.id===el.dataset.lged);if(!t||!t.auto)return;{const x=bTxItems().find(y=>y.id===t.auto);if(!x||t.cat!==x.cat||(x.nick&&t.nick!==x.nick)){delete t.auto;return}}if(el.querySelector(".blg-auto"))return;const sub=el.querySelector(".blg-sub");const c=sub&&sub.firstElementChild;const tag=`<span class="blg-auto" title="Filled in from your Transaction items">auto</span>`;if(c)c.insertAdjacentHTML("afterend",tag);else el.insertAdjacentHTML("beforeend",tag)});bTxOfferDraw()}
{let q=0;new MutationObserver(()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;try{bTxDecorate()}catch(_){}})}).observe(document.documentElement,{childList:true,subtree:true})}
/* offer to fill in past transactions after saving an item */
let bTxOffer=null;
function bTxPast(x){const m=bTxItemMatch(x);if(!m)return [];return LG().filter(t=>!t.cat&&bTxFind(t.name)===x)}
window.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-lgtisave]");if(!t)return;const nm=(document.getElementById("lgN")||{}).value||"";setTimeout(()=>{const x=bTxItemOf({name:nm});if(!x)return;const L=bTxPast(x);bTxOffer=L.length?{id:x.id,n:L.length}:null;bTxOfferDraw()},80)},true);
function bTxOfferDraw(){const host=document.querySelector("#bLedger .blg-ddrow");const old=document.getElementById("bTxOffer");if(!bTxOffer||!host){if(old)old.remove();return}const x=bTxItems().find(y=>y.id===bTxOffer.id);const n=x?bTxPast(x).length:0;if(!x||!n){bTxOffer=null;if(old)old.remove();return}bTxOffer.n=n;if(old&&old.dataset.k===bTxOffer.id+"|"+n&&old.previousElementSibling===host)return;if(old)old.remove();
  host.insertAdjacentHTML("afterend",`<div class="blg-offer" id="bTxOffer" data-k="${bTxOffer.id}|${bTxOffer.n}"><span>Fill in <b>${bTxOffer.n}</b> past transaction${bTxOffer.n>1?"s":""} like <b>${esc(x.nick||x.name)}</b>?</span><button type="button" class="btn primary" data-lgtipast="1">Fill in</button><button type="button" class="btn" data-lgtipast="0">Not now</button></div>`)}
window.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-lgtipast]");if(!t||!bTxOffer)return;e.preventDefault();e.stopImmediatePropagation();const x=bTxItems().find(y=>y.id===bTxOffer.id);bTxOffer=null;
  if(t.dataset.lgtipast==="1"&&x){let n=0;bTxPast(x).forEach(tr=>{if(bTxFill(tr,x))n++});save();bLgRe();toast(`Filled in ${n} transaction${n===1?"":"s"}`)}else bLgRe()},true);
/* v1893: transactions added before this update - one pass: for each saved Transaction item, older transactions with the
   same real name (store numbers ignored) that are still uncategorized get filled in. Runs once per profile (data.txAutoV),
   only fills empty fields, and says how many it filled. */
function bTxSameName(a,b){const k=s=>bLgFNorm(s).split(" ").filter(w=>w&&!/\d/.test(w)).join(" ");const x=k(a);return !!x&&x===k(b)}
function bTxBackfill(){if(data.txAutoV>=1)return;const I=bTxItems();if(!Array.isArray(data.txns)){data.txAutoV=1;return}let n=0;
  if(I.length)LG().forEach(t=>{if(t.cat)return;const x=I.find(x=>bTxSameName(x.name,t.name));if(x&&bTxFill(t,x))n++});
  data.txAutoV=1;try{save()}catch(_){}if(n){try{bLgRe()}catch(_){}setTimeout(()=>toast(`Filled in ${n} earlier transaction${n===1?"":"s"} from your Transaction items`),800)}}
{const _w=bLgRe;bLgRe=function(){const r=_w.apply(this,arguments);try{if(!(data.txAutoV>=1)&&document.getElementById("bLedger"))setTimeout(bTxBackfill,0)}catch(_){}return r}}
window.addEventListener("load",()=>setTimeout(()=>{try{if(document.getElementById("bLedger"))bTxBackfill()}catch(_){}},2500));
/* v1894: Match button - fills in every uncategorized transaction whose real name matches a saved Transaction item. */
{const _i=bLgInner;bLgInner=function(){let h=_i.apply(this,arguments);if(LG().length&&h.indexOf("data-lgmatch")<0)h=h.replace(/(<button type="button" class="blg-plus blg-findb" data-lgfind[^>]*>[\s\S]*?<\/button>)/,'$1<button type="button" class="blg-plus blg-matchb" data-lgmatch aria-label="Match transactions to your Transaction items">✓ Match</button>');return h}}
window.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-lgmatch]");if(!t)return;e.preventDefault();e.stopImmediatePropagation();
  if(!bTxItems().length){toast("No Transaction items yet - open a transaction and tap the bookmark to save one");return}
  bTxMOpen()},true);
/* v1896: a selected transaction looks like a normal row - date/time left, full bold name with its coloured category chip
   under it, amount on the right - and stays editable in place (tap the name, chip, amount or date). Nickname, merchant,
   type and the bookmark / delete / close buttons sit in one slim line underneath. */
{const _f=bLgFormHTML;bLgFormHTML=function(){const h=_f.apply(this,arguments);const f=bLgForm||{};if(!f.id)return h;
  const T=document.createElement("template");T.innerHTML=h;const F=T.content.querySelector("#bLgForm");if(!F)return h;F.classList.add("blg-norm");
  const q=s=>F.querySelector(s);const t=q(".blg-t"),sm=q(".blg-t>small"),cs=q("#lgC"),slot=q(".blg-itslot"),nk=q("#lgNk"),m=q("#lgM"),ty=q(".blg-ty"),ex=q(".blg-ex"),a=q(".blg-a"),A=q("#lgA"),tim=q(".blg-tim");
  if(!t||!cs)return h;const sub=document.createElement("small");sub.className="blg-sub blg-nsub";const cw=document.createElement("span");cw.className="blg-cwrap";const o0=cs.options[cs.selectedIndex];const tag=document.createElement("span");tag.className="rf-src blg-ctag"+(cs.value?"":" none");tag.id="lgCtag";tag.textContent=cs.value?(o0?o0.textContent.trim():cs.value):"No category";if(cs.value)tag.style.setProperty("--cc",(cs.style.getPropertyValue("--c")||"").trim());cw.appendChild(tag);cw.appendChild(cs);sub.appendChild(cw);if(slot)sub.appendChild(slot);if(sm)sm.remove();t.appendChild(sub);
  const x=document.createElement("div");x.className="blg-xtra";[nk,m,ty,ex].forEach(el=>{if(el)x.appendChild(el)});F.insertBefore(x,q('button[type="submit"]')||null);if(tim)F.appendChild(tim);
  if(nk)nk.placeholder="Nickname";if(A)A.style.width=Math.max(2,(A.value||"").length)+"ch";return T.innerHTML}}
document.addEventListener("input",e=>{if(e.target&&e.target.id==="lgA"&&e.target.closest(".blg-norm"))e.target.style.width=Math.max(2,(e.target.value||"").length)+"ch"});
document.addEventListener("change",e=>{const c=e.target;if(!c||c.id!=="lgC"||!c.closest(".blg-norm"))return;const t=document.getElementById("lgCtag");if(!t)return;const o=c.options[c.selectedIndex];t.textContent=c.value?(o?o.textContent.trim():c.value):"No category";t.classList.toggle("none",!c.value);if(c.value)t.style.setProperty("--cc",bLgCol(c.value,bLgK((bLgForm||{}).kind)));else t.style.removeProperty("--cc")});
/* v1896b: the amount box is exactly as wide as its number, so "−$38.20" reads as one piece like on a normal row */
function bLgSizeAmt(){const A=document.querySelector("#bLgForm.blg-norm #lgA");if(!A)return;const cs=getComputedStyle(A);const c=bLgSizeAmt.c||(bLgSizeAmt.c=document.createElement("canvas").getContext("2d"));c.font=`${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;const w=Math.ceil(c.measureText(A.value||A.placeholder||"0").width)+2;A.style.setProperty("width",w+"px","important")}
{let q=0;new MutationObserver(()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;try{bLgSizeAmt()}catch(_){}})}).observe(document.documentElement,{childList:true,subtree:true})}
document.addEventListener("input",e=>{if(e.target&&e.target.id==="lgA")bLgSizeAmt()});
/* v1896c: tapping a transaction only selects it - it stays exactly as it looks, with a small set of buttons on the right:
   Edit, bookmark, delete, close. Edit makes the row editable in place: name and amount typeable, the chip picks the
   category, and nickname / merchant / type appear in the row's own second line beside the chip. */
const BLGPEN=`<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>`;
{const _f=bLgFormHTML;bLgFormHTML=function(){const h=_f.apply(this,arguments);const f=bLgForm||{};if(!f.id)return h;
  const T=document.createElement("template");T.innerHTML=h;const F=T.content.querySelector("#bLgForm.blg-norm");if(!F)return h;const q=s=>F.querySelector(s);
  const sub=q(".blg-nsub"),x=q(".blg-xtra"),nk=q("#lgNk"),m=q("#lgM"),ty=q(".blg-ty"),ex=q(".blg-ex");
  if(sub){[nk,m].forEach(el=>{if(el)sub.appendChild(el)})}
  if(x&&ex){x.innerHTML="";if(!f.__ed)x.insertAdjacentHTML("beforeend",`<button type="button" class="blg-ic blg-editb" data-lgeditbtn aria-label="Edit">${BLGPEN}</button>`);else if(ty)x.appendChild(ty);x.appendChild(ex)}
  if(!f.__ed){F.classList.add("blg-view");["#lgN","#lgA","#lgNk","#lgM"].forEach(s=>{const e=q(s);if(e){e.setAttribute("readonly","");e.setAttribute("tabindex","-1")}});const c=q("#lgC");if(c)c.setAttribute("disabled","")}
  else F.classList.add("blg-editing");
  return T.innerHTML}}
window.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-lgeditbtn]");if(!t||!bLgForm)return;e.preventDefault();e.stopImmediatePropagation();bLgForm.__ed=1;window.__lgSub=Date.now();window.__lgSnap=JSON.parse(JSON.stringify(LG().find(t=>t.id===bLgForm.id)||{}));
  setTimeout(()=>{bLgRe();setTimeout(()=>{const n=document.getElementById("lgN");if(n){try{n.focus({preventScroll:true});const L=n.value.length;n.setSelectionRange(L,L)}catch(_){}}},40)},0)},true);
/* v1897: with Names: Nickname on, a selected transaction showed its real name in the name spot (looked like the nickname
   was undone). Now the selected row shows the same name as the list, and in Edit the nickname takes the top spot with the
   real name in the second line. */
{const _f=bLgFormHTML;bLgFormHTML=function(){const h=_f.apply(this,arguments);const f=bLgForm||{};if(!f.id||!bLgNickOn())return h;
  const T=document.createElement("template");T.innerHTML=h;const F=T.content.querySelector("#bLgForm.blg-norm");if(!F)return h;
  const N=F.querySelector("#lgN"),K=F.querySelector("#lgNk"),t=F.querySelector(".blg-t"),sub=F.querySelector(".blg-nsub");if(!N||!K||!t||!sub)return h;
  const nick=(K.getAttribute("value")||"").trim();if(!nick&&!f.__ed)return h;
  F.classList.add("blg-nkmode");t.insertBefore(K,t.firstChild);sub.appendChild(N);K.setAttribute("placeholder","Nickname");N.setAttribute("placeholder","Real name");return T.innerHTML}}
/* v1898: link a transaction to a specific Transaction item (or None) - for items that share a name, like two "LANDS".
   Edit -> 🔗 button in the bar -> pick the item (nickname, real name and category shown so look-alikes can be told apart).
   The pick fills in the item's nickname, category and linked item, and is kept: Match, imports and auto-fill never
   change a transaction you linked yourself (t.tix = item id, or "none"). */
{const _fill=bTxFill;bTxFill=function(t,x){if(t&&t.tix)return false;return _fill.apply(this,arguments)}}
let bLgTiMenu=false;
function bLgTiOf(f){const t=f&&f.id?LG().find(t=>t.id===f.id):null;const id=f&&f.tix!==undefined?f.tix:t&&t.tix;if(id==="none")return {none:true};const x=bTxItems().find(y=>y.id===(id||(t&&t.auto)));return x?{x,manual:!!id}:null}
{const _f=bLgFormHTML;bLgFormHTML=function(){const h=_f.apply(this,arguments);const f=bLgForm||{};if(!f.id||!f.__ed)return h;
  const T=document.createElement("template");T.innerHTML=h;const F=T.content.querySelector("#bLgForm.blg-norm");if(!F)return h;const x=F.querySelector(".blg-xtra");if(!x)return h;
  const L=bLgTiOf(f);const lab=L&&L.x?esc(L.x.nick||L.x.name):L&&L.none?"None":"Link item";
  let menu="";if(bLgTiMenu){const I=bTxItems();const cur=L&&L.x?L.x.id:L&&L.none?"none":"";
    menu=`<div class="blg-timenu" role="menu"><div class="blg-timenu-h">Link to a Transaction item</div>${I.length?I.map(it=>{const c=it.cat?bLgCol(it.cat,bLgK(it.kind)):"";return `<button type="button" role="menuitemradio" aria-checked="${cur===it.id}" data-lgtipick="${it.id}"><span class="ck">${cur===it.id?"✓":""}</span><span class="tx"><b>${esc(it.nick||it.name)}</b><small>${esc(it.name)}</small></span>${it.cat?`<span class="rf-src blg-ctag" style="--cc:${c}">${esc(it.cat)}</span>`:""}</button>`}).join(""):`<div class="blg-timenu-e">No Transaction items yet - tap the bookmark on a transaction to save one.</div>`}<button type="button" role="menuitemradio" aria-checked="${cur==="none"}" data-lgtipick="none"><span class="ck">${cur==="none"?"✓":""}</span><span class="tx"><b>None</b><small>Not a Transaction item - leave it out of Match</small></span></button></div>`}
  if(bLgTiMenu){const tm=F.querySelector(".blg-tim");if(tm)tm.remove()}
  x.insertAdjacentHTML("afterbegin",`<button type="button" class="blg-tilink${L&&L.manual?" on":""}" data-lgtilink aria-haspopup="true" aria-expanded="${bLgTiMenu}" title="Transaction item">🔗 ${lab}</button>${menu}`);
  return T.innerHTML}}
window.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-lgtilink],[data-lgtipick]");if(!t||!bLgForm)return;e.preventDefault();e.stopImmediatePropagation();window.__lgSub=Date.now();
  if(t.hasAttribute("data-lgtilink")){bLgRead();bLgTiMenu=!bLgTiMenu;setTimeout(bLgRe,0);return}
  const id=t.dataset.lgtipick;bLgRead();const f=bLgForm;const tr=LG().find(x=>x.id===f.id);bLgTiMenu=false;if(!tr){setTimeout(bLgRe,0);return}
  if(f.__ed){if(id==="none"){f.tix="none";toast("None - tap ✓ to save")}else{const it=bTxItems().find(y=>y.id===id);if(it){f.tix=id;if(it.nick)f.nick=it.nick;if(it.cat){f.cat=it.cat;f.item=it.item||""}if(it.merchant)f.merchant=it.merchant;if(it.ty)f.ty=it.ty;toast(`${it.nick||it.name} - tap ✓ to save`)}}setTimeout(bLgRe,0);return}
  if(id==="none"){tr.tix="none";delete tr.auto;toast("Not linked - Match will leave this one alone")}
  else{const it=bTxItems().find(y=>y.id===id);if(it){tr.tix=id;delete tr.auto;const v={};if(it.nick)v.nick=it.nick;if(it.cat){v.cat=it.cat;v.item=it.item||""}if(it.merchant)v.merchant=it.merchant;if(it.ty)v.ty=it.ty;Object.assign(tr,v);Object.assign(f,v);toast(`Linked to ${it.nick||it.name}`)}}
  try{save()}catch(_){}setTimeout(bLgRe,0)},true);
window.addEventListener("pointerdown",e=>{if(!bLgTiMenu)return;if(e.target.closest&&e.target.closest(".blg-timenu,[data-lgtilink]"))return;bLgTiMenu=false;document.querySelectorAll(".blg-timenu").forEach(m=>m.remove())},true);

/* v1900: editing a transaction is confirmed. ✓ saves (Enter too). ✕ cancels and throws the changes away. Tapping anywhere
   else while editing: if you changed something, "Save your changes?" (Save / Discard / Keep editing); if you didn't,
   it just closes. Nothing is saved as you type while editing. */
function bTxRestore(){const S=window.__lgSnap;if(!S||!S.id)return;const t=LG().find(x=>x.id===S.id);if(!t)return;Object.keys(t).forEach(k=>{if(!(k in S))delete t[k]});Object.assign(t,JSON.parse(JSON.stringify(S)))}
{const _a=bLgAutoSave;bLgAutoSave=function(){if(bLgForm&&bLgForm.__ed&&!window.__lgCommit){bTxRestore();return}return _a.apply(this,arguments)}}
function bLgDirty(){const f=bLgForm;if(!f||!f.__ed)return false;bLgRead();const S=window.__lgSnap||{};const n=v=>String(v==null?"":v).trim();
  if(Math.round((parseFloat(f.amt)||0)*100)!==Math.round((parseFloat(S.amt)||0)*100))return true;
  if(["name","nick","date","time","merchant","cat","item","kind","ty"].some(k=>n(f[k])!==n(S[k])))return true;
  if(f.tix!==undefined&&f.tix!==S.tix)return true;return false}
function bLgCommit(){const f=bLgForm;if(!f||!f.id)return;bLgRead();window.__lgCommit=1;try{bLgAutoSave()}finally{window.__lgCommit=0}
  const t=LG().find(x=>x.id===f.id);if(t&&f.tix!==undefined){t.tix=f.tix;delete t.auto}try{save()}catch(_){}bLgConfirmClose();bLgForm=null;window.__lgSnap=null;window.__lgSub=Date.now();setTimeout(bLgRe,0);toast("Saved")}
function bLgDiscard(){bLgConfirmClose();bTxRestore();try{save()}catch(_){}bLgForm=null;window.__lgSnap=null;window.__lgSub=Date.now();setTimeout(bLgRe,0)}
function bLgConfirmClose(){const c=document.getElementById("lgConfirm");if(c)c.remove()}
function bLgConfirm(){if(document.getElementById("lgConfirm"))return;document.body.insertAdjacentHTML("beforeend",`<div id="lgConfirm" class="lgc-wrap" role="dialog" aria-modal="true" aria-label="Save your changes?"><div class="lgc"><b>Save your changes?</b><p>You edited this transaction.</p><div class="lgc-b"><button type="button" class="btn primary" data-lgcf="save">Save</button><button type="button" class="btn" data-lgcf="discard">Discard</button><button type="button" class="btn" data-lgcf="keep">Keep editing</button></div></div></div>`)}
/* ✓ button in the bar while editing */
{const _f=bLgFormHTML;bLgFormHTML=function(){const h=_f.apply(this,arguments);const f=bLgForm||{};if(!f.id||!f.__ed)return h;return h.replace('<span class="blg-ex">','<span class="blg-ex"><button type="button" class="blg-ic blg-okb" data-lgok aria-label="Save changes" title="Save">✓</button>')}}
let bLgEatClick=0;
window.addEventListener("click",e=>{if(bLgEatClick&&Date.now()-bLgEatClick<700&&!(e.target.closest&&e.target.closest("#lgConfirm"))){e.preventDefault();e.stopImmediatePropagation();bLgEatClick=0;return}
  const ok=e.target.closest&&e.target.closest("[data-lgok]");if(ok&&bLgForm&&bLgForm.__ed){e.preventDefault();e.stopImmediatePropagation();bLgCommit();return}
  const cf=e.target.closest&&e.target.closest("[data-lgcf]");if(cf){e.preventDefault();e.stopImmediatePropagation();const k=cf.dataset.lgcf;if(k==="save")bLgCommit();else if(k==="discard")bLgDiscard();else{bLgConfirmClose();window.__lgSub=Date.now();setTimeout(()=>{const n=document.getElementById("lgN");if(n)try{n.focus({preventScroll:true})}catch(_){}},30)}}},true);
/* tapping anywhere outside the row while editing */
window.addEventListener("pointerdown",e=>{const f=bLgForm;if(!f||!f.__ed)return;const t=e.target;if(t.closest&&(t.closest("#bLgForm")||t.closest("#lgConfirm")))return;
  if(bLgDirty()){e.preventDefault();e.stopImmediatePropagation();bLgEatClick=Date.now();window.__lgSub=Date.now();bLgConfirm()}
  else{bTxRestore();bLgForm=null;window.__lgSnap=null;window.__lgSub=Date.now();setTimeout(bLgRe,0)}},true);
/* Enter = save; the "focus left the row" auto-submit asks first */
window.addEventListener("submit",e=>{const F=e.target;if(!F||F.id!=="bLgForm"||!bLgForm||!bLgForm.__ed)return;e.preventDefault();e.stopImmediatePropagation();
  /* v1905: only Enter (focus still in the row) saves. Focus leaving the row - e.g. the phone's own category or date picker opening/closing - is not "tapping away"; real taps outside are handled by the pointerdown check. */
  if(document.getElementById("lgConfirm"))return;if(F.contains(document.activeElement))bLgCommit()},true);
window.addEventListener("keydown",e=>{if(e.key==="Escape"&&document.getElementById("lgConfirm")){e.preventDefault();e.stopImmediatePropagation();bLgConfirmClose()}},true);
/* v1903: the month bar runs edge to edge across the Transactions panel (no side inset) */
function bLgMoBleed(){const P=document.getElementById("bLedger"),T=P&&P.querySelector(".blg-mo>.blg-tabs");if(!T)return;const pr=P.getBoundingClientRect(),cs=getComputedStyle(P);const bl=parseFloat(cs.borderLeftWidth)||0,br=parseFloat(cs.borderRightWidth)||0;
  T.style.removeProperty("margin-left");T.style.removeProperty("margin-right");T.style.removeProperty("width");const tr=T.getBoundingClientRect();const L=tr.left-(pr.left+bl),R=(pr.right-br)-tr.right;if(L<1&&R<1)return;
  T.style.setProperty("margin-left",-L+"px","important");T.style.setProperty("margin-right",-R+"px","important");T.style.setProperty("width",`calc(100% + ${L+R}px)`,"important");T.classList.add("bleed")}
{let q=0;new MutationObserver(()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;try{bLgMoBleed()}catch(_){}})}).observe(document.documentElement,{childList:true,subtree:true});window.addEventListener("resize",()=>{try{bLgMoBleed()}catch(_){}})}
/* v1906: tapping a transaction opens it in a window (nothing changes inside the list). Real name, nickname, amount with
   Expense / Income / Doesn't count, date & time, category, linked item, merchant, type and Transaction item - plus
   bookmark (save as Transaction item) and delete. Save saves, Cancel / ✕ closes without saving, tapping outside with
   changes asks first, Enter saves. */
let bTxW=null;
function bTxWOpen(id){const t=LG().find(x=>x.id===id);if(!t)return;bTxW={id,snap:JSON.parse(JSON.stringify(t)),v:{name:t.name||"",nick:t.nick||"",amt:t.amt!=null?(+t.amt).toFixed(2):"",kind:t.kind||"exp",date:t.date||today(),time:t.time||"",cat:t.cat||"",item:t.item||"",merchant:t.merchant||"",note:t.note||"",ty:t.ty||"",tix:t.tix!==undefined?t.tix:"",extra:!!t.extra},ask:false,del:false};bLgForm=null;bTxWDraw()}
function bTxWRead(){const W=bTxW;if(!W)return;const g=id=>document.getElementById(id);const v=W.v;if(!g("txwN"))return;v.name=g("txwN").value;v.nick=g("txwNk").value;if(g("txwNt"))v.note=g("txwNt").value;v.amt=g("txwA").value;if(g("txwD")&&g("txwD").value)v.date=g("txwD").value;if(g("txwT"))v.time=g("txwT").value||"";v.cat=g("txwC").value;v.item=g("txwI")?g("txwI").value:"";v.merchant=g("txwM").value;v.ty=g("txwTy").value;v.tix=g("txwTi").value}
function bTxWDirty(){const W=bTxW;if(!W)return false;bTxWRead();const s=W.snap,v=W.v,n=x=>String(x==null?"":x).trim();
  if(Math.round((parseFloat(v.amt)||0)*100)!==Math.round((parseFloat(s.amt)||0)*100))return true;
  const ty=x=>{x=n(x);return x==="tx"?"":x};if(ty(v.ty)!==ty(s.ty))return true;return ["name","nick","kind","date","time","cat","item","merchant","note"].some(k=>n(v[k])!==n(s[k]))||n(v.tix)!==n(s.tix)}
function bTxWDraw(){let el=document.getElementById("bTxWin");const W=bTxW;if(!W){if(el)el.remove();document.documentElement.classList.remove("txw-open");return}
  const v=W.v,inc=v.kind==="inc"?true:v.kind==="nt"?"nt":false,C=bLgCats(inc),I=bLgItems(v.cat,inc),T=bTxItems(),col=v.cat?bLgCol(v.cat,inc===true):"";
  const opt=(val,lab,cur)=>`<option value="${esc(val)}"${String(val)===String(cur)?" selected":""}>${esc(lab)}</option>`;
  const kinds=[["exp","Expense","−"],["inc","Income","+"],["nt","Doesn't count",""]];
  const saved=!!bTxItemOf({name:v.name});
  const h=`<div class="txw-back" data-txwback></div><div class="txw" role="dialog" aria-modal="true" aria-label="Transaction">
   <div class="txw-h"><b>Transaction</b><button type="button" class="txw-x" data-txwcancel aria-label="Close">✕</button></div>
   ${(()=>{const it=v.tix&&v.tix!=="none"?T.find(x=>x.id===v.tix):null;if(!it){const k=bTxNorm(v.name),m=k?LG().filter(x=>x.id!==W.id&&bTxNorm(x.name)===k&&(!x.tix||x.tix==="none")).length:0;return m?`<div class="txw-linked">🔗 <span>Linked by real name · changing the nickname, category, item or type here also changes the other ${m} transaction${m===1?"":"s"} with this real name</span></div>`:""}const n=LG().filter(x=>x.tix===it.id).length;return `<div class="txw-linked">🔗 <span>Linked to <b>${esc(it.nick||it.name)}</b>${n>1?` · changing the nickname, category, item or type here also changes the other ${n-1} linked transaction${n===2?"":"s"}`:" · future transactions with this real name link here automatically"}</span></div>`})()}
   <form class="txw-f" id="txwF" autocomplete="off">
    <label class="txw-l">Real name<input id="txwN" value="${esc(v.name)}" placeholder="As the bank shows it" enterkeyhint="done"></label>
    <label class="txw-l">Nickname<input id="txwNk" value="${esc(v.nick)}" placeholder="Optional" enterkeyhint="done"></label>
    <label class="txw-l">Details<textarea id="txwNt" rows="1" maxlength="1000" placeholder="Optional">${esc(v.note)}</textarea></label>
    <div class="txw-l">Amount<div class="txw-amt"><div class="txw-seg">${kinds.map(([k,n])=>`<button type="button" data-txwk="${k}" class="${v.kind===k?"on "+k:""}">${n}</button>`).join("")}</div><span class="txw-cur ${v.kind}">${v.kind==="nt"?"":v.kind==="inc"?"+":"−"}$<input id="txwA" type="number" inputmode="decimal" step="0.01" min="0" value="${esc(v.amt)}" placeholder="0.00" enterkeyhint="done"></span></div></div>
    <div class="txw-row"><label class="txw-l">Date<input id="txwD" type="date" value="${esc(v.date||"")}"></label><label class="txw-l"><span class="txw-lt">Time <small class="txw-opt">optional</small></span><span class="txw-tw"><input id="txwT" type="time" value="${esc(v.time||"")}">${v.time?`<button type="button" class="txw-tclr" data-txwtclr aria-label="Clear time">✕</button>`:""}</span></label></div>
    <div class="txw-row"><label class="txw-l">Category<select id="txwC" style="--c:${col||"transparent"}"${col?' class="has"':""}>${opt("","No category",v.cat)}${C.map(c=>opt(c.n,c.n,v.cat)).join("")}</select></label>
     ${I.length?`<label class="txw-l">Item<select id="txwI">${opt("","None",v.item)}${I.map(i=>opt(i.id,i.name,v.item)).join("")}</select></label>`:""}</div>${I.length?`<div class="txw-l txw-ex"><span>Counts as</span><span class="txw-seg"><button type="button" data-txwex="0" aria-pressed="${!v.extra}">Regular</button><button type="button" data-txwex="1" aria-pressed="${!!v.extra}">Extra</button></span><small>Extra = linked to the item, but not toward its goal</small></div>`:""}
    <div class="txw-row"><label class="txw-l">Merchant<input id="txwM" value="${esc(v.merchant)}" placeholder="${esc(bLgMerch({cat:v.cat,item:v.item,tix:v.tix})||"Optional")}" enterkeyhint="done"></label>
     <label class="txw-l">Type<select id="txwTy">${BLGTY.map(([k,n])=>opt(k,n,v.ty||"tx")).join("")}</select></label></div>${(()=>{const bk=v.bank||((LG().find(x=>x.id===(W.id||v.id))||{}).bank)||"";return bk?`<div class="txw-bank"><span class="txw-l">Bank</span><b>${esc(bk)}</b></div>`:""})()}
    <div class="txw-l">Transaction item<input type="hidden" id="txwTi" value="${esc(v.tix)}"><div class="txw-tbl" role="listbox" aria-label="Transaction item">
     <div class="txw-tr txw-th"><span></span><span>Real name</span><span>Nickname</span><span>Category</span><span></span></div>
     ${(()=>{const t=LG().find(x=>x.id===W.id);const a=t&&t.auto&&T.find(x=>x.id===t.auto);const row=(val,nk,rn,cat,cc,extra,off)=>{const isIt=val&&val!=="none";if(isIt&&W.tdel===val)return `<div class="txw-tr txw-tdel"><span></span><span class="txw-tdq">Delete <b>${nk!=="-"?nk:rn}</b> from Transaction items?</span><span class="txw-tdb"><button type="button" class="btn danger" data-txwtidok="${esc(val)}">Delete</button><button type="button" class="btn" data-txwtidno>Keep</button></span></div>`;return `<div role="option" tabindex="0" aria-selected="${String(v.tix)===String(val)}" aria-disabled="${!!off}" class="txw-tr${String(v.tix)===String(val)?" on":""}${off?" off":""}${extra||""}" data-txwti="${esc(val)}"><span class="ck">${String(v.tix)===String(val)?"✓":""}</span><span class="rn">${rn}</span><span class="nk">${nk}</span><span>${cat?`<i class="rf-src blg-ctag" style="--cc:${cc}">${esc(cat)}</i>`:""}</span><span>${isIt?`<button type="button" class="txw-tdx" data-txwtidel="${esc(val)}" aria-label="Delete this Transaction item">${BLGTR}</button>`:""}</span></div>`};
      return row("",a?esc(a.nick||"-"):"",a?esc(a.name)+" <small>(matched)</small>":"Not linked - Match decides","","", " muted")+T.map(x=>row(x.id,esc(x.nick||"-"),esc(x.name),x.cat||"",x.cat?bLgCol(x.cat,bLgK(x.kind)):"","",!bTxWCan(x,v))).join("")+row("none","","None - leave out of Match","","", " muted")})()}
    </div>${T.length?`<small class="txw-note">You can link an item only when this transaction\u2019s real name or nickname is the same as the item\u2019s. The others are greyed out.</small>`:`<small class="txw-empty">No Transaction items yet - tap the bookmark below to save this one.</small>`}</div>
    <button type="submit" hidden></button>
   </form>
   <div class="txw-foot"><div class="txw-left"><button type="button" class="txw-ic del" data-txwdel aria-label="Delete">${BLGTR}</button><button type="button" class="txw-ic${saved?" on":""}" data-txwbm aria-label="${saved?"Saved as Transaction item - tap to update":"Save as Transaction item"}">${BLGBM}</button><button type="button" class="txw-mt" data-txwmatch aria-label="Find transactions with the same real name">✓ Match</button></div>
    <div class="txw-right"><button type="button" class="btn" data-txwcancel>Cancel</button><button type="button" class="btn primary" data-txwsave>Save</button></div></div>
   ${W.ask?`<div class="txw-ask"><div><b>Save your changes?</b><p>You edited this transaction.</p><div class="txw-askb"><button type="button" class="btn primary" data-txwask="save">Save</button><button type="button" class="btn" data-txwask="discard">Discard</button><button type="button" class="btn" data-txwask="keep">Keep editing</button></div></div></div>`:""}
   ${W.del?`<div class="txw-ask"><div><b>Delete this transaction?</b><p>${esc(v.nick||v.name)} · ${bMoney(+v.amt||0)}</p><div class="txw-askb"><button type="button" class="btn danger" data-txwdelok>Delete</button><button type="button" class="btn" data-txwdelno>Keep it</button></div></div></div>`:""}
  </div>`;
  if(!el){el=document.createElement("div");el.id="bTxWin";document.body.appendChild(el)}const fe=document.activeElement&&document.activeElement.id,ss=fe&&document.activeElement.selectionStart;el.innerHTML=h;document.documentElement.classList.add("txw-open");
  if(fe&&/^txw/.test(fe)){const n=document.getElementById(fe);if(n){try{n.focus({preventScroll:true});if(ss!=null&&n.setSelectionRange)n.setSelectionRange(ss,ss)}catch(_){}}}}
function bTxWSave(){const W=bTxW;if(!W)return;bTxWRead();const v=W.v,t=LG().find(x=>x.id===W.id);if(!t){bTxW=null;bTxWDraw();return}
  const a=parseFloat(v.amt);if(!(a>0)){toast("Add an amount");return}
  /* v2005: a payment far bigger than its item's goal - ask Regular or Extra once */
  if(!W.askedX&&!v.extra&&!W.snap.xok&&v.cat&&v.item){const it=B().items.find(i=>String(i.id)===String(v.item));let g=0;try{g=it?(+bActPlan(it)||0):0;const q=it&&bWinInfo(it);if(q)g=Math.max(g,q.total)}catch(_){}if(g>0&&a>g*2){const f=document.querySelector("#bTxWin .txw-foot");if(f&&!document.querySelector("#bTxWin .txw-askx")){const d=document.createElement("div");d.className="txw-askx";d.innerHTML=`<span><b>${bMoney(a)}</b> is much more than this item's goal of ${bMoney(g)}. Is it a regular payment or an extra?</span><div><button type="button" class="btn" data-txwaskx="0">Regular</button><button type="button" class="btn primary" data-txwaskx="1">Extra</button></div>`;f.parentNode.insertBefore(d,f)}return}}
  Object.assign(t,{name:v.name.trim(),nick:v.nick.trim(),amt:Math.round(a*100)/100,kind:v.kind,date:v.date,time:v.time,cat:v.cat,item:v.cat?v.item:"",merchant:v.merchant.trim(),ty:v.ty==="tx"&&!W.snap.ty?"":v.ty});if(v.extra&&t.item)t.extra=true;else delete t.extra;const nt=(v.note||"").trim();if(nt)t.note=nt;else delete t.note;/* v2138: details belong to this one transaction, never copied to the linked ones */
  if(v.tix!==""){t.tix=v.tix;delete t.auto}else if(W.snap.tix!==undefined&&W.snap.tix!==""){delete t.tix}
  /* v1919: linked transactions move together - nickname / category / item / type changes go to the Transaction item and every transaction linked to it */
  let n=0;const it0=t.tix&&t.tix!=="none"?bTxItems().find(x=>x.id===t.tix):null;
  /* v1924: no Transaction item? Linked = the other transactions with the same real name (not linked to some other item) */
  const kN=bTxNorm(t.name),grp=it0?null:LG().filter(x=>x!==t&&kN&&bTxNorm(x.name)===kN&&(!x.tix||x.tix==="none"||x.tix===t.tix));
  const it=it0||(grp&&grp.length?{id:"__same",__grp:grp}:null);
  if(it){const S=W.snap||{},ch={};if(t.nick!==(S.nick||"")||t.tix!==S.tix)ch.nick=t.nick;if(t.cat!==(S.cat||"")||t.tix!==S.tix){ch.cat=t.cat;ch.item=t.item}else if(t.item!==(S.item||""))ch.item=t.item;if((t.kind||"exp")!==(S.kind||"exp")||t.tix!==S.tix)ch.kind=t.kind;
    if(Object.keys(ch).length){if(!it.__grp){if("nick" in ch&&ch.nick)it.nick=ch.nick;if("cat" in ch)it.cat=ch.cat;if("item" in ch)it.item=ch.item;if("kind" in ch)it.kind=ch.kind}
      LG().forEach(x=>{if(x===t||(it.__grp?!it.__grp.includes(x):x.tix!==it.id))return;let c=0;for(const k in ch){if(k==="nick"&&!ch.nick)continue;if((x[k]||"")!==(ch[k]||"")){x[k]=ch[k];c=1}}if(c){delete x.auto;n++}})}}
  try{save()}catch(_){}bTxW=null;bTxWDraw();try{bLgRe()}catch(_){}try{render()}catch(_){}/* v2005: the Income & expenses Actuals update right away */toast(n?`Saved · ${n} linked transaction${n===1?"":"s"} updated too`:"Saved")}
function bTxWClose(){bTxW=null;bTxWDraw()}
/* open on tapping a row (before the list's own handler) */
window.addEventListener("click",e=>{const r=e.target.closest&&e.target.closest("#bLedger [data-lged]");if(!r)return;if(e.target.closest("[data-lgsw],.blg-sw-act"))return;e.preventDefault();e.stopImmediatePropagation();bTxWOpen(r.dataset.lged)},true);
window.addEventListener("click",e=>{if(!bTxW)return;const t=e.target.closest&&e.target.closest("[data-txwback],[data-txwcancel],[data-txwsave],[data-txwk],[data-txwask],[data-txwdel],[data-txwdelok],[data-txwdelno],[data-txwbm]");if(!t)return;e.preventDefault();e.stopImmediatePropagation();const d=t.dataset,W=bTxW;
  if(d.txwback!=null){if(W.ask||W.del)return;if(bTxWDirty()){W.ask=true;bTxWDraw()}else bTxWClose();return}
  if(d.txwcancel!=null){bTxWClose();return}
  if(d.txwsave!=null){bTxWSave();return}
  if(d.txwk){bTxWRead();W.v.kind=d.txwk;const inc=d.txwk==="inc"?true:d.txwk==="nt"?"nt":false;if(W.v.cat&&!bLgCats(inc).some(c=>c.n===W.v.cat)){W.v.cat="";W.v.item=""}bTxWDraw();return}
  if(d.txwask){if(d.txwask==="save")bTxWSave();else if(d.txwask==="discard")bTxWClose();else{W.ask=false;bTxWDraw()}return}
  if(d.txwdel!=null){bTxWRead();W.del=true;bTxWDraw();return}
  if(d.txwdelno!=null){W.del=false;bTxWDraw();return}
  if(d.txwdelok!=null){const i=LG().findIndex(x=>x.id===W.id);if(i>=0){LG().splice(i,1);try{save()}catch(_){}}bTxWClose();try{bLgRe()}catch(_){}toast("Deleted");return}
  if(d.txwbm!=null){bTxWRead();const v=W.v;const name=v.name.trim();if(!name){toast("Give it a real name first");return}const it={name,nick:v.nick.trim(),merchant:v.merchant.trim(),cat:v.cat,item:v.item,kind:v.kind,ty:v.ty==="tx"?"":v.ty,amt:parseFloat(v.amt)?Math.round(parseFloat(v.amt)*100)/100:""};const ex=bTxItemOf({name});if(ex){Object.assign(ex,it);toast(`Updated Transaction item: ${it.nick||name}`)}else{bTxItems().push(Object.assign({id:uid()},it));toast(`Saved Transaction item: ${it.nick||name}`)}try{save()}catch(_){}bTxWDraw();return}},true);
document.addEventListener("change",e=>{if(!bTxW||!e.target.closest||!e.target.closest("#bTxWin"))return;const id=e.target.id;bTxWRead();const W=bTxW;
  if(id==="txwC"){W.v.item="";bTxWDraw()}
  else if(id==="txwTy"){const r=BLGTY.find(y=>y[0]===W.v.ty);if(r){W.v.kind=r[2];const inc=r[2]==="inc"?true:r[2]==="nt"?"nt":false;if(W.v.cat&&!bLgCats(inc).some(c=>c.n===W.v.cat)){W.v.cat="";W.v.item=""}}bTxWDraw()}
  else if(id==="txwTi"&&W.v.tix&&W.v.tix!=="none"){const it=bTxItems().find(x=>x.id===W.v.tix);if(it){if(it.nick)W.v.nick=it.nick;if(it.cat){W.v.cat=it.cat;W.v.item=it.item||""}if(it.merchant)W.v.merchant=it.merchant;if(it.ty)W.v.ty=it.ty}bTxWDraw()}},true);
window.addEventListener("submit",e=>{if(e.target&&e.target.id==="txwF"){e.preventDefault();e.stopImmediatePropagation();bTxWSave()}},true);
window.addEventListener("keydown",e=>{if(!bTxW||e.key!=="Escape")return;e.preventDefault();e.stopImmediatePropagation();if(bTxW.ask||bTxW.del){bTxW.ask=false;bTxW.del=false;bTxWDraw()}else bTxWClose()},true);

/* v1907: Transaction item is a table in the window - tap a row to link it */
window.addEventListener("click",e=>{if(!bTxW)return;if(e.target.closest&&e.target.closest("[data-txwtidel],[data-txwtidok],[data-txwtidno],.txw-tdel"))return;const t=e.target.closest&&e.target.closest("[data-txwti]");if(!t)return;e.preventDefault();e.stopImmediatePropagation();if(t.classList.contains("off")){toast("Only items with the same real name or nickname can be linked");return}bTxWRead();const W=bTxW;W.v.tix=t.dataset.txwti;
  if(W.v.tix&&W.v.tix!=="none"){const it=bTxItems().find(x=>x.id===W.v.tix);if(it){if(it.nick)W.v.nick=it.nick;if(it.cat){W.v.cat=it.cat;W.v.item=it.item||""}if(it.merchant)W.v.merchant=it.merchant;if(it.ty)W.v.ty=it.ty}}
  const sc=document.querySelector("#bTxWin .txw-f"),top=sc?sc.scrollTop:0;bTxWDraw();const s2=document.querySelector("#bTxWin .txw-f");if(s2)s2.scrollTop=top},true);

/* v1907: an item can be linked only when the transaction's real name or nickname is the same as the item's */
function bTxNorm(x){return String(x||"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim()}
function bTxWCan(x,v){const rn=bTxNorm(v.name),nk=bTxNorm(v.nick),xr=bTxNorm(x.name),xn=bTxNorm(x.nick);return (!!rn&&(rn===xr||(!!xn&&rn===xn)))||(!!nk&&(nk===xn||nk===xr))}
document.addEventListener("input",e=>{if(!bTxW||!e.target||!/^txwNk?$/.test(e.target.id))return;bTxWRead();const v=bTxW.v;
  document.querySelectorAll("#bTxWin .txw-tr[data-txwti]").forEach(r=>{const id=r.dataset.txwti;if(!id||id==="none")return;const x=bTxItems().find(y=>y.id===id);const off=!x||!bTxWCan(x,v);r.classList.toggle("off",off);r.setAttribute("aria-disabled",off)})},true);
{const _s=bTxWSave;bTxWSave=function(){if(bTxW){bTxWRead();const v=bTxW.v;if(v.tix&&v.tix!=="none"){const x=bTxItems().find(y=>y.id===v.tix);if(!x||!bTxWCan(x,v)){toast("That item's name doesn't match this transaction - pick another or None");return}}}return _s.apply(this,arguments)}}

/* v1908: delete a Transaction item from the window's table (asks in the row first). Transactions linked to it are just
   unlinked - they keep their name, nickname and category. */
window.addEventListener("click",e=>{if(!bTxW)return;const t=e.target.closest&&e.target.closest("[data-txwtidel],[data-txwtidok],[data-txwtidno]");if(!t)return;e.preventDefault();e.stopImmediatePropagation();bTxWRead();const W=bTxW,d=t.dataset;
  const sc=document.querySelector("#bTxWin .txw-f"),top=sc?sc.scrollTop:0;
  if(d.txwtidel){W.tdel=d.txwtidel}
  else if(d.txwtidno!=null){W.tdel=null}
  else if(d.txwtidok){const id=d.txwtidok,L=bTxItems(),i=L.findIndex(x=>x.id===id);if(i>=0){const [x]=L.splice(i,1);LG().forEach(tr=>{if(tr.tix===id)delete tr.tix;if(tr.auto===id)delete tr.auto});if(W.v.tix===id)W.v.tix="";if(W.snap.tix===id)delete W.snap.tix;try{save()}catch(_){}toast(`Deleted ${x.nick||x.name} from Transaction items`)}W.tdel=null}
  bTxWDraw();const s2=document.querySelector("#bTxWin .txw-f");if(s2)s2.scrollTop=top},true);

/* v1910: Match asks first - a window lists every transaction it would fill in (date, real name, and what it gets: the
   item's nickname and category). All ticked to start; untick any; Match N confirms, Cancel changes nothing. */
let bTxM=null;
function bTxMCands(only){const out=[];LG().forEach(t=>{if(only&&!only.has(t.id))return;if(t.tix)return;const x=bTxFind(t.name);if(!x)return;const nick=!t.nick&&x.nick,cat=!t.cat&&x.cat;if(!nick&&!cat)return;out.push({t,x,nick:!!nick,cat:!!cat})});return out.sort((a,b)=>(b.t.date||"").localeCompare(a.t.date||""))}
function bTxMOpen(only,from){const C=only?bTxMLinkCands(only):bTxMCands();if(!C.length){if(from==="imp"){LG().forEach(t=>{if(only.has(t.id))delete t.lkAsk});try{save()}catch(_){}return}if(!only){toast("Nothing new to match");return}
    const ids=[...only],T=LG().filter(t=>ids.includes(t.id)),any=T.some(t=>bTxMItemFor(t));toast(!any?"No Transaction item has a name like these - open one and tap the bookmark to save it first":"These are already linked to their Transaction item");return}
  bTxM={C,off:new Set(),from:only?"find":"",imp:from==="imp"?only:null};bTxMDraw()}
/* v1917: Match from Find & change LINKS the ticked transactions to their Transaction item (same real name or nickname,
   or its match words) and gives them that item's nickname and category - like picking it with the link button. */
function bTxMItemFor(t){const I=bTxItems(),v={name:t.name,nick:t.nick};return I.find(x=>bTxWCan(x,v))||bTxFind(t.name)||null}
function bTxMLinkCands(only){const out=[];LG().forEach(t=>{if(!only.has(t.id))return;const x=bTxMItemFor(t);if(!x)return;const nick=!!(x.nick&&t.nick!==x.nick),cat=!!(x.cat&&t.cat!==x.cat);if(t.tix===x.id&&!nick&&!cat)return;out.push({t,x,nick,cat,link:t.tix!==x.id})});return out.sort((a,b)=>(b.t.date||"").localeCompare(a.t.date||""))}
function bTxMDraw(){let el=document.getElementById("bTxMWin");if(!bTxM){if(el)el.remove();if(!bTxW)document.documentElement.classList.remove("txw-open");return}const M=bTxM,on=M.C.filter(c=>!M.off.has(c.t.id)).length;
  const rows=M.C.map(c=>{const t=c.t,x=c.x,sel=!M.off.has(t.id),cc=x.cat?bLgCol(x.cat,bLgK(x.kind)):"";return `<div class="txm-r${sel?" on":""}" role="checkbox" aria-checked="${sel}" tabindex="0" data-txmt="${t.id}"><span class="txm-ck">${sel?"✓":""}</span><span class="txm-d">${esc(bLgDate(t.date||"").replace(/,? \d{4}$/,""))}</span><span class="txm-n"><b>${esc(t.name)}</b>${t.nick?`<small>${esc(t.nick)}</small>`:""}</span><span class="txm-to"><i>→</i>${c.link!==undefined?`<span class="txm-lk">🔗</span>`:""}${c.nick||(c.link!==undefined&&x.nick)?`<b>${esc(x.nick||x.name)}</b>`:""}${c.cat?`<em class="rf-src blg-ctag" style="--cc:${cc}">${esc(x.cat)}</em>`:""}</span></div>`}).join("");
  const h=`<div class="txw-back" data-txmx></div><div class="txw txm" role="dialog" aria-modal="true" aria-label="Match transactions"><div class="txw-h"><b>${M.imp?"Link new transactions?":M.from==="same"?`Same ${M.by==="nick"?"nickname":"real name"} · ${M.C.length}`:`${M.from==="find"?"Link":"Match"} ${M.C.length} transaction${M.C.length===1?"":"s"}`}</b><button type="button" class="txw-x" data-txmx aria-label="Close">✕</button></div>
   <p class="txm-sub">${M.from==="same"?`<span class="txm-by"><button type="button" data-txmby="name" class="${M.by!=="nick"?"on":""}">Real name</button><button type="button" data-txmby="nick" class="${M.by==="nick"?"on":""}"${(M.W&&(M.W.v.nick||"").trim())?"":" disabled"}>Nickname</button></span>${M.C.length?`These have the same ${M.by==="nick"?"nickname":"real name"} as this transaction. Link them to it? They take its nickname, category, item and type.`:`Nothing else with this ${M.by==="nick"?"nickname":"real name"} needs changing.`}`:M.imp?"These new transactions have the same real name as your Transaction items. Link them? Linked ones take the item's nickname and category.":M.from==="find"?"These will be linked to their Transaction item and take its nickname and category.":"These will be filled in from your Transaction items. Only empty nicknames and categories are filled - nothing you set is changed."}</p>
   <div class="txm-bar"><span>${on} selected</span><button type="button" class="txm-all" data-txmall="1">All</button><button type="button" class="txm-all" data-txmall="0">None</button></div>
   <div class="txm-list">${rows}</div>
   <div class="txw-foot"><span></span><div class="txw-right"><button type="button" class="btn" data-txmx>Cancel</button><button type="button" class="btn primary" data-txmgo${on?"":" disabled"}>${M.from==="find"||M.from==="same"?"Link":"Match"} ${on}</button></div></div></div>`;
  if(!el){el=document.createElement("div");el.id="bTxMWin";document.body.appendChild(el)}const L=el.querySelector(".txm-list"),top=L?L.scrollTop:0;el.innerHTML=h;const L2=el.querySelector(".txm-list");if(L2)L2.scrollTop=top;document.documentElement.classList.add("txw-open")}
window.addEventListener("click",e=>{if(!bTxM)return;const t=e.target.closest&&e.target.closest("[data-txmx],[data-txmt],[data-txmall],[data-txmgo]");if(!t)return;e.preventDefault();e.stopImmediatePropagation();const d=t.dataset,M=bTxM;
  if(d.txmx!=null){bTxMImpDone(M,true);bTxM=null;bTxMDraw();try{bLgRe()}catch(_){}return}
  if(d.txmt){M.off.has(d.txmt)?M.off.delete(d.txmt):M.off.add(d.txmt);bTxMDraw();return}
  if(d.txmall){if(d.txmall==="1")M.off.clear();else M.C.forEach(c=>M.off.add(c.t.id));bTxMDraw();return}
  if(d.txmgo!=null){let n=0;bTxMImpDone(M,false);if(M.from==="same"){let n=0;const x=M.src;M.C.forEach(c=>{if(M.off.has(c.t.id))return;const t=c.t;if(x.nick)t.nick=x.nick;t.cat=x.cat;t.item=x.cat?x.item:"";t.kind=x.kind;if(x.tix&&x.tix!=="none")t.tix=x.tix;delete t.auto;delete t.lkNo;n++});bTxM=null;bTxMDraw();try{save()}catch(_){}try{bLgRe()}catch(_){}toast(n?`Linked ${n} transaction${n===1?"":"s"} to this one`:"Nothing changed");return}M.C.forEach(c=>{if(M.off.has(c.t.id))return;if(M.from==="find"){const t=c.t,x=c.x;t.tix=x.id;delete t.auto;if(x.nick)t.nick=x.nick;if(x.cat){t.cat=x.cat;t.item=x.item||""}n++}else if(bTxFill(c.t,c.x))n++});bTxM=null;bTxMDraw();try{save()}catch(_){}try{bLgRe()}catch(_){}toast(n?`${M.from==="find"?"Linked":"Matched"} ${n} transaction${n===1?"":"s"}`:"Nothing changed")}},true);
window.addEventListener("keydown",e=>{if(bTxM&&e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();bTxMImpDone(bTxM,true);bTxM=null;bTxMDraw();try{bLgRe()}catch(_){}}},true);

/* v1911: in Organized, the category list (and the Full list) - tap a transaction to edit it right there, in the same
   transaction window. When it closes the list underneath refreshes. */
window.addEventListener("click",e=>{const r=e.target.closest&&e.target.closest("#bLgWin [data-lgwte]");if(!r)return;e.preventDefault();e.stopImmediatePropagation();bTxWOpen(r.dataset.lgwte)},true);
window.addEventListener("keydown",e=>{if(e.key!=="Enter"&&e.key!==" ")return;const r=e.target.closest&&e.target.closest("#bLgWin [data-lgwte]");if(!r)return;e.preventDefault();bTxWOpen(r.dataset.lgwte)});
{const _d=bTxWDraw;bTxWDraw=function(){const was=!!document.getElementById("bTxWin");const r=_d.apply(this,arguments);if(!bTxW&&was){try{if(typeof bLgOpen!=="undefined"&&bLgOpen)bLgWin()}catch(_){}try{if(typeof bLgFwOpen!=="undefined"&&bLgFwOpen)bLgFullWin()}catch(_){}}return r}}

/* v1912: Find & change has a Match button - the same Match process, only for the transactions found and ticked there */
window.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("#bLgFindWin [data-lgfmatch]");if(!t||!bLgFind)return;e.preventDefault();e.stopImmediatePropagation();
  if(!bTxItems().length){toast("No Transaction items yet - open a transaction and tap the bookmark to save one");return}
  const F=bLgFind;const ids=new Set(bLgFindMatches(F.q).filter(x=>!F.off.has(x.id)).map(x=>x.id));bTxMOpen(ids)},true);
{const _d=bTxMDraw;bTxMDraw=function(){const was=!!document.getElementById("bTxMWin");const r=_d.apply(this,arguments);if(!bTxM&&was&&bLgFind){try{bLgFindRender()}catch(_){}}return r}}

/* v1914: Organized - tap a category to open it in place: its Income & expenses items (the group's items, not
   Transaction items) with how many transactions and how much went to each this month, a "Not linked to an item" row,
   and "View all". Tap an item to see just its transactions (and edit them there). */
var bLgExp=new Set(),bLgOpenItem=null;
function bLgGrpItems(g){const b=B();return (b.items||[]).filter(i=>(i.cat||"")===(g.cat||"")&&(g.inc===true?i.kind==="inc":i.kind!=="inc"))}
function bLgItemName(id){if(id==="__none")return "Not linked to an item";const it=(B().items||[]).find(i=>String(i.id)===String(id));return it?(it.name||it.co||"Item"):"Item"}
function bLgItemOk(t){if(!bLgOpenItem)return true;if(bLgOpenItem==="__none"){const g={cat:t.cat||"",inc:bLgK(t.kind)};return !bLgGrpItems(g).some(i=>String(i.id)===String(t.item||""))}return String(t.item||"")===String(bLgOpenItem)}
function bLgExpRows(g,L){if(!bLgExp.has(g.k))return "";const tx=L.filter(t=>bLgKey2(t)===g.k),I=bLgGrpItems(g),sg=g.inc==="nt"?"":g.inc?"+":"\u2212";
  const r=(id,name,arr,muted)=>{const sum=arr.reduce((s,t)=>s+(+t.amt||0),0),last=arr.reduce((m,t)=>(t.date||"")>m?t.date:m,"");return `<button type="button" class="blg-tr blg-sub${muted?" muted":""}${arr.length?"":" zero"}" data-lgsubit="${esc(g.k)}|${esc(id)}" style="--c:${bLgCol(g.cat,g.inc)}"><span class="blg-tc"><b>${esc(name)}</b></span><span class="blg-tn${arr.length===1?" one":""}">${arr.length}</span><span class="blg-tl">${last?esc(bLgDate(last).replace(/,? \d{4}$/,"")):"—"}</span><span class="blg-ta">${arr.length?sg+bMoney(sum):"—"}</span><span></span></button>`};
  let h=I.map(it=>r(it.id,it.name||it.co||"Item",tx.filter(t=>String(t.item||"")===String(it.id)))).join("");
  const rest=tx.filter(t=>!I.some(i=>String(i.id)===String(t.item||"")));if(rest.length||!I.length)h+=rest.length?r("__none","Not linked to an item",rest,1):"";
  if(!I.length)h=`<div class="blg-subnote">No Income &amp; expenses items in ${esc(g.cat||"this category")} yet.</div>`+h;
  return h+`<button type="button" class="blg-suball" data-lgcardall="${esc(g.k)}" style="--c:${bLgCol(g.cat,g.inc)}">View all ${tx.length} transaction${tx.length===1?"":"s"} ›</button>`}
window.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("#bLedger [data-lgsubit],#bLedger [data-lgcardall]");if(!t)return;e.preventDefault();e.stopImmediatePropagation();
  if(t.dataset.lgcardall){bLgOpen=t.dataset.lgcardall;bLgOpenItem=null}else{const v=t.dataset.lgsubit,k=v.slice(0,v.lastIndexOf("|"));bLgOpen=k;bLgOpenItem=v.slice(v.lastIndexOf("|")+1)}bLgPage=0;bLgWin()},true);
{const _w=bLgWin;bLgWin=function(){if(!bLgOpen)bLgOpenItem=null;return _w.apply(this,arguments)}}

/* v1914: time is optional in the transaction window - its own box, blank by default when the transaction has none */
window.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("#bTxWin [data-txwtclr]");if(!t||!bTxW)return;e.preventDefault();e.stopImmediatePropagation();bTxWRead();bTxW.v.time="";bTxWDraw()},true);
document.addEventListener("change",e=>{if(bTxW&&e.target&&e.target.id==="txwT"){bTxWRead();bTxWDraw()}},true);

/* v1919: transactions link themselves to a Transaction item with the SAME real name (ignoring case and punctuation).
   Ones you set to a different item, or to None, are left alone. Runs whenever the transactions list draws. */
function bTxAutoLink(){const I=bTxItems();if(!I||!I.length)return 0;const by=new Map();I.forEach(x=>{const k=bTxNorm(x.name);if(k&&!by.has(k))by.set(k,x)});let n=0;
  LG().forEach(t=>{if(t.tix||t.lkAsk||t.lkNo)return;const x=by.get(bTxNorm(t.name));if(!x)return;t.tix=x.id;delete t.auto;if(!t.nick&&x.nick)t.nick=x.nick;if(!t.cat&&x.cat){t.cat=x.cat;t.item=x.item||""}n++});
  if(n){try{save()}catch(_){}}return n}
{const _in=bLgInner;bLgInner=function(){try{bTxAutoLink()}catch(_){}return _in.apply(this,arguments)}}
{const _o=bTxWOpen;bTxWOpen=function(){try{bTxAutoLink()}catch(_){}return _o.apply(this,arguments)}}

/* v1920: merchant = the transaction's own merchant, else the Company of the Income & expenses item it's linked to, else its Transaction item's merchant */
function bLgMerch(t){if(!t)return "";if(t.merchant&&String(t.merchant).trim())return String(t.merchant).trim();
  try{if(t.item){const it=((data.budget||{}).items||[]).find(i=>String(i.id)===String(t.item));if(it&&it.co&&String(it.co).trim())return String(it.co).trim()}}catch(_){}
  try{if(t.tix&&t.tix!=="none"){const x=bTxItems().find(y=>y.id===t.tix);if(x&&x.merchant)return x.merchant}}catch(_){}return ""}

/* v1921: after an import, the window asks before linking. Cancel = those stay unlinked (and aren't auto-linked later);
   unticked ones on Link stay unlinked too. */
function bTxMImpDone(M,cancel){if(!M||!M.imp)return;const on=new Set(M.C.filter(c=>!M.off.has(c.t.id)).map(c=>c.t.id));
  LG().forEach(t=>{if(!M.imp.has(t.id))return;delete t.lkAsk;if(cancel||!on.has(t.id)){if(M.C.some(c=>c.t.id===t.id))t.lkNo=1}});try{save()}catch(_){}}

/* v1922: ✓ Match inside the transaction window - finds the OTHER transactions with the same real name (not Transaction items)
   and, after you confirm, links them to this one: they take its nickname, category, item and type. */
window.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#bTxWin [data-txwmatch]");if(!b||!bTxW)return;e.preventDefault();e.stopImmediatePropagation();
  try{bTxWRead()}catch(_){}const W=bTxW,v=W.v,k=bTxNorm(v.name);if(!k){toast("Add a real name first");return}
  const src={nick:(v.nick||"").trim(),cat:v.cat||"",item:v.cat?(v.item||""):"",kind:v.kind||"exp",tix:v.tix||""};
  const C=bTxSameC(W,src,"name");if(false)LG().filter(t=>t.id!==W.id&&bTxNorm(t.name)===k).map(t=>({t,x:{name:v.name,nick:src.nick,cat:src.cat,item:src.item,kind:src.kind},nick:!!(src.nick&&t.nick!==src.nick),cat:(t.cat||"")!==src.cat})).filter(c=>c.nick||c.cat||(c.t.kind||"exp")!==src.kind||(src.tix&&src.tix!=="none"&&c.t.tix!==src.tix)||c.t.item!==src.item)
    .sort((a,b)=>(b.t.date||"").localeCompare(a.t.date||""));
  const nk=bTxNorm(v.nick||"");
  if(!C.length&&!(nk&&bTxSameC(W,src,"nick").length)){const all=LG().filter(t=>t.id!==W.id&&(bTxNorm(t.name)===k||(nk&&bTxNorm(t.nick||"")===nk))).length;toast(all?`All ${all} with this real name or nickname already match this one`:"No other transactions have this real name or nickname");return}
  if(!src.cat&&!src.nick)toast("Tip: set a nickname or category first - they'll copy to the others");
  const by=C.length?"name":"nick";bTxM={C:by==="name"?C:bTxSameC(W,src,"nick"),off:new Set(),from:"same",src,by,W};bTxMDraw()},true);
/* v1925: Match from the transaction window can go by real name OR nickname */
function bTxSameC(W,src,by){const v=W.v,k=bTxNorm(by==="nick"?(v.nick||""):(v.name||""));if(!k)return[];
  return LG().filter(t=>t.id!==W.id&&bTxNorm(by==="nick"?(t.nick||""):(t.name||""))===k).map(t=>({t,x:{name:v.name,nick:src.nick,cat:src.cat,item:src.item,kind:src.kind},nick:!!(src.nick&&t.nick!==src.nick),cat:(t.cat||"")!==src.cat}))
    .filter(c=>c.nick||c.cat||(c.t.kind||"exp")!==src.kind||(src.tix&&src.tix!=="none"&&c.t.tix!==src.tix)||c.t.item!==src.item).sort((a,b)=>(b.t.date||"").localeCompare(a.t.date||""))}
window.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#bTxMWin [data-txmby]");if(!b||!bTxM||bTxM.from!=="same")return;e.preventDefault();e.stopImmediatePropagation();
  const by=b.dataset.txmby;if(by===bTxM.by)return;bTxM.by=by;bTxM.C=bTxSameC(bTxM.W,bTxM.src,by);bTxM.off=new Set();bTxMDraw()},true);

/* v1923: Find & change - open any found transaction on its own: tap its name or the › button (the tick box still ticks).
   The transaction window opens on top; when it closes, the found list refreshes. */
window.addEventListener("click",e=>{if(!bLgFind)return;const r=e.target.closest&&e.target.closest("#bLgFindWin .blf-r");if(!r)return;const o=e.target.closest("[data-lgfopen],.blf-n,.blf-d,.blf-a");if(!o)return;
  const ck=r.querySelector("[data-lgfck]");if(!ck)return;e.preventDefault();e.stopImmediatePropagation();bTxWOpen(ck.dataset.lgfck)},true);
{const _d=bTxWDraw;bTxWDraw=function(){const r=_d.apply(this,arguments);try{if(!bTxW&&bLgFind)bLgFindRender()}catch(_){}return r}}
/* v1939: the Transactions list scrolls inside its panel on iPad - a new page, month, year or view starts at its top */
function bLgListTop(){const top=()=>{const l=document.querySelector("#bLedger>.blg-plain");if(l&&l.scrollTop)l.scrollTop=0};setTimeout(()=>{top();requestAnimationFrame(()=>requestAnimationFrame(top))},0)}
window.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("#bLedger :is([data-lgmo],[data-lgyr],[data-lgorg])"))bLgListTop()},true);
/* v1949: Income: goal = everything planned in the picked period, checked off or not; the yellow Actual row = income transactions dated in that period ("doesn't count" ones left out) */
function bGoalAmt(it){return bMockLive()?bMo(it):bPlanAmt(it)}
function bPlanAmt(it){try{const u=bSelUnit();if(u==="D"||!it.start||it.cyc==="cus")return bMo(it);const [a,z]=bSelRange();return bOcc(it,a,z).length*(bMo(it)/(bCycF(it)||1))/(u==="Y"?12:1)}catch(_){return bMo(it)}}
/* v1951: Expenses gets the same yellow row: every expense transaction dated in the period */
/* v1977: the section Actual = the items' Actuals added up (each item's Actual = its linked transactions) */
function bActSum(inc){return (B().items||[]).filter(i=>(i.kind==="inc")===!!inc).reduce((s,i)=>{const A=bActOf(i);return s+(A?Math.abs(A.sum):0)+bActExtra(i)},0)}/* v2005: extras count in the section Actual */
function bActRow(inc){if(bMockLive())return "";try{return `<div class="bco-act" data-bact="${inc?"inc":"exp"}"><span>Actual</span><b>${inc?"+":"\u2212"}${bMoney(bActSum(inc))}</b></div>`}catch(e){console.error(e);return ""}}
/* the row follows along when a transaction is added, edited or deleted */
{const r0=bLgRe;bLgRe=function(){const r=r0.apply(this,arguments);try{document.querySelectorAll(".bco-act").forEach(n=>{const h=bActRow(n.dataset.bact==="inc");if(h&&n.outerHTML!==h)n.outerHTML=h})}catch(_){}return r}}
/* v1958: the frequency (Monthly, Weekly...) goes small in the row's top right corner on iPad / computer; the phone keeps it in the line */
function bFqOf(cy){return String(cy||"").split(" · ")[0]}
function bFqCy(cy){const p=String(cy||"").split(" · ");return `<span class="bco-fqi">${p[0]}${p.length>1?" · ":""}</span><span class="bco-nx">${p.slice(1).join(" · ")}</span>`}
/* v1961: how many characters the longer of Actual / Goal has - the block keeps one fixed width and long numbers shrink to fit it */
function bNLen(...v){return Math.max(10,...v.map(x=>String(x).replace(/<[^>]*>/g,"").replace(/&[a-z#0-9]+;/gi,"x").trim().length))}
/* v1969/v1974: groups have no pencil - swipe a group right to reveal a square pencil.
   Standard swipe: the row follows your finger 1:1, the action grows into the gap; let go past half-way and it eases open, otherwise it springs back. */
let bGSw=null,bGSwOk=false;const BGEASE="cubic-bezier(.2,.9,.25,1)";
const BGPEN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';
function bGSwMake(h){const t=h.matches("[data-bcat]")?h:h.querySelector("[data-bcat]");if(!t)return null;const par=h.parentElement;if(getComputedStyle(par).position==="static")par.style.position="relative";par.style.overflowX="clip";
  /* v1975: two square actions - pencil (edit group) and ＋ (add an item to this group) */
  const cs=getComputedStyle(h),W=h.offsetHeight,cn=t.dataset.bcat,b=document.createElement("div");b.className="bg-acts";
  b.innerHTML=`<button type="button" class="bg-edit" aria-label="Edit group" style="width:${W}px">${BGPEN}</button><button type="button" class="bg-edit bg-add" aria-label="Add to ${esc(cn)}" style="width:${W}px"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></button>`;
  b.style.cssText=`position:absolute;left:${h.offsetLeft}px;top:${h.offsetTop}px;height:${W}px;width:0;display:flex;overflow:hidden;border-top-left-radius:${cs.borderTopLeftRadius};border-bottom-left-radius:${cs.borderBottomLeftRadius}`;
  const [eb,ab]=b.querySelectorAll("button");
  eb.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();if(b.dataset.go)return;b.dataset.go=1;bGSwClose();setTimeout(()=>{const q=t.isConnected?t:document.querySelector(`#view .bpan [data-bcat="${CSS.escape(cn)}"]`);if(!q)return;bGSwOk=true;try{q.click()}finally{bGSwOk=false}},270)});
  ab.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();if(b.dataset.go)return;b.dataset.go=1;bGSwClose();setTimeout(()=>{const par=document.querySelector("#view .bpan")||document.body;const c=bCat(cn),x=document.createElement("button");x.type="button";x.hidden=true;x.dataset.bnew=c&&c.inc?"inc":"exp";x.dataset.bncCat=cn;par.appendChild(x);try{x.click()}finally{x.remove()}},270)});
  par.insertBefore(b,h);return {h,b,W:W*2,t,x:0}}
function bGSwSet(S,x,anim){const d=anim?`${anim}ms ${BGEASE}`:"0s";S.x=x;S.h.style.transition=`transform ${d}`;S.b.style.transition=`width ${d}`;S.h.style.transform=x?`translateX(${x}px)`:"";S.b.style.width=Math.max(0,x)+"px"}
function bGSwClose(now){const S=bGSw;if(!S)return;bGSw=null;if(now){S.h.style.transition="";S.h.style.transform="";S.b.remove();return}bGSwSet(S,0,260);setTimeout(()=>{try{S.b.remove();S.h.style.transition=""}catch(_){}},280)}
(()=>{let st=null;const HS=".bpan .bco-c,.bpan .bl-ch,.bpan .bk-h";
  document.addEventListener("pointerdown",e=>{const h=e.target.closest&&e.target.closest(HS);if(bGSw&&!e.target.closest(".bg-acts")&&bGSw.h!==h)bGSwClose();if(!h)return;
    st={h,t:Date.now(),x0:e.clientX,y0:e.clientY,base:bGSw&&bGSw.h===h?bGSw.x:0,on:false,dead:false}},true);
  document.addEventListener("pointermove",e=>{if(!st||st.dead)return;const dx=e.clientX-st.x0,dy=e.clientY-st.y0;
    if(!st.on){if(Math.abs(dy)>8&&!bSideways(dx,dy)){st.dead=true;return}if(Math.abs(dx)<6)return;st.on=true;if(!bGSw||bGSw.h!==st.h){bGSwClose(true);bGSw=bGSwMake(st.h);if(!bGSw){st.dead=true;return}}}
    const S=bGSw,W=S.W;let x=st.base+dx;if(x<0)x=0;if(x>W)x=W+(x-W)*.25;bGSwSet(S,x,0)},true);
  const end=()=>{const s=st;st=null;if(!s||!s.on||!bGSw)return;window.__bGSwT=Date.now();const S=bGSw;if(S.x>S.W*.45||(!s.base&&S.x>16&&Date.now()-s.t<280))bGSwSet(S,S.W,260);else bGSwClose()};
  document.addEventListener("pointerup",end,true);document.addEventListener("pointercancel",end,true);
  document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest(".bpan [data-bcat]");if(!t||bGSwOk)return;e.preventDefault();e.stopImmediatePropagation();
    if(Date.now()-(window.__bGSwT||0)<400)return;if(bGSw&&bGSw.h.contains(t))bGSwClose()},true);
  })();

/* v2045: group totals = the sum of the items' GOAL numbers, in every view. Nothing about actuals (was v1988: actual against goal) */
function bGrpState(n){const its=(B().items||[]).filter(i=>{try{return bItCat(i)===n}catch(_){return i.cat===n}});return its.length?{txt:bMoney(bGoalSum(its)),cls:""}:null}
if(typeof bPaidMark0==="function"&&!bPaidMark0.__g2){const g1=bPaidMark0;bPaidMark0=function(h){h=g1.call(this,h);if(bMockLive())return h;const un=s=>s.replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#39;/g,"'");
  const put=(cls0,nm,open,close)=>{const S=bGrpState(un(nm));return S?`${open.replace(/class="([^"]*)"/,`class="$1 bgrp-v${S.cls}"`)}${S.txt}${close}`:null};
  try{
    h=h.replace(/(<div class="bco-c" data-bkcat="[^"]+"[^>]*>[\s\S]*?<\/button>)<b>([^<]*)<\/b>/g,(all,pre,v)=>`${pre}<b class=" bgrp-v">${v}</b>`);
    h=h.replace(/(<button type="button" class="bl-ch" data-bcat="([^"]+)">[\s\S]*?)(<b[^>]*>)[^<]*(<\/b>)/g,(all,pre,nm,o,c)=>{const r=put("",nm,o.includes("class=")?o:o.replace("<b","<b class=\"\""),c);return r?pre+r:all});
    h=h.replace(/(<button type="button" class="bk-h" data-bcat="([^"]+)">[\s\S]*?)(<span class="bk-v">)[^<]*(<\/span>)/g,(all,pre,nm,o,c)=>{const r=put("",nm,o,c);return r?pre+r:all});
  }catch(e){console.error(e)}return h};bPaidMark0.__g2=1}

/* v1996: − / + buttons beside the calculator's number */
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#bCalc [data-bcstep]");if(!b)return;e.preventDefault();e.stopPropagation();const i=document.getElementById("bCalcIn");if(!i)return;
  const v=Math.max(1,Math.round((+i.value||0)+(+b.dataset.bcstep)));i.value=v;i.dispatchEvent(new Event("input",{bubbles:true}))},true);

/* v1998: a ×N calculation is a window of N due periods.
   - It starts at the due period you're in (due the 15th: on the 15th or later = this 15th, before the 15th = last month's 15th).
   - Actual adds up across the whole window, so progress carries from month to month.
   - Goal met early: "Done <date>", the check stays until the window ends, and the date pill shows the next due date after the window.
   - Window over: back to ×1 - unless the lock is on, then a new ×N window starts. */
function bDues(it,a,b){try{return bOcc(it,a,b)||[]}catch(_){return []}}
function bPerStart(it,D){const x=bDate(D);x.setDate(x.getDate()-800);const L=bDues(it,ymd(x),D);/* v2037: always from the 1st of the month - every 3 months / yearly: the 1st of the month it was last due. A due date later in the month used to leave out money that came in before it */return ((it.cyc==="qtr"||it.cyc==="yr")&&L.length?L[L.length-1]:D).slice(0,8)+"01"}
function bPerAfter(it,s,n){const x=bDate(s);x.setFullYear(x.getFullYear()+6);const L=bDues(it,s,ymd(x)).filter(d=>d>=s);if(L[0]!==s)L.unshift(s);if(L.length>n)return L[n];
  if(it.cyc==="wk"||it.cyc==="bw"){const d=bDate(s);d.setDate(d.getDate()+(it.cyc==="bw"?14:7)*n);return ymd(d)}return bAddM(s,n*(it.cyc==="qtr"?3:it.cyc==="yr"?12:1))}
function bCycAdd(it,s,n){if(it.cyc==="wk"||it.cyc==="bw"){const d=bDate(s);d.setDate(d.getDate()+(it.cyc==="bw"?14:7)*n);return ymd(d)}return bAddM(s,n*(it.cyc==="qtr"?3:it.cyc==="yr"?12:1))}
/* v2047: the window that touches the picked period, or null. It is only looked up: a window that ended is simply not there in later months, and still is when you go back. Locked = it repeats from its start on */
function bCalcWin(it){if(!it||!bCalcRaw(it.id))return null;const k=bCK(it.id);let w=bCalcW[k];if(!w||!w.s){w=bCalcW[k]={s:bViewStart(it),lock:!!(w&&w.lock),v1:1};bCalcWSave()}
  if(!w.custom&&!w.v1){w.s=w.s.slice(0,8)+"01";w.v1=1;bCalcWSave()}/* v2037: windows already running move to the 1st too; their length no longer depends on the due date, so editing the date never ends or shifts one */
  const n=Math.max(1,+bCalcN[k]||1),[a,z]=bViewRange(),T=today(),at=a<=T&&T<=z?T:a;let st=w.s,e=bCycAdd(it,st,n),g=0;
  if(w.lock)while(at>=e&&g++<600){st=e;e=bCycAdd(it,st,n)}
  /* in the period you are in now, a window that ended before today is over */
  if(st>z||e<=at)return null;return {s:st,e,n,lock:!!w.lock}}
/* v2061: ×N = paying ahead. The row keeps its normal Goal and its Actual for the picked period; the bubble says how much of the N payments is in.
   cov = nothing paid in this period because an earlier payment already covers it */
function bWinInfo(it){try{if(bMockLive())return null;const W=bCalcWin(it);if(!W||W.n<2)return null;const c2=v=>Math.round(v*100)/100,per=c2(bMo(it)/(bCycF(it)||1)),total=c2(per*W.n);if(!(per>0))return null;
  const L=(data.txns||[]).filter(t=>String(t.item||"")===String(it.id)&&!t.extra&&(t.date||"")>=W.s&&(t.date||"")<W.e),S=F=>c2(L.filter(F).reduce((a,t)=>a+Math.abs(+t.amt||0),0)),[a,z]=bViewRange(),paid=S(()=>true),here=S(t=>t.date>=a&&t.date<=z);
  let k=0;for(let d=W.s;k<W.n&&d<=z;d=bCycAdd(it,W.s,++k));const due=c2(k*per),last=bDate(W.e);last.setDate(last.getDate()-1);
  return {W,per,total,paid,here,full:paid>=total-.005,cov:here<.005&&due>0&&S(t=>t.date<=z)>=due-.005,lastPay:L.map(t=>t.date).sort().pop()||"",end:ymd(last),z}}catch(e){console.error(e);return null}}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#bCalc [data-bclock]");if(!b)return;e.preventDefault();e.stopPropagation();const id=b.dataset.bclock,k=bCK(id);
  const it=B().items.find(i=>String(i.id)===String(id));if(it&&!bCalcHas(id)){delete bCalcW[k];bCalcN[k]=Math.max(1,+((document.getElementById("bCalcIn")||{}).value)||1);bCalcSave()}const W=it&&bCalcWin(it),w=bCalcW[k]||(bCalcW[k]={s:it?bViewStart(it):today()});if(W&&w.lock)w.s=W.s;w.lock=!w.lock;bCalcWSave();b.setAttribute("aria-pressed",String(w.lock));toast(w.lock?"Locked - the number stays for the next window":"Unlocked - goes back to ×1 when this window ends")},true);

/* v2000: pick the window's start date in the calculator */
document.addEventListener("change",e=>{const i=e.target.closest&&e.target.closest("#bCalc [data-bcst]");if(!i||!i.value)return;const id=i.dataset.bcst,k=bCK(id),had=bCalcHas(id);if(!had)delete bCalcW[k];const w=bCalcW[k]||(bCalcW[k]={});w.s=i.value;w.custom=true;bCalcWSave();if(!had){const n=+((document.getElementById("bCalcIn")||{}).value)||1;bCalcN[k]=n;bCalcSave()}},true);
/* v2001: tap an item's Actual to see the transactions that make it up (same ones the Actual adds up) */
function bActList(it){let W=null;try{const q=bWinInfo(it);W=q&&q.cov?q.W:null}catch(_){}let a,z,lab;if(W&&W.n>1){a=W.s;const e=bDate(W.e);e.setDate(e.getDate()-1);z=ymd(e);lab=`${bFmtD(bDate(a),{month:"short",day:"numeric"})} – ${bFmtD(bDate(z),{month:"short",day:"numeric",year:"numeric"})} · ×${W.n} window`}
  else{[a,z]=bSelRange();lab=(()=>{try{return bSelWhen().txt}catch(_){return a+" – "+z}})()}
  const L=(data.txns||[]).filter(t=>String(t.item||"")===String(it.id)&&(t.date||"")>=a&&(t.date||"")<=z).sort((x,y)=>(y.date||"").localeCompare(x.date||""));return {L,lab}}
let bActW=null;
let bActS=null;
/* v2135: the transactions of one item, by month. ONE list, used by the Actual window and by the Transactions tab of the edit window. It has its own year and months: picking one here moves nothing else on the page.
   S = {y, m ("01".."12", or "" = the whole year), pg}. The months that have some show how many */
function bItTxAll(id){return LG().filter(t=>String(t.item||"")===String(id)&&t.date)}
function bItTxAt(id,back){const A=bItTxAll(id),k=bSelKey(),u=bSelUnit(),it=B().items.find(i=>String(i.id)===String(id));let p=u==="Y"?k.slice(0,4):k.slice(0,7);const has=A.some(t=>t.date.startsWith(p));
  if(!has)try{const W=it&&bWinInfo(it);if(W&&W.cov&&W.lastPay)p=W.lastPay.slice(0,7)}catch(_){}/* paid ahead: opens on the month it was paid in */
  if(back&&!A.some(t=>t.date.startsWith(p))&&A.length)p=A.map(t=>t.date).sort().pop().slice(0,7);return {y:+p.slice(0,4),m:p.slice(5,7),pg:0}}
function bItTx(it,S){const all=bItTxAll(it.id),inc=it.kind==="inc",y=String(S.y),key=S.m?y+"-"+S.m:y,Ys=all.map(t=>+t.date.slice(0,4)).concat(+today().slice(0,4),S.y),y0=Math.min(...Ys),y1=Math.max(...Ys),n=m=>all.filter(t=>t.date.startsWith(y+"-"+m)).length,mn=(m,o)=>bFmtD(new Date(+y,+m-1,1,12),{month:o});
  const lab=S.m?mn(S.m,document.documentElement.classList.contains("phone")?"short":"long")+" "+y:"All of "+y,In=all.filter(t=>t.date.startsWith(key)),L=In.filter(t=>!t.extra).sort(bLgByDate),XL=In.filter(t=>t.extra).sort(bLgByDate),add=A=>A.reduce((s,t)=>s+Math.abs(+t.amt||0),0),sum=add(L),xs=add(XL),P=Math.max(1,Math.ceil(L.length/BLGP));S.pg=Math.min(Math.max(0,S.pg||0),P-1);
  const tot=it.endMode==="total"&&+it.total>0,nOut=tot?all.filter(bTotOut).length:0;/* a check in front of each payment, only when the item has a total to pay */
  const rowF=t=>`<div class="blw-r${tot&&bTotOut(t)?" nt":""}" data-bawt="${t.id}" role="button" tabindex="0" aria-label="Edit ${esc(bLgNm(t))}">${tot?`<button type="button" class="bitx-ck" data-bick="${t.id}" role="checkbox" aria-checked="${!bTotOut(t)}" aria-label="Counts toward the total" title="${bTotOut(t)?"Left out of the total. Tap to count it":"Counts toward the total. Tap to leave it out"}"><i><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.6 4.6L19 7.5"/></svg></i></button>`:""}<div class="blw-t"><b style="color:${bLgCol(t.cat,bLgK(t.kind))}">${esc(bLgNm(t))}</b><span class="baw-amt"><span class="${bLgAC(t)}">${bLgAmt(t)}</span><button type="button" class="baw-mv" data-bawxt="${t.id}" title="${t.extra?"Count toward the goal again":"Move to extras - not toward the goal"}">${t.extra?"\u2190 Regular":"Extra \u2192"}</button></span></div><div class="blw-d">${esc(bLgDate(t.date))}${t.time?", "+bLgT12(t.time):""}<i>·</i>${bLgMerch(t)?esc(bLgMerch(t)):"No merchant"}<i>·</i><em style="color:${bLgCol(t.cat,bLgK(t.kind))};font-style:normal">${esc(t.cat||"No category")}</em><i>·</i>${esc(bLgTyName(t))}</div></div>`;
  const pg=L.slice(S.pg*BLGP,S.pg*BLGP+BLGP);
  return {n:In.length,all:all.length,lab,sum,xs,inc,
    tabs:`<div class="bitx-n"><button type="button" data-bity="-1" aria-label="Year before"${S.y<=y0?" disabled":""}>‹</button><b>${y}</b><button type="button" data-bity="1" aria-label="Year after"${S.y>=y1?" disabled":""}>›</button><button type="button" class="bitx-a" data-bitm="" aria-pressed="${!S.m}">All of ${y}</button></div><div class="bitx-m" role="group" aria-label="Month">${Array.from({length:12},(_,i)=>{const m=String(i+1).padStart(2,"0"),c=n(m);return `<button type="button" data-bitm="${m}" aria-pressed="${S.m===m}" class="${c?"has":""}" aria-label="${mn(m,"long")}, ${c} transaction${c===1?"":"s"}">${mn(m,"short")}<small>${c||"\u00b7"}</small></button>`}).join("")}</div>`,
    top:tot?`<div class="bitx-tt"><span>${nOut?`${nOut} left out`:"\u2713 counts toward the total"}</span><b style="color:${bTotCol(it)}">${bMoneyIn(bTotPaid(it),it)}</b><span>${it.kind==="inc"?"received":"paid"} of <em style="all:unset;font-weight:600;color:${bItCol(it)}">${bMoneyIn(+it.total,it)}</em></span></div>`:"",
    rows:(pg.length?pg.map(rowF).join(""):`<p class="bitx-0">${XL.length?"No regular transactions":"No transactions"} in ${esc(lab.replace(/^All/,"all"))}.</p>`)+(XL.length&&S.pg>=P-1?`<div class="baw-xh">Extras · not toward the goal<span>+${bMoney(xs)}</span></div>`+XL.map(rowF).join(""):""),
    pages:P>1?`<div class="blw-f blw-pg"><button type="button" class="btn ghost" data-bawp="${S.pg-1}"${S.pg<=0?" disabled":""}>‹</button><span class="blw-nums">${Array.from({length:P},(_,i)=>`<button type="button" data-bawp="${i}" aria-current="${i===S.pg}">${i+1}</button>`).join("")}</span><button type="button" class="btn ghost" data-bawp="${S.pg+1}"${S.pg>=P-1?" disabled":""}>›</button></div>`:""}}
const bItTxN=X=>`${X.n} transaction${X.n===1?"":"s"} · ${esc(X.lab)}`;
function bActDraw(){let el=document.getElementById("bActWin");if(!bActW){bActS=null;if(el)el.remove();if(!bTxW&&!bTxM)document.documentElement.classList.remove("txw-open");return}
  /* v2003: same layout as the Transactions lists (title, count, total · rows · numbered pages), square corners */
  const it=B().items.find(i=>String(i.id)===String(bActW));if(!it){bActW=null;return bActDraw()}if(!bActS)bActS=bItTxAt(it.id);const X=bItTx(it,bActS);let cc="";try{cc=bLgCol(bItCat(it),X.inc)}catch(_){}if(!cc)cc=((B().cats||[]).find(c=>c.n===bItCat(it))||{}).c||"#8d9ab3";
  const h=`<div class="blw-bg" data-bawx></div><div class="blw bitx" role="dialog" aria-label="Transactions for ${esc(bTitle(it))}" style="--c:${cc}"><div class="blw-h"><span><i></i><b>${esc(bTitle(it))}<em class="blw-in"> · Actual</em></b><small>${bItTxN(X)}</small></span><span class="blw-tot ${X.inc?"in":"out"}">${bMoney(X.sum)}${X.xs?`<small class="baw-xt">+${bMoney(X.xs)} extra</small>`:""}</span><button type="button" class="blw-x" data-bawx aria-label="Close">✕</button></div>
    ${X.tabs}${X.top}<div class="blw-list">${X.rows}</div>${X.pages}</div>`;
  if(!el){el=document.createElement("div");el.id="bActWin";document.body.appendChild(el)}el.innerHTML=h;document.documentElement.classList.add("txw-open")}
window.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest(".bpan .bpa.act");if(a){const r=a.closest("[data-bedit]");if(r){e.preventDefault();e.stopImmediatePropagation();bActW=r.dataset.bedit;bActS=null;bActDraw();return}}
  const root=e.target.closest&&e.target.closest("#bActWin,#bSheet .bitx");if(!root)return;const win=root.id==="bActWin",S=win?bActS:bEdit&&bEdit.tx;if(!S)return;const draw=win?bActDraw:bSheet;
  const t=e.target.closest("[data-bick],[data-bawx],[data-bawxt],[data-bitm],[data-bity],[data-bawp],[data-bawt]");if(!t)return;e.preventDefault();e.stopImmediatePropagation();if(t.disabled)return;const d=t.dataset;
  if(d.bick){const x=LG().find(y=>String(y.id)===d.bick);if(!x)return;if(bTotOut(x))delete x.notot;else x.notot=x.item;try{sfx("blip")}catch(_){}draw();try{save()}catch(_){}return}
  if(d.bawx!=null){bActW=null;bActDraw();return}
  if(d.bitm!=null){S.m=d.bitm;S.pg=0;draw();return}if(d.bity){S.y+=+d.bity;S.pg=0;draw();return}if(d.bawp!=null){S.pg=+d.bawp||0;draw();return}
  if(d.bawxt){const x=LG().find(y=>y.id===d.bawxt);if(x&&x.item){if(x.extra){delete x.extra;x.xok=1}else x.extra=true;try{save()}catch(_){}try{render()}catch(_){}draw();toast(x.extra?"Moved to extras":"Counts toward the goal again")}return}
  bTxWOpen(d.bawt)},true);
/* the two tabs of the edit window */
function bShTabs(e){if(e.t!=="item"||e.isNew||bMockLive())return "";const n=bItTxAll(e.v.id).length;return `<div class="bsh-tabs" role="tablist"><button type="button" role="tab" data-beshtab="" aria-selected="${e.tab!=="tx"}">Details</button><button type="button" role="tab" data-beshtab="tx" aria-selected="${e.tab==="tx"}">Transactions<small>${n}</small></button></div>`}
function bShTx(e){if(!e.tx)e.tx=bItTxAt(e.v.id,true);const X=bItTx(e.v,e.tx);return `<div class="bitx">${X.tabs}<div class="bitx-s"><span>${bItTxN(X)}</span><b class="${X.inc?"in":"out"}">${bMoney(X.sum)}${X.xs?`<small>+${bMoney(X.xs)} extra</small>`:""}</b></div>${X.top}<div class="bitx-l">${X.rows}</div>${X.pages}</div>`}
window.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("#bSheet [data-beshtab]");if(!t||!bEdit)return;e.preventDefault();e.stopImmediatePropagation();const to=t.dataset.beshtab;if((bEdit.tab||"")===to)return;bRead();/* what was typed is kept */bEdit.tab=to;bSheet();const b=document.querySelector("#bSheet .bsh");if(b)b.scrollTop=0},true);
window.addEventListener("keydown",e=>{if(bActW&&e.key==="Escape"&&!bTxW){e.preventDefault();bActW=null;bActDraw()}},true);
{const _d=bTxWDraw;bTxWDraw=function(){const r=_d.apply(this,arguments);try{if(!bTxW&&bActW)bActDraw();if(!bTxW&&bEdit&&bEdit.tab==="tx")bSheet()}catch(_){}return r}}

/* v2005: Regular / Extra on a linked transaction. Extras stay linked to the item but don't count toward its goal;
   the item shows them as "+$X extra", the Actual window lists them in their own section, and they do count in the section's Actual total. */
function bActExtra(it){try{const {L}=bActList(it);return L.filter(t=>t.extra).reduce((s,t)=>s+Math.abs(+t.amt||0),0)}catch(_){return 0}}
window.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#bTxWin [data-txwex]");if(!b||!bTxW)return;e.preventDefault();e.stopImmediatePropagation();try{bTxWRead()}catch(_){}
  bTxW.v.extra=b.dataset.txwex==="1";b.parentElement.querySelectorAll("[data-txwex]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)))},true);
{const _d=bTxWDirty;bTxWDirty=function(){return _d.apply(this,arguments)||(!!bTxW&&!!bTxW.v.extra!==!!bTxW.snap.extra)}}
function bExtraMark(h){if(bMockLive())return h;const b=B();
  return h.replace(/(<button type="button" class="[^"]*?(?:bco-r|bi-card|bl-row|bpx-r)[^"]*"[^>]*?data-bedit="([^"]+)"[^>]*>)([\s\S]*?)(<\/button>)/g,(all,open,id,mid,close)=>{const it=b.items.find(i=>String(i.id)===String(id));if(!it)return all;const X=bActExtra(it);if(!X)return all;
    const m=mid.replace(/(<span class="bpa act[^"]*">[\s\S]*?<\/b><\/span>)/,g=>g+`<span class="bpa-x">+${bMoney(X)} extra</span>`);return open+m+close})}
if(typeof bPaidMark0==="function"&&!bPaidMark0.__x){const x0=bPaidMark0;bPaidMark0=function(h){return bExtraMark(x0.call(this,h))};bPaidMark0.__x=1}

window.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#bTxWin [data-txwaskx]");if(!b||!bTxW)return;e.preventDefault();e.stopImmediatePropagation();bTxW.askedX=true;
  const x=b.dataset.txwaskx==="1";document.querySelectorAll("#bTxWin [data-txwex]").forEach(y=>y.setAttribute("aria-pressed",String((y.dataset.txwex==="1")===x)));const _r=bTxWRead;bTxWRead();bTxW.v.extra=x;
  const id=bTxW.id;const o=bTxWRead;bTxWRead=function(){o.apply(this,arguments);if(bTxW)bTxW.v.extra=x};try{bTxWSave()}finally{bTxWRead=o}
  if(!x){const t=LG().find(y=>y.id===id);if(t&&!bTxW){t.xok=1;try{save()}catch(_){}}}},true);
/* v2008: the over-goal amount sits centred between the check and the December pill - equal gap on both sides */
/* v2014: a row that is swiped open is measured as if it were closed - so swiping one item never moves another item's over-goal amount */
function bRowDx(el){const r=el.closest&&el.closest(".bco-r");if(!r||!r.offsetWidth)return 0;const t=getComputedStyle(r).transform;return t&&t!=="none"?new DOMMatrixReadOnly(t).m41*(r.getBoundingClientRect().width/r.offsetWidth):0}
function bIncUpPos0(){try{/* v2033: the compact list (.bco-t) centres it by layout alone (css), no measuring */const us=document.documentElement.classList.contains("phone")?[...document.querySelectorAll("#view .bl-t>b>.binc-up")]:[];if(!us.length)return;
  /* v2010: one shared right edge per panel - the left-most date pill among ALL rows (pills differ in width: "December" vs "Jan 15") */
  const edge=new Map();us.forEach(u=>{const pan=u.closest(".panel")||document.body;if(edge.has(pan))return;let m=Infinity;pan.querySelectorAll("[data-bedit] .bpl").forEach(pl=>{const r=pl.getBoundingClientRect();if(r.width)m=Math.min(m,r.left-bRowDx(pl))});edge.set(pan,m)});
  us.forEach(u=>{const b=u.parentElement,pan=u.closest(".panel")||document.body,pr=edge.get(pan);if(!isFinite(pr))return;const bl=b.getBoundingClientRect().left-bRowDx(b);u.style.setProperty("left",(pr-8-u.offsetWidth-bl)+"px","important")})}catch(_){}}
/* v2034: over-goal amounts = one right-aligned column (all right edges on the same line, like a ledger), the column centred between the longest name and the date.
   Sizes are taken in the row's own units, so a scaled row (iPad upright) comes out the same as any other screen. */
function bIncUpPos(){try{if(document.documentElement.classList.contains("phone"))return bIncUpPos0();/* v2057: nothing in this column moves while an item is swiped open - it used to be centred again without that row, which nudged the other amounts */if(typeof bISw!=="undefined"&&bISw&&bISw.r.isConnected)return;[["#view .bco-r>.bco-t>b",".bco-r"],["#view .bl-row .bl-t>b",".bl-row"]].forEach(([sel,rs])=>{const G=new Map();
  document.querySelectorAll(sel).forEach(b=>{const u=b.querySelector(":scope>.binc-up"),n=b.querySelector(":scope>.bnm"),r=b.closest(rs);if(!u||!n||!r||!r.offsetWidth||(typeof bISw!=="undefined"&&bISw&&bISw.r===r))return;const pan=r.closest(".panel")||document.body;if(!G.has(pan))G.set(pan,[]);G.get(pan).push({b,u,n,r})});
  G.forEach(A=>{A.forEach(x=>{x.b.classList.add("bup-m")});A.forEach(x=>{const w=x.r.getBoundingClientRect(),k=w.width/x.r.offsetWidth,q=x.b.getBoundingClientRect(),c=getComputedStyle(x.b,"::after"),ck=c.content&&c.content!=="none"?(parseFloat(c.width)||0)+(parseFloat(c.marginLeft)||0):0;x.L=(x.n.getBoundingClientRect().right-w.left)/k+ck;x.R=(q.right-w.left)/k;x.A=x.u.getBoundingClientRect().width/k});A.forEach(x=>x.b.classList.remove("bup-m"));
    const R=Math.min(...A.map(x=>x.R)),g=Math.max(8,(R-Math.max(...A.map(x=>x.L))-Math.max(...A.map(x=>x.A)))/2),X=R-g;A.forEach(x=>x.u.style.setProperty("--upr",(x.R-X).toFixed(2)+"px"))})})}catch(e){console.error(e)}}
try{document.fonts&&document.fonts.ready.then(()=>bIncUpPos());addEventListener("resize",()=>{setTimeout(bIncUpPos,120);setTimeout(bIncUpPos,450)})}catch(_){}
(()=>{let q=0;const go=()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;bIncUpPos()})};try{new MutationObserver(go).observe(document.documentElement,{childList:true,subtree:true});addEventListener("resize",go)}catch(_){}})();
/* v2009: the over-goal amount is a fixed column that ends 8px before the date pill, text right-aligned - lines up row to row like a ledger */
/* v2011: ×2 and up - the date pill shows the whole window, e.g. "Dec → May" (start month → last month before the window ends) */
{const _pi2=bPPInfo;bPPInfo=function(it){const r=_pi2.apply(this,arguments);try{const W=bCalcWin(it);if(r&&W&&W.n>1&&!(r.x||[]).some(x=>x.c==="done")){const last=bDate(W.e);last.setDate(last.getDate()-1);const m=d=>bFmtD(d,{month:"short"});const a=bDate(W.s),y=a.getFullYear()!==last.getFullYear();return Object.assign({},r,{t:m(a)+" \u2192 "+m(last)+(y?" \u2019"+String(last.getFullYear()).slice(2):"")})}}catch(e){console.error(e)}return r}}
/* v2012: no limit = a $0 goal - any actual is over it: expense red with −, income green with + */

/* v2013: items have no three dots - swipe an item left (or drag it with a mouse) for its actions: Calculator, Hide / Show, and Reset / Remove when they apply.
   Same feel as the group swipe: 1:1 with the finger, eases open past half-way, springs back otherwise. The buttons press the hidden menu's own ones (.bkm-menu). */
let bISw=null;
function bISwMake(r){const m=r.querySelector(":scope>.bkm-menu"),src=m?[...m.children].filter(o=>!o.matches(".bcalc-b,.bcalc-rs")):[];/* v2041: no Calculator / Reset here, the frequency does that */if(!src.length)return null;const par=r.parentElement;if(getComputedStyle(par).position==="static")par.style.position="relative";par.style.overflowX="clip";
  const w=66,H=r.offsetHeight,b=document.createElement("div");b.className="bi-acts";
  src.forEach(o=>{const c=o.classList,hid=c.contains("bi-x")&&o.getAttribute("aria-pressed")==="true",k=c.contains("bcalc-b")?["calc","Calculator"]:c.contains("bcalc-rs")?["rs","Reset"]:c.contains("bi-x")?["hide",hid?"Show":"Hide"]:["rm","Remove"];
    const n=document.createElement("button");n.type="button";n.className="bi-act "+k[0];n.style.width=w+"px";const g=o.querySelector("svg");n.innerHTML=(g?g.outerHTML:"")+`<span>${k[1]}</span>`;
    n.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();if(b.dataset.go)return;b.dataset.go=1;/* v2036: the row slides back first, then the button does its thing */const id=r.dataset.bid,at=["data-bcalcrs","data-bcalc","data-bxt","data-bmockx"].find(q=>o.hasAttribute(q));bISwClose();setTimeout(()=>{const t=o.isConnected?o:at&&document.querySelector(`#view .bco-r[data-bid="${CSS.escape(id||"")}"] .bkm-menu [${at}]`);if(t)t.click()},270)});b.append(n)});
  b.style.cssText=`position:absolute;right:${par.clientWidth-r.offsetLeft-r.offsetWidth}px;top:${r.offsetTop}px;height:${H}px;width:0;display:flex;justify-content:flex-end;overflow:hidden`;/* v2015: the buttons never move - the item slides off them */
  /* v2014: the group's coloured line stays put, only the item slides behind it */
  const cs=getComputedStyle(r),l=document.createElement("i");l.className="bi-line";l.style.cssText=`position:absolute;left:${r.offsetLeft+r.clientLeft}px;top:${r.offsetTop}px;height:${H}px;width:4px;background:${cs.getPropertyValue("--cc")};opacity:${cs.opacity};z-index:4;pointer-events:none`;
  par.insertBefore(b,r);par.insertBefore(l,r);return {r,b,l,W:w*src.length,x:0}}
function bISwSet(S,x,ms){const d=ms?`${ms}ms ${BGEASE}`:"0s";S.x=x;S.r.style.transition=`transform ${d},clip-path ${d}`;S.b.style.transition=`width ${d}`;S.r.style.transform=x?`translateX(${-x}px)`:"";/* never slides out past the panel edge */S.r.style.clipPath=`inset(-14px 0 -14px ${x>0?x+4:0}px)`;S.b.style.width=Math.max(0,x)+"px"}
function bISwClose(now){const S=bISw;if(!S)return;bISw=null;if(now){S.r.style.transition="";S.r.style.transform="";S.r.style.clipPath="";S.b.remove();S.l.remove();return}bISwSet(S,0,260);setTimeout(()=>{try{S.b.remove();S.l.remove();S.r.style.transition="";if(bISw&&bISw.r===S.r)return;S.r.style.clipPath=""}catch(_){}},280)}
(()=>{let st=null,T=0;
  document.addEventListener("pointerdown",e=>{if(!e.isPrimary||e.button>0)return;if(bISw&&!bISw.r.isConnected)bISw=null;const q=e.target.closest?e.target:null,r=q&&q.closest("#view .bco-r");if(bISw&&!(q&&q.closest(".bi-acts"))&&bISw.r!==r){T=Date.now();bISwClose()}if(!r)return;
    /* the row can be drawn scaled on iPad: finger distance -> row distance */
    const k=r.offsetWidth?r.getBoundingClientRect().width/r.offsetWidth:1;st={r,k:k||1,x0:e.clientX,y0:e.clientY,t:Date.now(),base:bISw&&bISw.r===r?bISw.x:0,on:false,dead:false}},true);
  document.addEventListener("pointermove",e=>{if(!st||st.dead)return;const dx=e.clientX-st.x0,dy=e.clientY-st.y0;
    if(!st.on){if(Math.abs(dy)>8&&!bSideways(dx,dy)){st.dead=true;return}if(Math.abs(dx)<6)return;if(document.querySelector(".cm-menu")||(!st.base&&dx>0)){st.dead=true;return}
      if(!bISw||bISw.r!==st.r){bISwClose(true);bISw=bISwMake(st.r);if(!bISw){st.dead=true;return}}st.on=true}
    const S=bISw;if(!S){st.dead=true;return}const W=S.W;let x=st.base-dx/st.k;if(x<0)x=0;if(x>W)x=W;/* v2015: stops dead at the end, no spring back */bISwSet(S,x,0)},true);
  const end=()=>{const s=st;st=null;if(s&&s.dead)T=Date.now();if(!s||!s.on||!bISw)return;T=Date.now();const S=bISw,o=s.base?S.x>S.W*.7:S.x>S.W*.4||(S.x>16&&T-s.t<280);/* v2037: a quick flick opens it too */if(o)bISwSet(S,S.W,260);else bISwClose()};
  document.addEventListener("pointerup",end,true);document.addEventListener("pointercancel",end,true);
  /* a swipe, or a tap on an open row, never opens the item */
  window.addEventListener("click",e=>{const r=e.target.closest&&e.target.closest("#view .bco-r");if(!r||!e.isTrusted||e.target.closest(".bkm-menu"))return;const open=bISw&&bISw.r===r;if(!open&&Date.now()-T>400)return;e.preventDefault();e.stopImmediatePropagation();if(open&&Date.now()-T>400)bISwClose()},true)})();

/* v2016: Bank - on top of Transactions. The accounts you type in yourself: bank, type, balance. Stored in data.banks, so they sync like everything else. */
const BNKT={chk:["Checking","#5b8cff"],sav:["Savings","#3ddc84"],cash:["Cash","#facc15"],cc:["Credit card","#ff6b7a"]};
const BNKI={chk:'<path d="M3 10l9-6 9 6M5 10v8M10 10v8M14 10v8M19 10v8M3 20h18"/>',sav:'<path d="M12 3v18M16.5 7.5C15.5 6.3 14 6 12 6c-2.5 0-4.5 1-4.5 3s2 2.7 4.5 3 4.5 1 4.5 3-2 3-4.5 3c-2 0-3.7-.5-4.700-1.800"/>',cash:'<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>',cc:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 10h18M7 15h4"/>'};
const BNKS=["Ally","American Express","Bank of America","Capital One","Cash App","Charles Schwab","Chase","Chime","Citi","Citizens","Discover","Marcus","Navy Federal","PNC","SoFi","TD Bank","Truist","U.S. Bank","USAA","Venmo","Wells Fargo"];
const bBanks=()=>Array.isArray(data.banks)?data.banks:[];
const bnkVal=a=>a.type==="cc"?-(+a.bal||0):(+a.bal||0);
const bnkFmt=v=>(v<-0.004?"\u2212":"")+bMoney(Math.abs(v),2);
let bnkW=null;
/* v2017: the amount fills in from the right, always $0.00 - 1 = 0.01, 12 = 0.12, 100 = 1.00 */
function bnkCents(s){s=String(s==null?"":s);const neg=/[-\u2212]/.test(s),d=s.replace(/\D/g,"").replace(/^0+/,"").slice(0,11).padStart(3,"0");return (neg?"\u2212":"")+d.slice(0,-2).replace(/\B(?=(\d{3})+$)/g,",")+"."+d.slice(-2)}
const bnkEnd=i=>{try{i.setSelectionRange(i.value.length,i.value.length)}catch(_){}};
document.addEventListener("input",e=>{const i=e.target;if(!i.classList||!i.classList.contains("cents"))return;i.value=bnkCents(i.value);bnkEnd(i)},true);
/* first tap selects the old amount, so typing replaces it; a pasted 2,480.5 or 2500 is taken as dollars */
document.addEventListener("focusin",e=>{const i=e.target;if(i.classList&&i.classList.contains("cents"))setTimeout(()=>{if(document.activeElement===i)try{i.setSelectionRange(0,i.value.length)}catch(_){}},30)});
document.addEventListener("paste",e=>{const i=e.target;if(!i.classList||!i.classList.contains("cents"))return;e.preventDefault();const n=Number(((e.clipboardData&&e.clipboardData.getData("text"))||"").replace(/[$,\s]/g,"").replace(/^\u2212/,"-"));if(isFinite(n))i.value=bnkCents(n.toFixed(2));bnkEnd(i)},true);
/* v2018: a small month graph per account. a.hist = one balance per day it was changed ({id:"2026-12-27",b:2480.55}); the id keeps two devices' days merging cleanly.
   Straight line between saved balances, level up to today; days before the first saved balance are a dotted line - never made up. */
const BNKDAYS=30;
function bnkHist(a){const h=(Array.isArray(a.hist)?a.hist:[]).filter(x=>x&&x.id&&isFinite(x.b)).slice().sort((x,y)=>x.id<y.id?-1:1);return h.length?h:[{id:a.ut||today(),b:+a.bal||0}]}
function bnkNote(a,bal){const h=Array.isArray(a.hist)?bnkHist(a):(a.bal!=null?[{id:a.ut||today(),b:+a.bal||0}]:[]),d=today(),x=h.find(q=>q.id===d);if(x)x.b=bal;else h.push({id:d,b:bal});a.hist=h.slice(-730)}
function bnkSpark(a){const t1=bDate(today()).getTime(),day=864e5,t0=t1-BNKDAYS*day,sg=a.type==="cc"?-1:1,P=bnkHist(a).map(x=>({t:Math.min(bDate(x.id).getTime(),t1),v:sg*x.b})),pts=[];
  const before=P.filter(q=>q.t<=t0),inW=P.filter(q=>q.t>t0);if(before.length){const l=before[before.length-1],n=inW[0];pts.push({t:t0,v:n?l.v+(n.v-l.v)*(t0-l.t)/(n.t-l.t):l.v})}pts.push(...inW);const L=pts[pts.length-1];if(L.t<t1)pts.push({t:t1,v:L.v});
  const vs=pts.map(q=>q.v),lo=Math.min(...vs),hi=Math.max(...vs),pad=Math.max(hi-lo,Math.abs(hi)*.04,.01),mid=(hi+lo)/2,X=t=>+((t-t0)/(t1-t0)*100).toFixed(2),Y=v=>+(16-(v-mid)/pad*22).toFixed(2);
  const d=pts.map((q,i)=>(i?"L":"M")+X(q.t)+" "+Y(q.v)).join(""),f=pts[0],e=pts[pts.length-1],df=e.v-f.v,lab=pts.length<2?"Graph starts today":`Last 30 days: ${Math.abs(df)<.005?"no change":(df>0?"up ":"down ")+bMoney(Math.abs(df),2)}`;
  return `<span class="bnk-g" role="img" aria-label="${esc(lab)}" title="${esc(lab)}"><svg viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true">${X(f.t)>1?`<path class="no" d="M0 ${Y(f.v)}H${X(f.t)}"/>`:""}${pts.length>1?`<path class="ar" d="${d}L${X(e.t)} 32L${X(f.t)} 32Z"/><path class="ln" d="${d}"/>`:""}</svg><i style="top:${(Y(e.v)/32*100).toFixed(1)}%"></i></span>`}
const bnkView=()=>(data.prefs||{}).bankView==="all"?"all":"sec";
function bBankHtml(){const L=bBanks(),T=L.reduce((s,a)=>s+bnkVal(a),0);
  const sec=bnkView()==="sec",row=a=>{const [tn,c]=BNKT[a.type]||BNKT.chk,v=bnkVal(a),d=a.ut?bFmtD(bDate(a.ut),{month:"short",day:"numeric"}):"";
    return `<button type="button" class="bnk-r" data-bnk="${esc(a.id)}" style="--bc:${c}"><span class="bnk-i"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${BNKI[a.type]||BNKI.chk}</svg></span><span class="bnk-t"><b>${esc(a.bank)}</b>${(x=>x.length?`<small>${x.join(" \u00b7 ")}</small>`:"")([(sec?"":`<i>${tn}</i>`)+(a.last4?`${sec?"":" "}\u00b7\u00b7${esc(a.last4)}`:""),a.name?esc(a.name):""].filter(Boolean))}</span>${bnkSpark(a)}<span class="bnk-v"><b class="${v<-0.004?"neg":""}">${bnkFmt(v)}</b>${d?`<small>Updated ${esc(d)}</small>`:""}</span></button>`};
  /* v2019: two views - all together, or in sections by type (made by themselves, only the types you have) */
  const rows=!sec?L.map(row).join(""):["chk","sav","cash","cc"].map(k=>{const A=L.filter(a=>(BNKT[a.type]?a.type:"chk")===k);if(!A.length)return "";const t=A.reduce((s,a)=>s+bnkVal(a),0);return `<div class="bnk-s" style="--bc:${BNKT[k][1]}"><b>${k==="cc"?"Credit":BNKT[k][0]}</b><strong>${bnkFmt(t)}</strong></div>${A.map(row).join("")}`}).join("");
  return `<div class="bnk-h"><b>Bank</b>${L.length?`<span class="bnk-vw" role="group" aria-label="View"><button type="button" data-bnkvw="all" aria-pressed="${!sec}" aria-label="All together" title="All together"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button><button type="button" data-bnkvw="sec" aria-pressed="${sec}" aria-label="In sections" title="In sections"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="16" height="6.5" rx="1.5"/></svg></button></span>`:""}${L.length?`<span class="bnk-tot"><small>Total</small><strong class="${T<-0.004?"neg":""}">${bnkFmt(T)}</strong></span>`:""}<button type="button" class="bnk-add" data-bnk="" aria-label="Add an account"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div>${rows||`<button type="button" class="bnk-empty" data-bnk="">Add your first account</button>`}`}
function bBankPut(){try{if(tab!=="budget")return;coSync();const lg=document.getElementById("bLedger");let p=document.getElementById("bBank");if(!lg){if(p)p.remove();const g=document.getElementById("bGoal");if(g)g.remove();return}bGoalPut(lg);
  if(!p){p=document.createElement("div");p.id="bBank";p.className="panel bnk"}const h=bBankHtml();if(p.__h!==h||!p.firstChild){p.innerHTML=h;p.__h=h}const nx=document.getElementById("bGoal")||lg;if(p.nextElementSibling!==nx)nx.before(p)}catch(e){console.error(e)}}
if(typeof render==="function"&&!render.__bank){const r0=render;render=function(){const r=r0.apply(this,arguments);bBankPut();return r};render.__bank=1}
if(!bSplit.__bank){const s0=bSplit;bSplit=function(){const r=s0.apply(this,arguments);bBankPut();return r};bSplit.__bank=1}
/* the window: add or change one account */
function bnkOpen(id){const a=id?bBanks().find(x=>String(x.id)===String(id)):null;if(id&&!a)return;bnkW={id:a?a.id:"",v:a?{bank:a.bank||"",type:a.type||"chk",name:a.name||"",last4:a.last4||"",bal:bnkCents((+a.bal||0).toFixed(2))}:{bank:"",type:"chk",name:"",last4:"",bal:"0.00"},del:false,err:""};bnkW.snap=JSON.stringify(bnkW.v);bnkDraw();if(!a)setTimeout(()=>{const i=document.getElementById("bnkB");i&&i.focus()},60)}
function bnkRead(){if(!bnkW||!document.getElementById("bnkB"))return;const g=i=>document.getElementById(i).value;Object.assign(bnkW.v,{bank:g("bnkB"),name:g("bnkN"),last4:g("bnkL"),bal:g("bnkA")})}
function bnkClose(){bnkW=null;bnkDraw()}
function bnkDraw(){let el=document.getElementById("bBankWin");const W=bnkW;if(!W){if(el)el.remove();document.documentElement.classList.remove("bnk-open");return}const v=W.v,cc=v.type==="cc";
  const h=`<div class="bnk-back" data-bnkback></div><div class="bnk-w" role="dialog" aria-modal="true" aria-label="${W.id?"Edit account":"Add account"}"><div class="bnk-wh"><b>${W.id?"Edit account":"Add account"}</b><button type="button" data-bnkx aria-label="Close">\u2715</button></div>
   <form id="bnkF" autocomplete="off" novalidate><label>Bank<input id="bnkB" list="bnkList" value="${esc(v.bank)}" placeholder="Chase, Ally\u2026" maxlength="40" autocapitalize="words" enterkeyhint="done"></label><datalist id="bnkList">${[...new Set([...coAll().map(x=>x.name),...BNKS])].map(n=>`<option value="${esc(n)}">`).join("")}</datalist>
   <div class="bnk-l">Type<div class="bnk-seg">${Object.entries(BNKT).map(([k,[n,c]])=>`<button type="button" data-bnkt="${k}" aria-pressed="${v.type===k}" style="--bc:${c}">${n}</button>`).join("")}</div></div>
   <label>${cc?"How much you owe":"How much is in it"}<span class="bnk-amt" style="--bc:${(BNKT[v.type]||BNKT.chk)[1]}">$<input id="bnkA" class="cents" inputmode="numeric" value="${esc(v.bal)}" placeholder="0.00" enterkeyhint="done"></span></label>
   <div class="bnk-2"><label><span>Nickname <em>optional</em></span><input id="bnkN" value="${esc(v.name)}" placeholder="Bills, Emergency\u2026" maxlength="40" enterkeyhint="done"></label><label><span>Last 4 digits <em>optional</em></span><input id="bnkL" inputmode="numeric" maxlength="4" value="${esc(v.last4)}" placeholder="1234" enterkeyhint="done"></label></div>
   ${W.err?`<p class="bnk-err" role="alert">${esc(W.err)}</p>`:""}<div class="bnk-f">${W.id?`<button type="button" class="btn bnk-del" data-bnkdel>Delete</button>`:""}<span></span><button type="button" class="btn" data-bnkx>Cancel</button><button type="submit" class="btn primary">Save</button></div></form>
   ${W.del?`<div class="bnk-ask"><div><b>Delete this account?</b><p>${esc(v.bank)} \u00b7 ${BNKT[v.type][0]}</p><div><button type="button" class="btn danger" data-bnkdelok>Delete</button><button type="button" class="btn" data-bnkdelno>Keep it</button></div></div></div>`:""}</div>`;
  if(!el){el=document.createElement("div");el.id="bBankWin";document.body.appendChild(el)}el.innerHTML=h;document.documentElement.classList.add("bnk-open")}
function bnkSave(){const W=bnkW;if(!W)return;bnkRead();const v=W.v,bank=v.bank.trim(),raw=v.bal.replace(/[$,\s]/g,"").replace(/^\u2212/,"-"),n=Number(raw);
  const miss=!bank?["Type the name of the bank","bnkB"]:raw===""?["Type how much is in it","bnkA"]:!isFinite(n)?["That amount isn't a number","bnkA"]:v.last4.trim()&&!/^\d{1,4}$/.test(v.last4.trim())?["Last 4 digits: numbers only","bnkL"]:null;
  if(miss){W.err=miss[0];bnkDraw();const i=document.getElementById(miss[1]);i&&i.focus();return}
  const bal=Math.round(n*100)/100,f={bank:coName(bank),bk:coId(bank,true),type:v.type,name:v.name.trim(),last4:v.last4.trim(),bal:v.type==="cc"?Math.abs(bal):bal},a=W.id?bBanks().find(x=>x.id===W.id):null;if(!Array.isArray(data.banks))data.banks=[];
  if(a){if(+a.bal!==f.bal){bnkNote(a,f.bal);a.ut=today()}Object.assign(a,f)}else data.banks.push(Object.assign({id:uid(),ut:today(),hist:[{id:today(),b:f.bal}]},f));bnkClose();save();bBankPut();toast(a?"Saved":f.bank+" added")}
document.addEventListener("click",e=>{const q=s=>e.target.closest&&e.target.closest(s);let t=q("#bBank [data-bnkvw]");if(t){e.preventDefault();e.stopImmediatePropagation();if(bnkView()!==t.dataset.bnkvw){data.prefs=Object.assign({},data.prefs,{bankView:t.dataset.bnkvw});save();bBankPut()}return}t=q("#bBank [data-bnk]");if(t){e.preventDefault();e.stopImmediatePropagation();if(t.dataset.bnk)bnkTxOpen(t.dataset.bnk);else bnkOpen("");return}if(!bnkW||!q("#bBankWin"))return;
  if(q("[data-bnkx]"))return bnkClose();if(q("[data-bnkback]")){bnkRead();if(JSON.stringify(bnkW.v)===bnkW.snap)bnkClose();return}
  if((t=q("[data-bnkt]"))){bnkRead();bnkW.v.type=t.dataset.bnkt;bnkDraw();return}
  if(q("[data-bnkdelok]")){const id=bnkW.id;data.banks=bBanks().filter(x=>x.id!==id);bnkClose();save();bBankPut();toast("Account deleted");return}
  if(q("[data-bnkdelno]")){bnkW.del=false;bnkDraw();return}if(q("[data-bnkdel]")){bnkRead();bnkW.del=true;bnkDraw()}},true);
document.addEventListener("submit",e=>{if(e.target.id==="bnkF"){e.preventDefault();e.stopImmediatePropagation();bnkSave()}},true);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&bnkW){e.preventDefault();e.stopImmediatePropagation();bnkClose()}},true);

/* v2021: Saving for - what you're saving up for, worked out from everything: income, bills, day-to-day spending, bank balances. Stored in data.saveGoals (top = first in line).
   "Goal" already means the planned amount of a budget item, so these are never called goals on screen. */
const GLE=["✈️","🚗","🏠","🛟","🎁","💻","📱","🎓","💍","🛋️","🐶","⭐"],GLC=["#c084fc","#22d3ee","#fb923c","#f472b6","#a3e635","#7c9cff"];
const glAll=()=>Array.isArray(data.saveGoals)?data.saveGoals:[];
const glMon=(M,k)=>{const d=new Date(+M.slice(0,4),+M.slice(5,7)-1+k,1);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")};
const glDiff=(a,b)=>(+b.slice(0,4)-+a.slice(0,4))*12+(+b.slice(5,7)-+a.slice(5,7));
const glLab=M=>new Date(+M.slice(0,4),+M.slice(5,7)-1,1).toLocaleDateString(undefined,{month:"short",year:"numeric"});
/* a normal month. Bills = the plan. Everything else = Extras + transactions beyond the plan of their category, so nothing is counted twice:
   a category costs whichever is more, its plan or what really went out. Uses up to 3 finished months; before there is one, this month so far. */
function glMonth(){const S=bStats(),M0=today().slice(0,7),b=B(),bills=S.subs+S.bills,sp=b.spends.filter(s=>s.kind!=="inc"&&s.d),tx=LG().filter(t=>t.kind==="exp"&&t.date);
  const one=M=>{const X=sp.filter(s=>s.d.slice(0,7)===M),T=tx.filter(t=>t.date.slice(0,7)===M),used=new Set(),C={},O={};
    T.forEach(t=>{const c=t.cat||"No category";C[c]=(C[c]||0)+Math.abs(+t.amt||0)});
    X.forEach(s=>{const a=bSpAmt(s),m=T.find(t=>!used.has(t)&&Math.abs(Math.abs(+t.amt||0)-a)<.005&&Math.abs(bDate(t.date)-bDate(s.d))<=3*864e5);if(m){used.add(m);return}const c=s.sg||s.cat||"Extras";O[c]=(O[c]||0)+a});
    Object.keys(C).forEach(c=>{const over=C[c]-(S.fixCat[c]||0);if(over>.005)O[c]=(O[c]||0)+over});return O};
  let Ms=[1,2,3].map(k=>glMon(M0,-k)).filter(M=>sp.some(s=>s.d.slice(0,7)===M)||tx.some(t=>t.date.slice(0,7)===M));const past=Ms.length>0;if(!past)Ms=[M0];
  const by={};Ms.forEach(M=>{const O=one(M);Object.keys(O).forEach(c=>by[c]=(by[c]||0)+O[c]/Ms.length)});const other=Object.values(by).reduce((a,v)=>a+v,0);
  return {inc:S.inc,bills,other,by,n:past?Ms.length:0,free:S.inc-bills-other}}
/* what's saved: typed in, or read from a bank account. Several on one account fill up in order, so the same dollar never counts twice */
function glSaved(){const left={},o={};bBanks().forEach(a=>left[a.id]=Math.max(0,+a.bal||0));glAll().forEach(g=>{if(g.acct&&left[g.acct]!=null){const v=Math.min(left[g.acct],+g.target||0);left[g.acct]-=v;o[g.id]=v}else o[g.id]=g.acct?0:+g.saved||0});return o}
/* month by month: the ones with a date take what they need first (soonest first), the rest goes down the list */
function glPlan(free,saved){const M0=today().slice(0,7),G=glAll().map(g=>({g,rem:Math.max(0,(+g.target||0)-(saved[g.id]||0)),need:0,put:0,done:null,m:g.by?Math.max(1,glDiff(M0,g.by)):0})),D=G.filter(x=>x.m).sort((a,b)=>a.m-b.m),U=G.filter(x=>!x.m);
  G.forEach(x=>{if(x.rem<.005){x.rem=0;x.done=0}if(x.m)x.need=x.rem/x.m});
  for(let k=1;k<=600&&free>.005&&G.some(x=>x.rem>0);k++){let F=free;const give=(x,v)=>{v=Math.min(v,F,x.rem);if(v<=0)return;x.rem-=v;F-=v;if(k===1)x.put+=v;if(x.rem<.005){x.rem=0;x.done=k}};D.forEach(x=>give(x,x.rem/Math.max(1,x.m-k+1)));U.forEach(x=>give(x,x.rem))}
  return {G,sum:G.reduce((a,x)=>a+x.put,0)}}
const glR=v=>bMoney(Math.round(v),0),glUp=v=>bMoney(Math.ceil(v-.01),0);
/* one useful nudge: spending a bit less, and exactly what it buys you */
function glTip(M,saved,P){const M0=today().slice(0,7),top=Object.entries(M.by).sort((a,b)=>b[1]-a[1])[0],from=top&&top[1]>=1?` Most of your other spending is ${esc(top[0])}, about ${glR(top[1])} a month.`:"";
  if(M.inc<=0)return "Add your income on the left, so this can work out what you can put away.";
  if(M.free<=0)return `Right now about ${glR(-M.free)} more goes out than comes in each month, so there is nothing to put away yet.${from}`;
  const sh=P.G.find(x=>x.m&&x.done!==0&&x.need-x.put>.5);if(sh){const n=sh.need-sh.put;return n<=M.other?`Spend ${glUp(n)} less a month and ${esc(sh.g.name)} is ready by ${glLab(sh.g.by)}.${from}`:`${esc(sh.g.name)} needs ${glUp(n)} more a month to be ready by ${glLab(sh.g.by)}. A later date would fix it.`}
  if(M.other<50)return "";const Q=glPlan(M.free+50,saved);let best=null;P.G.forEach((x,i)=>{const y=Q.G[i];if(!x.m&&x.done&&y.done&&x.done-y.done>0&&(!best||x.done-y.done>best.d))best={x,d:x.done-y.done}});
  return best?`Spend $50 less a month and ${esc(best.x.g.name)} is ready ${best.d} month${best.d===1?"":"s"} sooner.${from}`.replace("$50",glR(50)):""}
function bGoalHtml(){const L=glAll(),M=glMonth(),saved=glSaved(),P=glPlan(M.free,saved),M0=today().slice(0,7),left=M.free-P.sum;
  const tot=Math.max(M.inc,M.bills+M.other,.01),seg=[["Bills",M.bills,"#ff6b7a"],["Other spending",M.other,"#fbbf24"],["Saving",P.sum,"#3ddc84"],["Left",Math.max(0,left),"#5b6785"]].filter(x=>x[1]>.5);
  const flow=M.inc>0||M.bills+M.other>0?`<div class="gl-flow"><div class="gl-bar" aria-hidden="true">${seg.map(([n,v,c])=>`<i style="width:${(v/tot*100).toFixed(2)}%;background:${c}"></i>`).join("")}</div><div class="gl-leg">${seg.map(([n,v,c])=>`<span><i style="background:${c}"></i>${n} <b>${glR(v)}</b></span>`).join("")}</div></div>`:"";
  const rows=P.G.map((x,i)=>{const g=x.g,sv=saved[g.id]||0,t=+g.target||0,pc=t?Math.min(100,sv/t*100):0,ac=g.acct&&bBanks().find(a=>a.id===g.acct),c=g.c||GLC[i%GLC.length];
    const late=x.m&&(x.done===null||x.done>x.m),st=x.done===0?["Ready","You did it","ok"]:x.put<.5&&x.done===null&&!x.m?["Not yet","Nothing to put in","bad"]:[x.put>=.5||late?glR(x.put)+" a month":"Up next",late?(x.done?`Ready ${glLab(glMon(M0,x.done))}, not ${glLab(g.by)}`:`Won't make ${glLab(g.by)}`):x.done?`Ready ${glLab(glMon(M0,x.done))}`:"",""],/* v2024: too little going in - also say what it would take to make the date */need=late&&x.need-x.put>.5?`<em>Needs ${glUp(x.need)} a month</em>`:"";
    return `<button type="button" class="gl-r" data-gl="${esc(g.id)}" style="--bc:${c}"><span class="gl-e" aria-hidden="true">${esc(g.e||"⭐")}</span><span class="gl-t"><b>${esc(g.name)}</b><small><i>${bMoney(sv,0)}</i> of ${bMoney(t,0)}${ac?` · in ${esc(ac.bank)}`:""}</small></span><span class="gl-s ${st[2]}"><b>${st[0]}</b><small>${st[1]}</small>${need}</span><span class="gl-p" role="img" aria-label="${Math.floor(pc)}% saved"><i style="width:${pc.toFixed(1)}%"></i></span></button>`}).join("");
  const tip=glTip(M,saved,P);
  return `<div class="bnk-h"><b>Saving for</b><span class="bnk-tot"><small>Free a month</small><strong class="${M.free<0?"neg":""}">${(M.free<0?"−":"")+glR(Math.abs(M.free))}</strong></span><button type="button" class="bnk-add" data-gl="" aria-label="Add something to save for"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div>${flow}${rows||`<button type="button" class="bnk-empty" data-gl="">What are you saving up for?</button>`}${tip&&(L.length||M.free<=0)?`<p class="gl-tip">${tip}</p>`:""}`}
function bGoalPut(lg){try{lg=lg||document.getElementById("bLedger");if(!lg)return;let p=document.getElementById("bGoal");if(!p){p=document.createElement("div");p.id="bGoal";p.className="panel bnk"}const h=bGoalHtml();if(p.__h!==h||!p.firstChild){p.innerHTML=h;p.__h=h}if(p.nextElementSibling!==lg)lg.before(p)}catch(e){console.error(e)}}
if(typeof bLgRe==="function"&&!bLgRe.__goal){const r0=bLgRe;bLgRe=function(){const r=r0.apply(this,arguments);if(tab==="budget")bBankPut();return r};bLgRe.__goal=1}
/* the window */
let glW=null;
function glOpen(id){const g=id?glAll().find(x=>x.id===id):null;if(id&&!g)return;glW={id:g?g.id:"",del:false,err:"",v:g?{name:g.name,e:g.e||"⭐",target:bnkCents((+g.target||0).toFixed(2)),saved:bnkCents((+g.saved||0).toFixed(2)),acct:g.acct||"",by:g.by||""}:{name:"",e:"✈️",target:"0.00",saved:"0.00",acct:"",by:""}};glW.snap=JSON.stringify(glW.v);glDraw();if(!g)setTimeout(()=>{const i=document.getElementById("glN");i&&i.focus()},60)}
function glRead(){if(!glW||!document.getElementById("glN"))return;const g=i=>{const e=document.getElementById(i);return e?e.value:null},v=glW.v;v.name=g("glN");v.target=g("glT");v.acct=g("glA")||"";v.by=g("glB");const s=g("glS");if(s!=null)v.saved=s}
function glClose(){glW=null;glDraw()}
function glDraw(){let el=document.getElementById("bGoalWin");const W=glW;if(!W){if(el)el.remove();document.documentElement.classList.remove("bnk-open");return}const v=W.v,M0=today().slice(0,7),A=bBanks().filter(a=>a.type!=="cc"),ac=A.find(a=>a.id===v.acct),ms=Array.from({length:72},(_,i)=>glMon(M0,i+1));if(v.by&&!ms.includes(v.by))ms.unshift(v.by);
  const h=`<div class="bnk-back" data-glback></div><div class="bnk-w" role="dialog" aria-modal="true" aria-label="Saving for"><div class="bnk-wh"><b>${W.id?"Edit":"What are you saving for?"}</b><button type="button" data-glx aria-label="Close">✕</button></div>
   <form id="glF" autocomplete="off" novalidate><label>Name<input id="glN" value="${esc(v.name)}" placeholder="Trip, car, rainy day…" maxlength="40" enterkeyhint="done"></label>
   <div class="gl-es" role="group" aria-label="Picture">${GLE.map(e=>`<button type="button" data-gle="${e}" aria-pressed="${v.e===e}">${e}</button>`).join("")}</div>
   <label>How much you need<span class="bnk-amt" style="--bc:#c084fc">$<input id="glT" class="cents" inputmode="numeric" value="${esc(v.target)}" enterkeyhint="done"></span></label>
   <div class="bnk-2"><label>Where the money is<select id="glA"><option value="">I'll type it in</option>${A.map(a=>`<option value="${esc(a.id)}"${a.id===v.acct?" selected":""}>${esc(a.bank)}${a.name?" · "+esc(a.name):""}</option>`).join("")}</select></label>${ac?`<div class="bnk-l">Saved so far<span class="gl-now">${bMoney(Math.max(0,+ac.bal||0),2)}</span></div>`:`<label>Saved so far<input id="glS" class="cents" inputmode="numeric" value="${esc(v.saved)}" enterkeyhint="done"></label>`}</div>
   <label>Ready by<select id="glB"><option value="">No rush</option>${ms.map(m=>`<option value="${m}"${m===v.by?" selected":""}>${glLab(m)}</option>`).join("")}</select></label>
   ${W.err?`<p class="bnk-err" role="alert">${esc(W.err)}</p>`:""}<div class="bnk-f">${W.id?`<button type="button" class="btn bnk-del" data-gldel>Delete</button>${glAll()[0]&&glAll()[0].id!==W.id?`<button type="button" class="btn" data-gltop>Put first</button>`:""}`:""}<span></span><button type="button" class="btn" data-glx>Cancel</button><button type="submit" class="btn primary">Save</button></div></form>
   ${W.del?`<div class="bnk-ask"><div><b>Delete ${esc(v.name)}?</b><p>Your money and accounts stay the same.</p><div><button type="button" class="btn danger" data-gldelok>Delete</button><button type="button" class="btn" data-gldelno>Keep it</button></div></div></div>`:""}</div>`;
  if(!el){el=document.createElement("div");el.id="bGoalWin";document.body.appendChild(el)}el.innerHTML=h;document.documentElement.classList.add("bnk-open")}
const glNum=s=>+String(s||"").replace(/[^\d.]/g,"")||0;
function glSave(){const W=glW;if(!W)return;glRead();const v=W.v,name=v.name.trim(),target=glNum(v.target),miss=!name?["Give it a name","glN"]:target<=0?["Type how much you need","glT"]:null;if(miss){W.err=miss[0];glDraw();const i=document.getElementById(miss[1]);i&&i.focus();return}
  const f={name,e:v.e,target,saved:glNum(v.saved),acct:v.acct,by:v.by},g=W.id?glAll().find(x=>x.id===W.id):null;if(!Array.isArray(data.saveGoals))data.saveGoals=[];if(g)Object.assign(g,f);else data.saveGoals.push(Object.assign({id:uid(),c:GLC.find(c=>!glAll().some(x=>x.c===c))||GLC[glAll().length%GLC.length]},f));glClose();save();bBankPut();toast(g?"Saved":name+" added")}
document.addEventListener("click",e=>{const q=s=>e.target.closest&&e.target.closest(s);let t=q("#bGoal [data-gl]");if(t){e.preventDefault();e.stopImmediatePropagation();glOpen(t.dataset.gl);return}if(!glW||!q("#bGoalWin"))return;
  if(q("[data-glx]"))return glClose();if(q("[data-glback]")){glRead();if(JSON.stringify(glW.v)===glW.snap)glClose();return}
  if((t=q("[data-gle]"))){glW.v.e=t.dataset.gle;document.querySelectorAll("#bGoalWin [data-gle]").forEach(b=>b.setAttribute("aria-pressed",String(b===t)));return}
  if(q("[data-gltop]")){const id=glW.id;data.saveGoals=[...glAll().filter(x=>x.id===id),...glAll().filter(x=>x.id!==id)];glClose();save();bBankPut();toast("Moved to the top");return}
  if(q("[data-gldelok]")){const id=glW.id;data.saveGoals=glAll().filter(x=>x.id!==id);glClose();save();bBankPut();toast("Deleted");return}
  if(q("[data-gldelno]")){glW.del=false;glDraw();return}if(q("[data-gldel]")){glRead();glW.del=true;glDraw()}},true);
document.addEventListener("change",e=>{if(e.target.id==="glA"&&glW){glRead();glDraw()}},true);
document.addEventListener("submit",e=>{if(e.target.id==="glF"){e.preventDefault();e.stopImmediatePropagation();glSave()}},true);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&glW){e.preventDefault();e.stopImmediatePropagation();glClose()}},true);
/* v2020: imported transactions keep the bank's name (t.bank) - the one you picked, or the one detected on Auto - for the Bank panel */
function bLgBankName(code){const f=BLGBANKS.find(b=>b[0]===code);return f&&code!=="auto"&&code!=="other"?f[1]:""}
/* v2021: the transaction window shows the bank it was imported from */
/* v2021: each transaction row shows its bank on the line under the name */
/* v2021: transactions imported before v2020 - fill in the bank name from the bank they were imported with (only when a bank was picked; Auto imports never saved which bank it found) */
function bTxBankBackfill(){try{let n=0;(data.txns||[]).forEach(t=>{if(!t.bank&&t.bk!==""&&t.ibank){const b=bLgBankName(t.ibank);if(b){t.bank=b;n++}}});if(n)save();return n}catch(_){return 0}}
{const _bi=bLgInner;bLgInner=function(){bTxBankBackfill();return _bi.apply(this,arguments)}}

/* v2027: one shared list of banks (data.bankIds = [{id:"chase",name:"Chase"}]). A bank gets on it from the Bank panel, from an imported statement, or typed in Find & change - it doesn't need an account.
   Accounts (data.banks) and transactions both point at it: .bk = the id, .bank = its name. The id comes from the name itself, so "CHASE BANK" and "Chase", or two devices, always end up at the same bank. */
const COALIAS={"jpmorgan chase":"chase","jp morgan chase":"chase","jpmorgan":"chase","bofa":"bank of america","boa":"bank of america","bankofamerica":"bank of america","amex":"american express","citibank":"citi","capitalone":"capital one","capital one 360":"capital one","wellsfargo":"wells fargo","usbank":"us","navy federal credit union":"navy federal","cashapp":"cash app","charles schwab":"schwab"};
function coNorm(n){let x=String(n||"").toLowerCase().replace(/&/g," and ").replace(/\bn\.\s?a\.?/g," ").replace(/[.'’]/g,"").replace(/[^a-z0-9]+/g," ").trim();for(let p="";p!==x;){p=x;x=x.replace(/^the /,"").replace(/(?<=\S) (bank|banks|na|fsb|inc|llc|corp|company|co)$/,"")}return COALIAS[x]||x}
const coKey=n=>coNorm(n).replace(/ /g,"-");
const coAll=()=>(Array.isArray(data.bankIds)?data.bankIds:[]).slice().sort((a,b)=>a.name.localeCompare(b.name));
/* the name to show: the one already on the list, else the usual spelling of a known bank, else as typed */
function coName(n){const k=coKey(n);if(!k)return "";const h=(data.bankIds||[]).find(x=>x.id===k);if(h)return h.name;const w=[...BLGBANKS.slice(1,-1).map(b=>b[1]),...BNKS].find(x=>coKey(x)===k);return w||String(n).replace(/\s+/g," ").trim().slice(0,40)}
const coTyped=n=>String(n||"").replace(/\s+/g," ").trim().slice(0,40);
function coId(n,add,raw){const k=coKey(n);if(!k)return "";if(add&&!(data.bankIds||[]).some(x=>x.id===k)){if(!Array.isArray(data.bankIds))data.bankIds=[];data.bankIds.push({id:k,name:raw?coTyped(n):coName(n)})}return k}
/* everything that has a bank name but no id yet gets one (older accounts, earlier and new imports) */
function coSync(){let n=0;[...bBanks(),...(data.txns||[])].forEach(x=>{if(x.bank&&!x.bk){x.bank=coName(x.bank);x.bk=coId(x.bank,true);n++}});if(n)try{save()}catch(_){}return n}
/* a statement from a bank that isn't one of the buttons: find its name in the heading (never in the transactions, those name other banks) */
function coGuess(lines,top){const L=(lines||[]).map(l=>String(l.text||"").trim()),H=[...L.slice(0,25),...(top?[]:L).filter(x=>/member fdic|ncua|equal housing/i.test(x))].filter(x=>x&&!/\d+\.\d{2}\b/.test(x));
  const tc=x=>x===x.toUpperCase()&&!/^[A-Z.]{2,4} /.test(x)?x.toLowerCase().replace(/(^|[\s&-])([a-z])/g,(m,a,b)=>a+b.toUpperCase()).replace(/ (Of|And|The) /g,m=>m.toLowerCase()):x,W="[A-Z][A-Za-z0-9&'’.-]*",bad=/^(your|the|my|our|online|mobile|this|personal|business|member|contact|call|welcome to|from|savings|checking|to|a|an|other|any|statement|account|direct|electronic|phone|visit)\b/i;
  for(const x of H){let m=x.match(new RegExp(`\\b((?:${W} ){1,4}(?:Federal Credit Union|Credit Union|Savings Bank|National Bank|Bank|FCU|FEDERAL CREDIT UNION|CREDIT UNION|SAVINGS BANK|NATIONAL BANK|BANK))\\b`))||x.match(new RegExp(`\\b((?:Bank|BANK) (?:of|OF) (?:the |THE )?${W}(?: ${W})?)`));if(m&&!bad.test(m[1]))return coName(tc(m[1]))}
  for(const x of H)for(const n of [...BNKS,"Citibank","JPMorgan"])if(new RegExp("(^|[^A-Za-z])"+n.replace(/\./g,"\\.")+"([^A-Za-z]|$)").test(x)||(n.length>3&&x.includes(n.toUpperCase())))return coName(n);return ""}
/* on Auto the heading decides. Before, any transaction that mentioned another bank ("CHASE CREDIT CRD AUTOPAY") could name the whole statement. Cash App and PayPal keep their own detection (their pages also name the bank behind them) */
{const _s=bLgStatement;bLgStatement=function(lines,bank){let S=_s.apply(this,arguments);try{let nm=bLgBankName(S.bank);if(bank==="auto"&&!/^(cashapp|paypal)$/.test(S.bank)){const g=coGuess(lines,true);
    if(g&&coKey(g)!==coKey(nm)){const c=(BLGBANKS.slice(1,-1).find(b=>coKey(b[1])===coKey(g))||["other"])[0];if(c!==S.bank){const S2=_s.call(this,lines,c);if((S2.rows||[]).length>=(S.rows||[]).length)S=S2}nm=g}
    else if(!g&&nm){const re={chase:/\bchase\b|jpmorgan/i,boa:/bank of america/i,wf:/wells fargo/i,truist:/truist/i,alpine:/alpine bank/i,cap1:/capital one/i,citi:/citi(bank|cards?|\b)/i}[S.bank];if(re&&!(lines||[]).some(l=>{const x=String(l.text||"");return re.test(x)&&!/\d+\.\d{2}\b/.test(x)&&!/^\s*\d{1,2}[\/-]\d{1,2}/.test(x)}))nm=""}}
  S.bname=nm||(S.bank==="other"||!bLgBankName(S.bank)?coGuess(lines):"");(S.rows||[]).forEach(r=>r.bname=S.bname)}catch(e){console.error(e)}return S}}
/* Find & change: Bank name - your banks to pick from, or type a new one */
function coField(F,on){const L=coAll(),cur=F.bank||"",mixed=!(F.base&&F.base.bank)&&on.some(x=>x.bank),has=new Set(bBanks().map(a=>a.bk)),o=x=>`<option value="${esc(x.name)}"${!F.bnew&&x.name===cur?" selected":""}>${esc(x.name)}</option>`,A=L.filter(x=>has.has(x.id)),Z=L.filter(x=>!has.has(x.id));
  return `<label><span>Bank name</span><select id="lgFB"><option value=""${!F.bnew&&!cur?" selected":""}>${mixed?"Leave as is":"None"}</option>${A.length?`<optgroup label="Your accounts">${A.map(o).join("")}</optgroup>`:""}${Z.length?`<optgroup label="${A.length?"Other banks":"Banks"}">${Z.map(o).join("")}</optgroup>`:""}${cur&&!F.bnew&&!L.some(x=>x.name===cur)?o({name:cur}):""}<option value="__new"${F.bnew?" selected":""}>+ Type a new one…</option></select>${F.bnew?`<input id="lgFBn" value="${esc(cur)}" placeholder="Bank name" maxlength="40" autocomplete="off" autocapitalize="words" enterkeyhint="done" aria-label="New bank name">`:""}</label>`}
document.addEventListener("change",e=>{const t=e.target,F=bLgFind;if(!F||t.id!=="lgFB")return;F.bnew=t.value==="__new";F.bank=F.bnew?"":t.value;F.keep=true;try{bLgFindRender()}finally{F.keep=false}const i=document.getElementById("lgFBn");if(i)i.focus()},true);
document.addEventListener("input",e=>{const t=e.target;if(!bLgFind||t.id!=="lgFBn")return;bLgFind.bank=t.value;const g=document.querySelector("#bLgFindWin [data-lgfgo]");if(g)g.disabled=!(bLgFindMatches(bLgFind.q).some(x=>!bLgFind.off.has(x.id))&&bLgFindDiff(bLgFind).length)},true);

/* v2028: Find & change - "Do not change" under every field. All start ticked; editing a field unticks it, ticking it again puts the field back. A ticked field is never written, whatever is in the box. */
const BLFLK={Name:["name","lgFN"],Nickname:["nick","lgFNk"],Category:["cat","lgFC"],"Link to item":["item","lgFI"],Type:["kind","lgFK"],"Bank name":["bank","lgFB"]};
const bLgFLock=F=>F.lock||(F.lock={name:1,nick:1,cat:1,item:1,kind:1,bank:1});
{const _d=bLgFindDiff;bLgFindDiff=function(F){const L=bLgFLock(F);return _d.apply(this,arguments).filter(k=>!L[k])};
 const _h=bLgFindHTML;bLgFindHTML=function(){const L=bLgFLock(bLgFind);return _h.apply(this,arguments).replace(/<label>(<span>(Name|Nickname|Category|Link to item|Type|Bank name)<\/span>[\s\S]*?)<\/label>/g,(m,x,n)=>{const k=BLFLK[n][0];return `<div class="blf-fd${L[k]?" lkd":""}"><label>${x}</label><label class="blf-dn"><input type="checkbox" data-lgflk="${k}"${L[k]?" checked":""}> <span>Do not change</span></label></div>`})}}
/* runs before the fields' own handlers */
["input","change"].forEach(ev=>window.addEventListener(ev,e=>{const F=bLgFind,t=e.target;if(!F||!t||!t.closest||!t.closest("#bLgFindWin .blf-ch"))return;const L=bLgFLock(F);
  if(t.dataset.lgflk){if(ev!=="change")return;const k=t.dataset.lgflk;L[k]=t.checked?1:0;if(t.checked){F[k]=(F.base||{})[k]||"";if(k==="bank")F.bnew=false;if(k==="cat"){F.item=(F.base||{}).item||"";L.item=1}}F.keep=true;try{bLgFindRender()}finally{F.keep=false}return}
  const f=Object.values(BLFLK).find(x=>x[1]===t.id)||(t.id==="lgFBn"?["bank"]:null);if(!f)return;const un=k=>{L[k]=0;const c=document.querySelector(`#bLgFindWin [data-lgflk="${k}"]`);if(c){c.checked=false;c.closest(".blf-fd").classList.remove("lkd")}};un(f[0]);if(f[0]==="cat")un("item")},true));

/* v2028: the check screen - exactly what Change will write, worked out by running the change on copies */
const BLRF=[["name","Name"],["nick","Nickname"],["cat","Category"],["item","Item"],["kind","Type"],["bank","Bank name"]];
function bLgFRev(F){const set=bLgFindDiff(F),R={set,name:F.name.trim(),nick:(F.nick||"").trim(),cat:F.cat,item:F.cat?F.item:"",kind:F.kind,bank:coTyped(F.bank)},M=bLgFindMatches(F.q).filter(x=>!F.off.has(x.id)),list=[];
  M.forEach(t=>{const c=Object.assign({},t,{__pv:1});bLgRuleApply(c,R);const ch=BLRF.filter(([k])=>String(t[k]||(k==="kind"?"exp":""))!==String(c[k]||(k==="kind"?"exp":""))).map(([k,n])=>[k,n,t[k],c[k]]);if(ch.length)list.push({t,ch})});return {set,R,list,same:M.length-list.length}}
function bLgFVal(k,v){if(k==="kind")return {inc:"In",nt:"Doesn't count"}[v]||"Out";if(k==="item"){const i=v&&((data.budget&&data.budget.items)||[]).find(i=>String(i.id)===String(v));return i?i.name||"Item":v?"Item":"None"}return v||"None"}
const bLgFRRow=x=>`<div class="blr-r"><span class="blr-d">${esc(bLgDate(x.t.date))}</span><span class="blr-n">${esc(x.t.name||"")}</span><span class="blf-a ${x.t.kind==="inc"?"in":x.t.kind==="nt"?"nt":"out"}">${x.t.kind==="inc"?"+":x.t.kind==="nt"?"":"\u2212"}${bMoney(+x.t.amt||0)}</span><span class="blr-c">${x.ch.map(([k,n,a,b])=>`<span><i>${n}</i> <s>${esc(bLgFVal(k,a))}</s> → <b>${esc(bLgFVal(k,b))}</b></span>`).join("")}</span></div>`;
function bLgFRevHTML(){const F=bLgFind,V=bLgFRev(F),n=V.list.length,ks=new Set(V.list.flatMap(x=>x.ch.map(c=>c[0]))),stay=BLRF.filter(([k])=>!ks.has(k)).map(x=>x[1]);F.rl=Math.min(n,Math.max(F.rl||0,60));
  return `<div class="blw-bg" data-lgfx></div><div class="blw blf" role="dialog" aria-label="Check the changes"><div class="blw-h"><span><b>Check the changes</b><small>Nothing has changed yet</small></span><button type="button" class="blw-x" data-lgfx aria-label="Close">✕</button></div>
  <div class="blr-body"><p class="blr-s">${n?`<b>${n.toLocaleString()}</b> transaction${n===1?"":"s"} will change.`:"Nothing would change, they're already like that."}${V.same&&n?` ${V.same.toLocaleString()} already like that.`:""}</p>
  ${n?`<p class="blr-k">${BLRF.filter(([k])=>ks.has(k)).map(([k,l])=>`<span>${l} → <b>${esc(bLgFVal(k,k==="item"&&!V.set.includes("item")?"":V.R[k]))}</b></span>`).join("")}</p><p class="blr-st">Stays the same: ${stay.join(", ")}, date and amount.</p>
  <div class="blr-list">${V.list.slice(0,F.rl).map(bLgFRRow).join("")}${F.rl<n?'<div class="blf-more">Loading more…</div>':""}</div>`:""}</div>
  <div class="blw-f"><span></span><span class="blw-fb"><button type="button" class="btn" data-lgfback>Go back</button><button type="button" class="btn primary" data-lgfgo${n||F.auto?"":" disabled"}>Change ${n?n.toLocaleString():""}</button></span></div></div>`}
let bLgFRIO=null;
{const _h=bLgFindHTML;bLgFindHTML=function(){return bLgFind.rev?bLgFRevHTML():_h.apply(this,arguments)};
 const _r=bLgFindRender;bLgFindRender=function(){if(bLgFRIO){bLgFRIO.disconnect();bLgFRIO=null}if(bLgFind&&bLgFind.rev)bLgFind.keep=false;const r=_r.apply(this,arguments);const L=document.querySelector("#bLgFindWin .blr-list"),e=L&&L.querySelector(".blf-more");
  if(e){const V=bLgFRev(bLgFind);bLgFRIO=new IntersectionObserver(x=>{if(!x.some(y=>y.isIntersecting)||!bLgFind)return;const a=bLgFind.rl,z=Math.min(V.list.length,a+60);e.insertAdjacentHTML("beforebegin",V.list.slice(a,z).map(bLgFRRow).join(""));bLgFind.rl=z;bLgFRIO.disconnect();if(z<V.list.length)bLgFRIO.observe(e);else e.remove()},{root:L,rootMargin:"600px 0px"});bLgFRIO.observe(e)}
  const d=bLgFind&&bLgFind.done&&document.querySelector("#bLgFindWin .blf-done");if(d)d.scrollIntoView({block:"nearest"});return r}}
window.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-lgfback]");if(!t||!bLgFind)return;e.preventDefault();e.stopImmediatePropagation();bLgFind.rev=0;bLgFindRender()},true);

/* v2030: Find & change - a sample transaction above the boxes, drawn like a real row in the list, live on every letter. What you don't change is a faint placeholder. */
function bLgFEx(){const F=bLgFind,L=bLgFLock(F),nk=!L.nick&&(F.nick||"").trim(),nm=!L.name&&F.name.trim(),cat=!L.cat&&F.cat,bk=!L.bank&&coTyped(F.bank),kd=!L.kind&&F.kind,it=!L.item&&F.item,inc=kd==="inc",ph=x=>`<span class="blfx0">${x}</span>`,nmode=bLgNickOn();
  const top=nmode?(nk?esc(nk):ph("Nickname")):nm?esc(nm):ph("Name"),sub=[nmode?(nm?esc(nm):ph("Name")):nk?esc(nk):"",bk?`<i class="blg-bank">${esc(bk)}</i>`:`<i class="blg-bank">${ph("Bank name")}</i>`].filter(Boolean).join(" · "),ty=kd==="nt"?"":kd?`<em class="blg-tyl">${esc(bLgTyName({ty:inc?"dep":"tx"}))}</em>`:`<em class="blg-tyl">${ph("Type")}</em>`;
  return `<span class="blg-d">${ph("Date")}<small class="blg-tm">${ph("Time")}</small></span><span class="blg-t"><b${cat&&it?` style="color:${bLgCol(cat,bLgCats(true).some(c=>c.n===cat))}"`:""}>${top}</b><small class="blg-sub">${cat?`<span class="rf-src blg-ctag" style="--cc:${bLgCol(cat,bLgCats(true).some(c=>c.n===cat)&&!bLgCats(false).some(c=>c.n===cat))}">${esc(cat)}</span>`:`<span class="rf-src blg-ctag none">${ph("Category")}</span>`}<span class="blg-subt">${sub}</span></small></span><span class="blg-a ${kd?bLgAC({kind:kd}):""}">${ty}${kd?bLgAmt({kind:kd,amt:0}):ph(bMoney(0))}</span>`}
function bLgFExUp(){const e=document.querySelector("#bLgFindWin .blf-ex");if(e&&bLgFind)e.innerHTML=bLgFEx()}
{const _h=bLgFindHTML;bLgFindHTML=function(){return _h.apply(this,arguments).replace(/(<div class="blf-ch"><p class="blf-h">[\s\S]*?<\/p>)/,(m)=>m+`<div class="blf-ex blg-r" aria-label="How they will look" aria-live="off">${bLgFEx()}</div>`)}}
["input","change"].forEach(ev=>document.addEventListener(ev,e=>{if(bLgFind&&e.target.closest&&e.target.closest("#bLgFindWin .blf-ch"))bLgFExUp()}));

/* v2031: tapping an account in the Bank panel shows every transaction of that bank (same bank id), newest first. Same window look as Find & change, view only. */
let bnkV=null,bnkVIO=null;
function bnkVList(every){const V=bnkV,a=V&&bBanks().find(x=>String(x.id)===V.id);if(!a)return [];const k=a.bk||coKey(a.bank),T=(V.q||"").split(",").map(bLgFNorm).filter(Boolean);
  return LG().filter(t=>{if(!t.bank||(t.bk||coKey(t.bank))!==k)return false;if(!T.length||every)return !!every||V.m==="all"||(t.date||"").slice(0,7)===V.m;const h=" "+bLgFNorm([t.name,t.nick,t.merchant,t.cat].filter(Boolean).join(" "))+" ",h2=h.replace(/ /g,"");return T.some(x=>h.includes(x)||h2.includes(x.replace(/ /g,"")))}).sort((x,y)=>-bLgByDate(x,y))}
function bnkVRows(M,a,z){const mk=t=>(t.date||"").slice(0,7);return M.slice(a,z).map((t,i)=>{const m=mk(t),pr=a+i?mk(M[a+i-1]):null;return (m!==pr?`<div class="blf-m">${m?new Date(+m.slice(0,4),+m.slice(5)-1,1).toLocaleDateString(undefined,{month:"long",year:"numeric"}):"No date"}</div>`:"")+`<div class="blf-r bnv-r"><span class="blf-d">${esc(bLgDate(t.date).replace(/,? \d{4}$/,""))}</span><span class="blf-n">${esc(bLgNm(t))}${t.cat?`<small style="--c:${bLgCol(t.cat,bLgK(t.kind))}">${esc(t.cat)}</small>`:"<small>No category</small>"}</span><span class="blf-a ${bLgAC(t)}">${bLgAmt(t)}</span></div>`}).join("")}
/* v2032: month tabs like the Transactions panel. A month shows only that month; a search always goes through every month */
function bnkVTabs(){const V=bnkV,A=bnkVList(true),has=new Set(A.map(t=>(t.date||"").slice(0,7)).filter(Boolean)),ys=[...has].map(m=>+m.slice(0,4)),lo=Math.min(...ys),hi=Math.max(...ys),q=!bLgFAll(V.q);if(!has.size)return "";
  return `<div class="bnv-mo${q?" q":""}"><div class="bnv-yr"><button type="button" class="bnv-all" data-bnvm="all" aria-pressed="${!q&&V.m==="all"}">All</button><span><button type="button" data-bnvy="-1" aria-label="Previous year"${V.y>lo?"":" disabled"}>‹</button><b>${V.y}</b><button type="button" data-bnvy="1" aria-label="Next year"${V.y<hi?"":" disabled"}>›</button></span></div><div class="bnv-tabs" role="tablist">${["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"].map((n,i)=>{const m=V.y+"-"+String(i+1).padStart(2,"0");return `<button type="button" role="tab" data-bnvm="${m}" aria-selected="${!q&&V.m===m}"${has.has(m)?"":' class="empty"'}>${n}</button>`}).join("")}</div></div>`}
function bnkVBody(){return bnkVTabs()+bnkVBody0()}
function bnkVRe(){const b=document.querySelector("#bLgFindWin .bnv-b");if(b){b.innerHTML=bnkVBody();bnkVMore()}}
function bnkVBody0(){const M=bnkVList(),z=Math.min(M.length,60),sum=k=>M.reduce((s,t)=>s+(t.kind===k?+t.amt||0:0),0),a=bBanks().find(x=>String(x.id)===bnkV.id);bnkV.lim=z;
  return M.length?`<p class="blf-count"><b>${M.length.toLocaleString()}</b> transaction${M.length===1?"":"s"}${bnkV.q?" in every month":""} · In <span class="bnv-in">+${bMoney(sum("inc"))}</span> · Out <span class="bnv-out">−${bMoney(sum("exp"))}</span></p><div class="blf-list bnv-l">${bnkVRows(M,0,z)}${z<M.length?'<div class="blf-more">Loading more…</div>':""}</div>`
   :`<p class="blf-count">${bnkV.q?"Nothing matches.":bnkVList(true).length?`Nothing in ${new Date(+bnkV.m.slice(0,4),+bnkV.m.slice(5)-1,1).toLocaleDateString(undefined,{month:"long",year:"numeric"})}.`:`No transactions from ${esc(a.bank)} yet. Import a statement, or set Bank name in Find & change.`}</p>`}
function bnkVMore(){if(bnkVIO){bnkVIO.disconnect();bnkVIO=null}const L=document.querySelector("#bLgFindWin .bnv-l"),e=L&&L.querySelector(".blf-more");if(!e||!bnkV)return;const M=bnkVList();
  bnkVIO=new IntersectionObserver(x=>{if(!bnkV||!x.some(y=>y.isIntersecting))return;const a=bnkV.lim,z=Math.min(M.length,a+60);e.insertAdjacentHTML("beforebegin",bnkVRows(M,a,z));bnkV.lim=z;bnkVIO.disconnect();if(z<M.length)bnkVIO.observe(e);else e.remove()},{root:L,rootMargin:"600px 0px"});bnkVIO.observe(e)}
function bnkVClose(){bnkV=null;if(bnkVIO){bnkVIO.disconnect();bnkVIO=null}const w=document.getElementById("bLgFindWin");if(w)w.remove()}
function bnkTxOpen(id){const a=bBanks().find(x=>String(x.id)===String(id));if(!a)return;bnkV={id:String(id),q:"",lim:0,m:"all",y:+today().slice(0,4)};{const l=bnkVList(true).map(t=>(t.date||"").slice(0,7)).filter(Boolean),c=today().slice(0,7),m=l.find(x=>x<=c)||l[0];/* opens on the newest month that has something */if(m){bnkV.m=m;bnkV.y=+m.slice(0,4)}}let w=document.getElementById("bLgFindWin");if(!w){w=document.createElement("div");w.id="bLgFindWin";document.body.appendChild(w)}
  const v=bnkVal(a);w.innerHTML=`<div class="blw-bg" data-bnvx></div><div class="blw blf bnv" role="dialog" aria-label="${esc(a.bank)} transactions"><div class="blw-h"><span><b>${esc(a.bank)}</b><small>${(BNKT[a.type]||BNKT.chk)[0]}${a.last4?` ··${esc(a.last4)}`:""}${a.name?` · ${esc(a.name)}`:""} · ${bnkFmt(v)}</small></span><button type="button" class="blw-x" data-bnvx aria-label="Close">✕</button></div>
  <div class="blf-body"><input type="search" class="blf-q" id="bnvQ" placeholder="Search these transactions" aria-label="Search" autocomplete="off" enterkeyhint="search"><div class="bnv-b">${bnkVBody()}</div></div>
  <div class="blw-f"><span></span><span class="blw-fb"><button type="button" class="btn" data-bnved>Edit account</button><button type="button" class="btn primary" data-bnvx>Done</button></span></div></div>`;bnkVMore()}
window.addEventListener("click",e=>{if(!bnkV)return;const t=e.target.closest&&e.target.closest("#bLgFindWin [data-bnvx],#bLgFindWin [data-bnved]");if(!t)return;e.preventDefault();e.stopImmediatePropagation();const id=bnkV.id,ed=t.dataset.bnved!=null;bnkVClose();if(ed)bnkOpen(id)},true);
document.addEventListener("input",e=>{if(!bnkV||e.target.id!=="bnvQ")return;bnkV.q=e.target.value;bnkVRe()},true);
window.addEventListener("click",e=>{if(!bnkV)return;const t=e.target.closest&&e.target.closest("#bLgFindWin [data-bnvm],#bLgFindWin [data-bnvy]");if(!t||t.disabled)return;e.preventDefault();e.stopImmediatePropagation();if(t.dataset.bnvy){bnkV.y+=+t.dataset.bnvy;if(bnkV.m!=="all"&&!bnkV.q){const y=String(bnkV.y),L=bnkVList(true).map(x=>(x.date||"").slice(0,7)).filter(x=>x.slice(0,4)===y);if(L.length)bnkV.m=L[0]}}else{bnkV.m=t.dataset.bnvm;/* picking a month ends the search */bnkV.q="";const i=document.getElementById("bnvQ");if(i)i.value=""}bnkVRe()},true);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&bnkV){e.preventDefault();e.stopImmediatePropagation();bnkVClose()}},true);

/* v2035: "No frequency" items show no frequency text either */
{const _p=bPerLblI;bPerLblI=function(it){return it&&it.cyc==="none"&&!it.paused?"":_p.apply(this,arguments)};bPerLblI.__trk=_p.__trk}

/* v2036: one source for the month's numbers - the two cards in Income & expenses read this (v2044: Income, Expenses and Savings on top read the Organized totals instead, see bOrgTot) */
function bCardNums(S){S=S||bStatsFor(today().slice(0,7),"M");const exp=S.subs+S.bills+S.spent;return {inc:S.inc,exp,spent:S.spent,left:S.inc-exp}}
/* v2044: Income and Expenses on top = the INCOME and EXPENSES totals of the Transactions panel's Organized view (same groups, same eye-hidden groups left out). M = "2026-12" or a whole year "2026" */
function bOrgTot(M){/* v2059: or a week as [from, to] */const out={inc:0,exp:0},IN=Array.isArray(M)?d=>d>=M[0]&&d<=M[1]:d=>d.slice(0,M.length)===M;try{bLgGroups(LG().filter(t=>t.filed&&IN(t.date||""))).forEach(g=>{if(bLgWif.has(g.k))return;if(g.inc===true)out.inc+=+g.sum||0;else if(g.inc===false)out.exp+=+g.sum||0})}catch(e){console.error(e)}return out}
/* this month against last month, by the money that really moved. Nothing recorded last month = nothing to compare with, stays yellow */
/* v2155: ONE rule for the colour of Income and Expenses, everywhere: the goal. Expenses over the goal = red, over it = bright red, at it or under it = dark red (v2166: never green, green is money coming in). Income at the goal or more = green, under it = yellow.
   It only looks at the two numbers on screen. Hiding an item changes the goal, so the colour follows by itself. No goal set = income green, expenses the usual red. (was: compared with last month) */
const bGoalYr=q=>{const b=B();return bSecs(b).filter(x=>!x.sum&&!x.spent&&!x.left&&!!x.inc===q).reduce((a,x)=>a+b.items.filter(i=>bSecOf(b,i)===x.id&&!i.paused&&!i.muted).reduce((s,i)=>s+bMo(i)*12,0),0)};
function bGoalCol(v,g,q){v=Math.round(v);g=Math.round(g);return q?(g>0&&v<g?"low":"ok"):g>0&&v>g?"over":"under"}
const BGC={over:"#ff1f38",under:"#c23f4f",ok:"#3ddc84",low:"#ffd54a"};/* two reds only: bright red over the goal, dark red up to it */
function bCardVs(W){W=W||bTopSel();const A=bOrgTot(W.rg||W.k),Z=bOrgTot(W.prg||W.prev),ln=W.pl;
  const one=k=>{const x=A[k],y=Z[k];if(!(y>0))return {up:false,txt:""};const df=Math.round((x-y)*100)/100;return {up:df>0,txt:Math.abs(df)<.5?`Same as ${ln}`:`${bMoney(Math.abs(df),0)} ${df>0?"more":"less"} than ${ln}`}};
  return {inc:one("inc"),exp:one("exp")}}

/* v2037: swipes on items, groups and transactions win over scrolling. The first real movement decides: anything up to about 60 degrees off sideways is a swipe and the page is held still for the whole gesture; steeper than that scrolls as usual */
function bSideways(dx,dy){return Math.abs(dx)>=Math.abs(dy)*.58}
{let s=null;const SEL="#view .bco-r,.bpan .bco-c,.bpan .bl-ch,.bpan .bk-h,#bLedger .blg-r[data-lged]";
 document.addEventListener("touchstart",e=>{const t=e.touches.length===1&&e.target.closest&&e.target.closest(SEL);s=t?{x:e.touches[0].clientX,y:e.touches[0].clientY,ax:""}:null},{passive:true,capture:true});
 document.addEventListener("touchmove",e=>{if(!s)return;if(e.touches.length>1){s=null;return}const dx=e.touches[0].clientX-s.x,dy=e.touches[0].clientY-s.y;if(!s.ax&&Math.max(Math.abs(dx),Math.abs(dy))>=3)s.ax=bSideways(dx,dy)?"x":"y";if(s.ax==="x"&&e.cancelable)e.preventDefault()},{passive:false,capture:true});
 ["touchend","touchcancel"].forEach(k=>document.addEventListener(k,()=>{s=null},{passive:true,capture:true}))}
/* v2037: redraw without the screen moving - the row you touched stays exactly where it is, even when something above it gets taller or shorter */
function bStayAt(row,fn){const id=row&&row.dataset.bid,top=row?row.getBoundingClientRect().top:0,cls=row&&["bco-r","bl-row","bi-card"].find(c=>row.classList.contains(c));if(!id){bKeepScroll(fn);return}
  const fix=()=>{const n=document.querySelector(`#view .${cls}[data-bid="${CSS.escape(id)}"]`);if(!n)return;const d=n.getBoundingClientRect().top-top;if(Math.abs(d)<.5)return;const v=document.getElementById("view");if(v&&v.scrollHeight>v.clientHeight+1&&getComputedStyle(v).overflowY!=="visible"){v.scrollTop+=d}else window.scrollBy(0,d)};
  const S=bScrollSnap();fn();bScrollPut(S);try{bStickInit()}catch(_){}fix();let live=true;const stop=()=>{live=false};["touchstart","wheel","pointerdown"].forEach(k=>addEventListener(k,stop,{once:true,passive:true,capture:true}));const t0=performance.now();(function loop(){if(!live)return;fix();if(performance.now()-t0<450)requestAnimationFrame(loop)})()}
/* v2037: No frequency = never a date pill, also with a calculation */
{const _z=bPPInfo;bPPInfo=function(it){return it&&it.cyc==="none"?null:_z.apply(this,arguments)}}
/* v2042: no green glow for income over its goal - only the goal-met glow remains */
/* v2047: the date bubble belongs to the month / year picked in the graph. Looking at another period than today's: only a due date inside it, never one from before the item was set up or from later on */
{const _v=bPPInfo;bPPInfo=function(it){const r=_v.apply(this,arguments);if(!r||bViewNow())return r;try{const [a,z]=bViewRange(),W=bCalcWin(it);
  if(W&&W.n>1){if(!(r.x||[]).some(x=>x.c==="done"))return r;const last=bDate(W.e);last.setDate(last.getDate()-1);const f=d=>bFmtD(d,{month:"short"}),A=bDate(W.s);return Object.assign({},r,{t:f(A)+" \u2192 "+f(last)+(A.getFullYear()!==last.getFullYear()?" \u2019"+String(last.getFullYear()).slice(2):""),d:W.s})}
  if(r.d&&r.d>=a&&r.d<=z)return r;const d=bDues(it,a,z)[0];return d?{t:bFmtD(bDate(d),{month:"long",day:"numeric"}),c:"next",d,x:[]}:null}catch(e){console.error(e);return r}}}
/* v2049: sticky top cards, with a floating pin that switches them on / off (kept on this device) */
let bPinOn=(()=>{try{return localStorage.getItem("aot-btoppin")!=="0"}catch(_){return true}})();
function bPinChk(){const el=document.getElementById("bStick"),sn=document.getElementById("bStickS"),v=document.getElementById("view");if(!el||!sn||!v)return;
  const ph=document.documentElement.classList.contains("phone"),top=Math.max(0,v.getBoundingClientRect().top)+(parseFloat(getComputedStyle(el).top)||0)+(parseFloat(getComputedStyle(v).paddingTop)||0);
  const on=bPinOn&&!ph/* v2156: nothing sticks on the phone */&&sn.getBoundingClientRect().top<top*(el.offsetWidth?el.getBoundingClientRect().width/el.offsetWidth:1)-1;if(on===el.classList.contains("stk"))return;
  if(on){if(ph)el.style.setProperty("height",el.offsetHeight+"px","important");el.classList.add("stk");document.documentElement.style.setProperty("--stkh",el.querySelector(".tiles").offsetHeight+"px")}else{el.classList.remove("stk");el.style.removeProperty("height")}}
function bPinFab(){let f=document.getElementById("bPinFab");if(!f){f=document.createElement("button");f.type="button";f.id="bPinFab";f.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6l-1 7 3.5 3.5h-11L10 10z"/><path d="M12 13.5V21"/><path class="off" d="M4 4l16 16"/></svg>';document.body.append(f);
    f.addEventListener("click",()=>{bPinOn=!bPinOn;try{localStorage.setItem("aot-btoppin",bPinOn?"1":"0")}catch(_){}const el=document.getElementById("bStick");if(!bPinOn&&el){el.classList.remove("stk");el.style.removeProperty("height")}bPinFab();toast(bPinOn?"Top cards stay on screen":"Top cards scroll away")})}
  f.hidden=tab!=="budget"||bxOpen;f.setAttribute("aria-pressed",String(bPinOn));f.title=bPinOn?"Let the top cards scroll away":"Keep the top cards on screen";f.setAttribute("aria-label",f.title);document.documentElement.classList.toggle("btop-pin",bPinOn&&!document.documentElement.classList.contains("phone"));const v=document.getElementById("view");if(v&&!f.hidden){const c=getComputedStyle(v),R=document.documentElement.style,bg=getComputedStyle(document.body).backgroundColor;R.setProperty("--vpt",c.paddingTop);R.setProperty("--vpl",c.paddingLeft);R.setProperty("--vpr",c.paddingRight);R.setProperty("--vbg",/rgba\([^)]*,\s*0\)|transparent/.test(bg)?"#0a1020":bg)}/* sticky counts from inside the page's own top space */bPinChk()}
{const x0=bxFill;bxFill=function(){const r=x0.apply(this,arguments);try{bPinFab()}catch(e){console.error(e)}return r}}
bStickChk=bPinChk;
document.addEventListener("scroll",()=>{if(tab==="budget")bPinChk()},{passive:true,capture:true});
addEventListener("resize",()=>{const el=document.getElementById("bStick");if(tab==="budget"&&el){el.classList.remove("stk");el.style.removeProperty("height");bPinFab()}});
/* v2061 / v2064: under it, plain text in the group's colour: $1,450 of $4,350; tapping it opens the calculator */
/* v2176: a total that isn't fully paid when its last planned payment has passed keeps its dates (it used to say just "December") */
function bDueL(it,a,z){const L=bOcc(it,a,z);return L.length||it.endMode!=="total"||!(+it.total>0)||bTotLeft(it)<=0?L:bOcc0(it,it.from&&it.from>a?it.from:a,z)}
{const _w=bPPInfo;bPPInfo=function(it){const q=bWinInfo(it);if(!q){const I=_w.apply(this,arguments);if(I&&I.c==="next"&&!I.d&&it.start){const [a,z]=bSelRange(),T=today(),f=a<=T&&T<=z?T:a,x=bDate(f);x.setDate(x.getDate()+400);const d=bDueL(it,f,ymd(x))[0];if(d)return {t:bFmtD(bDate(d),{month:"long",day:"numeric"}),c:"next",d,x:[]}}return I}const $=v=>bMoney(v,Math.abs(v-Math.round(v))<.005?0:undefined);
  return {t:q.full?(q.cov&&q.lastPay?"Paid in "+bFmtD(bDate(q.lastPay),{month:"long"}):q.z<q.end?"Paid ahead":"All "+q.W.n+" paid"):`${$(q.paid)} of ${$(q.total)}`,c:"win",win:1,x:[]}}}
/* v2065: the calendar shows the picked month (a week = its picked day's month; a year = this month, or that year's December) */
function bMonSync(){try{const k=bSelKey(),t=today(),m=k.length===4?(k===t.slice(0,4)?t.slice(0,7):k+"-12"):k.slice(0,7);bMon=(+m.slice(0,4)-+t.slice(0,4))*12+(+m.slice(5,7)-+t.slice(5,7))}catch(_){}}
/* everything else on the page goes along when the graph's period changes */
let bPerWas=null;
function bPerSync(){const sig=bPerSig();if(sig===bPerWas)return;const first=bPerWas===null;bPerWas=sig;if(first)return;
  try{bLgPg=0;bLgFlPage=0;bLgRe();bLgListTop()}catch(e){console.error(e)}
  try{bDayWin=null;bSel=null;const S=bStats(),h=bWhereHTML(S),c=document.querySelector("#view .panel.bm>.bc");if(c){const d=document.createElement("div");d.innerHTML=bCal();if(d.firstElementChild)c.replaceWith(d.firstElementChild)}document.querySelectorAll("#view .bwg-solo,#view .panel.bm>.bm-r").forEach(e=>{e.innerHTML=h});bCalFill()}catch(e){console.error(e)}
  try{const b=document.querySelector("#view .panel.bchart>.bstrip>b"),W=bSelWhen();if(b)b.innerHTML=esc(W.txt)+(W.now?`<span class="bch-now">${esc(W.tag)}</span>`:"")+(bMockLive()?'<span class="bch-mock">Mockup forecast</span>':"")}catch(_){}}
{const r0=bSelRe;bSelRe=function(){const r=r0.apply(this,arguments);bPerSync();return r};Object.assign(bSelRe,r0)}
/* red badges: transactions still to organize, on the graph's own labels (they sat on the month tabs) */
function bGrBadge(){try{if(bMockLive()||!data.txns)return;const u=bSelUnit(),N={};if(u!=="M")/* months: the tabs carry them */LG().forEach(t=>{if(!t.filed&&t.date){const k=u==="D"?t.date:u==="M"?t.date.slice(0,7):t.date.slice(0,4);N[k]=(N[k]||0)+1}});
  document.querySelectorAll("#view .panel.bchart [data-keys]").forEach(w=>{w.querySelectorAll(".bgr-un").forEach(e=>e.remove());const K=JSON.parse(w.dataset.keys),X=JSON.parse(w.dataset.xs||"[]"),sv=w.querySelector("svg");if(!sv||!K.some(k=>N[k]))return;const wr=w.getBoundingClientRect(),sr=sv.getBoundingClientRect(),q=wr.width/(w.offsetWidth||1)||1,sc=sr.width/(+w.dataset.w||sr.width);if(!wr.width)return;
    const T=[...sv.querySelectorAll("text")].map(e=>({r:e.getBoundingClientRect()})).filter(o=>o.r.width);
    K.forEach((k,i)=>{if(!N[k]||X[i]==null||K.indexOf(k)!==i)return;const cx=sr.left+X[i]*sc,L=T.filter(o=>o.r.left-6<=cx&&cx<=o.r.right+6).sort((a,b)=>b.r.top-a.r.top)[0],R=L?L.r.right:cx,tp=L?L.r.top:sr.bottom-18;
      const b=document.createElement("i");b.className="bgr-un";b.textContent=N[k]>99?"99+":N[k];b.setAttribute("aria-label",N[k]+" not organized");b.style.left=Math.min((R-wr.left)/q-3,w.offsetWidth-15)+"px";b.style.top=((tp-wr.top)/q-9)+"px";w.append(b)})})}catch(e){console.error(e)}}
{const m0=bSelMark;bSelMark=function(){const r=m0.apply(this,arguments);bGrBadge();return r}}
{const l0=bLgRe;bLgRe=function(){const r=l0.apply(this,arguments);bGrBadge();return r}}

/* v2067: the income / expenses bar. ONE rule: when its numbers change it glides from what it shows to the new ones, whatever caused it. Nothing calls this: it watches the bar itself, so no button can be forgotten.
   Time is counted in painted frames (at most 40 ms each), so a slow redraw can't eat the animation */
/* v2069: cut in half: green = money that came in, red = money spent (the Organized totals, like the top cards), each filling up to its goal (the totals of the lists below) */
let bBarA=null;
const bBarPc=(v,g)=>g>0?Math.min(100,Math.max(0,v/g*100)):v>0?100:0;
/* over the goal: the bar stays full and the number gets a sign in front: +$2,900 made over, −$2,300 spent over */
const bBarOv=(v,g,s)=>g>0&&v>g?s:"";/* v2075: only the sign, in front of the number */
/* how wide the top row is, in letters: the text shrinks so it always fits */
const bBarW=(I,E,gi,ge)=>(2*(5.8+Math.max(bMoney(I,0).length*1.08+bBarOv(I,gi,"+").length*1.08,bMoney(E,0).length*1.08+bBarOv(E,ge,"−").length*1.08))+8/* room for the little graph in the middle */).toFixed(1);
/* v2072: the little graph over the bar = the savings rate (what's kept of what came in). Up: at least the % you picked; level: less than that; down: spent more than came in */
const bKeepPc=()=>{const v=+((data.prefs||{}).keepPc);return v>=1&&v<=90?Math.round(v):20};
const bBarSt=(I,E)=>I<=0&&E<=0?"":E>I?"down":(I-E)/I*100>=bKeepPc()-1e-9?"up":"mid";
/* v2075: twice as wide */
const BKL={up:["2,22 10,17 18,19 28,11 36,14 46,7 52,10 62,3",3],mid:["2,13 10,8 18,17 27,10 36,16 44,11 52,13 62,13",13],down:["2,3 10,8 18,6 28,14 36,11 46,18 52,15 62,22",22]};
/* the short, steep one: for small places (the points on the graph) */
const BKS={up:["2,21 15,13 25,17 47,4",4],mid:["2,13 11,8 21,18 28,13 47,13",13],down:["2,4 15,12 25,8 47,21",21]};
const bKeepG=(k,w=71,s=0)=>{const [P,y]=(s?BKS:BKL)[k]||[],V=s?51:66,x=V-4;return k?`<svg class="bkg ${k}" viewBox="0 0 ${V} 26" width="${w}" height="${Math.round(w*26/V)}" fill="none" stroke="currentColor" stroke-width="2.3" aria-hidden="true"><defs><linearGradient id="bkg-${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".5"/><stop offset="1" stop-color="currentColor" stop-opacity=".03"/></linearGradient></defs><polygon points="${P} ${x},26 2,26" fill="url(#bkg-${k})" stroke="none"/><polyline points="${P}"/><circle cx="${x}" cy="${y}" r="2.7" fill="currentColor" stroke="none"/></svg>`:""};
const BKW={up:"Up",mid:"About even",down:"Down"};
function bKeepSet(L){const k=bBarSt(+L.dataset.i,bSvE(+L.dataset.e,+L.dataset.ge)),a=L.querySelector(".bsum-ar");if(!a||a.dataset.k===k)return;a.dataset.k=k;a.innerHTML=bKeepG(k);a.hidden=!k;a.setAttribute("aria-label",(BKW[k]||"")+". Choose how much you want to keep");["up","mid","down"].forEach(x=>L.classList.toggle("k-"+x,x===k))}
function bKeepPop(close){let p=document.getElementById("bKeep");const L=document.querySelector("#view .bsum-line"),a=L&&L.querySelector(".bsum-ar");if(close||!a){if(p)p.remove();const g=document.getElementById("bKeepBg");if(g)g.remove();return}
  const n=bKeepPc(),I=+L.dataset.i,E=bSvE(+L.dataset.e,+L.dataset.ge);if(!p){p=document.createElement("div");p.id="bKeep";p.setAttribute("role","dialog");p.setAttribute("aria-label","How much do you want to keep?");const g=document.createElement("div");g.id="bKeepBg";["pointerdown","pointerup","touchstart","touchend","click"].forEach(k=>g.addEventListener(k,e=>{e.stopPropagation();if(k==="click")bKeepPop(true)}));document.body.append(g,p)}
  p.innerHTML=`<h5>How much do you want to keep?</h5><div class="s"><button type="button" data-bkp="${Math.max(1,n-1)}" aria-label="Less">−</button><b>${n}%</b><button type="button" data-bkp="${Math.min(90,n+1)}" aria-label="More">+</button></div><div class="q">${[10,20,30,40].map(x=>`<button type="button" data-bkp="${x}" aria-pressed="${x===n}">${x}%</button>`).join("")}</div>${[["up",`You kept ${n}% or more${I>0?` (${bMoney(Math.ceil(I*n/100),0)}+)`:""}`],["mid",`You kept less than ${n}%`],["down","Income is less than your expense goal"]].map(([k,t])=>`<p>${bKeepG(k,44)}<span>${t}</span></p>`).join("")}<small>${esc(bPerLab())}: ${I<=0?"no income yet":E>I?`${bMoney(E-I,0)} short of your expense goal`:`you kept ${Math.floor((I-E)/I*100)}%`}</small>`;
  const r=a.getBoundingClientRect(),w=p.offsetWidth,h=p.offsetHeight;let y=r.bottom+34;if(y+h>innerHeight-10)y=Math.max(10,r.top-h-10);p.style.left=Math.round(Math.max(10,Math.min(document.documentElement.clientWidth-w-10,r.left+r.width/2-w/2)))+"px";p.style.top=Math.round(y)+"px"}
document.addEventListener("click",e=>{const t=e.target;if(!t.closest)return;const p=document.getElementById("bKeep"),b=t.closest("[data-bkp]"),a=t.closest(".bsum-ar");
  if(b){e.preventDefault();e.stopImmediatePropagation();(data.prefs=data.prefs||{}).keepPc=+b.dataset.bkp;const L=document.querySelector("#view .bsum-line");if(L)bKeepSet(L);bKeepPop();save();return}
  if(a){e.preventDefault();e.stopImmediatePropagation();bKeepPop(!!p);return}
},true);
/* v2076: a tap outside closes it and does nothing else - a clear sheet behind the window takes the tap */
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&document.getElementById("bKeep")){e.stopImmediatePropagation();bKeepPop(true)}},true);
document.addEventListener("scroll",e=>{if(e.target&&e.target.id==="view"&&document.getElementById("bKeep"))bKeepPop(true)},true);addEventListener("resize",()=>bKeepPop(true));
function bBarAct(){try{const W=bTopSel(),T=bOrgTot(W.rg||W.k);return [Math.round(T.inc),Math.round(T.exp)]}catch(e){console.error(e);return [0,0]}}
/* v2123: saved = what came in minus the expense GOAL (what you went over the goal has its own card on top). No goal set: minus what was spent. The tiny graph and its window use the same */
const bSvE=(e,ge)=>ge>0?ge:e;
function bBarHTML(gi,ge){const [I,E]=bBarAct(),l=I-bSvE(E,ge),A=bMoney(I,0),Z=bMoney(E,0),GI=bMoney(gi,0),GE=bMoney(ge,0),OI=bBarOv(I,gi,"+"),OE=bBarOv(E,ge,"−"),w=bBarW(I,E,gi,ge);
  return `<div class="bsec bsec-sum bsum-line${l<0?" over":""}" data-bsec="sum" data-i="${I}" data-e="${E}" data-gi="${gi}" data-ge="${ge}"><div style="--w:${w}"><p><span>You made <q>${OI}</q><b>${A}</b></span><span>You spent <q class="bsx">${OE}</q><b class="bsx">${Z}</b></span></p><div class="bsum-2"><i role="img" aria-label="${A} came in, of a ${GI} goal"><u style="width:${bBarPc(I,gi).toFixed(1)}%"></u></i><button type="button" class="bsum-ar" hidden></button><i class="bex" role="img" aria-label="${Z} spent, of a ${GE} goal"><u style="width:${bBarPc(E,ge).toFixed(1)}%"></u></i></div><p class="f"><span>of <s>${GI}</s> goal</span><em>${bMoney(Math.abs(l),0)} ${l<0?"short":"saved"}</em><span>of <s class="bsx">${GE}</s> goal</span></p></div></div>`}
/* v2077: over the goal, the end of the bar (what is past the goal) is neon green / bright red, a small gap marks the goal. o = how much of the bar that is, in % */
const bBarO=(v,g)=>g>0&&v>g?Math.max(6,100-g/v*100):0;
/* v2097: two parts that move on their own: the bar (u) from the left, the over part from the right end (drawn on the track). p = the bar, o = the over part, both in %; the bar never runs under the over part */
function bBarEnd(u,p,o){const t=u.parentElement,on=o>.05,w=on?Math.min(p,100-o):p,tch=on&&w>=100-o-.05;if(t.classList.contains("ov")!==on)t.classList.toggle("ov",on);if(on)t.style.setProperty("--g",(100-o).toFixed(2)+"%");if(u.classList.contains("cut")!==tch)u.classList.toggle("cut",tch);u.style.width=tch?`calc(${w.toFixed(2)}% - 2px)`:w.toFixed(2)+"%"}
function bBarSet(L,pi,pe,I,E,oi,oe){const D=L.dataset,ov=+D.i<bSvE(+D.e,+D.ge),[u,x]=L.querySelectorAll("i>u"),[a,b]=L.querySelectorAll("p b"),i=Math.round(I),e=Math.round(E);bBarEnd(u,pi,oi);bBarEnd(x,pe,oe);a.textContent=bMoney(i,0);b.textContent=bMoney(e,0);{const [m,n]=L.querySelectorAll("p q");m.textContent=bBarOv(i,+D.gi,"+");n.textContent=bBarOv(e,+D.ge,"−")}L.querySelector("em").textContent=bMoney(Math.abs(i-bSvE(e,+D.ge)),0)+(ov?" short":" saved");if(L.classList.contains("over")!==ov)L.classList.toggle("over",ov);bKeepSet(L)}
function bBarWatch(){const L=document.querySelector("#view .bsum-line");if(!L)return;const D=L.dataset,to=[bBarPc(+D.i,+D.gi),bBarPc(+D.e,+D.ge),+D.i,+D.e,bBarO(+D.i,+D.gi),bBarO(+D.e,+D.ge)],key=to.join(),A=bBarA;
  if(A&&A.key===key){if(A.L!==L){A.L=L;bBarSet(L,...A.now)}return}/* same numbers: only a redraw */
  const me=bBarA={key,to,L,f:A?A.now.slice():[0,0,0,0,0,0],now:A?A.now.slice():[0,0,0,0,0,0],t:0,last:0,done:false};
  if(matchMedia("(prefers-reduced-motion: reduce)").matches){me.now=to;me.done=true;bBarSet(L,...to);return}
  L.firstElementChild.style.setProperty("--w",bBarW(+D.i,+D.e,+D.gi,+D.ge));bBarSet(L,...me.now);
  /* going over: the bar fills up first, once it is full the over part comes in from the right. v2097, no longer over: both at once, the bar goes straight from where it ends to its new place, the over part leaves to the right */
  [0,1].forEach(n=>{if(me.f[4+n]>.05&&to[4+n]<=.05)me.f[n]=Math.min(me.f[n],100-me.f[4+n])});
  const FILL=700,OVER=520,W=[0,1].map(n=>me.f[n]<99.9&&me.f[4+n]<=.05&&to[4+n]>0?FILL:0),WH=[[0,FILL],[0,FILL],[0,FILL],[0,FILL],[W[0],OVER],[W[1],OVER]],END=Math.max(...WH.map(([d,l],i)=>me.f[i]===to[i]?0:d+l),1);
  const run=ts=>{if(bBarA!==me)return;if(me.last)me.t+=Math.min(40,ts-me.last);me.last=ts;me.now=me.f.map((v,i)=>{const t=Math.max(0,Math.min(1,(me.t-WH[i][0])/WH[i][1]));return v+(to[i]-v)*(1-Math.pow(1-t,3))});if(me.t>=END){me.now=to;me.done=true}const n=me.L;if(n&&n.isConnected)bBarSet(n,...me.now);if(!me.done)requestAnimationFrame(run)};requestAnimationFrame(run)}
/* a transaction added, organized, changed or hidden: new totals on the bar, the watcher moves it */
{const l0=bLgRe;bLgRe=function(){const r=l0.apply(this,arguments);const L=document.querySelector("#view .bsum-line");if(L){const [I,E]=bBarAct();if(L.dataset.i!==String(I))L.dataset.i=I;if(L.dataset.e!==String(E))L.dataset.e=E}return r}}
new MutationObserver(()=>{if(tab==="budget")try{bBarWatch()}catch(e){console.error(e)}}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["data-i","data-e","data-gi","data-ge"]});
if(typeof render==="function"){const r2=render;render=function(){const r=r2.apply(this,arguments);if(tab==="budget")bPerWas=bPerSig();return r};Object.assign(render,r2)}
/* v2065: Full list in both views - Organized: the organized ones, Transactions: everything in the period */
function bLgFwList(){return bLgOrg()?bLgMonth().slice():LG().filter(t=>bPerIn(t.date)&&(bLgShowHid||!bLgHidden(t)))}
{const _i=bLgInner;bLgInner=function(){let h=_i.apply(this,arguments);if(!bLgOrg()&&h.indexOf("data-lgfw")<0){const n=bLgFwList().length;h=h.replace(/(<div class="blg-mo">[\s\S]*?<\/div><\/div>)/,(m)=>m+`<div class="blg-fwbar"><button type="button" class="btn ghost blg-fwb" data-lgfw${n?"":" disabled"}>${bLgVIco[2]}<span class="blg-vt">\u2630 Full list</span>${n?`<i>${n}</i>`:""}</button></div>`)}return h}}

/* v2067: month tabs right under the graph (they were in Transactions), the year's arrows left of its title; with the top cards pinned they stay on screen under the cards */
const bMtY=()=>+bSelKey().slice(0,4);
function bMtYear(){return `<button type="button" data-bmty="-1" aria-label="Previous year">‹</button><b>${bMtY()}</b><button type="button" data-bmty="1" aria-label="Next year">›</button>`}
function bMtTabs(){const u=bSelUnit(),k=bSelKey(),Y=bMtY(),N={};if(data.txns)LG().forEach(t=>{if(!t.filed&&t.date){const m=t.date.slice(0,7);N[m]=(N[m]||0)+1}});
  return Array.from({length:12},(_,i)=>{const m=Y+"-"+String(i+1).padStart(2,"0"),n=N[m],on=u!=="Y"&&k.slice(0,7)===m;return `<button type="button" role="tab" data-bmt="${m}" aria-selected="${on}"${` class="${on&&u==="D"?"soft":""}${m<today().slice(0,7)?" pst":""}"`}>${m<today().slice(0,7)?'<svg class="bmt-ck" viewBox="0 0 12 10" aria-label="passed"><path d="M1.7 5.3l3 3L10.3 1.9"/></svg>':""}<span>${bFmtD(new Date(Y,i,1),{month:"short"})}</span>${""/* v2121: a month that is over gets a check: the clock decides, not the data */}${n?`<i aria-label="${n} not organized">${n>99?"99+":n}</i>`:""}</button>`}).join("")}
function bMtSync(){try{const P=document.querySelector("#view .panel.bchart.bmt-on"),el=document.getElementById("bStick");if(!P||!el)return;const y=bMtYear(),t=bMtTabs(),put=(e,h)=>{if(e&&e.__h!==h){e.innerHTML=h;e.__h=h}};
  let s=document.getElementById("bMtS");if(!s||s.parentNode!==el){if(s)s.remove();s=document.createElement("div");s.id="bMtS";s.innerHTML='<div class="bmt-y"></div><div class="bmt" role="tablist" aria-label="Months"></div>';el.append(s)}
  put(P.querySelector(".bstrip>.bmt-y"),y);put(P.querySelector(":scope>.bmt"),t);put(s.children[0],y);put(s.children[1],t)}catch(e){console.error(e)}}
/* stuck once the real tabs slide under the cards */
function bMtChk(){const el=document.getElementById("bStick");if(!el)return;const t=document.querySelector("#view .panel.bchart.bmt-on>.bmt");let on=false;
  if(t&&el.classList.contains("stk")){const c=el.querySelector(".tiles"),q=el.offsetWidth?el.getBoundingClientRect().width/el.offsetWidth:1;on=t.getBoundingClientRect().top<c.getBoundingClientRect().bottom+(document.documentElement.classList.contains("phone")?5:10)*q;if(on&&!document.getElementById("bMtS"))bMtSync()}
  if(on){const h=el.querySelector(".tiles").offsetHeight+"px";if(el.__mtk!==h){el.__mtk=h;el.style.setProperty("--mtk",h)}}if(on!==el.classList.contains("mts"))el.classList.toggle("mts",on)}
{const c0=bPinChk;bPinChk=function(){const r=c0.apply(this,arguments);try{bMtChk()}catch(e){console.error(e)}return r};bStickChk=bPinChk}
{const r0=bSelRe;bSelRe=function(){const r=r0.apply(this,arguments);bMtSync();return r};Object.assign(bSelRe,r0)}
{const m0=bSelMark;bSelMark=function(){const r=m0.apply(this,arguments);bMtSync();return r}}
{const l0=bLgRe;bLgRe=function(){const r=l0.apply(this,arguments);bMtSync();return r}}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-bmt],[data-bmty]");if(!t)return;e.preventDefault();e.stopImmediatePropagation();
  /* what you look at stays put while things above it get taller or shorter */
  const v=document.getElementById("view"),sel=t.closest("#bMtS")?["#view .panel.bco","#bLedger"].find(q=>{const n=document.querySelector(q);return n&&n.getBoundingClientRect().height&&n.getBoundingClientRect().top<innerHeight}):"#view .panel.bchart",n=sel&&document.querySelector(sel),y0=n?n.getBoundingClientRect().top:0;
  if(t.dataset.bmt)bGoDate(t.dataset.bmt,"M",true);else{const u=bSelUnit(),k=bSelKey(),d=+t.dataset.bmty;bGoDate(u==="Y"?(+k+d)+"-01-01":bAddM(u==="D"?k:k+"-01",12*d),null,true)}
  if(v&&n)bPerHold(v,y0,sel)},true);
/* v2088 / v2090: a transaction added, organized, changed or deleted: when the numbers of the graph on screen changed, it is drawn again */
{const l0=bLgRe;bLgRe=function(){const r=l0.apply(this,arguments);try{const w=document.querySelector("#view .panel.bchart [data-act]");if(w&&!bMockLive()){const sig=JSON.parse(w.dataset.keys).map(k=>{const A=k?bOrgTot(k):{inc:0,exp:0};return Math.round(A.inc)+"/"+Math.round(A.exp)}).join();if(sig!==w.dataset.act)bGrHold(bChartRe)}}catch(e){console.error(e)}return r}}
/* v2095: going from one graph type to another: a light sweeps across and the new graph appears behind it. Nothing calls this; it watches which type stands there, and when that is another one than before it plays. A redraw of the same type plays nothing; a redraw halfway goes on where it was */
{const DUR=750;let was=null,t0=-1e9;new MutationObserver(()=>{const p=document.querySelector("#view .panel.bchart");if(!p||p.__gsw)return;p.__gsw=1;const v=(p.className.match(/bchv-(\w+)/)||[])[1],n=performance.now();if(was!==null&&v!==was)t0=n;was=v;const el=n-t0;if(el>=DUR)return;p.style.setProperty("--gsD",DUR+"ms");p.style.setProperty("--gsAt",-Math.round(el)+"ms");p.classList.add("gsw-on");setTimeout(()=>p.classList.remove("gsw-on"),DUR-el+60)}).observe(document.documentElement,{childList:true,subtree:true})}
/* v2096: the month tab flashes when the picked month changes. There is ONE month tab (.bmt); it is shown in the graph and, stuck, on top. So: one picked month, one watcher, one flash with one clock, for the tab wherever it is shown. Nothing calls this; how the month got changed does not matter. Same month = nothing plays */
const bMtFl={ms:650,k:[{filter:"saturate(.5) brightness(1.75) drop-shadow(0 0 13px rgba(150,195,255,1))"},{filter:"saturate(.75) brightness(1.35) drop-shadow(0 0 9px rgba(130,180,255,.8))",offset:.35},{filter:"saturate(1) brightness(1) drop-shadow(0 0 0 rgba(120,175,255,0))"}]};
{let was,t0=null;new MutationObserver(()=>{const T=document.querySelectorAll("#view .bmt>button[aria-selected=true]");if(!document.querySelector("#view .bmt"))return;const m=bSelUnit()==="Y"?"":bSelKey().slice(0,7),now=document.timeline.currentTime;if(m!==was){if(was!==undefined&&m)t0=now;was=m}
  if(t0===null||now-t0>=bMtFl.ms||matchMedia("(prefers-reduced-motion: reduce)").matches)return;T.forEach(b=>{if(b.dataset.bmt!==m||b.__mf===t0)return;b.__mf=t0;const a=b.animate(bMtFl.k,{duration:bMtFl.ms,easing:"ease-out"});a.id="bMtFl";a.startTime=t0})}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["aria-selected"]})}
/* v2121: a new day: the X on yesterday (calendar) and the check on last month (month tab) come by themselves, also when the app stays open or was asleep. Waits while you type */
{let d0=today();const f=()=>{const t=today();if(t===d0)return;const a=document.activeElement;if(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))return;d0=t;if(document.querySelector("#view .panel.bm,#view .bmt"))bGrHold(()=>render())};setInterval(f,15000);document.addEventListener("visibilitychange",()=>{if(!document.hidden)f()})}

/* v2125: importance. An item is Priority, Moderate or Optional (it.lvl). Under Income and under Expenses: one button per level that hides all of them at once.
   Hidden = exactly what hiding one item does (it.muted: dimmed, left out of the totals). b.lvOff = {inc:{level:1},exp:{level:1}}.
   it.lvBy marks the ones a level hid, so showing the level again leaves the ones you hid yourself hidden. it.lvKeep = you brought this one back by hand while its level is hidden */
const bLvK=it=>it.kind==="inc"?"inc":"exp",bLvOff=(b,k,l)=>{const O=(b.lvOff&&b.lvOff[k])||{};return l?!!O[l]:BLV.some(([x])=>O[x])};/* v2131: an item with no level shows only while every level shows: hide one and the list keeps just the levels that are on */
const bLvIds=new WeakMap();/* an item just added stays in sight, whatever is hidden, until its level is shown again */
function bLvSync(b){const had=bLvIds.get(b);bLvIds.set(b,new Set((b.items||[]).map(i=>i.id)));(b.items||[]).forEach(it=>{const off=bLvOff(b,bLvK(it),it.lvl);if(off&&had&&!had.has(it.id)&&!it.muted)it.lvKeep=1;
  if(!off){if(it.lvBy)delete it.muted;delete it.lvBy;delete it.lvKeep;return}
  if(it.lvBy&&!it.muted){delete it.lvBy;it.lvKeep=1}
  else if(!it.muted&&!it.lvKeep){it.muted=true;it.lvBy=1}
  else if(it.muted&&it.lvKeep)delete it.lvKeep})}
const BLVE=off=>`<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${off?'<path d="M3 3l18 18"/><path d="M10.6 5.1A10.5 10.5 0 0112 5c6.5 0 10 7 10 7a17 17 0 01-3.2 4.1M6.1 6.1C3.5 7.9 2 12 2 12s3.5 7 10 7a10 10 0 004.9-1.3"/><path d="M9.9 9.9a3 3 0 004.2 4.2"/>':'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'}</svg>`;
function bLvPaint(){try{const v=document.getElementById("view");if(tab!=="budget"||!v)return;const b=B(),by=new Map(b.items.map(i=>[String(i.id),i]));
  /* the buttons: the same row under every Income / Expenses header, iPad, computer and phone */
  v.querySelectorAll(".bco-h.pos,.bco-h.neg,.bpx-h").forEach(h=>{const sec=h.closest("[data-bsec]");if(sec&&!["inc","exp"].includes(sec.dataset.bsec))return;const k=h.classList.contains("pos")?"inc":"exp",L=b.items.filter(i=>bLvK(i)===k);if(!L.length)return;
    let r=h.nextElementSibling;if(!r||!r.classList.contains("blvs")){r=document.createElement("div");r.className="bpx-lvs blvs";r.setAttribute("role","group");r.setAttribute("aria-label","Hide by importance");h.after(r)}
    const x=BLV.map(([l,c])=>{const n=L.filter(i=>i.lvl===l).length,off=bLvOff(b,k,l);return `<button type="button" data-blvt="${k}|${l}" style="--lc:${c}" aria-pressed="${!off}"${n||off?"":" disabled"} title="${off?"Show":"Hide"} all ${bLvN(l)}">${BLVE(off)}<span>${bLvN(l)}</span></button>`}).join("");if(r.__x!==x){r.__x=x;r.innerHTML=x}});
  /* v2131: items of a hidden level are not on the page at all; a group with nothing left to show goes too. One you brought back by hand stays; one you hid by itself stays grey, so you can bring it back */
  const gone=it=>!!it&&bLvOff(b,bLvK(it),it.lvl)&&!it.lvKeep,R=".bco-r[data-bedit],.bpx-r[data-bedit],.bl-row[data-bedit],.bi-card[data-bedit]",none=L=>L.length>0&&L.every(r=>r.classList.contains("lv-gone"));
  v.querySelectorAll(R).forEach(r=>r.classList.toggle("lv-gone",gone(by.get(r.dataset.bedit))));
  v.querySelectorAll(".bk-cat[data-bkcat],.bl-cat[data-bkcat]").forEach(g=>g.classList.toggle("lv-gone",none([...g.querySelectorAll(R)])));
  v.querySelectorAll(".bpx-ch,.bco-c[data-bkcat]").forEach(h=>{const L=[...h.querySelectorAll(R)];for(let n=h.nextElementSibling;n&&!n.matches(".bpx-ch,.bpx-h,.bco-c,.bco-act");n=n.nextElementSibling)if(n.matches(R))L.push(n);h.classList.toggle("lv-gone",none(L))});
  /* the tag on each item (the cards and the detailed list already have one) */
  v.querySelectorAll(".bco-r[data-bedit],.bpx-r[data-bedit]").forEach(r=>{const it=by.get(r.dataset.bedit),l=it&&it.lvl,box=r.querySelector(".bco-t,.bpx-t"),ph=r.classList.contains("bpx-r"),tot=!ph&&bTotTag(it,r);if(!box)return;let e=box.querySelector(":scope>.blv");r.classList.toggle("has-lv",!!(l||tot));if(!l&&!tot){e&&e.remove();return}if(!e){e=document.createElement("em");e.className="blv";box.append(e)}const h=(l&&!tot?`<i style="color:${(BLV.find(q=>q[0]===l)||[])[1]||""}">${bLvN(l)}</i>`:"")+(tot||"");if(e.__h!==h){e.__h=h;e.innerHTML=h}});
  /* v2139: what is left of an item's total to pay. In the list: on the line under the name. Phone: in the empty corner under it. Cards and the detailed list: after their last line */
  v.querySelectorAll(".bpx-r[data-bedit],.bi-card[data-bedit],.bl-row[data-bedit]").forEach(r=>{const h=bTotTag(by.get(r.dataset.bedit),r),box=r.classList.contains("bl-row")?r.querySelector(".bl-t"):r;let e=r.querySelector(".btotw");if(!h||!box){e&&e.remove();r.classList.remove("has-tot");return}r.classList.add("has-tot");if(!e){e=document.createElement("span");e.className="btotw";box.append(e)}if(e.__h!==h){e.__h=h;e.innerHTML=h}if(r.classList.contains("bpx-r")){const t=r.querySelector(".bpx-t");if(t)e.style.left=t.offsetLeft+"px"}});bTotFit(v)}catch(e){console.error(e)}}
if(typeof render==="function"&&!render.__lv){const r3=render;render=function(){try{if(data.budget)bLvSync(B())}catch(e){console.error(e)}const w=bMvSee(),r=r3.apply(this,arguments);bLvPaint();bMvGo(w);return r};render.__lv=1}
if(typeof bSelRe==="function"&&!bSelRe.__lv){const s3=bSelRe;bSelRe=function(){const w=bMvSee(),r=s3.apply(this,arguments);bLvPaint();bMvGo(w);return r};bSelRe.__lv=1}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-blvt]");if(!t)return;e.preventDefault();e.stopPropagation();const [k,l]=t.dataset.blvt.split("|"),b=B(),O=b.lvOff||(b.lvOff={}),S=O[k]||(O[k]={});if(S[l])delete S[l];else S[l]=1;sfx("blip");bLvQuick();save();clearTimeout(bLvLate);bLvLate=setTimeout(()=>{if(tab!=="budget")return;const q=`#view [data-blvt="${CSS.escape(t.dataset.blvt)}"]`,v=document.getElementById("view"),n0=document.querySelector(q);if(!n0){render();return}const y=n0.getBoundingClientRect().top,hold=()=>{const n=document.querySelector(q);if(n&&v){const m=n.getBoundingClientRect().top-y;if(Math.abs(m)>1)v.scrollTop+=m}};render();hold();/* the top cards settle a moment after a redraw on the phone: keep the button where it is until then, unless you scroll */let on=1;const stop=()=>{on=0};["touchstart","wheel","pointerdown"].forEach(x=>addEventListener(x,stop,{once:true,passive:true,capture:true}));const t0=performance.now();(function f(){if(!on||performance.now()-t0>650)return;hold();requestAnimationFrame(f)})()},BMT+90)},true);
/* the list alone, at once: same data, same look before and after. The rest of the page (graph, calendar, cards) follows when the list has stopped moving */
let bLvLate=0;function bLvQuick(){const w=bMvSee();bLvSync(B());bLvPaint();const by=new Map(B().items.map(i=>[String(i.id),i]));document.querySelectorAll("#view :is(.panel.bco,.panel.bpx) :is("+BMR+")").forEach(e=>{const i=by.get(e.dataset.bedit);if(i&&!i.muted&&!i.paused)e.classList.remove("off","muted")});if(typeof bHdPaint==="function")bHdPaint();bMvGo(w)}


/* v2126: the Income / Expenses headers: the goal stands by the view buttons; the same number again on the right, moving as money moves.
   Expenses start at the goal and go down to $0 as items are paid. Income starts at $0 and goes up to the goal.
   Paid = its transactions, or its check on the calendar, or covered by paying ahead. Per item it never counts more than that item's goal, so paying too much on one doesn't hide another that is still open */
/* v2128: how often it comes counts. The goal of a weekly bill is a monthly average ($50 a week = $216.67), but a month really has 4 or 5 payments: what's left = the payments still due by their dates x the amount.
   Only when the picked week / month / year holds whole payments; a yearly bill in one month keeps its monthly share. No dates known (no start date, custom, no frequency) = goal minus what was paid */
function bItDue(it){const u=bSelUnit(),fits={D:["wk"],M:["wk","bw","mo"],Y:["wk","bw","mo","qtr","yr"]}[u]||[];if(!it.start||!fits.includes(it.cyc))return null;const [a,z]=bSelRange(),L=bOcc(it,a,z);return {L,per:bMo(it)/(bCycF(it)||1)}}
/* each payment goes to the due date closest to it (what's over goes to the next closest); a due date checked on the calendar counts as paid in full, once, with or without its payment */
function bPour(it,L,per,a,z,skip/* only for the total: the due dates of payments left out */){const P=B().paid||{},got=L.map(()=>0),dd=(x,y)=>Math.abs(bDate(x)-bDate(y));let more=0;
  (data.txns||[]).filter(t=>String(t.item||"")===String(it.id)&&!t.extra&&!(skip&&bTotOut(t))&&(t.date||"")>=a&&(t.date||"")<=z).sort((x,y)=>x.date<y.date?-1:1).forEach(t=>{let m=+t.amt||0;if(m<=0){more+=m;return}
    L.map((d,k)=>[dd(d,t.date),k]).sort((x,y)=>x[0]-y[0]||x[1]-y[1]).forEach(([,k])=>{const c=Math.min(m,per-got[k]);if(c>0){got[k]+=c;m-=c}});more+=m});
  return more+got.reduce((n,v,k)=>n+(P[it.id+"|"+L[k]]&&!(skip&&skip.has(L[k])&&!v)?per:v),0)}
function bItPaid(it,g){const A=bActOf(it),s=A?Math.abs(A.sum):0,D=bItDue(it),P=B().paid||{};if(!D||!(D.per>0))return {s,D:null,v:Math.max(s,Object.keys(P).length?g*bPaidFrac(it):0)};
  return {s,D,v:bPour(it,D.L,D.per,...bSelRange())}}
/* v2130: ×4 on an item = all 4 payments count: $200 ×4 with $200 paid = $600 left, the same as its own "$200 of $800" */
function bItWin(it){const I=bWinInfo(it);if(!I)return null;const L=it.cyc==="none"||it.cyc==="cus"?[]:bOcc(it,I.W.s,I.end);return {total:I.total,paid:Math.min(I.total,Math.max(0,bPour(it,L,I.per,I.W.s,I.end)))}}
function bItDone(it){const g=bItGoal(it);if(!(g>0))return 0;const p=bItPaid(it,g),W=bItWin(it),n=bItCheck(it,p.s)?g:Math.min(g,p.v);return W?Math.max(n,W.paid):n}
function bItLeft(it){const g=bItGoal(it);if(!(g>0))return 0;const p=bItPaid(it,g),W=bItWin(it),n=bItCheck(it,p.s)?0:Math.max(0,(p.D?p.D.L.length*p.D.per:g)-p.v);return W?Math.max(bSelUnit()==="Y"?n:0,W.total-W.paid):n}
/* v2127: every group has the same two numbers as its Income / Expenses header. One rule for all: a head = where it is, its goal element, its items */
const BHDS=".bco-h.pos,.bco-h.neg,.bpx-h",BHGS=".bco-c[data-bkcat],.bk-cat[data-bkcat]>.bk-h,.bl-cat[data-bkcat]>.bl-ch,.bpx-ch";
function bHdOne(h){const b=B(),g=!h.matches(BHDS),ph=h.matches(".bpx-h,.bpx-ch"),sec=h.closest("[data-bsec]"),id=sec&&sec.dataset.bsec;if(sec&&["spent","left","sum"].includes(id))return null;
  const t=h.querySelector(ph?":scope>b":g?":scope>.bgrp-v":":scope>.bsec-t"),box=h.closest(".bpx-box"),nm=!g?null:ph?(h.querySelector(":scope>span")||{}).textContent:h.closest("[data-bkcat]").dataset.bkcat;if(!t)return null;
  const incCat=n=>{const c=b.cats.find(c=>c.n===n);return !!(c&&c.inc)},inc=g?(box?box.classList.contains("inc"):id?id==="inc":incCat(nm)):h.classList.contains("pos");
  return {h,t,g,ph,inc,L:b.items.filter(i=>(id?bSecOf(b,i)===id:(i.kind==="inc")===inc)&&(!g||bItCat(i)===nm)&&!i.paused&&!i.muted)}}
function bHdPaint(){try{const v=document.getElementById("view");if(tab!=="budget"||!v)return;const mock=bMockLive();
  v.querySelectorAll(BHDS+","+BHGS).forEach(el=>{const o=bHdOne(el);if(!o)return;const {h,t,g,ph,inc,L}=o;let r=h.querySelector(":scope>.bhd-r");
    if(mock&&g){r&&r.remove();h.classList.remove("bhd","bgh");return}
    const goal=bGoalSum(L);h.classList.add("bhd");if(g)h.classList.add("bgh");h.__goal=goal;t.classList.add("bhd-g");
    if(ph||g){const x=`<i class="bsec-gl">Goal</i>${bMoney(goal)}`;if(t.__x!==x||!t.querySelector(".bsec-gl")){t.__x=x;t.innerHTML=x}}
    if(mock){r&&r.remove();return}
    if(!r){r=document.createElement("strong");r.className="bhd-r";t.after(r)}
    const n=Math.round(L.reduce((a,i)=>a+(inc?bItDone(i):bItLeft(i)),0)*100)/100,x=`<i class="bsec-gl">${inc?"Got":"Left"}</i>${bMoney(n)}`;h.__now=n;r.title=inc?"Received so far, up to the goal":"Still to pay";if(r.__x!==x){r.__x=x;r.innerHTML=x}});
  /* v2165: a group with nothing in it gets the same strip */
  if(!mock)v.querySelectorAll(".bk-cat>.bk-h[data-bcat]:not(.bhd),.bl-cat>.bl-ch[data-bcat]:not(.bhd)").forEach(h=>{const t=h.querySelector(":scope>.bk-v,:scope>b");if(!t)return;h.classList.add("bhd","bgh");h.__goal=0;t.classList.add("bhd-g");if(!t.querySelector(".bsec-gl"))t.innerHTML=`<i class="bsec-gl">Goal</i>${bMoney(0)}`});bHdFit()}catch(e){console.error(e)}}
/* both numbers the same size, and the row always fits: first tighter buttons and text, then whole dollars. Headers together, groups together, so they always look the same */
function bHdFit(){const all=[...document.querySelectorAll("#view .bhd")].map(h=>({h,t:h.querySelector(":scope>.bhd-g"),r:h.querySelector(":scope>.bhd-r")})).filter(o=>o.t&&o.h.clientWidth);
  /* no room: something sticks out of the row, the name is cut, or the goal touches what stands before it */
  /* v2164: the name has to stay off the slanted end of its tab: its letters end before the padding starts */
  const txt=(nm,z)=>{const R=document.createRange();R.selectNodeContents(nm);return R.getBoundingClientRect().right>nm.getBoundingClientRect().right-(parseFloat(getComputedStyle(nm).paddingRight)||0)*z+1};
  const tight=o=>{const K=[...o.h.children].filter(e=>e.offsetWidth),k=K.indexOf(o.t),p=K[k-1],l=K[K.length-1],c=o.h.getBoundingClientRect(),z=c.width/o.h.offsetWidth||1,pad=parseFloat(getComputedStyle(o.h).paddingRight)||0,nm=p&&p.matches("em")?K[k-2]:p;
   return l.getBoundingClientRect().right>c.right-pad*z+1||(p&&o.t.getBoundingClientRect().left-p.getBoundingClientRect().right<6)||(o.h.classList.contains("bgh")&&!!nm&&(nm.scrollWidth>nm.clientWidth+1||txt(nm,z)))};
  const fit=H=>{const put=whole=>H.forEach(o=>[o.t,o.r].forEach(e=>{const n=e&&e.lastChild,v=e&&(e===o.t?o.h.__goal:o.h.__now);if(n&&n.nodeType===3&&v!=null)n.data=whole?bMoney(Math.round(v),0):bMoney(v)})),
   same=()=>H.forEach(o=>{if(!o.r)return;const c=getComputedStyle(o.t);o.r.style.fontSize=c.fontSize;if(o.h.classList.contains("bgh"))o.r.style.color=c.color}),
   over=()=>H.some(tight);
   H.forEach(o=>{o.h.classList.remove("bhd-s");if(o.r)o.r.style.minWidth=""});put(false);same();if(over()){H.forEach(o=>o.h.classList.add("bhd-s"));same()}if(over())put(true)};
  const G=all.filter(o=>o.h.classList.contains("bgh")),H=all.filter(o=>!G.includes(o));fit(H);fit(G);
  /* v2129: the goal stands right beside Left / Got. The right number takes the same room on every row, so the goals line up under each other */
  [H,G].forEach(S=>{S.forEach(o=>o.r&&(o.r.style.minWidth=""));const w=Math.max(0,...S.map(o=>o.r?o.r.offsetWidth:0));S.forEach(o=>{if(!o.r||!w)return;o.r.style.minWidth=w+"px";if(tight(o))o.r.style.minWidth=""})})}
addEventListener("resize",()=>{if(tab==="budget")setTimeout(bHdFit,90)});
if(typeof render==="function"&&!render.__hd){const r4=render;render=function(){const r=r4.apply(this,arguments);bHdPaint();return r};render.__hd=1}
if(typeof bSelRe==="function"&&!bSelRe.__hd){const s4=bSelRe;bSelRe=function(){const r=s4.apply(this,arguments);bHdPaint();return r};bSelRe.__hd=1}
setTimeout(()=>{const l4=bLgRe;bLgRe=function(){const r=l4.apply(this,arguments);bHdPaint();return r}},0);

/* v2132: items and groups of Income & expenses fold open and shut. ONE rule: when the list is redrawn, what was on the page is compared with what is on it now, whatever caused it (a level button, an item's level, Include all, a new item, another device). No button starts it.
   Gone = folds shut and fades, new = folds open, cards that stay slide to their new spot. Tapped again halfway = turns around from where it is. Nothing changed = nothing moves.
   bMvSee = the look before, bMvGo = the look after */
const BMR=".bco-r[data-bedit],.bpx-r[data-bedit],.bl-row[data-bedit],.bi-card[data-bedit]",BMG=".bco-c[data-bkcat],.bk-cat[data-bkcat],.bl-cat[data-bkcat],.bpx-ch",BMT=300,BME="cubic-bezier(.4,0,.2,1)";
const bMvAll=()=>[...document.querySelectorAll("#view :is(.panel.bco,.panel.bpx) :is("+BMR+","+BMG+")")];
function bMvKey(e){if(e.dataset.bedit)return "i:"+e.dataset.bedit;const x=e.closest(".bpx-box"),s=e.closest("[data-bsec]");return "g:"+(s?s.dataset.bsec:x&&x.classList.contains("inc")?"inc":"exp")+":"+(e.dataset.bkcat||(e.querySelector("span")||{}).textContent)}
const bMvOpen=e=>e.classList.contains("lv-gone")?0:e.__mvH?Math.min(1,e.offsetHeight/e.__mvH):e.__mvO!=null?Math.min(1,+getComputedStyle(e).opacity/(e.__mvB||1)):1;/* 1 = fully there, 0 = gone, between = still moving */
function bMvSee(){try{if(tab!=="budget"||matchMedia("(prefers-reduced-motion:reduce)").matches)return null;const L=bMvAll();if(!L.length)return null;const M=new Map(),G=new Map();
  L.forEach(e=>{const g=e.classList.contains("bi-card")&&e.closest(".bi-grid"),o={f:bMvOpen(e)};if(g&&o.f){const a=g.getBoundingClientRect(),r=e.getBoundingClientRect(),z=a.width?g.offsetWidth/a.width:1;o.x=(r.left-a.left)*z;o.y=(r.top-a.top)*z;o.w=e.offsetWidth;o.h=e.offsetHeight}M.set(bMvKey(e),o)});
  document.querySelectorAll("#view .panel.bco .bi-grid").forEach(g=>{const c=g.querySelector(".bi-card[data-bedit]"),k=c&&g.closest("[data-bkcat]");if(k)G.set(bMvKey(k),g.offsetHeight)});return {M,G,mock:bMockLive()}}catch(e){console.error(e);return null}}
const bMvCss=(e,o)=>Object.keys(o).forEach(k=>o[k]==null?e.style.removeProperty(k):e.style.setProperty(k,o[k],"important"));
/* the motion starts on the first drawn frame, so a slow redraw cannot eat it */
const bMvNext=f=>document.hidden?f():requestAnimationFrame(f);
const bMvFlat=["height","min-height","max-height","padding-top","padding-bottom","margin-top","margin-bottom","border-top-width","border-bottom-width"],bMvUn=["transition","overflow","box-sizing","opacity","transform","position","left","top","width","pointer-events","z-index",...bMvFlat];
function bMvEnd(e,gone){clearTimeout(e.__mvT);e.__mvN=(e.__mvN||0)+1;/* whatever was still planned for it is off */bMvUn.forEach(k=>e.style.removeProperty(k));e.__mvH=e.__mvO=null;e.classList.toggle("lv-gone",!!gone)}
/* a row or a whole group: its height goes to 0 and back */
function bMvFold(J){J.forEach(j=>{bMvEnd(j.e,false);(j.in||[]).forEach(c=>c.classList.remove("lv-gone"))});J.forEach(j=>{const c=getComputedStyle(j.e);j.op=+c.opacity||1;j.full={};bMvFlat.forEach(k=>j.full[k]=c.getPropertyValue(k));j.H=j.e.offsetHeight;j.full.height=j.H+"px";j.full["min-height"]="0px";j.full["max-height"]="none"});
  const at=(j,f)=>{const o={opacity:String(f*j.op)};bMvFlat.forEach(k=>{o[k]=k==="max-height"?"none":k==="min-height"?"0px":(parseFloat(j.full[k])||0)*f+"px"});return o};
  J.forEach(j=>{j.e.__mvH=j.H||1;bMvCss(j.e,{transition:"none","box-sizing":"border-box",overflow:"hidden","pointer-events":j.to?null:"none",...at(j,j.f)})});if(J.length)void J[0].e.offsetHeight;
  J.forEach(j=>j.n=j.e.__mvN);if(J.length)bMvNext(()=>J.forEach(j=>{if(j.e.__mvN!==j.n)return;const t=Math.max(90,Math.round(BMT*Math.abs(j.to-j.f)));bMvCss(j.e,{transition:bMvFlat.concat("opacity").map(k=>k+" "+t+"ms "+BME).join(","),...at(j,j.to)});j.e.__mvT=setTimeout(()=>{(j.in||[]).forEach(c=>c.classList.add("lv-gone"));bMvEnd(j.e,!j.to)},t+40)}))}
/* cards stand in a grid: the ones that go shrink away where they stood, the others slide over */
function bMvGrid(g,C,h0){const N=g.__mvN=(g.__mvN||0)+1,BG=["transition","height","min-height","position"];BG.forEach(k=>g.style.removeProperty(k));C.forEach(c=>{bMvEnd(c.e,!c.to);c.op=c.to?+getComputedStyle(c.e).opacity||1:1;c.e.__mvB=c.op;c.n=c.e.__mvN});const a=g.getBoundingClientRect(),z=a.width?g.offsetWidth/a.width:1,h1=g.offsetHeight,pos=getComputedStyle(g).position;C.forEach(c=>{if(c.to){const r=c.e.getBoundingClientRect();c.nx=(r.left-a.left)*z;c.ny=(r.top-a.top)*z}});
  if(pos==="static")bMvCss(g,{position:"relative"});if(h0)bMvCss(g,{transition:"none",height:h0+"px","min-height":"0px"});
  C.forEach(c=>{const o=c.o,e=c.e;if(!c.to){e.classList.remove("lv-gone");bMvCss(e,{transition:"none",position:"absolute",left:(o.x||0)+"px",top:(o.y||0)+"px",width:(o.w||0)+"px",height:(o.h||0)+"px","margin-top":"0px","margin-bottom":"0px","z-index":"0","pointer-events":"none",opacity:String(c.f),transform:`scale(${.88+.12*c.f})`})}
    else bMvCss(e,{transition:"none",opacity:String(c.f*c.op),transform:c.f&&o&&o.x!=null?`translate(${o.x-c.nx}px,${o.y-c.ny}px) scale(${.88+.12*c.f})`:`scale(${.88+.12*c.f})`});e.__mvO=c.to});void g.offsetHeight;
  bMvNext(()=>{if(g.__mvN!==N)return;const T=`${BMT}ms ${BME}`;if(h0)bMvCss(g,{transition:"height "+T,height:h1+"px"});C.forEach(c=>{if(c.e.__mvN!==c.n)return;bMvCss(c.e,{transition:`opacity ${T},transform ${T}`,opacity:String(c.to*c.op),transform:c.to?"none":"scale(.88)"});c.e.__mvT=setTimeout(()=>bMvEnd(c.e,!c.to),BMT+40)});setTimeout(()=>{if(g.__mvN===N)BG.forEach(k=>g.style.removeProperty(k))},BMT+40)})}
function bMvGo(w){try{if(!w||tab!=="budget"||w.mock!==bMockLive())return;const L=bMvAll(),J=[],G=new Map(),inG=new Set();
  const st=e=>{const o=w.M.get(bMvKey(e)),to=e.classList.contains("lv-gone")?0:1;return {e,o,to,f:o?o.f:0}},ch=j=>Math.abs(j.f-j.to)>.01;
  L.filter(e=>e.matches(BMG)).forEach(e=>{const j=st(e);if(!ch(j))return;j.in=e.matches(".bk-cat,.bl-cat")&&!j.to?[...e.querySelectorAll(BMR)].filter(c=>c.classList.contains("lv-gone")):[];if(e.matches(".bk-cat,.bl-cat"))e.querySelectorAll(BMR).forEach(c=>inG.add(c));J.push(j)});
  L.filter(e=>e.matches(BMR)&&!inG.has(e)).forEach(e=>{const j=st(e),g=e.classList.contains("bi-card")&&e.closest(".bi-grid");if(g){if(!G.has(g))G.set(g,[]);G.get(g).push(j)}else if(ch(j))J.push(j)});
  G.forEach((C,g)=>{if(C.some(ch)){const k=g.closest("[data-bkcat]");bMvGrid(g,C.filter(c=>c.to||c.f),k&&w.G.get(bMvKey(k)))}});if(J.length)bMvFold(J)}catch(e){console.error(e);document.querySelectorAll("#view .bi-card,#view .bco-r").forEach(x=>x.__mvT&&bMvEnd(x,x.classList.contains("lv-gone")))}}

/* v2134: an item that ends after a total: what's left of it = the total - everything paid on it so far, ever (linked payments, or dates checked on the calendar; the same one never counts twice) */
const bMoneyIn=(n,v)=>fmtC(n,v.cur||bHome());
/* v2137: a payment can be left out of its item's total (the check in front of it). It still counts for its month; a calendar check of that same payment is left out with it */
const bTotOut=t=>!!t.notot&&String(t.notot)===String(t.item);
function bTotPaid(it){try{const id=String(it.id||"");if(!id)return 0;/* v2136: every transaction linked to it, whatever month or year, before its start date too. Extras as well: they are not toward the month's goal, but they do pay the total down */const A0=(data.txns||[]).filter(t=>String(t.item||"")===id),Z=A0.filter(t=>!bTotOut(t)),out=A0.filter(t=>bTotOut(t)&&t.date),T=Z.filter(t=>!t.extra&&t.date),K=Object.keys(B().paid||{}).filter(k=>k.startsWith(id+"|")).map(k=>k.slice(id.length+1)),D=K.filter(k=>/^\d{4}-/.test(k)),per=bMo(it)/(bCycF(it)||1),all=T.map(t=>t.date).concat(D).sort();
  let sum=T.reduce((a,t)=>a+(+t.amt||0),0);if(all.length&&per>0){const a=ymd(bAddD(bDate(all[0]),-16)),z=ymd(bAddD(bDate(all[all.length-1]),16));let L=[];for(let x=a;x<=z;){/* a few years at a time: the date list is limited */const e=ymd(bAddD(bDate(x),300)),q=e<z?e:z;L=L.concat(bOcc0(it,x,q));x=ymd(bAddD(bDate(q),1))}L=[...new Set(L.concat(D))].sort();if(L.length)sum=bPour(it,L,per,all[0],all[all.length-1],new Set(out.map(t=>L.slice().sort((x,y)=>Math.abs(bDate(x)-bDate(t.date))-Math.abs(bDate(y)-bDate(t.date)))[0])))}
  sum=Math.max(sum,K.filter(k=>/^P:/.test(k)).length*per)+Z.filter(t=>t.extra||!t.date).reduce((a,t)=>a+(+t.amt||0),0);return Math.max(0,fxc(sum,bHome(),it.cur||bHome()))}catch(e){console.error(e);return 0}}
/* v2141: ONE color for what's left, everywhere it shows, by how much of the total is paid: up to 25% red, up to 50% yellow, under 100% green, all of it = the item's own color */
/* an item's color = its group's color */
function bItCol(it){let c="";try{c=bLgCol(bItCat(it),it.kind==="inc")}catch(_){}return c||"#8d9ab3"}
function bTotCol(it){const t=+it.total||0,p=t>0?(t-bTotLeft(it))/t:0;return p>=1?bItCol(it):p<=.25?"#ff8a95":p<=.5?"#ffd54a":"#23dcae"}
const bTotLeft=v=>Math.max(0,Math.round(((+v.total||0)-bTotPaid(v))*100)/100);
function bTotNote(v){const p=bTotPaid(v),inc=v.kind==="inc",a=p>0?`${bMoneyIn(p,v)} ${inc?"received":"paid"} so far`:"",n=+v.total>0&&+v.amt>0?Math.ceil(+v.total/+v.amt-1e-9):0,e=n?bEndDate(v):null;
  return [a,n?n+(n===1?" payment":" payments")+" in all":"",e?"last one "+bDate(e).toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"}):""].filter(Boolean).join(" \u00b7 ")||"It stops once this much has been "+(inc?"received":"paid")+"."}
/* follows while you type the total or the amount */
document.addEventListener("mny",e=>{if(!/^be(Total|Amt)$/.test(e.target.id)||!document.getElementById("beLeft")||!bEdit||bEdit.t!=="item")return;const v=Object.assign({},bEdit.v,{total:mnyVal("beTotal"),cur:mnyCur("beAmt")});if(!v.pay)v.amt=mnyVal("beAmt");{const o=document.getElementById("beLeft");o.textContent=bMoneyIn(bTotLeft(v),v);o.style.color=+v.total>0?bTotCol(v):""}document.getElementById("beTotN").innerHTML=bTotNote(v)});

/* v2138: the Details box is as tall as what is written in it */
function bNtFit(){const t=document.getElementById("txwNt");if(!t)return;t.style.height="auto";t.style.height=Math.min(220,Math.max(42,t.scrollHeight+2))+"px"}
document.addEventListener("input",e=>{if(e.target.id==="txwNt")bNtFit()});
{const _d=bTxWDraw;bTxWDraw=function(){const r=_d.apply(this,arguments);bNtFit();return r}}

/* v2174: ONE bar per item, in its color. An item that ends after a total: paid so far of that total, with a marker where this month's payment takes it. Any other item: this month's paid of its goal.
   Importance under its left end, the amount under its right end. r = the item's row or card */
function bTotTag(it,r){if(!it||!r)return "";const cur=it.cur||bHome(),$=v=>fmtC(v,cur,Math.abs(v-Math.round(v))<.005?0:undefined),tx=q=>{const e=r.querySelector(".bpa."+q+" b");return e?e.textContent.trim():""},nm=t=>parseFloat(t.replace(/[^0-9.]/g,""))||0,sh=t=>t.replace(/^[\u2212+\-\s]+/,"").replace(/\.00(?!\d)/,""),A=tx("act"),G=tx("plan"),a=nm(A),g=nm(G),tot=it.endMode==="total"&&+it.total>0&&!bMockLive(),w=it.kind==="inc"?"received":"paid";let p,t,m="";
  if(tot){const T=+it.total,P=bTotPaid(it),L=bTotLeft(it);p=P/T*100;t=L>0?`${$(P)} of ${$(T)}`:`${it.kind==="inc"?"All received":"Paid off"} ${$(T)}`;if(L>0){const k=Math.min(T,P+(it.paused?0:Math.max(0,g-a)));m=`<u class="btb-m" style="left:${(k/T*100).toFixed(1)}%"></u>`}}
  else{p=g?a/g*100:a?100:0;t=g?`${a?sh(A):sh(G).replace(/[\d.,]+/,"0")} of ${sh(G)}`:a?sh(A):""}
  p=Math.min(100,Math.max(0,p)).toFixed(1);const l=it.lvl?`<i class="btb-l" style="color:${(BLV.find(q=>q[0]===it.lvl)||[])[1]||""}">${bLvN(it.lvl)}</i>`:"",n=t?`<b class="btb-n">${esc(t)}</b>`:"";
  return `<span class="btb${tot?" tot":""}" role="img" aria-label="${esc((it.lvl?bLvN(it.lvl)+", ":"")+(t?t+" "+w:"nothing "+w+" yet"))}" style="--p:${p}%;--ic:${bItCol(it)}"><i class="btb-b"><i data-p="${p}"></i></i>${m}${l||n?`<span class="btb-u">${l}${n}</span>`:""}</span>`}
/* the bar in the list runs from the importance word to just before the date, 265 at most */
function bTotFit(v){v.querySelectorAll(".bco-r .blv").forEach(e=>{if(!e.querySelector(".btb")){if(e.style.width)e.style.width="";return}const r=e.closest(".bco-r"),p=r.querySelector(".bpl,.bco-nx");if(!r.offsetWidth)return;const q=e.getBoundingClientRect(),z=r.getBoundingClientRect().width/r.offsetWidth||1,w=p&&p.offsetWidth?(p.getBoundingClientRect().left-q.left)/z-14:265;e.style.width=Math.round(Math.max(90,Math.min(265,w)))+"px"})}
