
/* paint the page canvas (what shows under the tab bar on iPhone/iPad) in the tab bar's colour, kept in step with the theme */
(function(){function sync(){try{const h=document.documentElement;if(!h.classList.contains("phone")&&!h.classList.contains("tablet")){h.style.backgroundColor="";return}const a=document.querySelector("aside");if(!a)return;/* the canvas must be solid: a see-through colour there is laid over white. Lay the bar's colour over near-black instead */
const solid=c=>{const m=String(c).match(/rgba?\(([^)]+)\)/);if(!m)return c;const v=m[1].split(/[ ,\/]+/).filter(Boolean).map(Number),al=v.length>3?v[3]:1,k=x=>Math.round(5+(x-5)*al);return `rgb(${k(v[0])},${k(v[1])},${k(v[2])})`};
let c=getComputedStyle(a).backgroundColor;h.style.backgroundColor=solid(c);h.style.setProperty("--navsolid",solid(c));h.style.setProperty("--topsolid",solid(getComputedStyle(document.body).backgroundColor))}catch(_){}}
const r0=window.render;if(typeof r0==="function"){window.render=function(){const o=r0.apply(this,arguments);sync();return o};try{render=window.render}catch(_){}}
const l0=window.applyLook;if(typeof l0==="function"){window.applyLook=function(){const o=l0.apply(this,arguments);sync();return o};try{applyLook=window.applyLook}catch(_){}}
addEventListener("resize",sync);sync();setTimeout(sync,800)})();
