/* How long a project has been going (v1573, tiers redone in v1574).
   Indefinite projects (no end date) get a dashed metal ring around their donut, and a plant + age on the right of the row:
     Bronze   — 4 dashes, one per week, first 4 weeks        → plant: seed
     Silver   — 12 dashes, one per month, up to 1 year       → sprout
     Gold     — 12 dashes, one per month of year 2           → sapling
     Platinum — 12 dashes, one per year, years 2 to 14         → tree
     Lavender — 14 years and on, shimmering rings, no dashes → blooming tree
   Short-term projects show the days left instead.
   A project's age runs from the earliest of: when it was made, when anything inside it was made, or the first timer run inside it. */
const pjTerm=x=>x&&(x.term||(x.due?"short":"long"));
function pjStart(x,T){let t=x.created||Date.now();const ids=new Set(typeof treeIds==="function"?treeIds(x):[x.id]);
  (data.projects||[]).forEach(q=>{if(ids.has(q.id)&&q.created&&q.created<t)t=q.created});
  (T||[]).forEach(k=>{if(!ids.has(k.proj))return;if(k.created&&k.created<t)t=k.created;(k.runs||[]).forEach(r=>{if(r&&r.s&&r.s<t)t=r.s});if(k.streak&&k.streak.start){const s=+new Date(k.streak.start+"T00:00");if(s<t)t=s}});return t}
/* v1574 tiers: Bronze = 4 dashes, one per week (first 4 weeks) → Silver = 12 dashes, one per month, to 1 year
   → Gold = 12, one per month of year 2 → Platinum = 12, one per year (years 2–14) → Lavender from 14 years on (no dashes, shimmers).
   The plant follows the tier: seed, sprout, sapling, tree, blooming. */
