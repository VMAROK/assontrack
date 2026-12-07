/* v1570: Habits — one yes/no question a day per habit.
   BUILD habit: "yes" is progress (e.g. Worked out). QUIT habit: "no" is progress (e.g. Drank Coke).
   A build habit can be linked to a passion: any day you did something in that passion (logged time, ran a task timer,
   a challenge day done) answers it "yes" by itself. Answering the habit never changes the passion.
   Days you don't answer stay unanswered (never a slip, never a success).
   SWAP habit (v1571): stop one thing and replace it with another, as one habit ("Coke → Water"): two answers a day;
   both right = full day, one right = half day, neither = slip. Its streak is days clean from the thing you stopped.
   Score: how often you got it right × how much history there is (grows toward 100% over ~90 answered days). */
const HB=()=>{data.habits=data.habits||[];return data.habits};
const hbPrefs=()=>{data.habitPrefs=data.habitPrefs||{};return data.habitPrefs};
const hbTime=()=>hbPrefs().time||"21:00";
const HB_ICONS=["💪","🏋️","🏃","🧘","💧","🥗","📚","😴","🥤","🍬","🍺","🚬","📱","☕","🎮","✍️"];
let hbEdit=null,hbCI=false,hbCIDay=null;
/* a habit's icon: the user's own picture (img / img2) or an emoji */
const hbIco=(h,side)=>{const im=side==="2"?h.img2:h.img,em=side==="2"?h.icon2:h.icon;return im?`<img class="hb-img" src="${im}" alt="">`:esc(em||(side==="2"?"✅":h.kind==="quit"||h.kind==="swap"?"🚫":"✅"))};
const hbAgo=n=>{const d=new Date();d.setDate(d.getDate()-n);return ymd(d)};
/* did the user do something in this passion on this day? */
function hbPassDid(pid,ds){const p=(data.passions||[]).find(x=>x.id===pid);if(!p)return false;
  if((data.sessions||[]).some(s=>s.pid===pid&&s.d===ds&&!s.planned))return true;
  return (p.tasks||[]).some(t=>{if((t.runs||[]).some(r=>r&&r.s&&ymd(new Date(r.s))===ds))return true;
    if(t.streak&&typeof tkStreak==="function"){let S=null;try{S=tkStreak(t)}catch(_){}if(S&&S.dates){const i=S.dates.indexOf(ds);if(i>=0&&S.cells&&S.cells[i]&&S.cells[i].st==="got")return true}}return false})}
/* the answer for a day: "y", "n", or "" (unanswered). auto = it came from the linked passion */
/* side "2" = a swap habit's replacement ("Drank water"); the main side of a swap is the thing being stopped */
function hbAns(h,ds,side){const L=side==="2"?h.log2:h.log,a=(L||{})[ds];if(a)return {v:a,auto:false};const linkable=side==="2"?h.kind==="swap":h.kind==="build"||!h.kind;if(linkable&&h.pid&&hbPassDid(h.pid,ds))return {v:"y",auto:true};return {v:"",auto:false}}
const hbGood=(h,v,side)=>side==="2"?v==="y":(h.kind==="quit"||h.kind==="swap")?v==="n":v==="y";
/* a day's points: null = unanswered, 0 = slip, .5 = half (swap), 1 = full */
function hbPts(h,ds){const a=hbAns(h,ds);if(h.kind!=="swap")return a.v?(hbGood(h,a.v)?1:0):null;const b=hbAns(h,ds,"2");if(!a.v&&!b.v)return null;return (a.v&&hbGood(h,a.v)?.5:0)+(b.v&&hbGood(h,b.v,"2")?.5:0)}
function hbStats(h){const start=h.created?ymd(new Date(h.created)):hbAgo(0);let N=0,G=0,cur=0,best=0,run=0,curDone=false;const days=[];
  for(let i=0;i<730;i++){const ds=hbAgo(i);if(ds<start)break;days.push(ds)}
  const sw=h.kind==="swap",okDay=ds=>{if(sw){const a=hbAns(h,ds);return a.v?hbGood(h,a.v):null}const q=hbPts(h,ds);return q==null?null:q===1};
  days.slice().reverse().forEach(ds=>{const q=hbPts(h,ds);if(q==null)return;N++;G+=q;const k=okDay(ds);if(k==null)return;if(k){run++;best=Math.max(best,run)}else run=0});
  for(const ds of days){const k=okDay(ds);if(k==null)continue;if(k)cur++;else break}
  const rate=N?G/N:0,conf=1-Math.exp(-N/30);return {N,G,rate,score:Math.round(rate*conf*100),cur,best}}
