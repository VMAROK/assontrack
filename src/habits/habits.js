/* v1570: Habits — one yes/no question a day per habit.
   BUILD habit: "yes" is progress (e.g. Worked out). QUIT habit: "no" is progress (e.g. Drank Coke).
   A build habit can be linked to a passion: any day you did something in that passion (logged time, ran a task timer,
   a challenge day done) answers it "yes" by itself. Answering the habit never changes the passion.
   Days you don't answer stay unanswered (never a slip, never a success).
   SWAP habit (v1571): stop one thing and replace it with another, as one habit ("Coke → Water"): two answers a day;
   both right = full day, one right = half day, neither = slip. Its streak is days clean from the thing you stopped.
   HABIT INSIDE A HABIT (v1583): a build or quit habit can hold its own smaller questions ("Stop cursing" = "Said fuck?" + "Said shit?").
   Each one is answered on its own; the main habit's day is the share of them you got right (all right = full day), and its streak needs all of them right.
   Score: how often you got it right × how much history there is (grows toward 100% over ~90 answered days). */
const HB=()=>{data.habits=data.habits||[];return data.habits};
const hbPrefs=()=>{data.habitPrefs=data.habitPrefs||{};return data.habitPrefs};
const hbTime=()=>hbPrefs().time||"21:00";
const HB_ICONS=["💪","🏋️","🏃","🧘","💧","🥗","📚","😴","🥤","🍬","🍺","🚬","📱","☕","🎮","✍️"];
let hbEdit=null,hbCI=false,hbCIDay=null;
/* a habit's icon: the user's own picture (img / img2) or an emoji */
const hbIco=(h,side)=>{const im=side==="2"?h.img2:h.img,em=side==="2"?h.icon2:h.icon;return im?`<img class="hb-img" src="${im}" alt="">`:esc(em||(side==="2"?"✅":h.kind==="quit"||h.kind==="swap"?"🚫":"✅"))};
const hbSubs=h=>h&&h.kind!=="swap"&&Array.isArray(h.subs)?h.subs.filter(x=>x&&x.id):[];
/* v1586: a question inside a habit has its own icon or picture too */
const hbSubIco=(h,x)=>x.img?`<img class="hb-img" src="${x.img}" alt="">`:esc(x.icon||((x.kind||h.kind)==="quit"?"🚫":"✅"));
const hbAgo=n=>{const d=new Date();d.setDate(d.getDate()-n);return ymd(d)};
/* did the user do something in this passion on this day? */
function hbPassDid(pid,ds){const p=(data.passions||[]).find(x=>x.id===pid);if(!p)return false;
  if((data.sessions||[]).some(s=>s.pid===pid&&s.d===ds&&!s.planned))return true;
  return (p.tasks||[]).some(t=>{if((t.runs||[]).some(r=>r&&r.s&&ymd(new Date(r.s))===ds))return true;
    if(t.streak&&typeof tkStreak==="function"){let S=null;try{S=tkStreak(t)}catch(_){}if(S&&S.dates){const i=S.dates.indexOf(ds);if(i>=0&&S.cells&&S.cells[i]&&S.cells[i].st==="got")return true}}return false})}
