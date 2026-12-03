/* ---------- clock + stardate ---------- */
function tick(){const d=new Date();$("#clk").textContent=d.toLocaleTimeString(undefined,{hour:"2-digit",minute:"2-digit"});
  $("#sd").textContent=d.toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"})}
tick();setInterval(tick,15000);
setInterval(()=>{document.querySelectorAll("[data-timer]").forEach(el=>{const[pid,tid]=el.dataset.timer.split(":");const p=data.passions.find(x=>x.id===pid);const t=p&&(p.tasks||[]).find(x=>x.id===tid);if(t)el.textContent=fmtClock(taskMs(t))})},1000);
setInterval(()=>{if(typing())return;if(tab==="dash"||(tab==="pass"&&selP))render()},60000);


/* phones: the page is drawn 1180px wide and shrunk, so make the CSS behave as if the screen were 1180px wide
   (drop the narrow-screen rules, switch on the wide-screen ones) — the phone then looks exactly like the iPad */
(function(){if(!document.documentElement.classList.contains("phone"))return;const W=1180;
  const at=c=>c.replace(/\(\s*(max|min)-width\s*:\s*([\d.]+)px\s*\)/g,(m,k,n)=>{const ok=k==="max"?W<=+n:W>=+n;return ok?"(min-width:0px)":"(max-width:0px)"});
  for(const sh of document.styleSheets){let R;try{R=sh.cssRules}catch(e){continue}
    for(let i=R.length-1;i>=0;i--){const r=R[i];if(!(r instanceof CSSMediaRule))continue;const c=r.conditionText||r.media.mediaText;if(!/(max|min)-width/.test(c))continue;
      let want,now;try{want=matchMedia(at(c)).matches;now=matchMedia(c).matches}catch(e){continue}if(want===now)continue;
      const inner=[...r.cssRules].map(x=>x.cssText);sh.deleteRule(i);if(want)for(let k=inner.length-1;k>=0;k--){try{sh.insertRule(inner[k],i)}catch(e){}}}}})();
/* always show the full desktop site: scale it down to fit narrow screens */
function fit(){const sh=$(".shell"),W=1180,de=document.documentElement,vw=de.clientWidth,vv=window.visualViewport;
  if(vv&&vv.scale>1.02&&sh.style.cssText)return; /* pinch-zoomed in: keep the layout as it was */
  if(vw<W){const k=vw/W,sa=navigator.standalone===true||matchMedia("(display-mode: standalone)").matches,
    /* installed iPhone app: the page reports a height short by the status bar, which left a black bar at the bottom — use the full screen */
    full=sa&&(de.classList.contains("phone")||de.classList.contains("tablet"))?(/* was: phone only — iPad installed app had the same short-by-the-status-bar band at the bottom */innerWidth>innerHeight?Math.min(screen.width,screen.height):Math.max(screen.width,screen.height)):0,
    h=Math.max(de.clientHeight||0,innerHeight||0,full,window.aotFullH?window.aotFullH():0);/* aotFullH also catches the iPad home-screen app (standalone check alone missed it) */if(de.classList.contains("phone")){/* phones: no shrink-then-zoom round trip (it made iOS paint 3× oversized layers) — lay out at the real screen width, same result */
      de.style.setProperty('--pz',1);de.style.setProperty('--az',k);sh.style.cssText=`position:fixed;left:0;top:0;width:${vw}px;height:${h}px`;return}
    de.style.setProperty('--pz',1/k);sh.style.cssText=`position:fixed;left:0;top:0;width:${W}px;height:${h/k}px;transform:scale(${k});transform-origin:0 0`}
  else{const fh=window.aotFullH?window.aotFullH():0;sh.style.cssText=fh>innerHeight+1?`position:fixed;left:0;top:0;width:100%;height:${fh}px`:""}/* was: else sh.style.cssText="" — landscape iPad home-screen app also needs the full height */}
addEventListener("resize",fit);fit();

/* the New task panel sits under My passions and is merged with Tasks & Projects into ONE glass shape:
   both panels go see-through and a single piece of glass (with one outline) is drawn behind the pair */
function tkBridge(){const n=document.querySelector(".tknewp"),pd=document.querySelector(".pg-next>.pdetail"),host=document.querySelector(".passtop");
  let g=host&&host.querySelector(":scope>.tkmerge");
  const off=()=>{if(g)g.remove();if(n)n.classList.remove("merged");if(pd){pd.classList.remove("merged");pd.style.minHeight=""}};
  if(!n||!pd||!host){off();return}
  const nr=n.getBoundingClientRect(),pr=pd.getBoundingClientRect(),hr=host.getBoundingClientRect(),k=nr.width/n.offsetWidth||1,gap=(pr.left-nr.right)/k;
  if(gap<0||gap>80||pr.top>nr.top){off();return}
  pd.style.minHeight=Math.ceil((nr.bottom-pr.top)/k+18)+"px";
  const cs=getComputedStyle(pd.classList.contains("merged")?n:pd),glass=g&&g.dataset.bg?g.dataset:null;
  const bg=glass?glass.bg:cs.backgroundImage,bc=glass?glass.bc:cs.borderTopColor,bf=glass?glass.bf:(cs.backdropFilter||cs.webkitBackdropFilter||"none"),R=parseFloat(glass?glass.r:cs.borderTopLeftRadius)||0;
  if(!g){g=document.createElement("div");g.className="tkmerge";g.setAttribute("aria-hidden","true");host.insertBefore(g,host.firstChild)}
  g.dataset.bg=bg;g.dataset.bc=bc;g.dataset.bf=bf;g.dataset.r=R;
  n.classList.add("merged");pd.classList.add("merged");
  const pr2=pd.getBoundingClientRect(),P={l:(pr2.left-hr.left)/k,t:(pr2.top-hr.top)/k,r:(pr2.right-hr.left)/k,b:(pr2.bottom-hr.top)/k},N={l:(nr.left-hr.left)/k,t:(nr.top-hr.top)/k,b:(nr.bottom-hr.top)/k};
  const X=N.l,Y=P.t,W=P.r-X,H=Math.max(P.b,N.b)-Y,x=v=>+(v-X).toFixed(2),y=v=>+(v-Y).toFixed(2);
  const r=Math.min(R,(N.b-N.t)/2),c=Math.min(R,10);   /* r: outer corners, c: the two inside corners where the panels meet */
  const d=`M${x(P.l)+r},${y(P.t)} H${x(P.r)-r} A${r},${r} 0 0 1 ${x(P.r)},${y(P.t)+r} V${y(P.b)-r} A${r},${r} 0 0 1 ${x(P.r)-r},${y(P.b)} H${x(P.l)+r} A${r},${r} 0 0 1 ${x(P.l)},${y(P.b)-r}`+
    ` V${y(N.b)+c} A${c},${c} 0 0 0 ${x(P.l)-c},${y(N.b)} H${x(N.l)+r} A${r},${r} 0 0 1 ${x(N.l)},${y(N.b)-r} V${y(N.t)+r} A${r},${r} 0 0 1 ${x(N.l)+r},${y(N.t)}`+
    ` H${x(P.l)-c} A${c},${c} 0 0 0 ${x(P.l)},${y(N.t)-c} V${y(P.t)+r} A${r},${r} 0 0 1 ${x(P.l)+r},${y(P.t)} Z`;
  Object.assign(g.style,{left:X+"px",top:Y+"px",width:W+"px",height:H+"px",backgroundImage:bg,clipPath:`path('${d}')`,webkitClipPath:`path('${d}')`,backdropFilter:bf,webkitBackdropFilter:bf});
  g.innerHTML=`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><path d="${d}" fill="none" stroke="${bc}" stroke-width="2"/></svg>`}
{const _r=render;render=function(){const out=_r.apply(this,arguments);try{tkBridge()}catch(e){}return out}}
addEventListener("resize",()=>{try{tkBridge()}catch(e){}});

render();

if("serviceWorker" in navigator&&location.protocol==="https:"){addEventListener("load",()=>navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).then(r=>{r.update();document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")r.update()})}).catch(()=>{}));let reloaded=false;const hadCtl=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener("controllerchange",()=>{if(!hadCtl||reloaded)return;const go=()=>{if(reloaded)return;if(typing()||(window.attHold&&attHold())){setTimeout(go,1500);return}reloaded=true;location.reload()};go()})}

/* v1195: the picture band runs from the top of the task list to the bottom of its panel; measure that height so the picture fits it */
(function(){let q=0;const fit=()=>{q=0;try{bands()}catch(_){};document.querySelectorAll(".tk2-list.has-wall").forEach(l=>{const pn=l.closest(".panel");if(!pn)return;const h=Math.max(60,Math.round(pn.getBoundingClientRect().bottom-l.getBoundingClientRect().top-1));if(l.style.getPropertyValue("--bandh")!==h+"px")l.style.setProperty("--bandh",h+"px")});document.querySelectorAll(".tk2-body.has-wall>.tk2-side").forEach(sd=>{const pn=sd.closest(".panel");if(!pn)return;const h=Math.max(60,Math.round(pn.getBoundingClientRect().bottom-sd.getBoundingClientRect().top-1));if(sd.style.getPropertyValue("--sideh")!==h+"px")sd.style.setProperty("--sideh",h+"px")})};
  setInterval(()=>{try{if(document.querySelector(".tk2-list.has-wall"))bands()}catch(_){}},250);   /* v1220: keep the bands lined up if the list moves */
  /* v1220: the two picture bands are real boxes laid on the panel, from the top of the task list to the very bottom of the panel */
  const bands=()=>{document.querySelectorAll(".panel>.wband").forEach(b=>{if(!b.__l||!b.__l.isConnected)b.remove()});document.querySelectorAll(".tk2-list.has-wall").forEach(l=>{const pn=l.closest(".panel");if(!pn)return;if(getComputedStyle(pn).position==="static")pn.style.position="relative";const P=pn.getBoundingClientRect(),L=l.getBoundingClientRect(),bw=Math.round(parseFloat(getComputedStyle(l).getPropertyValue("--bandw"))||55),top=L.top-P.top+pn.scrollTop,h=P.bottom-L.top;
    ["l","r"].forEach(side=>{let b=[...pn.children].find(x=>x.classList&&x.classList.contains("wband")&&x.dataset.side===side&&x.__l===l);if(!b){b=document.createElement("div");b.className="wband";b.dataset.side=side;b.__l=l;b.innerHTML="<i></i>";pn.appendChild(b)}const op=b.offsetParent||pn,O=op.getBoundingClientRect(),z=(O.width/(op.offsetWidth||O.width))||1,bl=op.clientLeft||0,bt=op.clientTop||0,lw=L.width/z;const bwl=bw;const lft=(L.left-O.left)/z-bl+op.scrollLeft+(side==="l"?0:lw-bwl);const st=b.style;st.left=Math.round(lft)+"px";st.top=Math.round((L.top-O.top)/z-bt+op.scrollTop)+"px";st.width=bwl+"px";st.height=Math.max(0,Math.round((O.bottom-L.top)/z-bt))+"px";const i=b.firstChild;i.style.setProperty("--pwall",l.style.getPropertyValue("--pwall"));["--wx","--wy","--wz"].forEach(v=>i.style.setProperty(v,l.style.getPropertyValue(v)))})})};
  const ro=new ResizeObserver(()=>k()),seen=new WeakSet();const k=()=>{if(!q)q=requestAnimationFrame(()=>{fit();document.querySelectorAll(".tk2-list.has-wall").forEach(l=>{const pn=l.closest(".panel");[l,pn].forEach(e=>{if(e&&!seen.has(e)){seen.add(e);ro.observe(e)}})})})};new MutationObserver(k).observe(document.body,{childList:true,subtree:true});addEventListener("resize",k);addEventListener("scroll",k,true)})();
/* v1195: hold the picture band beside the task list to drag / zoom the picture (saved per passion as p.wall {x,y,z}) */
(function(){let tm=null,sx=0,sy=0,armed=null;
  const bandHit=(l,e)=>{const r=l.getBoundingClientRect(),w=parseFloat(getComputedStyle(l,"::before").width)||55;return e.clientX>=r.left-4&&e.clientX<=r.left+w+2&&e.clientY>=r.top};
  document.addEventListener("pointerdown",e=>{const l=e.target.closest&&e.target.closest(".tk2-list.has-wall");if(!l||!bandHit(l,e))return;sx=e.clientX;sy=e.clientY;armed=l;clearTimeout(tm);tm=setTimeout(()=>{tm=null;open(armed)},450)},true);
  const cancel=()=>{clearTimeout(tm);tm=null};
  document.addEventListener("pointermove",e=>{if(tm&&Math.hypot(e.clientX-sx,e.clientY-sy)>8)cancel()},true);
  document.addEventListener("pointerup",cancel,true);document.addEventListener("pointercancel",cancel,true);
  function open(l){const p=(D().passions||[]).find(x=>x.id===l.dataset.wallp);if(!p||!p.img)return;try{navigator.vibrate&&navigator.vibrate(10)}catch(_){}
    const bw=55,bh=parseFloat(l.style.getPropertyValue("--bandh"))||l.getBoundingClientRect().height,AR=bw/bh;
    let w=Object.assign({x:50,y:50,z:1},p.wall||{});
    const o=document.createElement("div");o.className="wedit";
    o.innerHTML=`<div class="we-box"><div class="we-t">Position picture<small>Drag the box to choose what shows · slider to zoom</small></div><div class="we-stage"><img alt=""><div class="we-crop"></div></div><input type="range" min="1" max="4" step="0.01" aria-label="Zoom"><div class="we-b"><button type="button" class="we-r">Reset</button><button type="button" class="we-c">Cancel</button><button type="button" class="we-ok">Save</button></div></div>`;
    document.body.appendChild(o);const im=o.querySelector("img"),cr=o.querySelector(".we-crop"),rg=o.querySelector("input");rg.value=w.z;
    let SW=0,SH=0;
    /* the whole picture is shown; the box is the band's shape. Zoom 1 = the box as tall as it can be; more zoom = smaller box */
    const box=()=>{let h=SH/w.z,bwid=h*AR;if(bwid>SW){bwid=SW;h=bwid/AR}return [bwid,h]};
    const paint=()=>{if(!SW)return;const [cw,ch]=box();cr.style.width=cw+"px";cr.style.height=ch+"px";cr.style.left=(SW-cw)*w.x/100+"px";cr.style.top=(SH-ch)*w.y/100+"px"};
    im.onload=()=>{const mw=Math.min(innerWidth*.86,640),mh=innerHeight*.58,r=Math.min(mw/im.naturalWidth,mh/im.naturalHeight);SW=Math.round(im.naturalWidth*r);SH=Math.round(im.naturalHeight*r);im.style.width=SW+"px";im.style.height=SH+"px";paint()};im.src=p.img;
    let d=null;cr.addEventListener("pointerdown",e=>{d={x:e.clientX,y:e.clientY,wx:w.x,wy:w.y};cr.setPointerCapture(e.pointerId);e.preventDefault()});
    cr.addEventListener("pointermove",e=>{if(!d)return;const [cw,ch]=box(),ox=SW-cw,oy=SH-ch;
      if(ox>0)w.x=Math.max(0,Math.min(100,d.wx+(e.clientX-d.x)/ox*100));if(oy>0)w.y=Math.max(0,Math.min(100,d.wy+(e.clientY-d.y)/oy*100));paint()});
    cr.addEventListener("pointerup",()=>d=null);cr.addEventListener("pointercancel",()=>d=null);
    rg.addEventListener("input",()=>{w.z=+rg.value;paint()});
    const close=()=>o.remove();
    o.querySelector(".we-c").onclick=close;o.addEventListener("click",e=>{if(e.target===o)close()});
    o.querySelector(".we-r").onclick=()=>{w={x:50,y:50,z:1};rg.value=1;paint()};
    o.querySelector(".we-ok").onclick=()=>{p.wall={x:Math.round(w.x*10)/10,y:Math.round(w.y*10)/10,z:Math.round(w.z*100)/100};close();save();render()};
  }
})();

/* v1218: New task / New project windows: lifted to the page so the dark backdrop covers the whole screen; tap outside or Esc closes */
(function(){const lift=()=>{const v=document.getElementById("view");if(!v)return;const inV=[...v.querySelectorAll(".tknew-win")],open=(typeof tkNew!=="undefined"&&tkNew)||(typeof addingPrj!=="undefined"&&addingPrj);if(inV.length||!open)document.querySelectorAll("body>.tknew-win.lifted").forEach(o=>o.remove());inV.forEach(w=>{w.classList.add("lifted");const ph=document.createElement("i");ph.hidden=true;w.replaceWith(ph);document.body.appendChild(w);const f=w.querySelector("input:not([type=checkbox]):not([type=date])");f&&setTimeout(()=>f.focus({preventScroll:true}),30);w.querySelectorAll("input[type=date],input[type=time]").forEach(i=>{const l=i.closest("label");if(!l)return;l.dataset.hint=i.type==="date"?"Choose a date":"Choose a time";const u=()=>l.classList.toggle("dt-empty",!i.value);u();i.addEventListener("input",u);i.addEventListener("change",u)})})};
  const go=()=>{const v=document.getElementById("view");if(!v)return setTimeout(go,200);new MutationObserver(lift).observe(v,{childList:true,subtree:true});lift()};go();
  document.addEventListener("click",e=>{if(e.target&&e.target.matches&&e.target.matches("[data-prjbg]")){addingPrj=false;render()}},true);
  addEventListener("keydown",e=>{if(e.key!=="Escape")return;if(typeof tkNew!=="undefined"&&tkNew){tkNew=false;render()}else if(typeof addingPrj!=="undefined"&&addingPrj){addingPrj=false;render()}})})();

/* v1234: media layout switch — View 1 (playlist) / View 2 (classic), remembered with the account */
document.addEventListener("click",e=>{const q=e.target.closest&&e.target.closest("[data-seccols]");if(!q)return;e.preventDefault();e.stopPropagation();data.prefs=Object.assign({},data.prefs,{secCols:+q.dataset.seccols===1});save();render();try{attvPanel()}catch(_){}},true);
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-tilev]");if(!b)return;e.preventDefault();e.stopPropagation();data.prefs=Object.assign({},data.prefs,{tileV:b.dataset.tilev==="1"});save();render()},true);
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-mview]");if(!b)return;e.preventDefault();e.stopPropagation();data.prefs=Object.assign({},data.prefs,{mview:+b.dataset.mview});save();render()},true);

/* v1238: playlist sections — add, rename, remove, move items */
(function(){const T=id=>findTaskAny(id),uidS=()=>"s"+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
  const addSec=(t,focus)=>{t.secs=t.secs||[];const x={id:uidS(),name:"New section"};t.secs.unshift(x);save();render();if(focus)setTimeout(()=>{const i=document.querySelector(`[data-secname="${t.id}:${x.id}"]`);if(i){i.focus();i.select()}},60);return x};
  document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("[data-secadd],[data-secdel]");if(!a)return;e.preventDefault();e.stopPropagation();
    if(a.dataset.secadd){const t=T(a.dataset.secadd);if(t)addSec(t,true);return}
    const [tid,sid]=a.dataset.secdel.split(":"),t=T(tid);if(!t)return;const x=(t.secs||[]).find(q=>q.id===sid),n=(t.att||[]).filter(m=>m.sec===sid).length;
    /* v1275: ask first — one stray tap used to wipe a section */
    aotChoose({title:"Delete section “"+((x&&x.name)||"Section")+"”?",text:n===1?"Its video stays in the playlist under No section.":n?"Its "+n+" videos stay in the playlist under No section.":"It's empty.",opts:[["del","Delete section"],["no","Keep it"]]}).then(v=>{if(v!=="del")return;
      t.secs=(t.secs||[]).filter(q=>q.id!==sid);(t.att||[]).forEach(m=>{if(m.sec===sid)delete m.sec});if(t.secN)delete t.secN[sid];t.secGone=(t.secGone||[]).concat([sid]);save();render()})},true);
  document.addEventListener("change",e=>{const el=e.target;if(el.matches&&el.matches("[data-attsec]")){const [tid,aid]=el.dataset.attsec.split(":"),t=T(tid),m=t&&(t.att||[]).find(x=>x.id===aid);if(!m)return;let v=el.value;if(v==="__new"){v=addSec(t,true).id}if(v)m.sec=v;else delete m.sec;save();render();return}
    if(el.matches&&el.matches("[data-secname]")){const [tid,sid]=el.dataset.secname.split(":"),t=T(tid),x=t&&(t.secs||[]).find(q=>q.id===sid);if(!x)return;x.name=el.value.trim()||"Section";window.secRen=null;save();render()}},true);
  document.addEventListener("keydown",e=>{if(e.target.matches&&e.target.matches("[data-secname]")){if(e.key==="Enter"){e.preventDefault();const i=e.target;i.blur();setTimeout(()=>{if(window.secRen){window.secRen=null;render()}},0)}else if(e.key==="Escape"){e.preventDefault();window.secRen=null;render()}}},true);
})();