const PJ_MO=30.44,PJ_STAGES=[["Seed",0],["Sprout",28],["Sapling",365],["Tree",730],["Blooming",5110]];
/* tier for an age in days: [name, colour, dashes earned, dashes] */
function pjTier(d){const mo=x=>Math.min(11,Math.floor(x/PJ_MO));if(d>=5110)return ["Lavender","url(#pjLav)",1,1];if(d>=730)return ["Platinum","#e3ebf5",Math.min(11,Math.floor((d-730)/365)),12];if(d>=365)return ["Gold","#f5c451",mo(d-365),12];if(d>=28)return ["Silver","#c7ced9",mo(d),12];return ["Bronze","#d08a4f",Math.floor(d/7),4]}
const pjDays=(x,T)=>Math.max(0,Math.floor((Date.now()-pjStart(x,T))/864e5));
/* v1574: a dashed ring just outside the donut in the tier's metal; one dash lights per week (Bronze), month (Silver, Gold) or year (Platinum) */
/* Bronze/Silver/Gold: shadow on the inner edge, shine down the middle, shadow on the outer edge. Colours per metal: shine, highlight, mid, shadow, with a short, gentle blend between them (Platinum uses its PJ_METAL bands) */
const PJ_RAD={Bronze:["#a3805e","#7f5f42","#61452d","#372416"],Silver:["#ffffff","#eef1f5","#aab1bb","#6b727d"],Gold:["#fffbe6","#ffe35a","#d4aa26","#a37e14"]};
const PJ_METAL={Bronze:["#3a2312","#6e4a2b","#b48a62","#56371e","#8c6239","#3a2312","#7a5432"],Silver:["#5c636e","#c9ced6","#ffffff","#8b929d","#e8ecf1","#6b727d","#bfc5cd"],Gold:["#7d6210","#d4af37","#fff2a8","#b8922a","#ffd700","#8f6f14","#d4af37"],Platinum:["#c9d6e6","#f2f6fb","#ffffff","#dfe8f2","#ffffff","#b9c8da","#eef3f9"]};/* metal bands: dark, mid, shine, mid, highlight, dark, mid. Gold is metallic gold #D4AF37 / gold #FFD700; bronze is a brown bronze */
/* v1577: a duration ring on every project and task that has some progress (donut above 0); the ones still at 0 get none */
function pjTierRing(x,T){if(pjTerm(x)==="short")return "";return pjRingImg(pjDays(x,T))}
function pjTaskStart(k){let t=k.created||Date.now();(k.runs||[]).forEach(r=>{if(r&&r.s&&r.s<t)t=r.s});if(k.streak&&k.streak.start){const s=+new Date(k.streak.start+"T00:00");if(s<t)t=s}return t}
function pjRingImg(d){const [n,,k,seg]=pjTier(d);
  const lav=n==="Lavender";let o="";
  if(lav){const sp=.95;for(let i=0;i<4;i++)o+=`<circle cx="30" cy="30" r="${(19.9+i*sp).toFixed(2)}" fill="none" stroke="url(#g)" stroke-opacity="${(.95-i*.11).toFixed(2)}" stroke-width=".65"/>`;
    o=`<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6c8ff"/><stop offset=".35" stop-color="#b48cff"/><stop offset=".65" stop-color="#8fd3ff"/><stop offset="1" stop-color="#ff9ee6"/></linearGradient></defs>`+o+`<circle cx="30" cy="30" r="${(19.9+1.5*sp).toFixed(2)}" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width=".8" stroke-dasharray="1.2 7"><animateTransform attributeName="transform" type="rotate" from="0 30 30" to="360 30 30" dur="14s" repeatCount="indefinite"/></circle>`}
  else{/* one ring of 4 dashes in the tier's metal; one dash lights up per piece earned (4 at most) */
    const m=PJ_METAL[n],r=20.9,C=2*Math.PI*r,G=seg>4?1.6:2.2,L=C/seg-G,lit=Math.min(k,seg);
    o=`<defs><radialGradient id="g" gradientUnits="userSpaceOnUse" cx="30" cy="30" r="22.1">${PJ_RAD[n]?(([sh,hl,md,dk])=>[[0.891,dk],[0.908,dk],[0.928,md],[0.9415,hl],[0.9455,sh],[0.9495,hl],[0.963,md],[0.983,dk],[1.0,dk]])(PJ_RAD[n]).map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join(""):[m[2],m[4],m[1],m[0]].map((c,i)=>`<stop offset="${[0.8934,0.9225,0.9516,0.9879][i]}" stop-color="${c}"/>`).join("")}</radialGradient></defs>`;/* same all the way round: shine on the inner edge, shadow on the outer edge */
    for(let i=0;i<seg;i++){const a=`stroke-dasharray="${L.toFixed(2)} ${(C-L).toFixed(2)}" stroke-dashoffset="${(-(i*C/seg)-G/2).toFixed(2)}" transform="rotate(-90 30 30)"`;
      o+=i<lit?`${n==="Platinum"?"":`<circle cx="30" cy="30" r="${r}" fill="none" stroke="#000" stroke-width="3" stroke-dasharray="${(L+.6).toFixed(2)} ${(C-L-.6).toFixed(2)}" stroke-dashoffset="${(-(i*C/seg)-G/2+.3).toFixed(2)}" transform="rotate(-90 30 30)"/>`}<circle cx="30" cy="30" r="${r}" fill="none" stroke="url(#g)" stroke-width="2.4" ${a}/>`:`<circle cx="30" cy="30" r="${r}" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="2" ${a}/>`}}
  return `<img class="pj-tier ${n.toLowerCase()}${lav?" lav":""}" alt="" src="data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60">'+o+'</svg>')}">`}
const PJ_PLANTS=['<circle cx="12" cy="17" r="2.4" fill="#c9a27a"/><path d="M5 20h14" stroke="#6b5a48" stroke-width="2" stroke-linecap="round"/>',
  '<path d="M12 19v-6" stroke="#5fd18a" stroke-width="2" stroke-linecap="round"/><path d="M12 14c-3 0-4-2-4-4 3 0 4 2 4 4zM12 13c3 0 4-2 4-4-3 0-4 2-4 4z" fill="#5fd18a"/><path d="M5 20h14" stroke="#6b5a48" stroke-width="2" stroke-linecap="round"/>',
  '<path d="M12 20V9" stroke="#3fbf73" stroke-width="2" stroke-linecap="round"/><path d="M12 12c-4 0-6-3-6-6 4 0 6 3 6 6zM12 10c4 0 6-3 6-6-4 0-6 3-6 6zM12 16c-3 0-4.5-2-4.5-4 3 0 4.5 2 4.5 4z" fill="#3ddc84"/><path d="M5 20h14" stroke="#6b5a48" stroke-width="2" stroke-linecap="round"/>',
  '<path d="M12 21v-7" stroke="#8a6a4a" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="9" r="6.5" fill="#2fb868"/><circle cx="9" cy="10.5" r="3.5" fill="#3ddc84"/><circle cx="15" cy="8" r="3" fill="#56e39a"/>',
  '<path d="M12 21v-7" stroke="#8a6a4a" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="9" r="7" fill="#2fb868"/><circle cx="8.5" cy="10" r="3.5" fill="#3ddc84"/><circle cx="15" cy="7.5" r="3" fill="#56e39a"/><circle cx="10" cy="6" r="1.1" fill="#ff8fa3"/><circle cx="15.5" cy="11" r="1.1" fill="#ff8fa3"/><circle cx="13" cy="5" r="1" fill="#ffd166"/>'];
