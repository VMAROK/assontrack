/* Passions "Tasks / Projects" panel: dark strip from the top down to the "This week · …" row */
/* v1630: measure everything first, then write (it used to write, measure, write, measure: two full page layouts per redraw, the biggest single cost of a tap); runs once per frame after a redraw, not in the middle of it. --ptpb only sizes pseudo-element fillers, so it never needs clearing before measuring */
(function(){function strip(){const P=[...document.querySelectorAll("#view .panel.ptp")].map(e=>{const w=e.querySelector(".tk2-week,.tk2-org");let b=e.querySelector(":scope>.ptp-strip");if(!w){if(b)b.remove();return null}
    if(!b){b=document.createElement("i");b.className="ptp-strip";b.setAttribute("aria-hidden","true");e.prepend(b)}return {e,b}}).filter(Boolean);
  const M=P.map(({e,b})=>{const R=e.getBoundingClientRect(),tk=e.querySelector(".tk2"),side=e.querySelector(".tk2-side"),gap=tk&&side?R.bottom-side.getBoundingClientRect().bottom-1:null,
    rows=[...e.querySelectorAll(".tk2-week,.tk2-org")].map(x=>x.getBoundingClientRect().bottom),bd=e.querySelector(".tk2-body"),h=Math.floor((bd?bd.getBoundingClientRect().top:Math.max(...rows)+10)-R.top);return {e,b,gap,h}});
  M.forEach(({e,b,gap,h})=>{if(gap!=null){const v=Math.max(0,gap)+"px";if(e.style.getPropertyValue("--ptpb")!==v)e.style.setProperty("--ptpb",v)}const hv=Math.max(0,h)+"px";if(b.style.height!==hv)b.style.height=hv})}
  let q=0;const later=()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;try{strip()}catch(_){}})};
  const r0=window.render;if(typeof r0==="function"){window.render=function(){const o=r0.apply(this,arguments);later();return o};try{render=window.render}catch(_){}}
  addEventListener("resize",later);setTimeout(strip,300)})();
