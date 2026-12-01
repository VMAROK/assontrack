
/* phone: a page header (logo | tab name) at the top of every tab; on Budget it holds the privacy eye (was a floating button) */
(function(){const NAMES={dash:"Dashboard",fuel:"Nutrition",pass:"Passions",budget:"Budget",set:"Settings",settings:"Settings"};
  function head(){try{if(!document.documentElement.classList.contains("phone"))return;const v=document.getElementById("view");if(!v)return;
    let h=v.querySelector(":scope>.phead");const t=v.dataset.tab||"";
    if(!h){h=document.createElement("div");h.className="phead";v.prepend(h)}
    const logo=document.querySelector(".topbar .logo svg");
    h.innerHTML=`<span class="ph-logo">${logo?logo.outerHTML:""}<b>Ass<span>On</span>Track</b></span><i class="ph-sep" aria-hidden="true"></i><span class="ph-t">${NAMES[t]||""}</span><span class="ph-sp"></span>${t==="budget"&&window.bPerBtn?bPerBtn().replace('class="bper"','class="bper ph-per"'):""}`;   /* Monthly/Yearly at the top of the page: it changes every amount on Budget */
    const eye=document.getElementById("bPriv");if(eye&&t==="budget"){const c=document.createElement("button");c.type="button";c.className="ph-eye";c.setAttribute("aria-label",eye.getAttribute("aria-label")||"Hide names and amounts");c.innerHTML=eye.innerHTML;c.addEventListener("click",()=>eye.click());h.appendChild(c);
      /* the header copy stays as an invisible placeholder; the real tap target is pinned, starting exactly over it */
      c.classList.add("ph-eye-ph");c.tabIndex=-1;c.setAttribute("aria-hidden","true");
      let w=v.querySelector(":scope>.ph-eyew");if(!w){w=document.createElement("div");w.className="ph-eyew";v.prepend(w)}else if(w!==v.firstElementChild)v.prepend(w);
      w.innerHTML="";const s=c.cloneNode(true);s.classList.remove("ph-eye-ph");s.removeAttribute("aria-hidden");s.tabIndex=0;s.addEventListener("click",()=>eye.click());w.appendChild(s);
      requestAnimationFrame(()=>{try{/* phone: the eye floats in the bottom-right corner of the page, 12px above the tab bar (was pinned top-left) */const vb=v.getBoundingClientRect();w.style.setProperty("--eyeB",Math.max(0,innerHeight-vb.bottom)+"px");s.style.margin="0";return;/* old top-left pin, kept for reference: measure against the header, not the pinned strip: the strip may already be stuck (page scrolled), which pushed the eye off screen */const a=c.getBoundingClientRect(),hb=h.getBoundingClientRect(),b=w.getBoundingClientRect(),k=(w.offsetWidth&&b.width/w.offsetWidth)||1;s.style.marginTop=Math.max(0,(a.top-hb.top)/k+(parseFloat(getComputedStyle(h).marginTop)||0))+"px";s.style.marginLeft=((a.left-b.left)/k)+"px";s.style.marginRight="0"/* pinned in the top-left corner, exactly where the header eye sits */}catch(_){}})}
    else{const w=v.querySelector(":scope>.ph-eyew");if(w)w.remove()}}catch(e){}}   /* a copy that presses the real eye, so its state and handler stay in one place */
  const r0=window.render;if(typeof r0==="function"){window.render=function(){const out=r0.apply(this,arguments);head();return out};try{render=window.render}catch(e){}}
  new MutationObserver(()=>{const v=document.getElementById("view");if(v&&!v.querySelector(":scope>.phead"))head()}).observe(document.getElementById("view")||document.body,{childList:true});
  head()})();