/* v1241: View 1 — close / reopen the playlist beside the player */
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-plhide]");if(!b)return;e.preventDefault();e.stopPropagation();const off=b.dataset.plhide==="1";data.prefs=Object.assign({},data.prefs,{plHide:off});document.querySelectorAll(".tk2-thr .att-theater").forEach(x=>x.classList.toggle("pl-off",off));document.querySelectorAll(".att-pl-grip").forEach(g=>{g.dataset.plhide=off?"0":"1";const t=off?"Show playlist":"Hide playlist";g.title=t;g.setAttribute("aria-label",t)});/* v1267: slide in place, no redraw */setTimeout(()=>{try{save()}catch(_){}},420)},true);

/* v1243: no lost edits — section names and plan hours save as you type, and if anything redraws the screen while a box is still being edited (a tap on another button, a sync), that box is saved first */
(function(){let secT=null;
  document.addEventListener("input",e=>{const el=e.target;if(!el.matches)return;
    if(el.matches("[data-secname]")){const [tid,sid]=el.dataset.secname.split(":"),t=findTaskAny(tid),x=t&&(t.secs||[]).find(q=>q.id===sid);if(!x)return;x.name=el.value.trim()||"Section";el.__lastFlushed=el.value;clearTimeout(secT);secT=setTimeout(save,500);return}
    if(el.matches("[data-tkgoal]")){const t=findTaskAny(el.dataset.tkgoal),h=parseFloat(el.value);if(t&&h>0){t.planH=Math.round(h*2)/2;clearTimeout(secT);secT=setTimeout(save,500)}}},true);
  let flushing=false;const _render=render;
  render=function(){try{const a=document.activeElement,v=document.getElementById("view");
      if(!flushing&&a&&v&&v.contains(a)&&(a.tagName==="TEXTAREA"||(a.tagName==="INPUT"&&!/^(checkbox|radio|range|file|button|submit)$/.test(a.type)))&&a.value!==a.__lastFlushed&&a.value!==a.defaultValue){
        flushing=true;a.__lastFlushed=a.value;try{a.dispatchEvent(new Event("input",{bubbles:true}));a.dispatchEvent(new Event("change",{bubbles:true}))}finally{flushing=false}}}catch(_){}
    return _render.apply(this,arguments)};
  window.render=render;
  addEventListener("pagehide",()=>{try{const a=document.activeElement;if(a&&a.blur)a.blur()}catch(_){}});
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"){try{const a=document.activeElement;if(a&&(a.tagName==="INPUT"||a.tagName==="TEXTAREA"))a.dispatchEvent(new Event("change",{bubbles:true}))}catch(_){}}});
})();