/* the answer for a day: "y", "n", or "" (unanswered). auto = it came from the linked passion */
/* side "2" = a swap habit's replacement ("Drank water"); the main side of a swap is the thing being stopped */
function hbAns(h,ds,side){if(side&&side.slice(0,2)==="s-"){const q=hbSubs(h).find(x=>x.id===side.slice(2)),a=q&&(q.log||{})[ds];return {v:a||"",auto:false}}const L=side==="2"?h.log2:h.log,a=(L||{})[ds];if(a)return {v:a,auto:false};const linkable=side==="2"?h.kind==="swap":h.kind==="build"||!h.kind;if(linkable&&h.pid&&hbPassDid(h.pid,ds))return {v:"y",auto:true};return {v:"",auto:false}}
const hbSubKind=(h,side)=>{const q=hbSubs(h).find(x=>x.id===side.slice(2));return (q&&q.kind)||h.kind};
const hbGood=(h,v,side)=>side&&side.slice(0,2)==="s-"?(hbSubKind(h,side)==="quit"?v==="n":v==="y"):side==="2"?v==="y":(h.kind==="quit"||h.kind==="swap")?v==="n":v==="y";
/* a day's points: null = unanswered, 0 = slip, .5 = half (swap), 1 = full */
function hbPts(h,ds){const S=hbSubs(h);if(S.length){let n=0,g=0;S.forEach(q=>{const a=hbAns(h,ds,"s-"+q.id);if(a.v){n++;if(hbGood(h,a.v,"s-"+q.id))g++}});return n?g/n:null}const a=hbAns(h,ds);if(h.kind!=="swap")return a.v?(hbGood(h,a.v)?1:0):null;const b=hbAns(h,ds,"2");if(!a.v&&!b.v)return null;return (a.v&&hbGood(h,a.v)?.5:0)+(b.v&&hbGood(h,b.v,"2")?.5:0)}
function hbStats(h){const start=h.created?ymd(new Date(h.created)):hbAgo(0);let N=0,G=0,cur=0,best=0,run=0,curDone=false;const days=[];
  for(let i=0;i<730;i++){const ds=hbAgo(i);if(ds<start)break;days.push(ds)}
  const sw=h.kind==="swap",okDay=ds=>{if(sw){const a=hbAns(h,ds);return a.v?hbGood(h,a.v):null}const q=hbPts(h,ds);return q==null?null:q===1};
  days.slice().reverse().forEach(ds=>{const q=hbPts(h,ds);if(q==null)return;N++;G+=q;const k=okDay(ds);if(k==null)return;if(k){run++;best=Math.max(best,run)}else run=0});
  for(const ds of days){const k=okDay(ds);if(k==null)continue;if(k)cur++;else break}
  const rate=N?G/N:0,conf=1-Math.exp(-N/30);return {N,G,rate,score:Math.round(rate*conf*100),cur,best}}
const hbOpen=()=>HB().filter(h=>hbSubs(h).length?hbSubs(h).some(q=>!hbAns(h,today(),"s-"+q.id).v):!hbAns(h,today()).v||(h.kind==="swap"&&!hbAns(h,today(),"2").v));
/* v1587: the last-30-days squares run across the top of each habit card */
function hbDots(h){/* v1588: fills left to right from the habit's first day (day 1 on the left); future days wait empty on the right. After 30 days it shows the latest 30 */
  const t0=hbAgo(0),c0=h.created?ymd(new Date(h.created)):t0,age=Math.round((new Date(t0+"T00:00")-new Date(c0+"T00:00"))/864e5);const first=age<30?c0:hbAgo(29);let o="";
  for(let i=0;i<30;i++){const d=new Date(first+"T00:00");d.setDate(d.getDate()+i);const ds=ymd(d),st=ds>t0?"fut":(()=>{const q=hbPts(h,ds);return q==null?"hu":q===1?"hg":q>0?"hh":"hr"})();o+=`<i class="hb-d ${st}${ds===t0?" now":""}" title="${ds}"></i>`}return `<div class="hb-dots">${o}</div>`}
/* v1585: how many times today — just a note for you; it never changes the day (once or three times, the answer is the same) */
const hbCntObj=(h,side,mk)=>{if(side&&side.slice(0,2)==="s-"){const q=hbSubs(h).find(x=>x.id===side.slice(2));if(!q)return null;if(mk&&!q.cnt)q.cnt={};return q.cnt||null}const k=side==="2"?"cnt2":"cnt";if(mk&&!h[k])h[k]={};return h[k]||null};
const hbCntIn=(h,side)=>{const o=hbCntObj(h,side),v=o&&o[today()];return `<label class="hb-cnt" title="How many times today (just for you, doesn't change the day)"><input type="number" inputmode="numeric" min="0" max="999" step="1" placeholder="0" value="${v||""}" data-hbcnt="${h.id}:${side||""}" aria-label="How many times today"><small>times</small></label>`};
function hbYN(h,big,side){side=side||"";const a=hbAns(h,today(),side);if(a.auto)return `<span class="hb-auto">✓ from ${esc(((data.passions||[]).find(x=>x.id===h.pid)||{}).name||"passion")}</span>`;
  return `<span class="hb-yn${big?" big":""}"><button type="button" class="y${a.v==="y"?" on "+(hbGood(h,"y",side)?"good":"bad"):""}" data-hbans="${h.id}:y:${side}">Yes</button><button type="button" class="n${a.v==="n"?" on "+(hbGood(h,"n",side)?"good":"bad"):""}" data-hbans="${h.id}:n:${side}">No</button></span>${hbCntIn(h,side)}`}
