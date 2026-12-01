
/* phone Nutrition: the "Your body" hologram goes first, right under the tab title */
(function(){function mv(){try{const h=document.documentElement;if(!h.classList.contains("phone"))return;const v=document.getElementById("view");if(!v||v.dataset.tab!=="fuel")return;const hp=v.querySelector(".holopanel");if(!hp)return;/* the panel alone (its wrapper also holds Add food, which stays put) */const ph=v.querySelector(":scope>.phead");
  /* (was: hologram and the Calories/Water/Macros panel shared one swipe view — removed:   / * was: hologram moved to the top on its own. Now it shar…) */
  /* now: the hologram stands alone at the top; Calories + Water move into the week panel above its day view, and the target-bar macros become that view's third swipe page */
  /* order at the top: [BMI / healthy range] then the hologram — both moves aim for the same spot so they never fight */
  const bm=v.querySelector(":scope>.bmi-fuel");let first=ph?ph.nextElementSibling:v.firstElementChild;
  if(bm){if(first!==bm){v.insertBefore(bm,first)}first=bm.nextElementSibling}
  if(first!==hp){v.insertBefore(hp,first);hp.style.marginTop="0"}
  const tp=v.querySelector(".grid.tiles.ntop-g"),nh=v.querySelector(".panel.nwp.nh"),card=nh&&nh.querySelector(".nh-card"),vw=card&&card.querySelector(".nh-vw");if(!tp||!vw)return;
  const top=tp.querySelector(".ntop");const mac=tp.querySelector(".ntop-m")||vw.querySelector(".ntop-m");
  if(mac&&mac.parentElement.parentElement!==vw){const sl=document.createElement("div");sl.className="ntop nh-tgt";sl.appendChild(mac);vw.appendChild(sl)}
  if(top&&top.parentElement!==card){top.classList.add("nh-cw");card.insertBefore(top,card.firstElementChild)}
  tp.style.display="none";
  const dots=card.querySelector(".nh-dots");if(dots&&dots.children.length<3){const d=document.createElement("i");dots.appendChild(d)}
  const want=(()=>{try{const m=nPro().macV;return m==="target"?2:m==="donut"?1:0}catch(_){return 0}})();
  if(!vw.dataset.s3){vw.dataset.s3="1";requestAnimationFrame(()=>{vw.scrollLeft=want*vw.clientWidth;dots&&[...dots.children].forEach((x,k)=>x.classList.toggle("on",k===want))})}
}catch(_){}}
const r0=window.render;if(typeof r0==="function"){window.render=function(){const o=r0.apply(this,arguments);mv();return o};try{render=window.render}catch(_){}}
const v=document.getElementById("view");if(v)new MutationObserver(mv).observe(v,{childList:true});mv()})();