const pjAgeLbl=d=>d<1?"new":d<30?d+(d===1?" day":" days"):d<365?Math.floor(d/30)+" mo":Math.floor(d/365)+" yr";
/* v1574: on the right of the row, beside the star: the plant + how long it's been going (short term: days left) */
function pjAgeHtml(x,T){if(pjTerm(x)==="short"){if(!x.due)return "";const left=Math.round((+new Date(x.due+"T00:00")-+new Date(today()+"T00:00"))/864e5);
    return `<span class="pj-age short${left<0?" late":""}" title="Short term · ends ${x.due}"><b>${left<0?Math.abs(left)+"d over":left+"d left"}</b></span>`}
  const d=pjDays(x,T),[tn,,k,seg]=pjTier(d);let st=0;PJ_STAGES.forEach((s,i)=>{if(d>=s[1])st=i});
  return `<span class="pj-age st${st} t-${tn.toLowerCase()}" title="Indefinite · ${tn}${seg>1?" "+k+" of "+seg:""} · going for ${pjAgeLbl(d)}"><img alt="" src="data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">'+PJ_PLANTS[st]+'</svg>')}"><b>${pjAgeLbl(d)}</b></span>`}/* an image, so the panel's svg styles can't strip its colours */
/* v1575: every project and task row in the tree gets a vertical bar just left of its donut (at its own level).
   --bx = where the donut starts in the row, measured after each draw; the bar and the darker fill behind it use it. */
/* v1628: measure every row first, then write: reading a position right after a write forced a full page layout per row (most of the tap delay) */
function pjBars(){const R=[...document.querySelectorAll(".tkw .tk2-list .tk2-row.pjrow,.tkw .tk2-list .tk2-row.tkin")].map(r=>{const ic=r.querySelector(".pjr-ring,.tk2-ic");return ic?[r,(ic.getBoundingClientRect().left-r.getBoundingClientRect().left).toFixed(1)+"px"]:null}).filter(Boolean);R.forEach(([r,v])=>{if(r.style.getPropertyValue("--bx")!==v)r.style.setProperty("--bx",v)})}
{let q=0;const _r=render;render=function(){const x=_r.apply(this,arguments);/* v1630: once, in the next frame, after every add-on has written */if(!q)q=requestAnimationFrame(()=>{q=0;try{pjBars()}catch(_){}});return x}}
addEventListener("resize",()=>{try{pjBars()}catch(_){}});
/* tasks in the tree: add the duration ring to the task's donut (tasks have no end date, so they always count as indefinite) */
function pjTaskRings(){document.querySelectorAll(".tkw .tk2-list .tk2-row.tkin").forEach(r=>{const ic=r.querySelector(".tk2-ic"),b=r.querySelector("[data-tk2]");if(!ic||!b)return;
  const had=ic.querySelector(":scope>img.pj-tier"),zero=(ic.textContent||"").trim()==="0";if(zero||ic.querySelector(".tk2-bell")){if(had)had.remove();return}
  let t=null;(data.passions||[]).some(p=>(t=(p.tasks||[]).find(q=>q.id===b.dataset.tk2)));if(!t)return;
  const h=pjRingImg(Math.max(0,Math.floor((Date.now()-pjTaskStart(t))/864e5)));if(had){if(had.outerHTML!==h)had.outerHTML=h}else ic.insertAdjacentHTML("afterbegin",h)})}
{const _r=render;render=function(){const x=_r.apply(this,arguments);try{pjTaskRings()}catch(_){}return x}}
/* v1580: a task's header: the duration ring wraps its progress ring, and the tier + how long sits under "task progress" */
const PJ_TCOL={Bronze:"#b08a66",Silver:"#d5dbe3",Gold:"#f3cf34",Platinum:"#eef3f9",Lavender:"#c9a6ff"};
function pjTaskDur(t){if(!t||t.doneAt)return null;const d=Math.max(0,Math.floor((Date.now()-pjTaskStart(t))/864e5)),[tn,,k,seg]=pjTier(d);
  return {ring:pjRingImg(d),col:PJ_TCOL[tn],lbl:tn+" · "+pjAgeLbl(d),tip:tn+(seg>1?" · "+k+" of "+seg:"")+" · going for "+pjAgeLbl(d)}}
