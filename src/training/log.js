/* ---------- training: a weekly goal, a quick log that remembers your last numbers, and progress over time ---------- */
let trEdit=false,trFlash=null,trFlashAt=0;
const trKey=n=>String(n||"").trim().toLowerCase();
const trGoal=d=>Math.min(7,Math.max(1,+(d.goals.trainDays)||3));
function trStats(d){const WO=byDate(d.workouts),wk0=wkOf(today()),days=ds0=>{const e=wkEnd(ds0);return new Set(WO.filter(w=>w.d>=ds0&&w.d<=e).map(w=>w.d))};
  const vol=ws=>{const e=wkEnd(ws);return WO.filter(w=>w.d>=ws&&w.d<=e).reduce((a,w)=>a+(w.unit==="s"?0:(+w.sets||0)*(+w.reps||0)*(+w.kg||0)),0)};
  const prevWk=n=>{const x=new Date(wk0+"T12:00");x.setDate(x.getDate()-7*n);return ymd(x)};
  const G=trGoal(d),thisDays=days(wk0);let streak=thisDays.size>=G?1:0;for(let n=1;n<104;n++){if(days(prevWk(n)).size>=G)streak++;else break}
  const best={};WO.forEach(w=>{const k=trKey(w.name),kg=+w.kg||0;if(!k||w.hk||!kg)return;if(!best[k]||kg>best[k].kg)best[k]={kg,d:w.d,name:w.name,sets:w.sets,reps:w.reps,id:w.id}});const pb=new Set(Object.values(best).map(b=>b.id));   /* the badge sits on your current best for each exercise */
  const weeks=[...Array(8)].map((_,i)=>{const ws=prevWk(7-i);return {ws,v:vol(ws),n:days(ws).size}});
  return {WO,G,wk0,thisDays,streak,vol:vol(wk0),lastVol:vol(prevWk(1)),best,pb,weeks}}
function trLast(d,name){const k=trKey(name);if(!k)return null;const W=byDate(d.workouts).filter(w=>!w.hk&&trKey(w.name)===k);return W.length?W[W.length-1]:null}
function trNext(d,w){if(!w||!+w.kg)return "";const step=d.goals.unit==="kg"?2.5:5;return (Math.round((+w.kg+step)*10)/10)}
function trWeekPanel(d,T){const TD=today(),wk0=wkOf(TD);
  const cells=WKO.map(i=>{const dn=DAYS[i];const x=new Date(wk0+"T12:00");x.setDate(x.getDate()+wkD(i));const ds=ymd(x),td=ds===TD,fut=ds>TD;
    const PL=(d.plans||[]).filter(p=>p.ex&&p.ex.length&&countsOn(d,p,i,ds));let sp=0,sd=0; /* was: onDay(p,i) */PL.forEach(p=>p.ex.forEach(e=>{const S=tlSets(e);sp+=S;const w=dsDone(d,p,e,ds);sd+=w?Math.min(S,+w.sets||0):0}));
    const trained=T.thisDays.has(ds),done=sp?sd>=sp:trained,pc=sp?sd/sp:trained?1:0,R=26,C=2*Math.PI*R;
    const ring=done?`<span class="wd-ck">${CKSVG}</span>`:`<svg class="wd-ring" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="${R}" fill="none" stroke="rgba(150,180,240,.16)" stroke-width="6"/>${pc>0?`<circle cx="32" cy="32" r="${R}" fill="none" stroke="#3ddc84" stroke-width="6" stroke-linecap="round" stroke-dasharray="${(C*pc).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 32 32)" style="filter:drop-shadow(0 0 3px #3ddc84)"/>`:""}<text x="32" y="37" text-anchor="middle" font-size="14" font-weight="700" fill="${pc>0?"#eef3ff":"rgba(160,180,220,.55)"}" font-family="var(--mono)">${fut?"":sp?Math.round(pc*100)+"%":"–"}</text></svg>`;
    return `<div class="wd${td?" td":""}${fut?" fut":""}${done?" done":""}" title="${fmtDate(ds)}${sp?": "+sd+" of "+sp+" sets":""}"><span class="wd-top"><small>${dn}</small><em>${x.getDate()}</em></span><span class="wd-mid">${ring}</span></div>`}).join("");
  return `<div class="panel trwk trsplit"><div class="ph"><span>This week</span></div><div class="wd-row">${cells}</div><div class="trw-sep"></div>${splitHTML()}</div>`}