function hbRow(h){const SB=hbSubs(h),s=hbStats(h),q=h.kind==="quit",sw=h.kind==="swap",p=h.pid&&(data.passions||[]).find(x=>x.id===h.pid);
  if(sw)return `<div class="hb-row swap" data-hbrow="${h.id}">${hbDots(h)}<button type="button" class="hb-ic" data-hbedit="${h.id}" aria-label="Edit ${esc(h.name)}">${hbIco(h)}<i class="hb-ic2">${hbIco(h,"2")}</i></button>
    <div class="hb-mid"><div class="hb-nm"><span data-hbedit="${h.id}">${esc(h.name)} <span class="hb-arr">→</span> ${esc(h.name2||"")}</span><button type="button" class="hb-edit" data-hbedit="${h.id}" aria-label="Edit ${esc(h.name)}" title="Edit"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg></button><button type="button" class="hb-edit hb-trash" data-hbdel="${h.id}" aria-label="Delete ${esc(h.name)}" title="Delete"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg></button></div><div class="hb-meta"><span class="hb-tag st">SWAP</span><span>${p?`${esc(h.name2||"Replacement")} linked to <b>${esc(p.name)}</b>`:"No passion"}</span><span class="hb-sc" title="Score: both right = full day, one = half (${s.N} answered days)">Score ${s.score}%</span></div></div>
    <div class="hb-rt"><b class="${s.cur?"ok":""}">${s.cur}</b><small>days clean · best ${s.best}</small><span class="hb-two"><small>${esc(h.name)}</small>${hbYN(h)}</span><span class="hb-two"><small>${esc(h.name2||"")}</small>${hbYN(h,false,"2")}</span></div></div>`;
  return `<div class="hb-row ${q?"quit":"build"}${SB.length?" has-subs":""}" data-hbrow="${h.id}">${hbDots(h)}<button type="button" class="hb-ic" data-hbedit="${h.id}" aria-label="Edit ${esc(h.name)}">${hbIco(h)}</button>
    <div class="hb-mid"><div class="hb-nm"><span data-hbedit="${h.id}">${esc(h.name)}</span><button type="button" class="hb-edit" data-hbedit="${h.id}" aria-label="Edit ${esc(h.name)}" title="Edit"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg></button><button type="button" class="hb-edit hb-trash" data-hbdel="${h.id}" aria-label="Delete ${esc(h.name)}" title="Delete"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg></button></div><div class="hb-meta"><span class="hb-tag ${q?"qt":"bt"}">${q?"QUIT":"BUILD"}</span>${SB.length?`<span class="hb-tag sb">${SB.length} INSIDE</span>`:""}<span>${p?`Linked to <b>${esc(p.name)}</b>`:"No passion"}</span><span class="hb-sc" title="Score: how often you got it right × how much history (${s.N} answered days)">Score ${s.score}%</span></div></div>
    <div class="hb-rt"><b class="${s.cur?"ok":""}">${s.cur}</b><small>${q?"days clean":"day streak"} · best ${s.best}</small>${SB.length?(()=>{const n=SB.filter(x=>hbAns(h,today(),"s-"+x.id).v).length,g=SB.filter(x=>{const a=hbAns(h,today(),"s-"+x.id);return a.v&&hbGood(h,a.v,"s-"+x.id)}).length;return `<span class="hb-subsum${n===SB.length?(g===n?" good":" bad"):""}">${n===SB.length?g+" of "+SB.length+" right":n+" of "+SB.length+" answered"}</span>`})():hbYN(h)}</div>
    ${SB.length?`<div class="hb-subs">${SB.map(x=>{const xk=x.kind||h.kind,st=hbStats({kind:xk,created:h.created,log:x.log||{}});return `<div class="hb-sub" data-hbsubof="${h.id}" data-hbsubid="${x.id}"><span class="hb-sub-ic">${hbSubIco(h,x)}</span><span class="hb-sub-nm">${esc(x.name)}${xk!==h.kind?` <span class="hb-tag ${xk==="quit"?"qt":"bt"}">${xk==="quit"?"QUIT":"BUILD"}</span>`:""}</span><span class="hb-sub-st">${st.cur} ${xk==="quit"?"clean":"streak"}</span>${hbYN(h,false,"s-"+x.id)}</div>`}).join("")}</div>`:""}</div>`}
