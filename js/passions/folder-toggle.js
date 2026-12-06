/* smooth folder open/close (v1449): every row inside the folder grows / shrinks (height, spacing and fade together) on the Web Animations clock, so the rows below glide instead of snapping */
(function(){
  const EASE="cubic-bezier(.4,0,.2,1)",DUR=420;
  const SIDES=["minHeight","paddingTop","paddingBottom","marginTop","marginBottom","borderTopWidth","borderBottomWidth"];
  const inside=(list,id)=>list?[...list.querySelectorAll(".tk2-row[data-pp]")].filter(r=>(" "+r.dataset.pp+" ").includes(" "+id+" ")):[];
  /* the row styles use !important, which beats the Web Animations clock, so the tween is driven frame by frame with inline !important values */
  const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  const run=(rows,from,done,before)=>{const info=rows.map(r=>{const cs=getComputedStyle(r),o={r,h:r.getBoundingClientRect().height};SIDES.forEach(k=>o[k]=parseFloat(cs[k])||0);return o});
    info.forEach(o=>{o.r.style.setProperty("overflow","hidden","important");o.r.style.setProperty("clip-path","inset(0 -90px 0 -90px)","important")});
    const t0=performance.now(),put=p=>info.forEach(o=>{const st=o.r.style;st.setProperty("height",(o.h*p).toFixed(2)+"px","important");st.setProperty("min-height","0px","important");st.setProperty("max-height",(o.h*p).toFixed(2)+"px","important");
      ["paddingTop","paddingBottom","marginTop","marginBottom"].forEach(k=>st.setProperty(k.replace(/[A-Z]/g,c=>"-"+c.toLowerCase()),(o[k]*p).toFixed(2)+"px","important"));st.setProperty("opacity",String(Math.max(0,Math.min(1,p*1.15-.15))),"important")});
    const fin=()=>{info.forEach(o=>{const st=o.r.style;["height","min-height","max-height","padding-top","padding-bottom","margin-top","margin-bottom","opacity","overflow","clip-path"].forEach(k=>st.removeProperty(k))});done&&done()};
    put(from==="zero"?0:1);
    const step=now=>{const t=Math.min(1,(now-t0)/DUR),e=ease(t);put(from==="zero"?e:1-e);if(t<1)requestAnimationFrame(step);else{before&&before();fin()}};requestAnimationFrame(step)};
  /* v1558: after the redraw, any row that ended up somewhere else than where the animation left it glides there (never snaps) */
  const key=r=>r.dataset.pjid?"p:"+r.dataset.pjid:(r.querySelector("[data-tk2]")||{dataset:{}}).dataset.tk2?"t:"+r.querySelector("[data-tk2]").dataset.tk2:null;
  const snap=list=>{const m=new Map();if(!list)return m;const L=list.getBoundingClientRect().top;list.querySelectorAll(".tk2-row").forEach(r=>{const k=key(r);if(k)m.set(k,r.getBoundingClientRect().top-L)});return m};
  const glide=(was,skipNew)=>{const list=document.querySelector(".tkw .tk2-list");if(!list||!was.size)return;const L=list.getBoundingClientRect().top;
    list.querySelectorAll(".tk2-row").forEach(r=>{const k=key(r);if(!k||!was.has(k)||!r.animate)return;const dy=was.get(k)-(r.getBoundingClientRect().top-L);if(Math.abs(dy)<.5)return;
      r.animate([{transform:"translateY("+dy.toFixed(1)+"px)"},{transform:"none"}],{duration:240,easing:EASE})})};
  const arrow=(btn,open)=>{if(!btn)return;btn.innerHTML=open?I2.down:I2.chev;btn.setAttribute("aria-expanded",open?"true":"false");const s=btn.firstElementChild;
    if(s&&s.animate)s.animate([{transform:"rotate("+(open?-90:90)+"deg)"},{transform:"rotate(0deg)"}],{duration:DUR,easing:EASE})};
  window.pjToggle=function(id){const list=document.querySelector(".tkw .tk2-list"),closing=!pjFold.has(id),btn=list&&list.querySelector('[data-pjfold="'+id+'"]');
    if(closing){const rows=inside(list,id);arrow(btn,false);
      if(!rows.length||!list.animate){pjFold.add(id);render();return}
      let was=new Map();run(rows,"full",()=>{pjFold.add(id);render();glide(was)},()=>{was=snap(list)})}
    else{const was=snap(list);pjFold.delete(id);render();const l2=document.querySelector(".tkw .tk2-list");if(!l2)return;const fresh=inside(l2,id);
      arrow(l2.querySelector('[data-pjfold="'+id+'"]'),true);
      if(fresh.length)run(fresh,"zero");glide(was)}};
  /* the little arrow uses the same smooth toggle */
  addEventListener("click",e=>{const b=e.target.closest&&e.target.closest(".tkw [data-pjfold]");if(!b)return;e.preventDefault();e.stopImmediatePropagation();pjToggle(b.dataset.pjfold)},true);
})();
