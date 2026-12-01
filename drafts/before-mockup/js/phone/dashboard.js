
/* phone Dashboard: This week day pills (default today) and Breakdown tabs; both just show/hide what the page already drew */
(function(){let wSel=null,bdTab=0;
  function apply(){try{if(!document.documentElement.classList.contains("phone"))return;const v=document.getElementById("view");if(!v||v.dataset.tab!=="dash")return;
    const days=[...v.querySelectorAll(".wahead .wa-day")];if(days.length){let i=wSel;if(i==null||i>=days.length){i=days.findIndex(d=>d.classList.contains("now"));if(i<0)i=0}
      days.forEach((d,k)=>{d.classList.toggle("wsel",k===i);const h=d.querySelector(".wa-h");if(h){h.setAttribute("role","button");h.setAttribute("tabindex","0");h.dataset.wsel=k}
        if(k===i&&d.children.length===1&&!d.querySelector(".wa-none")){const n=document.createElement("div");n.className="wa-none";n.textContent="Nothing planned for this day.";d.appendChild(n)}})}
    const bd=v.querySelector(".bdown");if(bd){const S=[...bd.querySelectorAll(".tgrid>.bdn-sec")];if(S.length&&!bd.querySelector(".bdx-seg")){const g=document.createElement("div");g.className="bdx-seg";g.setAttribute("role","group");g.setAttribute("aria-label","Breakdown");
        g.innerHTML=["Nutrition","Passions","Budget"].slice(0,S.length).map((n,k)=>`<button type="button" data-bdx="${k}" aria-pressed="${k===bdTab}">${n}</button>`).join("");bd.querySelector(".tgrid").before(g)}
      S.forEach((x,k)=>x.classList.toggle("bdx-on",k===bdTab));bd.querySelectorAll("[data-bdx]").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.bdx===bdTab))}}catch(e){}}
  document.addEventListener("click",e=>{const h=e.target.closest&&e.target.closest("html.phone .wahead .wa-h[data-wsel]");if(h){e.preventDefault();e.stopPropagation();wSel=+h.dataset.wsel;apply();return}
    const b=e.target.closest&&e.target.closest("[data-bdx]");if(b){e.preventDefault();e.stopPropagation();bdTab=+b.dataset.bdx;apply()}},true);
  const r0=window.render;if(typeof r0==="function"){window.render=function(){const o=r0.apply(this,arguments);apply();return o};try{render=window.render}catch(e){}}
  new MutationObserver(()=>{const v=document.getElementById("view");if(v&&v.dataset.tab==="dash"&&!v.querySelector(".bdx-seg"))apply()}).observe(document.getElementById("view")||document.body,{childList:true});
  apply()})();
