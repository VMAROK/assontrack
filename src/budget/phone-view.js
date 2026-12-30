/* ---------- phone only (v2150): the look picked from the demos.
   1 Income & expenses (B): one amount "of" the goal, a bar that fills up, a check when it's done   2 Transactions (A): two lines, in the group's color
   3 Calendar (A): light X's, the day's money easy to read   4 Bottom tabs (A): 5 of them, + in the middle; nothing floats over the page any more.
   The rows are drawn from what the list already worked out, so every rule (xN, paid ahead, extras, totals) stays in one place. iPad and computer: unchanged ---------- */
const pvOn=()=>document.documentElement.classList.contains("phone");
const PVI=(d,s=20,w=2)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const PVP={plus:'<path d="M12 5v14M5 12h14"/>',more:'<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',ck:'<path d="M5 12.5l4.600 4.600L19 7.500"/>',filt:'<path d="M4 6h16M7 12h10M10 18h4"/>',eye:'<path d="M2 12s3.600-7 10-7 10 7 10 7-3.600 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',pin:'<path d="M9 3h6l-1 7 3.500 3.500h-11L10 10z"/><path d="M12 13.500V21"/>',card:'<rect x="3" y="5" width="18" height="14" rx="2.500"/><path d="M3 10h18"/>',bag:'<path d="M6 7h12l-1 13H7L6 7z"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/>',file:'<path d="M7 3h7l5 5v13H7zM14 3v5h5M12 17v-6M9.500 13.500L12 11l2.500 2.500"/>'};
const pvNum=s=>parseFloat(String(s||"").replace(/[^0-9.]/g,""))||0,pvPct={};
/* 1 */
function pvRows(){if(!pvOn()||tab!=="budget")return;const by=new Map(B().items.map(i=>[String(i.id),i])),mv=[];
  document.querySelectorAll("#view .panel.bpx .bpx-r[data-bedit]").forEach(r=>{const it=by.get(r.dataset.bedit),q=s=>r.querySelector(s),N=q(".bpx-t>b"),A=q(".bpx-a .bpa.act b"),G=q(".bpx-a .bpa.plan b");if(!it||!N)return;
    const inc=it.kind==="inc",done=r.classList.contains("bgoal"),at=A?A.textContent.trim():"",none=!A||/none/i.test(at)||!pvNum(at),a=none?0:pvNum(at),g=G?pvNum(G.textContent):0,p=g?Math.min(100,a/g*100):a?100:0,over=!inc&&g>0&&a>g+.004,
      z=G?G.textContent.replace(/[\d.,]+/,"0"):"$0",lv=q(".bpx-t>.blv i"),pl=q(".bpx-t>.bpl"),nx=pl&&pl.querySelector(".bpl-next"),cal=q(":scope>.bcalc-b"),x=q(".bpa-x"),tot=q(".btotw .btot");
    const w=nx?`${done?(inc?"Received":"Paid")+" \u00b7 next ":inc?"Expected ":"Due "}${nx.outerHTML}`:pl?pl.innerHTML:done?(inc?"Received":"Paid"):"";
    const h=`<span class="pv-1"><b class="pv-n">${N.innerHTML}</b>${done?`<i class="pv-ck" role="img" aria-label="Done">${PVI(PVP.ck,17,3.2)}</i>`:""}<span class="pv-a${none?" no":""}${over?" ov":""}" data-pvact><b>${none?z:esc(at)}</b>${g?` <i>of ${esc(G.textContent.trim())}</i>`:""}</span></span><span class="pv-b${over?" ov":""}"><i data-p="${p.toFixed(1)}"></i></span><span class="pv-2"><span class="pv-w">${w}</span>${x?`<span class="pv-x">${x.textContent}</span>`:""}<span class="pv-s">${lv?lv.outerHTML:""}${cal?cal.outerHTML:""}</span></span>${tot?`<span class="pv-3">${tot.outerHTML}</span>`:""}`;
    let e=q(":scope>.pv");if(!e){e=document.createElement("span");e.className="pv";r.append(e);r.classList.add("pvr")}if(e.__h!==h){e.__h=h;e.innerHTML=h;const b=e.querySelector(".pv-b i"),o=pvPct[it.id];b.style.width=(o==null?p:o)+"%";if(o!=null&&Math.abs(o-p)>.05)mv.push([b,p]);pvPct[it.id]=p}});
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
    :pvRest().map(b=>row(`data-pvtab="${b.dataset.tab}"`,pvIc(b),esc(pvLab(b)),"",b.style.getPropertyValue("--c"))).join("")+(bud?`<hr>`+row('data-pvset="priv"',PVI(PVP.eye,23),priv?"Show names and amounts":"Hide names and amounts")+(document.getElementById("bPinFab")?row('data-pvset="pin"',PVI(PVP.pin,23),bPinOn?"Let the top cards scroll away":"Keep the top cards on screen"):""):"")}</div>`;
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