/* v1246: ⋯ menu open/close */
/* v1270: every ⋮ menu opens in a layer above everything, right under its ⋮ (right edges lined up), flipping up if there's no room below — never cut off or hidden behind the media */
const fmClose=()=>{const f=document.querySelector("body>.fmenu");if(f){f.classList.add("out");setTimeout(()=>f.remove(),150)}document.querySelectorAll("[data-tk2more][aria-expanded=true]").forEach(x=>x.setAttribute("aria-expanded","false"));document.querySelectorAll(".tk2-more.open").forEach(m=>m.classList.remove("open"))};
document.addEventListener("click",e=>{const inMenu=e.target.closest&&e.target.closest("body>.fmenu");const b=e.target.closest&&e.target.closest("[data-tk2more]");
  if(inMenu){if(e.target.closest("button"))setTimeout(fmClose,0);return}
  const was=b&&b.getAttribute("aria-expanded")==="true";fmClose();if(!b||was){return}e.preventDefault();e.stopPropagation();
  const src=b.parentElement.querySelector(".tk2-menu");if(!src)return;const f=document.createElement("div");f.className="fmenu tk2-menu";f.setAttribute("role","menu");f.innerHTML=src.innerHTML;document.body.appendChild(f);
  b.setAttribute("aria-expanded","true");b.parentElement.classList.add("open");
  const r=b.getBoundingClientRect(),w=f.offsetWidth,h=f.offsetHeight;let top=r.bottom+6;if(top+h>innerHeight-8)top=Math.max(8,r.top-h-6);f.style.top=top+"px";f.style.left=Math.max(8,Math.min(innerWidth-w-8,r.right-w))+"px";f.style.transformOrigin=(top<r.top?"bottom":"top")+" right"},true);