/* workout log: today's planned exercises, boxed by category. The big check marks a whole exercise done; the set pips let you tick sets one by one. Logged for today as you go */
/* "3 × 10" or "3 × 30 s" for timed exercises */
const exS=e=>`${e.sets} × ${e.reps}${e.unit==="s"?" s":""}`;
/* exercises in display order, grouped: [[groupName, [[exercise, index], ...]], ...] */
const exGroups=ex=>{const G=[];(ex||[]).forEach((e,i)=>{const g=String(e.g||"").trim();let x=G.find(y=>y[0]===g);if(!x)G.push(x=[g,[]]);x[1].push([e,i])});const a=G.findIndex(x=>x[0]==="All"||!x[0]);if(a>0)G.unshift(G.splice(a,1)[0]);return G};
const tlPlans=d=>{const td=dayIdx(today());return (d.plans||[]).filter(p=>p.ex&&p.ex.length&&onDay(p,td))};
const tckDone=(d,pl,e)=>(d.workouts||[]).find(w=>w.d===today()&&w.plan===pl.id&&trKey(w.name)===trKey(e.name));
const dsDone=(d,pl,e,ds)=>(d.workouts||[]).find(w=>w.d===ds&&w.plan===pl.id&&trKey(w.name)===trKey(e.name));
const tlSets=e=>Math.max(1,Math.min(12,parseInt(e.sets)||1));
const tlFull=(d,pl,e)=>{const w=tckDone(d,pl,e);return !!w&&(+w.sets||0)>=tlSets(e)};
const CKSVG=`<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;
/* top tiles: today's sets done (donut), this week's planned workouts done (donut), what you moved today */
function donut(pc,col,txt){const R=30,C=2*Math.PI*R,f=Math.max(0,Math.min(1,pc));return `<svg class="tdonut" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="${R}" fill="none" stroke="rgba(150,180,240,.16)" stroke-width="8"/><circle cx="40" cy="40" r="${R}" fill="none" stroke="${col}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${(C*f).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 40 40)" style="filter:drop-shadow(0 0 4px ${col})"/><text x="40" y="45" text-anchor="middle" font-size="17" font-weight="700" fill="#eef3ff" font-family="var(--mono)">${txt}</text></svg>`}
function trTiles(d){const T=today(),u=d.goals.unit,PL=tlPlans(d);let sp=0,sd=0;PL.forEach(p=>p.ex.forEach(e=>{const S=tlSets(e);sp+=S;const w=dsDone(d,p,e,T);sd+=w?Math.min(S,+w.sets||0):0}));
  const wk0=wkOf(T);let wp=0,wd=0;for(let i=0;i<7;i++){const x=new Date(wk0+"T12:00");x.setDate(x.getDate()+wkD(i));const ds=ymd(x);(d.plans||[]).filter(p=>p.ex&&p.ex.length&&countsOn(d,p,i,ds)).forEach(p=>{wp++; /* was: onDay(p,i) */if(p.ex.every(e=>{const w=dsDone(d,p,e,ds);return w&&(+w.sets||0)>=tlSets(e)}))wd++})}
  const WO=(d.workouts||[]).filter(w=>w.d===T&&!w.hk);let vol=0,secs=0,reps=0;WO.forEach(w=>{const k=(+w.sets||0)*(+w.reps||0);if(w.unit==="s")secs+=k;else{reps+=k;vol+=k*(+w.kg||0)}});
  const fmt=v=>v>=1e4?(v/1e3).toFixed(1)+"k":n0(v);const mt=s=>s>=60?Math.floor(s/60)+"m "+(s%60?s%60+"s":""):s+"s";
  return `<div class="panel tile tdn" style="--c:var(--cyan)"><small>This week</small>${donut(wp?wd/wp:0,"rgba(var(--tL),1)",wp?wd+"/"+wp:"–")}<em>${wp?"planned workouts done":"nothing planned"}</em></div>
    <div class="panel tile" style="--c:var(--amber)">${ic("bolt")}<small>Moved today</small><b>${vol?fmt(vol):reps?n0(reps):secs?mt(secs):"0"}</b><em>${vol?u+" lifted":reps?"reps":secs?"held":"nothing logged yet"}${vol&&secs?" · "+mt(secs)+" held":""}</em></div>`}
/* insights: five bars worked out from what you check off */
function trInsights(d){const TD=today(),add=(ds,n)=>{const x=new Date(ds+"T12:00");x.setDate(x.getDate()+n);return ymd(x)},WO=(d.workouts||[]).filter(w=>!w.hk);
  const full=(p,ds)=>p.ex.every(e=>{const w=dsDone(d,p,e,ds);return w&&(+w.sets||0)>=tlSets(e)});
  /* 1 plan */ let pt=0,pd=0;const miss=[0,0,0,0,0,0,0];for(let k=27;k>=0;k--){const ds=add(TD,-k),i=dayIdx(ds);(d.plans||[]).filter(p=>p.ex&&p.ex.length&&onDay(p,i)).forEach(p=>{pt++;if(full(p,ds))pd++;else if(ds<TD)miss[i]++})}
  const mx=Math.max(...miss),FD=["Mondays","Tuesdays","Wednesdays","Thursdays","Fridays","Saturdays","Sundays"];
  /* 2 load */ const wk0=wkOf(TD),sets=(a,b)=>WO.filter(w=>w.d>=a&&w.d<=b).reduce((t,w)=>t+(+w.sets||0),0),tw=sets(wk0,TD),lw=sets(add(wk0,-7),add(TD,-7)),dl=lw?Math.round((tw-lw)/lw*100):null;
  /* muscles from what was logged */ const musOf=w=>{const pl=w.plan&&(d.plans||[]).find(x=>x.id===w.plan);return exMus(w.name)||(pl?musNorm(pl.mus):{})};
  const PUSH=["chest","frontdelts","sidedelts","triceps"],PULL=["lats","upperback","reardelts","biceps"];let pu=0,pl=0;WO.filter(w=>w.d>=wk0&&w.d<=TD).forEach(w=>{const m=musOf(w),n=+w.sets||0;if(PUSH.some(k=>m[k]===2))pu+=n;if(PULL.some(k=>m[k]===2))pl+=n});
  /* 4 weakest */ const ms={};MUS.forEach(([k])=>ms[k]=0);WO.filter(w=>w.d>add(TD,-14)).forEach(w=>{const m=musOf(w),n=+w.sets||0;Object.entries(m).forEach(([k,v])=>{if(k in ms)ms[k]+=v===2?n:n/2})});
  const vals=Object.values(ms),avg=vals.reduce((a,b)=>a+b,0)/vals.length,weak=Object.entries(ms).sort((a,b)=>a[1]-b[1])[0];
  /* 5 stronger */ const by={};WO.filter(w=>w.d>add(TD,-28)).forEach(w=>{const k=trKey(w.name);(by[k]=by[k]||[]).push(w)});let up=0,cmp=0,best=null,stuck=null;
  Object.values(by).forEach(L=>{L.sort((a,b)=>a.d<b.d?-1:1);const days=[...new Set(L.map(w=>w.d))];if(days.length<2)return;const sc=w=>(+w.kg||0)>0?(+w.kg)*(+w.reps||0):(+w.reps||0);const last=L.filter(w=>w.d===days[days.length-1]),prev=L.filter(w=>w.d===days[days.length-2]);
    const a=Math.max(...last.map(sc)),b=Math.max(...prev.map(sc));cmp++;const nm=last[0].name;if(a>b){up++;const g=+last[0].kg&&+prev[0].kg?(+last[0].kg-+prev[0].kg)+" "+d.goals.unit:(a-b)+(last[0].unit==="s"?" s":" reps");if(!best)best=nm+" up "+g}else if(!stuck)stuck=nm+" stuck at last time"});
  const bar=(lab,val,pc,col,ins,split)=>`<div class="ib"><div class="ib-h"><span>${lab}</span><b>${val}</b></div><div class="ib-bar">${split?`<i style="width:${(pc*100).toFixed(1)}%;background:#ff7a85"></i><i style="flex:1;background:#4cc9ff"></i>`:`<i style="width:${Math.max(0,Math.min(1,pc))*100}%;background:${col}"></i>`}</div></div>`;
  const out=[
    bar("Training load",tw+" sets"+(dl!==null?` · ${dl>=0?"+":""}${dl}%`:""),lw?Math.min(1,tw/(lw*1.5)):tw?1:0,"rgba(var(--tL),1)",lw?(tw>=lw?"Ahead of last week by "+(tw-lw)+" sets.":"Behind last week by "+(lw-tw)+" sets."):"Compared with last week at this point."),
    bar("Weakest muscle",avg?MUSN[weak[0]]+" · "+Math.round(weak[1])+" sets":"–",avg?weak[1]/Math.max(1,avg):0,"#ffb648",avg?"Your average is "+Math.round(avg)+" sets per muscle (14 days).":"Log workouts to find gaps."),
    bar("Getting stronger",cmp?Math.round(up/cmp*100)+"% · "+up+" of "+cmp:"–",cmp?up/cmp:0,"#b48cff",cmp?[best,stuck].filter(Boolean).join(" · ")+".":"Repeat an exercise to compare.")];
  return `<div class="panel trins"><div class="ph"><span>Insights</span><i>last 2–4 weeks</i></div><div class="ib-list">${out.join("")}</div></div>`}
function trLogPanel(d,T){const u=d.goals.unit,PL=tlPlans(d),groups=[];
  PL.forEach(p=>{const c=pCats(p)[0]||"";let g=groups.find(x=>x.c===c);if(!g)groups.push(g={c,ps:[]});g.ps.push(p)});groups.sort((a,b)=>(a.c?0:1)-(b.c?0:1));
  let all=0,done=0;
  const box=g=>{const rows=g.ps.flatMap(p=>p.ex.map((e,i)=>{const w=tckDone(d,p,e),S=tlSets(e),k=w?Math.min(S,+w.sets||0):0,full=k>=S,last=w||trLast(d,e.name),kg=last&&+last.kg?last.kg+" "+u:"body",fl=w&&trFlash===w.id&&Date.now()-trFlashAt<2500;all++;if(full)done++;
      const pips=[...Array(S)].map((_,j)=>`<button type="button" class="tl-pip${j<k?" on":""}" data-tset="${p.id}|${i}|${j}" aria-pressed="${j<k}" aria-label="Set ${j+1} of ${esc(e.name)}">${j+1}</button>`).join("");
      return `<div class="r tl-r${full?" on":k?" part":""}${fl?" wflash":""}" style="--c:${catCol(g.c)}"><button type="button" class="tl-ck" data-tck="${p.id}|${i}" aria-pressed="${full}" aria-label="${full?"Undo":"Mark done"}: ${esc(e.name)}">${CKSVG}</button><div class="m"><div>${esc(e.name)}</div><small>${esc(p.name)}${e.g&&e.g!=="All"?" · "+esc(e.g):""} · ${exS(e)}${k&&!full?` · ${k}/${S} sets`:""}</small><div class="tl-pips" role="group" aria-label="Sets">${pips}</div></div><div class="v">${kg}</div></div>`}));
    const n=g.ps.reduce((a,p)=>a+p.ex.filter(e=>tlFull(d,p,e)).length,0),t=g.ps.reduce((a,p)=>a+p.ex.length,0);
    return `<div class="tl-cat${n===t?" full":""}" style="--cc:${catCol(g.c)}"><button type="button" class="tl-ch" data-tckcat="${esc(g.c)}" title="${n===t?"Undo all":"Mark all done"}"><b>${esc(g.c||"Not in a category")}</b><small>${n}/${t}</small></button>${rows.join("")}</div>`};
  const body=groups.map(box).join("");
  return `<div class="panel trlogp"><div class="ph"><span>Workout log</span><i>${all?done+" of "+all+" done":"Today"}</i></div>
    <div class="rows trlog">${body||`<div class="empty">Nothing planned for today</div>`}</div></div>`}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-tck],[data-tset],[data-tckcat]");if(!t||demoOn())return;const d=data;
  const setK=(pl,ex,k)=>{let w=tckDone(d,pl,ex);if(k<=0){if(w)d.workouts=d.workouts.filter(x=>x!==w);return}
    if(!w){const last=trLast(d,ex.name);w={id:uid(),d:today(),name:ex.name,sets:k,reps:ex.reps,kg:last?last.kg:null,plan:pl.id};if(ex.unit==="s")w.unit="s";d.workouts.push(w)}else w.sets=k;
    if(k>=tlSets(ex)){trFlash=w.id;trFlashAt=Date.now()}};
  const find=v=>{const[id,i]=v.split("|"),pl=(d.plans||[]).find(x=>x.id===id),ex=pl&&pl.ex[+i];return ex?[pl,ex]:null};
  if(t.dataset.tck){const f=find(t.dataset.tck);if(!f)return;const[pl,ex]=f;setK(pl,ex,tlFull(d,pl,ex)?0:tlSets(ex))}
  else if(t.dataset.tset){const f=find(t.dataset.tset);if(!f)return;const[pl,ex]=f,j=+t.dataset.tset.split("|")[2],w=tckDone(d,pl,ex),cur=w?+w.sets||0:0;setK(pl,ex,cur===j+1?j:j+1)}
  else{const c=t.dataset.tckcat,items=tlPlans(d).filter(p=>(pCats(p)[0]||"")===c).flatMap(p=>p.ex.map(x=>[p,x])),full=items.every(([p,x])=>tlFull(d,p,x));items.forEach(([p,x])=>setK(p,x,full?0:tlSets(x)));if(!full)toast((c||"Workouts")+" done")}
  const keep=cardDs;render();save();if(wpOpen){cardDs=keep;wpShow()}});
function trProgress(d,T){const u=d.goals.unit,W=T.weeks,mx=Math.max(1,...W.map(x=>x.v)),G=T.G;
  const X0=46,X1=588,Y0=14,Y1=150,bw=(X1-X0)/8,py=v=>Y1-v/mx*(Y1-Y0);
  const bars=W.map((x,i)=>{const cx=X0+bw*i+bw*.2,w=bw*.6,h=x.v?Math.max(3,Y1-py(x.v)):2,hit=x.n>=G,cur=x.ws===T.wk0,c=hit?"#3ddc84":"#4cc9ff";
    return `<rect x="${cx.toFixed(1)}" y="${(Y1-h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="3" fill="${x.v?c:"rgba(160,190,255,.18)"}" opacity="${cur?1:.8}"><title>Week of ${fmtDate(x.ws)}: ${n0(x.v)} ${u} lifted, ${x.n} training day${x.n===1?"":"s"}</title></rect><text x="${(cx+w/2).toFixed(1)}" y="${(Y1-h-6).toFixed(1)}" text-anchor="middle" font-size="10" font-family="Inter,sans-serif" fill="${hit?"#3ddc84":"#8fa3c8"}">${x.n?x.n+"d":""}</text><text x="${(cx+w/2).toFixed(1)}" y="166" text-anchor="middle" font-size="10" font-family="Inter,sans-serif" fill="${cur?"#e6eeff":"#8fa3c8"}" ${cur?'font-weight="700"':""}>${cur?"This wk":fmtDate(x.ws).replace(/^\w+\s/,m=>m)}</text>`}).join("");
  const grid=[0,.5,1].map(k=>{const v=mx*k,y=py(v);return `<line x1="${X0}" x2="${X1}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="rgba(160,190,255,.12)" stroke-width="1"/><text x="${X0-8}" y="${(y+3.5).toFixed(1)}" text-anchor="end" font-size="10.5" fill="#8fa3c8" font-family="Inter,sans-serif">${v>=1e4?n0(v/1e3)+"k":n0(v)}</text>`}).join("");
  const B=Object.values(T.best).sort((a,b)=>b.d<a.d?-1:1).slice(0,8);
  const hitN=W.filter(x=>x.n>=G).length,bestWk=Math.max(...W.map(x=>x.n));
  const cell=(l,v,sub,c)=>`<div><small>${l}</small><b${c?` style="color:${c}"`:""}>${v}</b><em>${sub}</em></div>`;
  return `<div class="panel wtr trpro" style="margin-top:18px"><div class="ph"><span>Progress</span><i>Last 8 weeks</i></div>
    <div class="wtr-sum">${cell("Goal weeks",hitN+" of 8",`${G} day${G===1?"":"s"} a week`,hitN?"#3ddc84":"")}${cell("Best week",bestWk+" days","most training days")}${cell("This week",n0(T.vol)+" "+u,"lifted (sets × reps × load)")}${cell("Personal bests",Object.keys(T.best).length,"exercises tracked")}</div>
    <div class="ph" style="margin-top:4px"><span>Muscles worked</span><i>last 7 days</i></div>${musWeekPanel(d)}
    <div class="ph" style="margin-top:16px"><span>Weight lifted per week</span><i></i></div>
    ${W.some(x=>x.v||x.n)?`<svg class="wtr-svg" viewBox="0 0 600 176" role="img" aria-label="Weight lifted per week, last 8 weeks">${grid}${bars}</svg><p class="note" style="margin:6px 0 0">Bars are the total weight you lifted each week. Green means you hit your ${G}-day goal that week.</p>`:`<div class="empty">Your graph starts with your first workout</div>`}
    ${B.length?`<div class="ph" style="margin-top:16px"><span>Personal bests</span><i>heaviest load</i></div><div class="rows tr-best">${B.map(b=>`<div class="r" style="--c:#3ddc84"><span class="dot"></span><div class="m"><div>${esc(b.name)}</div><small>${fmtDate(b.d)} · ${exS(b)}</small></div><div class="v">${b.kg} ${u}<small>next: ${trNext(d,b)} ${u}</small></div></div>`).join("")}</div>`:""}</div>`}

