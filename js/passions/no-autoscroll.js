/* no automatic scrolling: any re-render on the same tab (drop a folder, switch Tasks/Projects, pick a project, tick a task...) keeps the page exactly where it was */
(function(){const r0=window.render;if(typeof r0!=="function")return;let last=null;
  window.render=function(){const v=document.getElementById("view"),se=document.scrollingElement||document.documentElement,cur=(typeof tab!=="undefined")?tab:null,same=cur!==null&&cur===last;
    const vs=v?v.scrollTop:0,ws=se?se.scrollTop:0,inner=same?[...document.querySelectorAll("#view .tk2-list,#view .pj2-l,#view .pj2-rt,#view .pm-pl,#view .psm-pl,#view .tk2-side,#view .g-pjs,#view .g-none-b,#view .att-strip,#view .att-cols,#view .att-col-b")].map(e=>{const c=e.className.trim().split(/\s+/).join(".");return [e.className,e.scrollTop,e.scrollLeft,[...document.querySelectorAll("#view ."+c)].indexOf(e)]}):[];
    const o=r0.apply(this,arguments);last=(typeof tab!=="undefined")?tab:null;
    if(same&&last===cur){const pad=()=>{const v2=document.getElementById("view");if(!v2)return;let k=v2.querySelector(":scope>.scroll-keep");if(!k){k=document.createElement("div");k.className="scroll-keep";k.setAttribute("aria-hidden","true");v2.appendChild(k)}const h0=parseFloat(k.style.height)||0,need=Math.max(0,vs+v2.clientHeight-(v2.scrollHeight-h0));k.style.height=need+"px"};pad();   /* content got shorter: hold the space so the page can't jump up */
      const back=()=>{const v2=document.getElementById("view");if(v2&&Math.abs(v2.scrollTop-vs)>1)v2.scrollTop=vs;if(se&&Math.abs(se.scrollTop-ws)>1)se.scrollTop=ws;inner.forEach(([c,t,lx,ix])=>{const e=document.querySelectorAll("#view ."+c.trim().split(/\s+/).join("."))[ix>0?ix:0];if(e){if(Math.abs(e.scrollTop-t)>1)e.scrollTop=t;if(Math.abs(e.scrollLeft-lx)>1)e.scrollLeft=lx}})};back();requestAnimationFrame(()=>{back();requestAnimationFrame(back)})}
    if(!same){const k=document.querySelector("#view>.scroll-keep");if(k)k.remove()}
    return o};
  try{render=window.render}catch(_){}
  /* the held space melts away as you scroll back up */
  addEventListener("scroll",e=>{const v=document.getElementById("view");if(!v||e.target!==v)return;const k=v.querySelector(":scope>.scroll-keep");if(!k)return;const h0=parseFloat(k.style.height)||0;if(!h0)return;const need=Math.max(0,v.scrollTop+v.clientHeight-(v.scrollHeight-h0));if(need<h0)k.style.height=need+"px"},true);
})();