addEventListener("scroll",e=>{if(document.querySelector("body>.fmenu")&&!(e.target.closest&&e.target.closest(".fmenu")))fmClose()},true);addEventListener("resize",fmClose);

addEventListener("keydown",e=>{if(e.key==="Escape")fmClose()});

/* v1251: notes feed actions */
(function(){const T=id=>findTaskAny(id),done=t=>{delete t.note;save();render()};
  const grow=el=>{el.style.height="auto";el.style.height=Math.min(el.scrollHeight,260)+"px"};
  const bold=el=>{el.focus();document.execCommand("bold");el.dispatchEvent(new Event("input",{bubbles:true}))};
  document.addEventListener("input",e=>{const el=e.target;if(!el.matches)return;if(el.matches("[data-tnin]")){tnDraft[el.dataset.tnin]=el.innerHTML;const c=el.closest(".tn-comp");c&&c.classList.add("on");const p=c&&c.querySelector(".tn-post");p&&(p.disabled=!el.innerText.trim())}},true);
  document.addEventListener("pointerdown",e=>{if(e.target.closest&&e.target.closest("[data-tnbold],[data-tnfmt],[data-tnfmtt]"))e.preventDefault()},true);
  window.tnFmtOpen=false;document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-tnfmtt]");if(!b)return;e.preventDefault();e.stopPropagation();window.tnFmtOpen=!window.tnFmtOpen;document.querySelectorAll("[data-tnfmtt]").forEach(x=>{x.classList.toggle("on",window.tnFmtOpen);x.setAttribute("aria-expanded",String(window.tnFmtOpen))});document.querySelectorAll(".tn-fmt").forEach(x=>x.classList.toggle("open",window.tnFmtOpen))},true);
  window.tnSync=el=>{const c=el&&el.closest(".tn-cw");if(!c)return;c.querySelectorAll("[data-tnfmt]").forEach(b=>{const k=b.dataset.tnfmt;if(k==="removeFormat")return;let on=false;try{on=document.queryCommandState(k)}catch(_){}b.classList.toggle("on",on)})};
  document.addEventListener("selectionchange",()=>{const a=document.activeElement;if(a&&a.matches&&a.matches(".tn-in"))tnSync(a)});
  document.addEventListener("focusin",e=>{const el=e.target;if(el.matches&&el.matches("[data-tnin]")){el.closest(".tn-comp").classList.add("on")}},true);
  document.addEventListener("keydown",e=>{const el=e.target;if(!el.matches||!el.matches(".tn-in"))return;
    if((e.metaKey||e.ctrlKey)&&e.key==="Enter"){e.preventDefault();const c=el.closest(".tn-cw"),p=c&&c.querySelector(".tn-post");p&&!p.disabled&&p.click()}},true);
  document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-tnfmt],[data-tnbold],[data-tnpost],[data-tncancel],[data-tned],[data-tndel],[data-tnsave],[data-tnedx]");if(!b)return;e.preventDefault();e.stopPropagation();const d=b.dataset;
    if(d.tnfmt){const el=b.closest(".tn-cw").querySelector(".tn-in");el.focus();if(!el.innerHTML.trim()&&/List/.test(d.tnfmt))el.innerHTML="<br>";document.execCommand(d.tnfmt);el.dispatchEvent(new Event("input",{bubbles:true}));tnSync(el);return}
    if(d.tnbold!=null){const el=b.closest(".tn-cw").querySelector(".tn-in");bold(el);return}
    if(d.tnpost){const t=T(d.tnpost),el=document.querySelector(`[data-tnin="${d.tnpost}"]`),h=tnClean(el?el.innerHTML:(tnDraft[d.tnpost]||"")),v=tnPlain(h).trim();if(!t||!v)return;tnList(t).push({id:uid(),text:v,html:h,at:Date.now()});delete tnDraft[d.tnpost];done(t);return}
    if(d.tncancel){delete tnDraft[d.tncancel];render();return}
    if(d.tnedx!=null){tnEdit.v=null;render();return}
    const [tid,nid]=(d.tned||d.tndel||d.tnsave).split(":"),t=T(tid);if(!t)return;const N=tnList(t),n=N.find(x=>x.id===nid);if(!n)return;
    if(d.tned){tnEdit.v=tid+":"+nid;render();setTimeout(()=>{const el=document.querySelector(`[data-tnedin="${tid}:${nid}"]`);if(el){el.focus();const r=document.createRange();r.selectNodeContents(el);r.collapse(false);const s=getSelection();s.removeAllRanges();s.addRange(r)}},40);return}
    if(d.tnsave){const el=document.querySelector(`[data-tnedin="${tid}:${nid}"]`),h=el?tnClean(el.innerHTML):"",v=tnPlain(h).trim();if(!v)return;if(h!==(n.html||tnFmt(n.text))){n.text=v;n.html=h;n.ed=Date.now()}tnEdit.v=null;done(t);return}
    if(d.tndel){t.notes=N.filter(x=>x.id!==nid);done(t);toast("Note deleted")}},true);
})();