const hbOpen=()=>HB().filter(h=>!hbAns(h,today()).v||(h.kind==="swap"&&!hbAns(h,today(),"2").v));
function hbDots(h){let o="";for(let i=29;i>=0;i--){const ds=hbAgo(i),st=h.created&&ds<ymd(new Date(h.created))?"pre":(()=>{const q=hbPts(h,ds);return q==null?"hu":q===1?"hg":q>0?"hh":"hr"})();o+=`<i class="hb-d ${st}" title="${ds}"></i>`}return `<div class="hb-dots">${o}</div>`}
function hbYN(h,big,side){side=side||"";const a=hbAns(h,today(),side);if(a.auto)return `<span class="hb-auto">✓ from ${esc(((data.passions||[]).find(x=>x.id===h.pid)||{}).name||"passion")}</span>`;
  return `<span class="hb-yn${big?" big":""}"><button type="button" class="y${a.v==="y"?" on "+(hbGood(h,"y",side)?"good":"bad"):""}" data-hbans="${h.id}:y:${side}">Yes</button><button type="button" class="n${a.v==="n"?" on "+(hbGood(h,"n",side)?"good":"bad"):""}" data-hbans="${h.id}:n:${side}">No</button></span>`}
function hbRow(h){const s=hbStats(h),q=h.kind==="quit",sw=h.kind==="swap",p=h.pid&&(data.passions||[]).find(x=>x.id===h.pid);
  if(sw)return `<div class="hb-row swap"><button type="button" class="hb-ic" data-hbedit="${h.id}" aria-label="Edit ${esc(h.name)}">${hbIco(h)}<i class="hb-ic2">${hbIco(h,"2")}</i></button>
    <div class="hb-mid"><div class="hb-nm"><span data-hbedit="${h.id}">${esc(h.name)} <span class="hb-arr">→</span> ${esc(h.name2||"")}</span><button type="button" class="hb-edit" data-hbedit="${h.id}" aria-label="Edit ${esc(h.name)}" title="Edit"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg></button><button type="button" class="hb-edit hb-trash" data-hbdel="${h.id}" aria-label="Delete ${esc(h.name)}" title="Delete"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg></button></div><div class="hb-meta"><span class="hb-tag st">SWAP</span><span>${p?`${esc(h.name2||"Replacement")} linked to <b>${esc(p.name)}</b>`:"No passion"}</span><span class="hb-sc" title="Score: both right = full day, one = half (${s.N} answered days)">Score ${s.score}%</span></div>${hbDots(h)}</div>
    <div class="hb-rt"><b class="${s.cur?"ok":""}">${s.cur}</b><small>days clean · best ${s.best}</small><span class="hb-two"><small>${esc(h.name)}</small>${hbYN(h)}</span><span class="hb-two"><small>${esc(h.name2||"")}</small>${hbYN(h,false,"2")}</span></div></div>`;
  return `<div class="hb-row ${q?"quit":"build"}"><button type="button" class="hb-ic" data-hbedit="${h.id}" aria-label="Edit ${esc(h.name)}">${hbIco(h)}</button>
    <div class="hb-mid"><div class="hb-nm"><span data-hbedit="${h.id}">${esc(h.name)}</span><button type="button" class="hb-edit" data-hbedit="${h.id}" aria-label="Edit ${esc(h.name)}" title="Edit"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg></button><button type="button" class="hb-edit hb-trash" data-hbdel="${h.id}" aria-label="Delete ${esc(h.name)}" title="Delete"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg></button></div><div class="hb-meta"><span class="hb-tag ${q?"qt":"bt"}">${q?"QUIT":"BUILD"}</span><span>${p?`Linked to <b>${esc(p.name)}</b>`:"No passion"}</span><span class="hb-sc" title="Score: how often you got it right × how much history (${s.N} answered days)">Score ${s.score}%</span></div>${hbDots(h)}</div>
    <div class="hb-rt"><b class="${s.cur?"ok":""}">${s.cur}</b><small>${q?"days clean":"day streak"} · best ${s.best}</small>${hbYN(h)}</div></div>`}
