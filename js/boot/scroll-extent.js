/* v1581: iPad / iPhone (Safari engine) sometimes keeps the OLD scroll length of the page after its content grows
   (switching passions, opening another task, switching tabs, a video box loading), so you can't scroll to the bottom.
   Whenever the page's content changes size, make Safari re-measure the scroll length. The scroll position stays put. */
(()=>{const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);if(!ios||typeof ResizeObserver!=="function")return;
  let touching=false,due=false,t=null;const fix=()=>{t=null;if(touching){due=true;return}due=false;const v=document.getElementById("view");if(!v)return;const y=v.scrollTop;
    v.style.setProperty("overflow-y","hidden");void v.offsetHeight;v.style.removeProperty("overflow-y");void v.offsetHeight;if(Math.abs(v.scrollTop-y)>1)v.scrollTop=y};
  const kick=()=>{if(t)clearTimeout(t);t=setTimeout(fix,120)};
  addEventListener("touchstart",()=>{touching=true},{passive:true,capture:true});
  /* also: whenever you stop at the bottom of the page, re-measure right away, so the next swipe can go further if there is more */
  const atEnd=()=>{const v=document.getElementById("view");return v&&v.scrollTop+v.clientHeight>=v.scrollHeight-3};
  const up=()=>{touching=false;if(due||atEnd())kick()};addEventListener("touchend",up,{passive:true,capture:true});addEventListener("touchcancel",up,{passive:true,capture:true});
  /* touching=false only after momentum ends too: wait for the scroll to settle */
  let se=null;addEventListener("scroll",e=>{if(touching)return;if(due){kick();return}clearTimeout(se);se=setTimeout(()=>{if(!touching&&atEnd())fix()},160)},{passive:true,capture:true});
  const ro=new ResizeObserver(kick);let seen=new WeakSet();
  const watch=()=>{const v=document.getElementById("view");if(!v)return;[...v.children].forEach(c=>{if(!seen.has(c)){seen.add(c);ro.observe(c)}});kick()};
  const start=()=>{const v=document.getElementById("view");if(!v){setTimeout(start,200);return}watch();new MutationObserver(watch).observe(v,{childList:true})};
  if(document.readyState==="loading")addEventListener("DOMContentLoaded",start);else start()})();
