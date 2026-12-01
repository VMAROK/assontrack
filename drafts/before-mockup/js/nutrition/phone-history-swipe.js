
/* phone Nutrition history: swipe between the bar and donut views (they sit side by side and snap); the dots follow, and the choice is remembered */
(function(){function init(){const v=document.querySelector(".nh .nh-vw");if(!v||v.dataset.sw)return;v.dataset.sw="1";
  v.scrollLeft=(+v.dataset.start||0)*v.clientWidth;let t;
  v.addEventListener("scroll",()=>{const i=Math.round(v.scrollLeft/Math.max(1,v.clientWidth));const d=document.querySelectorAll(".nh .nh-dots i");d.forEach((x,k)=>x.classList.toggle("on",k===i));
    clearTimeout(t);t=setTimeout(()=>{try{const want=["bar","donut","target"][i]||"bar";if(nPro().macV!==want){nPro().macV=want;save()}}catch(_){}},200)},{passive:true})}
const r0=window.render;if(typeof r0==="function"){window.render=function(){const o=r0.apply(this,arguments);try{init()}catch(_){}return o};try{render=window.render}catch(_){}}
new MutationObserver(()=>{try{init()}catch(_){}}).observe(document.getElementById("view")||document.body,{childList:true,subtree:true});init()})();