function hbForm(h){const P=data.passions||[],n=!h.id;return `<div class="panel hb-form"><div class="ph"><span>${n?"New habit":"Edit habit"}</span></div>
  <div class="hb-f"><span>Kind</span><div class="seg2" role="group"><button type="button" data-hbkind="build" aria-pressed="${h.kind==="build"||!h.kind}">Build · yes is good</button><button type="button" data-hbkind="quit" aria-pressed="${h.kind==="quit"}">Quit · no is good</button><button type="button" data-hbkind="swap" aria-pressed="${h.kind==="swap"}">Swap · stop one, do another</button></div></div>
  <label class="hb-f"><span>${h.kind==="swap"?"Stop":"Question"}</span><input class="hb-in" data-hbf="name" maxlength="60" placeholder="${h.kind==="swap"?"e.g. Drank Coke":"e.g. Worked out today"}" value="${esc(h.name||"")}"></label>
  <div class="hb-f"><span>Icon</span><div class="hb-icons"><label class="hb-own${h.img?" on":""}" title="Use your own picture">${h.img?`<img src="${h.img}" alt="">`:"<b>+</b><small>Photo</small>"}<input type="file" accept="image/*" data-hbimg="img" hidden></label>${HB_ICONS.map(c=>`<button type="button" data-hbicon="${c}" aria-pressed="${!h.img&&h.icon===c}">${c}</button>`).join("")}</div></div>
  ${h.kind==="swap"?`<label class="hb-f"><span>Replace with</span><input class="hb-in" data-hbf="name2" maxlength="60" placeholder="e.g. Drank water" value="${esc(h.name2||"")}"></label>
  <div class="hb-f"><span>Icon</span><div class="hb-icons"><label class="hb-own${h.img2?" on":""}" title="Use your own picture">${h.img2?`<img src="${h.img2}" alt="">`:"<b>+</b><small>Photo</small>"}<input type="file" accept="image/*" data-hbimg="img2" hidden></label>${HB_ICONS.map(c=>`<button type="button" data-hbicon2="${c}" aria-pressed="${!h.img2&&h.icon2===c}">${c}</button>`).join("")}</div></div>`:""}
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
    ${L.length?"":`<div class="panel hb-empty"><b>No habits yet</b><p>Add one question you want to answer every day, like "Worked out today" or "Drank Coke today".</p></div>`}
    ${bd.length?`<div class="hb-sec"><span>BUILD</span><span>yes = progress</span></div>${bd.map(hbRow).join("")}`:""}
    ${qt.length?`<div class="hb-sec"><span>QUIT</span><span>no = progress</span></div>${qt.map(hbRow).join("")}`:""}
    ${sw.length?`<div class="hb-sec"><span>SWAP</span><span>both = full day · one = half</span></div>${sw.map(hbRow).join("")}`:""}</div>`}