/* v1254: lift the YouTube link box into a centered window */
(function(){const lift=()=>{const v=document.getElementById("view");if(!v)return;const f=v.querySelector(".tk2-thr-hb .att-link-in"),w=document.querySelector("body>.ytwin");
    if(!f){w&&w.remove();return}
    if(w&&w.__src===f.dataset.attlinkform+"|"+f.querySelector("input").placeholder)return;w&&w.remove();
    const o=document.createElement("div");o.className="ytwin";o.__src=f.dataset.attlinkform+"|"+f.querySelector("input").placeholder;const c=f.cloneNode(true);c.classList.remove("att-link-in");
    o.innerHTML=`<div class="ytbox"><b>${/replace/i.test(c.querySelector("input").placeholder)?"Replace with a YouTube link":"Add a YouTube link"}</b></div>`;o.firstChild.appendChild(c);document.body.appendChild(o);
    o.addEventListener("click",e=>{if(e.target===o){attLinkFor=null;render()}});setTimeout(()=>{const i=c.querySelector("input");i&&i.focus()},30)};
  const go=()=>{const v=document.getElementById("view");if(!v)return setTimeout(go,200);new MutationObserver(lift).observe(v,{childList:true,subtree:true});lift()};go();
  addEventListener("keydown",e=>{if(e.key==="Escape"&&document.querySelector("body>.ytwin")){attLinkFor=null;render()}})})();