/* v1589: the three top cards beside the passion's donut:
   1. Going for — how long since the first progress ever in this passion (first logged session, timer run, challenge day or finished task)
   2. Challenges — how many challenges this passion has had, and how many are finished
   3. Total time — every minute ever logged in this passion (sessions + task timers) */
function passFirstAt(p){let t=Infinity;const pid=p.id;
  (data.sessions||[]).forEach(s=>{if(s.pid===pid&&!s.planned&&s.d){const x=+new Date(s.d+"T00:00");if(x<t)t=x}});
  (p.tasks||[]).forEach(k=>{(k.runs||[]).forEach(r=>{if(r&&r.s&&r.s<t)t=r.s});if(k.doneAt&&k.doneAt<t)t=k.doneAt;
    const s=k.streak;if(s&&s.ckd)Object.keys(s.ckd).forEach(ds=>{const v=s.ckd[ds];if(v&&v[0]>0){const x=+new Date(ds+"T00:00");if(x<t)t=x}});
    if(s&&Array.isArray(s.have))s.have.forEach(kk=>{const x=+new Date(String(kk).split("|")[0]+"T00:00");if(x<t)t=x})});
  return isFinite(t)?t:null}
function passCards(p){const T=p.tasks||[],f=passFirstAt(p),d=f==null?null:Math.max(0,Math.floor((Date.now()-f)/864e5));
  let nc=0,nd=0;T.forEach(k=>{let S=null;try{S=typeof tkStreak==="function"?tkStreak(k):null}catch(_){}if(S){nc++;if(S.over)nd++}});
  const mins=(data.sessions||[]).filter(s=>s.pid===p.id&&!s.planned).reduce((a,s)=>a+(+s.mins||0),0)+T.reduce((a,k)=>a+(typeof taskMs==="function"?taskMs(k):0),0)/6e4;
  const hm=m=>{m=Math.round(m);const h=Math.floor(m/60),r=m%60;return h?(r&&h<100?h+"h "+r+"m":h+"h"):r+"m"};
  const lbl=d==null?"—":d<1?"Today":d<30?d+(d===1?" day":" days"):d<365?Math.floor(d/30.44)+" mo":(()=>{const y=Math.floor(d/365),m=Math.floor((d-y*365)/30.44);return y+" yr"+(m?" "+m+" mo":"")})();
  return `<div class="psm-c" title="${f?"First progress: "+new Date(f).toLocaleDateString():"No progress yet"}"><b style="color:#c4b5fd">${lbl}</b><small>${d==null?"No progress yet":"Going for"}</small></div><div class="psm-c"><b>${nc}</b><small>Challenges${nc?` · ${nd} done`:""}</small></div><div class="psm-c"><b style="color:#7cc4ff">${hm(mins)}</b><small>Total time</small></div>`}