/* evening check-in: one card with every habit; opens by itself once a day after the chosen time (when the app is open), or from "Check in now" */
function hbCIHtml(){const L=HB();if(!L.length)return "";const open=hbOpen().length;
  return `<div class="hbci-p" role="dialog" aria-label="Evening check-in"><h2>Evening check-in</h2><p>${new Date().toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"})} · ${open?open+" to answer":"all answered"}</p>
    ${L.map(h=>{const a=hbAns(h,today());if(h.kind==="swap"){const b=hbAns(h,today(),"2");return `<div class="hbci-sw"><div class="hbci-q${a.auto?" done":""}"><span class="t"><span class="hb-ci-ic">${hbIco(h)}</span> ${esc(h.name)} today?</span>${hbYN(h,true)}</div><div class="hbci-q${b.auto?" done":""}"><span class="t"><span class="hb-arr">→</span> <span class="hb-ci-ic">${hbIco(h,"2")}</span> ${esc(h.name2||"")}${b.auto?"":" today?"}</span>${hbYN(h,true,"2")}</div></div>`}return a.auto?`<div class="hbci-q done"><span class="t"><span class="hb-ci-ic">${hbIco(h)}</span> ${esc(h.name)}</span>${hbYN(h,true)}</div>`:`<div class="hbci-q"><span class="t"><span class="hb-ci-ic">${hbIco(h)}</span> ${esc(h.name)}?</span>${hbYN(h,true)}</div>`}).join("")}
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
    const b=t.closest("[data-hbans],[data-hbnew],[data-hbedit],[data-hbcancel],[data-hbsave],[data-hbdel],[data-hbkind],[data-hbicon],[data-hbicon2],[data-hbci]");if(!b)return;e.preventDefault();
    if(b.dataset.hbans){const [id,v,side]=b.dataset.hbans.split(":"),h=HB().find(x=>x.id===id);if(!h)return;const k=side==="2"?"log2":"log";upd(()=>{h[k]=h[k]||{};if(h[k][today()]===v)delete h[k][today()];else h[k][today()]=v});return}
    if(b.hasAttribute("data-hbci")){hbCI=true;paint();return}
    if(b.hasAttribute("data-hbnew")){hbEdit={kind:"build",icon:"💪",name:""};render();setTimeout(()=>{const i=document.querySelector('[data-hbf="name"]');i&&i.focus()},50);return}
    if(b.dataset.hbedit){const h=HB().find(x=>x.id===b.dataset.hbedit);if(h){hbEdit=JSON.parse(JSON.stringify(h));render();setTimeout(()=>{const f=document.querySelector(".hb-form");f&&f.scrollIntoView({block:"start",behavior:"smooth"})},40)}return}
    if(b.hasAttribute("data-hbcancel")){hbEdit=null;render();return}
    if(b.dataset.hbkind){hbEdit.kind=b.dataset.hbkind;if(hbEdit.kind==="quit")delete hbEdit.pid;if(hbEdit.kind==="swap"&&!hbEdit.icon2)hbEdit.icon2="💧";render();return}
    if(b.dataset.hbicon){hbEdit.icon=b.dataset.hbicon;delete hbEdit.img;render();return}
    if(b.dataset.hbicon2){hbEdit.icon2=b.dataset.hbicon2;delete hbEdit.img2;render();return}
    if(b.hasAttribute("data-hbsave")){const nm=(hbEdit.name||"").trim();if(!nm){toast("Type the question first");return}hbEdit.name=nm;if(hbEdit.kind==="swap"){const n2=(hbEdit.name2||"").trim();if(!n2){toast("Type what you replace it with");return}hbEdit.name2=n2}
      upd(()=>{if(hbEdit.id){const i=HB().findIndex(x=>x.id===hbEdit.id);if(i>=0)HB()[i]=Object.assign(HB()[i],hbEdit)}else HB().push(Object.assign({id:uid(),created:Date.now(),log:{},log2:{}},hbEdit));hbEdit=null});toast("Saved");return}
    if(b.dataset.hbdel){if(b.dataset.armed!=="1"){b.dataset.armed="1";if(b.classList.contains("hb-trash")){b.classList.add("armed");b.title="Tap again to delete";setTimeout(()=>{if(b.isConnected){b.dataset.armed="";b.classList.remove("armed")}},3000)}else b.textContent="Delete for good?";return}upd(()=>{data.habits=HB().filter(x=>x.id!==b.dataset.hbdel);hbEdit=null});toast("Habit deleted")}},true);
  const onImg=async e=>{const inp=e.target;if(!inp.dataset||!inp.dataset.hbimg||inp.__hbDone===e)return;inp.__hbDone=e;const f=inp.files&&inp.files[0],k=inp.dataset.hbimg;inp.value="";if(!f||!hbEdit)return;
    if(f.type&&!/^image\//.test(f.type)){toast("Pick a photo or image file");return}try{const r=await shrinkImage(f,160,.85);hbEdit[k]=r.thumb||r.src;render()}catch(_){toast("Couldn't open that picture. Try a different photo")}};
  document.addEventListener("change",onImg);
  {const r2=render;render=function(){const x=r2.apply(this,arguments);try{document.querySelectorAll("[data-hbimg]").forEach(i=>{if(!i.__hbB){i.__hbB=1;i.addEventListener("change",onImg)}})}catch(_){}return x}}
  document.addEventListener("input",e=>{const f=e.target.dataset&&e.target.dataset.hbf;if(f&&hbEdit){hbEdit[f]=e.target.value}});
  document.addEventListener("change",e=>{const t=e.target;if(t.dataset&&t.dataset.hbf&&hbEdit){hbEdit[t.dataset.hbf]=t.value;if(t.dataset.hbf==="pid")render()}
    if(t.hasAttribute&&t.hasAttribute("data-hbtime")&&t.value){hbPrefs().time=t.value;delete hbPrefs().shown;try{save()}catch(_){}render()}})})();