/* v1265: drag a video in the playlist onto a section (or between videos) to move it there */
(function(){let d=null;const TH=8;
  const rowOf=el=>el&&el.closest&&el.closest(".att-strip .att-t");
  const secAt=el=>{if(!el)return null;const z=el.closest("[data-secdrop]");if(z)return z.dataset.secdrop;const h=el.closest(".att-sec-h");if(h)return h.dataset.secid||"";const g=el.closest(".att-sgrp");if(g){const hh=g.querySelector(".att-sec-h");return hh?(hh.dataset.secid||""):null}
    const r=rowOf(el);if(r){let p=r.previousElementSibling;while(p&&!p.classList.contains("att-sec-h"))p=p.previousElementSibling;return p?(p.dataset.secid||""):""}return null};
  const ids=r=>{const b=r&&r.querySelector("[data-attsel]");return b?b.dataset.attsel.split(":"):null};
  document.addEventListener("pointerdown",e=>{const r=rowOf(e.target);if(!r||e.button>0||e.target.closest(".att-x,.tk2-more"))return;const k=ids(r);if(!k)return;const t=findTaskAny(k[0]);if(!t||!(t.secs||[]).length)return;
    d={r,k,x:e.clientX,y:e.clientY,on:false,id:e.pointerId,touch:e.pointerType!=="mouse",timer:null};if(d.touch)d.timer=setTimeout(()=>{if(d&&!d.on)start()},320)},true);
  const start=()=>{d.on=true;try{navigator.vibrate&&navigator.vibrate(10)}catch(_){}const g=d.r.cloneNode(true),b=d.r.getBoundingClientRect();g.className+=" att-ghost";g.style.width=b.width+"px";g.style.height=b.height+"px";document.body.appendChild(g);d.g=g;d.ox=d.x-b.left;d.oy=d.y-b.top;d.r.classList.add("att-dragsrc");document.body.classList.add("att-dragging");mv(d.x,d.y)};
  const mv=(x,y)=>{d.g.style.transform=`translate(${x-d.ox}px,${y-d.oy}px)`;d.g.style.visibility="hidden";const el=document.elementFromPoint(x,y);d.g.style.visibility="";document.querySelectorAll(".att-drop-on,.att-drop-before").forEach(q=>q.classList.remove("att-drop-on","att-drop-before"));
    const sid=secAt(el);d.sid=sid;d.before=null;if(sid==null)return;const r=rowOf(el);if(r&&r!==d.r){r.classList.add("att-drop-before");d.before=ids(r)[1]}else{const tgt=el.closest("[data-secdrop],.att-sgrp,.att-sec-h");tgt&&tgt.classList.add("att-drop-on")}
    const sc=el&&el.closest(".att-strip");if(sc){const R=sc.getBoundingClientRect();if(y<R.top+40)sc.scrollTop-=12;else if(y>R.bottom-40)sc.scrollTop+=12;if(x<R.left+40)sc.scrollLeft-=12;else if(x>R.right-40)sc.scrollLeft+=12}};
  document.addEventListener("pointermove",e=>{if(!d||e.pointerId!==d.id)return;const far=Math.hypot(e.clientX-d.x,e.clientY-d.y)>TH;
    if(!d.on){if(d.touch){if(far){clearTimeout(d.timer);d=null}return}if(!far)return;start()}e.preventDefault();mv(e.clientX,e.clientY)},{capture:true,passive:false});
  document.addEventListener("touchmove",e=>{if(d&&d.on)e.preventDefault()},{passive:false,capture:true});
  const end=e=>{if(!d)return;clearTimeout(d.timer);const D=d;d=null;if(!D.on)return;e&&e.preventDefault&&e.preventDefault();D.g.remove();D.r.classList.remove("att-dragsrc");document.body.classList.remove("att-dragging");document.querySelectorAll(".att-drop-on,.att-drop-before").forEach(q=>q.classList.remove("att-drop-on","att-drop-before"));
    const block=ev=>{ev.stopPropagation();ev.preventDefault()};addEventListener("click",block,{capture:true,once:true});setTimeout(()=>removeEventListener("click",block,{capture:true}),300);
    if(D.sid==null)return;const t=findTaskAny(D.k[0]),A=t&&t.att||[],a=A.find(x=>x.id===D.k[1]);if(!a)return;if(D.sid)a.sec=D.sid;else delete a.sec;
    if(D.before){const i=A.indexOf(a);A.splice(i,1);const j=A.findIndex(x=>x.id===D.before);A.splice(j<0?A.length:j,0,a)}save();render()};
  document.addEventListener("pointerup",end,true);document.addEventListener("pointercancel",()=>{if(d){clearTimeout(d.timer);if(d.on)end();else d=null}},true);
})();