function hbForm(h){const P=data.passions||[],n=!h.id;return `<div class="panel hb-form"><div class="ph"><span>${n?"New habit":"Edit habit"}</span></div>
  <div class="hb-f"><span>Kind</span><div class="seg2" role="group"><button type="button" data-hbkind="build" aria-pressed="${h.kind==="build"||!h.kind}">Build · yes is good</button><button type="button" data-hbkind="quit" aria-pressed="${h.kind==="quit"}">Quit · no is good</button><button type="button" data-hbkind="swap" aria-pressed="${h.kind==="swap"}">Swap · stop one, do another</button></div></div>
  <label class="hb-f"><span>${h.kind==="swap"?"Stop":"Question"}</span><input class="hb-in" data-hbf="name" maxlength="60" placeholder="${h.kind==="swap"?"e.g. Drank Coke":"e.g. Worked out today"}" value="${esc(h.name||"")}"></label>
  <div class="hb-f"><span>Icon</span><div class="hb-icons"><label class="hb-own${h.img?" on":""}" title="Use your own picture">${h.img?`<img src="${h.img}" alt="">`:"<b>+</b><small>Photo</small>"}<input type="file" accept="image/*" data-hbimg="img" hidden></label>${HB_ICONS.map(c=>`<button type="button" data-hbicon="${c}" aria-pressed="${!h.img&&h.icon===c}">${c}</button>`).join("")}</div></div>
  ${h.kind==="swap"?`<label class="hb-f"><span>Replace with</span><input class="hb-in" data-hbf="name2" maxlength="60" placeholder="e.g. Drank water" value="${esc(h.name2||"")}"></label>
  <div class="hb-f"><span>Icon</span><div class="hb-icons"><label class="hb-own${h.img2?" on":""}" title="Use your own picture">${h.img2?`<img src="${h.img2}" alt="">`:"<b>+</b><small>Photo</small>"}<input type="file" accept="image/*" data-hbimg="img2" hidden></label>${HB_ICONS.map(c=>`<button type="button" data-hbicon2="${c}" aria-pressed="${!h.img2&&h.icon2===c}">${c}</button>`).join("")}</div></div>`:""}
  ${h.kind==="swap"?"":`<div class="hb-f"><span>Inside this habit</span><div class="hb-sublist">${(h.subs||[]).map((x,i)=>`<div class="hb-subin"><button type="button" class="hb-subpick${h._pick===i?" on":""}" data-hbsubpick="${i}" aria-label="Icon for this question" title="Icon">${hbSubIco(h,x)}</button><input class="hb-in" data-hbsub="${i}" maxlength="60" placeholder="${h.kind==="quit"?"e.g. Said fuck":"e.g. Did push-ups"}" value="${esc(x.name||"")}"><button type="button" class="hb-edit hb-trash" data-hbsubdel="${i}" aria-label="Remove" title="Remove"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>${h._pick===i?`<div class="hb-icons hb-subicons"><label class="hb-own${x.img?" on":""}" title="Use your own picture">${x.img?`<img src="${x.img}" alt="">`:"<b>+</b><small>Photo</small>"}<input type="file" accept="image/*" data-hbimg="sub:${i}" hidden></label>${HB_ICONS.map(c=>`<button type="button" data-hbsubicon="${i}:${c}" aria-pressed="${!x.img&&x.icon===c}">${c}</button>`).join("")}</div>`:""}`).join("")}<button type="button" class="btn ghost hb-subadd" data-hbsubadd>+ Add a question inside</button><small class="note">Optional. Each one gets its own Yes / No. ${h.kind==="quit"?"No":"Yes"} to all of them = a full day for "${esc(h.name||"this habit")}".</small></div></div>`}
  ${h.kind==="quit"?"":`<label class="hb-f"><span>Linked passion</span><select class="hb-in" data-hbf="pid"><option value="">None</option>${P.map(p=>`<option value="${p.id}"${h.pid===p.id?" selected":""}>${esc(p.name)}</option>`).join("")}</select><small class="note">Any day you do something in this passion answers ${h.kind==="swap"?"the replacement":"it"} Yes by itself.</small></label>`}
  <div class="hb-act">${n?"":`<button type="button" class="btn ghost red" data-hbdel="${h.id}">Delete</button>`}<span style="flex:1"></span><button type="button" class="btn ghost" data-hbcancel>Cancel</button><button type="button" class="btn" data-hbsave>${n?"Add habit":"Save"}</button></div></div>`}