/* v1590: the passion's big donut wears the same metal duration ring — how long since the first progress in this passion */
function passRingImg(p){const f=passFirstAt(p);if(f==null)return "";return pjRingImg(Math.max(0,Math.floor((Date.now()-f)/864e5)))}
/* v1591: passion picture: edges fade into the panel; your profile picture sits on it, bottom-left (photo, or your first initial) */
function passPicId(){return typeof selP!=="undefined"?selP:null}
function passPfp(){const ph=Object.assign({pic:""},((data.profile||{}).photo)||{}),nm=((data.profile||{}).name||"").trim();
  document.querySelectorAll("#view .ptp-pcol").forEach(c=>{const h=ph.pic?`<img src="${ph.pic}" alt="">`:`<b>${esc((nm[0]||"").toUpperCase()||"☺")}</b>`;let e=c.querySelector(":scope>.ptp-pfp");
    if(!e){e=document.createElement("span");e.className="ptp-pfp";e.setAttribute("aria-hidden","true");c.appendChild(e)}if(e.__h!==h){e.innerHTML=h;e.__h=h}
    /* v1592: the passion's name + level sit on top of the picture (dark fade behind), so the donut gets the whole height beside it */
    const body=c.closest(".tk2-body,.ptp-c1")&&c.closest(".panel"),nm2=body&&body.querySelector(".ptp-hcol .ptp-head>.ptp-name");if(nm2){nm2.classList.add("on-pic");c.appendChild(nm2)}
    /* v1597: a passion picture that can't be shown (missing / broken file) falls back to the "Add picture" box, never an empty square */
    {const pic=c.querySelector(":scope>.ptp-pic:not(.none)"),im=pic&&pic.querySelector("img");if(im&&!im.__pf){im.__pf=1;const bad=()=>{pic.classList.add("none");pic.innerHTML=`<button type="button" data-ppic="${esc(passPicId()||"")}"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-8 8"/></svg><span>Add picture</span></button>`};
      if(!im.getAttribute("src"))bad();else if(im.complete&&!im.naturalWidth)bad();else im.addEventListener("error",bad,{once:true})}}
    /* v1594: the profile picture sits small, just left of the passion name */
    {const nm3=c.querySelector(":scope>.ptp-name.on-pic");if(nm3&&e.parentNode!==nm3)nm3.prepend(e)}})}
{const _r=render;render=function(){const x=_r.apply(this,arguments);try{passPfp()}catch(_){}return x}}
/* v1599: SECTIONS in the projects panel. Every project tree sits under a section heading (like "General tasks"), named by you.
   p.secs = [{id,name}] in order; a top-level project's x.sec says which section it's in (none = the first section).
   "Add section" sits next to New task / New project; tap a section's name to rename it; drag a project onto a heading to move it there. */
let pjSecEdit=null;
const pjSecs=p=>{if(!Array.isArray(p.secs)||!p.secs.length)p.secs=[{id:"s0",name:"Projects"}];return p.secs};
function pjSecRows(p,tops,row){const S=pjSecs(p),first=S[0].id,of=x=>S.some(s=>s.id===x.sec)?x.sec:first;
  /* v1675: sections are tabs, like the passion categories: one tab per section, only the open tab's projects show.
     Tap a tab to open it, tap the open tab to rename it, drag a project onto a tab to move it there. */
  try{window.__pjSecTab=window.__pjSecTab||{};let cur=window.__pjSecTab[p.id];if(!S.some(s=>s.id===cur))cur=first;
  const tabs=`<div class="cat-bar pjsec-tabs">${S.map(s=>{const n=tops.filter(x=>of(x)===s.id).length,on=s.id===cur;
    return pjSecEdit===s.id?`<span class="cat-tab on" data-pjsec="${s.id}"><input class="pjsec-in" data-pjsecname="${s.id}" maxlength="40" value="${esc(s.name)}" aria-label="Section name"></span>`
      :`<button type="button" class="cat-tab${on?" on":""}" data-pjsec="${s.id}" ${on?`data-pjsecren="${s.id}" title="Tap to rename"`:`data-pjsectab="${s.id}"`}>${esc(s.name)}<i>${n}</i>${on&&!n&&S.length>1?`<b class="pjsec-x" data-pjsecdel="${s.id}" aria-label="Remove empty section" title="Remove section">×</b>`:""}</button>`}).join("")}<button type="button" class="pjsec-add" data-addsec aria-label="Add section" title="Add section">+</button></div>`;
  const mine=tops.filter(x=>of(x)===cur);
  return tabs+(mine.length?mine.map(row).join(""):`<div class="pjsec-empty">Drag a project onto this tab</div>`)}catch(e){console.error("section tabs",e)}
  return S.map(s=>{const mine=tops.filter(x=>of(x)===s.id),ed=pjSecEdit===s.id;
    return `<div class="tk2-gh pjsec" data-pjsec="${s.id}">${ed?`<input class="pjsec-in" data-pjsecname="${s.id}" maxlength="40" value="${esc(s.name)}" aria-label="Section name">`:`<button type="button" class="pjn-t pjsec-t" data-pjsecren="${s.id}" title="Tap to rename">${esc(s.name)}</button>`}${!mine.length&&S.length>1?`<button type="button" class="pjsec-x" data-pjsecdel="${s.id}" aria-label="Remove empty section" title="Remove section">×</button>`:""}</div>${mine.length?mine.map(row).join(""):`<div class="pjsec-empty">Drag a project here</div>`}`}).join("")}