/* v1269: playlist item ⋮ — Edit name (typed in place), Duplicate, Delete */
window.attRen=null;
(function(){const done=(i)=>{const [tid,aid]=i.dataset.attrenin.split(":"),t=findTaskAny(tid),a=t&&(t.att||[]).find(x=>x.id===aid);window.attRen=null;if(a){const v=i.value.trim();if(v)a.name=v;try{save()}catch(_){}}render()};
  document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-attren],[data-attdup]");if(!b)return;e.preventDefault();e.stopPropagation();document.querySelectorAll(".tk2-more.open").forEach(m=>m.classList.remove("open"));
    if(b.dataset.attren){window.attRen=b.dataset.attren;render();setTimeout(()=>{const i=document.querySelector(`[data-attrenin="${b.dataset.attren}"]`);if(i){i.focus();i.select()}},40);return}
    const [tid,aid]=b.dataset.attdup.split(":"),t=findTaskAny(tid),A=t&&t.att||[],a=A.find(x=>x.id===aid);if(!a)return;
    (async()=>{const n=Object.assign(JSON.parse(JSON.stringify(a)),{id:uid(),at:Date.now(),src:a.src||a.id});delete n.path;if(a.name)n.name=a.name.replace(/(\.[a-z0-9]+)?$/i,m=>" (copy)"+m);
      if(a.kind!=="yt"){const bl=await MDB.get(a.id);if(bl){await MDB.put(n.id,bl);try{attURLs.set(n.id,URL.createObjectURL(bl))}catch(_){}if(typeof sbOn==="function"&&sbOn()){const ext=(a.path||"").split(".").pop()||(a.kind==="vid"?"mp4":"jpg"),pth=sbUser.id+"/att/"+n.id+"."+ext;sb.storage.from("models").upload(pth,bl,{upsert:true,contentType:bl.type||"application/octet-stream"}).then(({error})=>{if(!error)attSetPath(n.id,pth)}).catch(()=>{})}}else if(a.path)n.path=a.path;else{toast("This file isn't on this device, so it can't be copied here");return}}
      const live=findTaskAny(tid),L=live&&live.att||[];const j=L.findIndex(x=>x.id===aid);L.splice(j<0?L.length:j+1,0,n);try{save()}catch(_){}render();toast("Duplicated")})()},true);
  document.addEventListener("keydown",e=>{const i=e.target;if(i.matches&&i.matches("[data-attrenin]")&&(e.key==="Enter"||e.key==="Escape")){e.preventDefault();i.__d=1;done(i)}},true);
  document.addEventListener("focusout",e=>{const i=e.target;if(i.matches&&i.matches("[data-attrenin]")&&!i.__d&&i.isConnected){i.__d=1;setTimeout(()=>done(i),0)}},true);
  document.addEventListener("pointerdown",e=>{if(e.target.closest&&e.target.closest("[data-attrenin]"))e.stopPropagation()},true);
  /* v1394: double tap / double click a video's name to rename it (keyboard comes up on a device) */
  let L={k:"",t:0};document.addEventListener("click",e=>{const l=e.target.closest&&e.target.closest(".att-strip .att-lbl[data-attsel]");if(!l||l.closest("#attViewer"))return;const k=l.dataset.attsel,n=Date.now();if(L.k===k&&n-L.t<450){L={k:"",t:0};e.preventDefault();e.stopImmediatePropagation();window.attRen=k;render();const f=()=>{const i=document.querySelector(`[data-attrenin="${k}"]`);if(i){i.focus();i.select&&i.select();return 1}};if(!f())setTimeout(f,40);return}L={k,t:n}},true);
})();

/* v1271: a trimmed video stays trimmed everywhere — the big player, compare and full screen all keep playback between its trim points (read live, so a trim made a moment ago counts right away) */
(function(){const live=id=>attLiveAny(id);
  const guard=e=>{const v=e.target;if(!v||v.tagName!=="VIDEO"||!v.dataset||!v.dataset.attid)return;if(v.closest&&v.closest(".trimming"))return;const a=live(v.dataset.attid);if(!a||(a.t0==null&&a.t1==null))return;
    const s=a.t0||0,en=a.t1!=null?a.t1:v.duration||Infinity;if(!isFinite(v.currentTime))return;
    if(v.currentTime<s-0.05){try{v.currentTime=s}catch(_){}}else if(v.currentTime>=en-0.03){if(e.type==="seeking"){try{v.currentTime=Math.max(s,en-0.05)}catch(_){}}else{try{v.currentTime=s}catch(_){}}}};
  ["timeupdate","seeking","play","loadedmetadata"].forEach(n=>document.addEventListener(n,guard,true));
})();