function vHabit(){const L=HB(),bd=L.filter(h=>h.kind!=="quit"&&h.kind!=="swap"),qt=L.filter(h=>h.kind==="quit"),sw=L.filter(h=>h.kind==="swap"),open=hbOpen().length;
  const sc=L.length?Math.round(L.reduce((a,h)=>a+hbStats(h).score,0)/L.length):null,bestQ=qt.concat(sw).map(h=>[h,hbStats(h).cur]).sort((a,b)=>b[1]-a[1])[0];
  return `<div class="hb-wrap"><div class="hb-top"><div class="hb-tiles">
      <div class="hb-tile"><b class="ok">${bestQ?bestQ[1]+" days":"—"}</b><span>${bestQ?esc(bestQ[0].name)+" · clean streak":"No quit habits yet"}</span></div>
      <div class="hb-tile"><b>${sc==null?"—":sc+"%"}</b><span>Habit score · grows with history</span></div>
      <div class="hb-tile"><b class="${open?"warn":"ok"}">${open?open+" left":"All done"}</b><span>${open?"to answer today":"for today"}</span></div></div>
    <div class="hb-bar"><label class="hb-time">Check-in at <input type="time" data-hbtime value="${hbTime()}"></label>${L.length?`<button type="button" class="btn ghost" data-hbci>Check in now</button>`:""}<button type="button" class="btn" data-hbnew>+ Habit</button></div></div>
    ${hbEdit?hbForm(hbEdit):""}
    ${L.length>1?`<p class="hb-hint">Press and hold a habit, then drag it onto another habit to put it inside. Drag a question out onto an empty spot to make it its own habit again.</p>`:""}
    ${L.length?"":`<div class="panel hb-empty"><b>No habits yet</b><p>Add one question you want to answer every day, like "Worked out today" or "Drank Coke today".</p></div>`}
    ${bd.length?`<div class="hb-sec"><span>BUILD</span><span>yes = progress</span></div>${bd.map(hbRow).join("")}`:""}
    ${qt.length?`<div class="hb-sec"><span>QUIT</span><span>no = progress</span></div>${qt.map(hbRow).join("")}`:""}
    ${sw.length?`<div class="hb-sec"><span>SWAP</span><span>both = full day · one = half</span></div>${sw.map(hbRow).join("")}`:""}</div>`}
/* evening check-in: one card with every habit; opens by itself once a day after the chosen time (when the app is open), or from "Check in now" */
function hbCIHtml(){const L=HB();if(!L.length)return "";const open=hbOpen().length;
  return `<div class="hbci-p" role="dialog" aria-label="Evening check-in"><h2>Evening check-in</h2><p>${new Date().toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"})} · ${open?open+" to answer":"all answered"}</p>
    ${L.map(h=>{const a=hbAns(h,today());if(h.kind==="swap"){const b=hbAns(h,today(),"2");return `<div class="hbci-sw"><div class="hbci-q${a.auto?" done":""}"><span class="t"><span class="hb-ci-ic">${hbIco(h)}</span> ${esc(h.name)} today?</span>${hbYN(h,true)}</div><div class="hbci-q${b.auto?" done":""}"><span class="t"><span class="hb-arr">→</span> <span class="hb-ci-ic">${hbIco(h,"2")}</span> ${esc(h.name2||"")}${b.auto?"":" today?"}</span>${hbYN(h,true,"2")}</div></div>`}if(hbSubs(h).length)return `<div class="hbci-sw"><div class="hbci-q hbci-par"><span class="t"><span class="hb-ci-ic">${hbIco(h)}</span> ${esc(h.name)}</span></div>${hbSubs(h).map(x=>`<div class="hbci-q"><span class="t"><span class="hb-arr">↳</span> <span class="hb-ci-ic">${hbSubIco(h,x)}</span> ${esc(x.name)}?</span>${hbYN(h,true,"s-"+x.id)}</div>`).join("")}</div>`;return a.auto?`<div class="hbci-q done"><span class="t"><span class="hb-ci-ic">${hbIco(h)}</span> ${esc(h.name)}</span>${hbYN(h,true)}</div>`:`<div class="hbci-q"><span class="t"><span class="hb-ci-ic">${hbIco(h)}</span> ${esc(h.name)}?</span>${hbYN(h,true)}</div>`}).join("")}
    <button type="button" class="btn hbci-go" data-hbcix>Done</button></div>`}