(()=>{const done=inp=>{const p=(data.passions||[]).find(q=>q.id===selP);if(!p)return;const s=pjSecs(p).find(x=>x.id===inp.dataset.pjsecname);if(s){const v=inp.value.trim();if(v)s.name=v}pjSecEdit=null;try{save()}catch(_){}render()};
  document.addEventListener("click",e=>{const t=e.target;if(!t.closest)return;const tb=t.closest("[data-pjsectab]");if(tb){const p0=(data.passions||[]).find(q=>q.id===selP);if(p0){e.preventDefault();e.stopPropagation();window.__pjSecTab=window.__pjSecTab||{};window.__pjSecTab[p0.id]=tb.dataset.pjsectab;render()}return}
    const b=t.closest("[data-pjsecdel]")||t.closest("[data-addsec],[data-pjsecren]");if(!b)return;const p=(data.passions||[]).find(q=>q.id===selP);if(!p)return;e.preventDefault();e.stopPropagation();
    if(b.hasAttribute("data-addsec")){const id="s"+uid();pjSecs(p).push({id,name:"New section"});pjSecEdit=id;window.__pjSecTab=window.__pjSecTab||{};window.__pjSecTab[p.id]=id}
    else if(b.dataset.pjsecren)pjSecEdit=b.dataset.pjsecren;
    else if(b.dataset.pjsecdel)p.secs=pjSecs(p).filter(x=>x.id!==b.dataset.pjsecdel);
    try{save()}catch(_){}render();setTimeout(()=>{const i=document.querySelector("[data-pjsecname]");if(i){i.focus();i.select()}},40)},true);
  document.addEventListener("keydown",e=>{const i=e.target;if(i.dataset&&i.dataset.pjsecname){if(e.key==="Enter"){e.preventDefault();done(i)}if(e.key==="Escape"){pjSecEdit=null;render()}}});
  document.addEventListener("focusout",e=>{const i=e.target;if(i.dataset&&i.dataset.pjsecname&&pjSecEdit)done(i)})})();
/* v1600: the passion panel's lower part (projects column + task side) has a fixed height = the screen's view height;
   what doesn't fit scrolls inside it instead of making the panel taller */
/* #view height comes from a ResizeObserver, so a redraw never has to measure the page */let ptpVH=0,ptpRO=null;
function ptpFixH(){const v=document.getElementById("view");if(!v)return;if(!ptpRO&&window.ResizeObserver){ptpRO=new ResizeObserver(es=>{const hh=es[0].contentRect.height+(parseFloat(getComputedStyle(v).paddingTop)||0)+(parseFloat(getComputedStyle(v).paddingBottom)||0);if(Math.round(hh)!==ptpVH){ptpVH=Math.round(hh);ptpFixH()}});ptpRO.observe(v);ptpVH=v.clientHeight}if(!ptpVH)ptpVH=v.clientHeight;const h=Math.max(420,ptpVH)+"px";const P=document.querySelector("#view .panel.ptp");if(P&&P.style.getPropertyValue("--ptpRow")!==h)P.style.setProperty("--ptpRow",h)}
{const _r=render;render=function(){const x=_r.apply(this,arguments);try{ptpFixH()}catch(_){}return x}}
addEventListener("resize",()=>{try{ptpFixH()}catch(_){}});
/* v1602: tapping a project in the projects panel opens its OVERVIEW in the second column (instead of nothing / only folding):
   where it sits, its donut with the duration ring, tasks done, time put in, how long it's been going (or days left),
   its sub-projects with progress bars, and every task inside (tap one to open it). The bar on the left still opens / closes the folder. */
