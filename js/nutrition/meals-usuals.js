
/* Nutrition: Meals and Usuals are one panel — two tabs in its header switch between them (all screen sizes); opens on Meals; ＋ opens Add food */
(function(){let cur="meals";const get=()=>cur;
function tabs(on){return `<div class="mu-tabs" role="tablist"><button type="button" role="tab" data-mutab="meals" aria-selected="${on==="meals"}">Meals</button><button type="button" role="tab" data-mutab="us" aria-selected="${on==="us"}">Usuals</button></div>`}
function apply(){try{const h=document.documentElement,v=document.getElementById("view");if(!h.classList.contains("phone")||!v||v.dataset.tab!=="fuel")return;const m=v.querySelector(".panel.nmp"),u=v.querySelector(".panel.usp");if(!m||!u)return;
  if(m.nextElementSibling!==u)m.after(u);const on=get();
  [m,u].forEach(P=>{P.classList.add("mu-p");const t=P.querySelector(":scope>.ph>span:first-child");if(t&&!t.classList.contains("mu-t")){t.classList.add("mu-t");t.dataset.old=t.textContent;t.innerHTML=tabs(on)}else if(t)t.querySelectorAll("[data-mutab]").forEach(b=>b.setAttribute("aria-selected",b.dataset.mutab===on))});
  [m,u].forEach(P=>{const ph=P.querySelector(":scope>.ph");if(ph&&!ph.querySelector(":scope>.mu-plus"))ph.insertAdjacentHTML("beforeend",`<button type="button" class="mu-plus" data-flopen aria-label="Add food" title="Add food">＋</button>`)});
  m.classList.toggle("mu-off",on!=="meals");u.classList.toggle("mu-off",on!=="us")}catch(_){}}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-mutab]");if(!b)return;e.preventDefault();e.stopPropagation();cur=b.dataset.mutab==="us"?"us":"meals";apply()},true);
const r0=window.render;if(typeof r0==="function"){window.render=function(){const o=r0.apply(this,arguments);apply();return o};try{render=window.render}catch(_){}}
const v=document.getElementById("view");if(v)new MutationObserver(apply).observe(v,{childList:true,subtree:false});apply()})();
