/* ---------- Budget's own tabs in the bar (v2191, from the notebook drawing). Income & expenses is a page of its own, no longer a panel on the Budget page; it looks the same.
   Both pages are the same drawn page: #view[data-bsub] says which part of it shows (passions.css), so everything that reads the list keeps working ---------- */
const BSUB=[["main","Budget",'<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.700 3.100 3 7 3s7-1.300 7-3V6M5 12v6c0 1.700 3.100 3 7 3s7-1.300 7-3v-6"/>'],["ie","Income & expenses",'<path d="M7 20V5M3.500 8.500L7 5l3.500 3.500M17 4v15M13.500 15.500L17 19l3.500-3.500"/>']];
let bSub="main";
const bSubIc=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
/* the month this page is showing, with arrows (the calendar and graph that used to pick it are on the other page) */
function bSubHead(){const v=document.getElementById("view");if(!v)return;let h=document.getElementById("bIeM");if(tab!=="budget"||bSub!=="ie"){if(h)h.remove();return}
  const P=v.querySelector(":scope>.bpan.bpx,:scope>.bsplit");if(!P)return;if(!h||h.nextElementSibling!==P){if(h)h.remove();h=document.createElement("div");h.id="bIeM";P.before(h)}
  const u=bSelUnit(),k=bSelKey(),l=u==="Y"?k.slice(0,4):u==="D"?"Week of "+bFmtD(bDate(bWeekOf(k)[0]),{month:"long",day:"numeric"}):bFmtD(bDate(k.slice(0,7)+"-15"),{month:"long",year:"numeric"}),n=u==="Y"?"year":u==="D"?"week":"month";
  const H=`<button type="button" data-biem="-1" aria-label="Previous ${n}">\u2039</button><b>${l}</b><button type="button" data-biem="1" aria-label="Next ${n}">\u203a</button>${u==="D"?'<button type="button" class="bie-m" data-biem="0">Month</button>':""}`;if(h.__h!==H){h.__h=H;h.innerHTML=H}}
function bSubStep(d){const u=bSelUnit(),k=bSelKey();if(!d)return bGoDate(k.slice(0,7),"M",true);if(u==="D"){const x=bDate(k);x.setDate(x.getDate()+7*d);return bGoDate(ymd(x),"D",true)}if(u==="Y")return bGoDate(String(+k.slice(0,4)+d)+"-01","Y",true);bGoDate(bAddM(k.slice(0,7)+"-01",d).slice(0,7),"M",true)}
function bSubBar(){const A=document.querySelector("aside"),H=document.documentElement,on=tab==="budget",v=document.getElementById("view");if(!A)return;H.classList.toggle("in-budget",on);if(on)v.dataset.bsub=bSub;else delete v.dataset.bsub;
  if(!A.querySelector("[data-bsub]"))A.querySelector('.navbtn[data-tab="home"]').insertAdjacentHTML("afterend",BSUB.map(([k,n,p])=>`<button type="button" class="navbtn" data-bsub="${k}" style="--c:#3ddc84">${bSubIc(p)}${esc(n)}</button>`).join(""));
  A.querySelectorAll("[data-bsub]").forEach(b=>b.setAttribute("aria-selected",on&&b.dataset.bsub===bSub));bSubHead()}
function bSubGo(k){if(tab!=="budget"){bSub=k;return go("budget")}if(k===bSub){$("#view").scrollTo({top:0});return}bSub=k;sfx("whoosh");render();$("#view").scrollTop=0}
window.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-bsub].navbtn,#pNav [data-bsub],[data-biem]");if(t){e.preventDefault();e.stopImmediatePropagation();if(t.dataset.biem!=null){bSubStep(+t.dataset.biem);setTimeout(bSubHead,0)}else bSubGo(t.dataset.bsub);return}
  /* a card or link to Budget opens its first page */const g=e.target.closest&&e.target.closest('[data-tab="budget"]:not(#view),[data-go="budget"]');if(g)bSub="main"},true);
/* in place before the page is painted, so the other page never flashes */
{const r0=render;render=function(){if(tab==="budget"){const v=document.getElementById("view");if(v)v.dataset.bsub=bSub}const r=r0.apply(this,arguments);try{bSubBar()}catch(e){console.error(e)}return r};const s0=bSelRe;bSelRe=Object.assign(function(){const r=s0.apply(this,arguments);try{bSubHead()}catch(e){console.error(e)}return r},s0)}