let pjView=null;
function pjOverview(p,x){const T=p.tasks||[],st=prjStats(p,x),av=typeof pjAvg==="function"?pjAvg(x,T):null,f=av==null?0:Math.max(0,Math.min(1,av)),pc=Math.round(f*100),col=pcCol(pc);
  const chain=prjChain(x).map(q=>q.title),kids=kidsOf(x),d=pjDays(x,T),sh=pjTerm(x)==="short";
  const left=sh&&x.due?Math.round((+new Date(x.due+"T00:00")-+new Date(today()+"T00:00"))/864e5):null;
  const hm=m=>{m=Math.round(m);const h=Math.floor(m/60),r=m%60;return h?(r?h+"h "+r+"m":h+"h"):r+"m"};
  const [tn,,k,seg]=pjTier(d),R=50,C=2*Math.PI*R;
  const kidRow=q=>{const s=prjStats(p,q),a=typeof pjAvg==="function"?pjAvg(q,T):null,qp=a==null?0:Math.round(Math.max(0,Math.min(1,a))*100);return `<button type="button" class="pjo-kid" data-pjsel="${q.id}"><span class="pjo-kn">${esc(q.title)}</span><span class="pjo-bar"><i style="width:${qp}%;background:${pcCol(qp)}"></i></span><span class="pjo-kc">${s.done} / ${s.total}</span></button>`};
  const own=T.filter(t=>t.proj===x.id&&!t.remOnly),inside=st.T;
  const tRow=t=>{const tp=typeof tkCounts==="function"&&tkCounts(t)?Math.round(tkProg(t)*100):null;return `<button type="button" class="pjo-task${t.doneAt?" done":""}" data-tk2="${t.id}"><span class="pjo-tn">${t.doneAt?"✓ ":""}${esc(t.title)}</span><span class="pjo-tp" style="color:${tp==null?"var(--muted)":pcCol(tp)}">${t.doneAt?"Done":tp==null?"—":tp+"%"}</span></button>`};
  return `<div class="pjo">
  <div class="pjo-crumb">${esc((p.name||"").toUpperCase())}${chain.slice(0,-1).map(c=>" / "+esc(c.toUpperCase())).join("")}</div>
  <div class="pjo-h"><b>${esc(x.title)}</b><span class="pjo-term">${sh?(left==null?"Short term":left<0?Math.abs(left)+"d over":left+"d left"):"Indefinite · "+tn+(seg>1?" "+k+"/"+seg:"")}</span></div>
  <div class="pjo-top"><div class="pjo-ring">${sh?"":pjRingImg(d)}<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="${R}" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="11"/>${f>0?`<circle cx="60" cy="60" r="${R}" fill="none" stroke="${col}" stroke-width="11" stroke-dasharray="${(f*C).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 60 60)"/>`:""}</svg><div><b>${av==null?"–":pc+"%"}</b><small>progress</small></div></div>
    <div class="pjo-cards"><div><b>${st.done}<small> / ${st.total}</small></b><span>Tasks done</span></div><div><b style="color:#7cc4ff">${hm(st.ms/6e4)}</b><span>Time put in</span></div><div><b style="color:#c4b5fd">${pjAgeLbl(d)}</b><span>Going for</span></div><div><b style="color:${st.missed?"var(--red)":"#ffb547"}">${st.missed}</b><span>Late</span></div></div></div>
  ${kids.length?`<div class="pjo-sec">Sub-projects <i>${kids.length}</i></div><div class="pjo-list">${kids.map(kidRow).join("")}</div>`:""}
  <div class="pjo-sec">Tasks <i>${inside.length}</i></div><div class="pjo-list">${inside.length?inside.slice().sort((a,b)=>(!!a.doneAt-!!b.doneAt)||(b.created||0)-(a.created||0)).map(tRow).join(""):`<p class="pjo-empty">No tasks in here yet.</p>`}</div>
  <div class="pjo-act"><button type="button" class="btn ghost" data-tknew="${p.id}" data-tknewprj="${x.id}">+ Task in ${esc(x.title)}</button></div></div>`}
/* "+ Task in <project>" from the overview: open the new-task form with that project already picked */
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-tknewprj]");if(!b)return;const id=b.dataset.tknewprj;setTimeout(()=>{const s=document.getElementById("tkP");if(s){s.value=id;s.dispatchEvent(new Event("change",{bubbles:true}))}},90)},true);