(()=>{const paint=()=>{document.querySelectorAll("body>.hbci").forEach(x=>x.remove());if(!hbCI)return;const w=document.createElement("div");w.className="hbci";w.setAttribute("data-hbcibg","");w.innerHTML=hbCIHtml();document.body.appendChild(w)};
  window.hbPaint=paint;
  {const r0=render;render=function(){const x=r0.apply(this,arguments);try{paint()}catch(_){}return x}}
  const tick=()=>{try{if(hbCI||!HB().length)return;const now=new Date(),[hh,mm]=hbTime().split(":").map(Number);if(now.getHours()*60+now.getMinutes()<hh*60+mm)return;
    if(hbPrefs().shown===today()||!hbOpen().length)return;hbPrefs().shown=today();try{save()}catch(_){}hbCI=true;paint()}catch(_){}};
  setInterval(tick,60000);setTimeout(tick,4000);
  const upd=(fn)=>{fn();try{save()}catch(_){}render()};
  document.addEventListener("click",e=>{const t=e.target;if(!t.closest)return;
    if(t.matches&&t.matches("[data-hbcibg]")||t.closest("[data-hbcix]")){hbCI=false;paint();return}
    const b=t.closest("[data-hbsubpick],[data-hbsubicon],[data-hbsubadd],[data-hbsubdel],[data-hbans],[data-hbnew],[data-hbedit],[data-hbcancel],[data-hbsave],[data-hbdel],[data-hbkind],[data-hbicon],[data-hbicon2],[data-hbci]");if(!b)return;e.preventDefault();
    if(b.hasAttribute("data-hbsubadd")){hbEdit.subs=hbEdit.subs||[];hbEdit.subs.push({id:uid(),name:"",log:{}});render();setTimeout(()=>{const L=document.querySelectorAll("[data-hbsub]");L.length&&L[L.length-1].focus()},50);return}
    if(b.dataset.hbsubpick!=null){const i=+b.dataset.hbsubpick;hbEdit._pick=hbEdit._pick===i?null:i;render();return}
    if(b.dataset.hbsubicon){const j=b.dataset.hbsubicon.indexOf(":"),i=+b.dataset.hbsubicon.slice(0,j),x=(hbEdit.subs||[])[i];if(x){x.icon=b.dataset.hbsubicon.slice(j+1);delete x.img}hbEdit._pick=null;render();return}
    if(b.dataset.hbsubdel!=null){hbEdit._pick=null;(hbEdit.subs||[]).splice(+b.dataset.hbsubdel,1);render();return}
    if(b.dataset.hbans){const [id,v,side]=b.dataset.hbans.split(":"),h=HB().find(x=>x.id===id);if(!h)return;if(side&&side.slice(0,2)==="s-"){const q=hbSubs(h).find(x=>x.id===side.slice(2));if(!q)return;upd(()=>{q.log=q.log||{};if(q.log[today()]===v)delete q.log[today()];else q.log[today()]=v});return}const k=side==="2"?"log2":"log";upd(()=>{h[k]=h[k]||{};if(h[k][today()]===v)delete h[k][today()];else h[k][today()]=v});return}
    if(b.hasAttribute("data-hbci")){hbCI=true;paint();return}
    if(b.hasAttribute("data-hbnew")){hbEdit={kind:"build",icon:"💪",name:""};render();setTimeout(()=>{const i=document.querySelector('[data-hbf="name"]');i&&i.focus()},50);return}
    if(b.dataset.hbedit){const h=HB().find(x=>x.id===b.dataset.hbedit);if(h){hbEdit=JSON.parse(JSON.stringify(h));render();setTimeout(()=>{const f=document.querySelector(".hb-form");f&&f.scrollIntoView({block:"start",behavior:"smooth"})},40)}return}
    if(b.hasAttribute("data-hbcancel")){hbEdit=null;render();return}
    if(b.dataset.hbkind){hbEdit.kind=b.dataset.hbkind;if(hbEdit.kind==="quit")delete hbEdit.pid;if(hbEdit.kind==="swap"&&!hbEdit.icon2)hbEdit.icon2="💧";render();return}
    if(b.dataset.hbicon){hbEdit.icon=b.dataset.hbicon;delete hbEdit.img;render();return}
    if(b.dataset.hbicon2){hbEdit.icon2=b.dataset.hbicon2;delete hbEdit.img2;render();return}
    if(b.hasAttribute("data-hbsave")){const nm=(hbEdit.name||"").trim();if(!nm){toast("Type the question first");return}hbEdit.name=nm;delete hbEdit._pick;if(hbEdit.subs){hbEdit.subs=hbEdit.subs.map(x=>Object.assign(x,{name:(x.name||"").trim()})).filter(x=>x.name);if(hbEdit.kind==="swap")delete hbEdit.subs}if(hbEdit.kind==="swap"){const n2=(hbEdit.name2||"").trim();if(!n2){toast("Type what you replace it with");return}hbEdit.name2=n2}
      upd(()=>{if(hbEdit.id){const i=HB().findIndex(x=>x.id===hbEdit.id);if(i>=0)HB()[i]=Object.assign(HB()[i],hbEdit)}else HB().push(Object.assign({id:uid(),created:Date.now(),log:{},log2:{}},hbEdit));hbEdit=null});toast("Saved");return}
    if(b.dataset.hbdel){if(b.dataset.armed!=="1"){b.dataset.armed="1";if(b.classList.contains("hb-trash")){b.classList.add("armed");b.title="Tap again to delete";setTimeout(()=>{if(b.isConnected){b.dataset.armed="";b.classList.remove("armed")}},3000)}else b.textContent="Delete for good?";return}upd(()=>{data.habits=HB().filter(x=>x.id!==b.dataset.hbdel);hbEdit=null});toast("Habit deleted")}},true);
  const onImg=async e=>{const inp=e.target;if(!inp.dataset||!inp.dataset.hbimg||inp.__hbDone===e)return;inp.__hbDone=e;const f=inp.files&&inp.files[0],k=inp.dataset.hbimg;inp.value="";if(!f||!hbEdit)return;
    if(f.type&&!/^image\//.test(f.type)){toast("Pick a photo or image file");return}try{const r=await shrinkImage(f,160,.85);{const im=r.thumb||r.src;if(k.slice(0,4)==="sub:"){const x=(hbEdit.subs||[])[+k.slice(4)];if(x)x.img=im;hbEdit._pick=null}else hbEdit[k]=im}render()}catch(_){toast("Couldn't open that picture. Try a different photo")}};
  document.addEventListener("change",onImg);
  {const r2=render;render=function(){const x=r2.apply(this,arguments);try{document.querySelectorAll("[data-hbimg]").forEach(i=>{if(!i.__hbB){i.__hbB=1;i.addEventListener("change",onImg)}})}catch(_){}return x}}
  let hbCntT=null;document.addEventListener("input",e=>{const ck=e.target.dataset&&e.target.dataset.hbcnt;if(ck){const i=ck.indexOf(":"),h=HB().find(x=>x.id===ck.slice(0,i)),side=ck.slice(i+1);if(!h)return;const o=hbCntObj(h,side,true);if(!o)return;const n=Math.max(0,Math.min(999,Math.floor(+e.target.value||0)));if(n)o[today()]=n;else delete o[today()];clearTimeout(hbCntT);hbCntT=setTimeout(()=>{try{save()}catch(_){}},400);return}
  const si=e.target.dataset&&e.target.dataset.hbsub;if(si!=null&&hbEdit&&hbEdit.subs&&hbEdit.subs[+si]){hbEdit.subs[+si].name=e.target.value;return}const f=e.target.dataset&&e.target.dataset.hbf;if(f&&hbEdit){hbEdit[f]=e.target.value}});
  document.addEventListener("change",e=>{const t=e.target;if(t.dataset&&t.dataset.hbf&&hbEdit){hbEdit[t.dataset.hbf]=t.value;if(t.dataset.hbf==="pid")render()}
    if(t.hasAttribute&&t.hasAttribute("data-hbtime")&&t.value){hbPrefs().time=t.value;delete hbPrefs().shown;try{save()}catch(_){}render()}});
  /* v1584: press and hold a habit, then drag it onto another habit to put it inside that habit.
     Drag a question that's inside a habit onto another habit to move it there, or onto an empty spot to make it its own habit again. */
  let dg=null;const HOLD=320;
  const endDg=()=>{if(!dg)return;clearTimeout(dg.tm);if(dg.gh)dg.gh.remove();document.querySelectorAll(".hb-drop,.hb-dragging").forEach(x=>x.classList.remove("hb-drop","hb-dragging"));document.documentElement.classList.remove("hb-dnd");dg=null};
  const tgtAt=(x,y)=>{const e=document.elementFromPoint(x,y),r=e&&e.closest&&e.closest("[data-hbrow]");return r&&!r.classList.contains("swap")?r:null};
  document.addEventListener("pointerdown",e=>{if(e.button>0||dg||hbEdit)return;const t=e.target;if(!t.closest||t.closest("button,input,select,textarea,label,a"))return;
    const sub=t.closest("[data-hbsubid]"),row=sub?null:t.closest("[data-hbrow]");const el=sub||row;if(!el||!el.closest(".hb-wrap"))return;
    dg={el,sub:!!sub,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY,id:e.pointerId,on:false};
    dg.tm=setTimeout(()=>{if(!dg)return;dg.on=true;const r=el.getBoundingClientRect(),g=el.cloneNode(true);g.classList.add("hb-ghost");Object.assign(g.style,{left:r.left+"px",top:r.top+"px",width:r.width+"px"});dg.dx=dg.x-r.left;dg.dy=dg.y-r.top;document.body.appendChild(g);dg.gh=g;el.classList.add("hb-dragging");document.documentElement.classList.add("hb-dnd");try{navigator.vibrate&&navigator.vibrate(12)}catch(_){}},HOLD)},true);
  const mv=()=>{dg.gh.style.left=(dg.x-dg.dx)+"px";dg.gh.style.top=(dg.y-dg.dy)+"px";
    const tg=tgtAt(dg.x,dg.y),own=dg.sub?dg.el.dataset.hbsubof:dg.el.dataset.hbrow;document.querySelectorAll(".hb-drop").forEach(x=>{if(x!==tg)x.classList.remove("hb-drop")});if(tg&&tg.dataset.hbrow!==own)tg.classList.add("hb-drop")};
  document.addEventListener("pointermove",e=>{if(!dg||e.pointerId!==dg.id)return;dg.x=e.clientX;dg.y=e.clientY;
    if(!dg.on){if(Math.hypot(dg.x-dg.x0,dg.y-dg.y0)>8)endDg();return}mv()},true);
  /* while dragging, the page must not scroll under the finger */
  /* iPad: once the drag has started, follow the finger with touch events too (Safari may stop sending pointer events) */
  document.addEventListener("touchmove",e=>{if(!dg)return;const t=e.touches[0];if(!dg.on){if(t&&Math.hypot(t.clientX-dg.x0,t.clientY-dg.y0)>8)endDg();return}e.preventDefault();if(t){dg.x=t.clientX;dg.y=t.clientY;mv()}},{passive:false,capture:true});
  document.addEventListener("touchend",e=>{if(dg&&dg.on)drop({pointerId:dg.id,preventDefault(){}})},{capture:true});
  const drop=e=>{if(!dg||e.pointerId!==dg.id)return;if(!dg.on){endDg();return}const tg=tgtAt(dg.x,dg.y),s=dg.sub,el=dg.el;endDg();e.preventDefault();
    const L=HB(),T=tg&&L.find(h=>h.id===tg.dataset.hbrow);
    if(!s){const A=L.find(h=>h.id===el.dataset.hbrow);if(!A||!T||T.id===A.id)return;
      if(A.kind==="swap"){toast("A swap habit can't go inside another habit");return}
      upd(()=>{const sb=hbSubs(A);T.subs=hbSubs(T);if(sb.length){sb.forEach(q=>T.subs.push(Object.assign({},q,{kind:q.kind||A.kind})))}else T.subs.push(Object.assign({id:uid(),name:A.name,kind:A.kind||"build",log:A.log||{}},A.icon?{icon:A.icon}:{},A.img?{img:A.img}:{},A.cnt?{cnt:A.cnt}:{}));
        T.subs.forEach(q=>{if(q.kind===(T.kind||"build"))delete q.kind});data.habits=L.filter(h=>h.id!==A.id)});toast(`${A.name} is now inside ${T.name}`);return}
    const P=L.find(h=>h.id===el.dataset.hbsubof),q=P&&hbSubs(P).find(x=>x.id===el.dataset.hbsubid);if(!P||!q)return;
    if(T&&T.id===P.id)return;
    if(T){upd(()=>{P.subs=hbSubs(P).filter(x=>x.id!==q.id);T.subs=hbSubs(T);const k=q.kind||P.kind||"build",n=Object.assign({},q);if(k===(T.kind||"build"))delete n.kind;else n.kind=k;T.subs.push(n)});toast(`${q.name} moved into ${T.name}`);return}
    upd(()=>{P.subs=hbSubs(P).filter(x=>x.id!==q.id);L.push({id:uid(),kind:q.kind||P.kind||"build",name:q.name,icon:q.icon||P.icon,img:q.img,cnt:q.cnt,created:P.created||Date.now(),log:q.log||{},log2:{}})});toast(`${q.name} is its own habit again`)};
  document.addEventListener("pointerup",drop,true);document.addEventListener("pointercancel",e=>{if(dg&&!dg.on)endDg()},true);
  document.addEventListener("contextmenu",e=>{if(dg)e.preventDefault()},true)})();
