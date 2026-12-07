/* tab bar: hold a tab ~0.45s, then drag it left/right (or up/down in the iPad sidebar) to put the tabs in any order; the order is remembered */
(()=>{const K="aot-navord";const A=()=>document.querySelector("aside");
  /* only Nutrition, Passions and Budget move; Dashboard stays first, Settings stays last (was: every tab could move) */
  const MOV=["fuel","pass","habit","budget","rem"];/* v1570: Habits *//* v1452: Reminders moves too (was ["fuel","pass","budget"]) */
  const tabs=()=>[...A().querySelectorAll(":scope>.navbtn")].filter(b=>MOV.includes(b.dataset.tab));
  const fixEnds=()=>{A().querySelectorAll(":scope>.navbtn").forEach(b=>{if(!MOV.includes(b.dataset.tab))b.style.order=b.dataset.tab==="dash"?0:b.dataset.tab==="set"?90:50})};
  const apply=o=>{fixEnds();const L=o.filter(t=>MOV.includes(t));MOV.forEach(t=>{if(!L.includes(t))L.push(t)});tabs().forEach(b=>{b.style.order=10+L.indexOf(b.dataset.tab)})};
  const cur=()=>tabs().filter(b=>b.offsetParent).sort((a,z)=>(+a.style.order||0)-(+z.style.order||0)||0);
  let saved=null;try{saved=JSON.parse(localStorage.getItem(K)||"null")}catch(_){}
  const init=()=>{if(!A())return;apply(Array.isArray(saved)?saved:MOV);
    const nb=()=>{try{const c=getComputedStyle(A());document.documentElement.style.setProperty("--navbg",c.backgroundImage&&c.backgroundImage!=="none"?c.backgroundImage+","+(c.backgroundColor||"transparent"):c.backgroundColor)}catch(_){}};nb();setTimeout(nb,1500)};
  let hold=0,drag=null,sx=0,sy=0,moved=false,justDragged=false;
  const vert=()=>{const L=cur();if(L.length<2)return false;const r0=L[0].getBoundingClientRect(),r1=L[1].getBoundingClientRect();return Math.abs(r1.left-r0.left)<Math.abs(r1.top-r0.top)};/* laid out top-to-bottom (iPad sidebar) or side by side (tab bar) */
  document.addEventListener("pointerdown",e=>{const b=e.target.closest&&e.target.closest("aside>.navbtn");if(!b||!MOV.includes(b.dataset.tab))return;sx=e.clientX;sy=e.clientY;moved=false;clearTimeout(hold);
    hold=setTimeout(()=>{const v=vert(),a=A(),ar=a.getBoundingClientRect(),k=(v?ar.height/(a.offsetHeight||1):ar.width/(a.offsetWidth||1))||1;const lp=v?(sy-ar.top)/k+a.scrollTop:(sx-ar.left)/k+a.scrollLeft;drag={b,id:e.pointerId,v,k,grab:lp-(v?b.offsetTop:b.offsetLeft)};b.style.transition="none";b.classList.add("nav-drag");a.classList.add("nav-dragging");try{navigator.vibrate&&navigator.vibrate(12)}catch(_){}},450)},true);
  document.addEventListener("pointermove",e=>{if(!drag){if(hold&&Math.hypot(e.clientX-sx,e.clientY-sy)>8){clearTimeout(hold);hold=0}return}
    /* smooth: the tab slides with the finger along the bar (not lifted); the others glide out of its way */
    e.preventDefault();moved=true;const v=drag.v,a=A(),ar=a.getBoundingClientRect(),lp=v?(e.clientY-ar.top)/drag.k+a.scrollTop:(e.clientX-ar.left)/drag.k+a.scrollLeft,pos=x=>v?x.offsetTop:x.offsetLeft,sz=x=>v?x.offsetHeight:x.offsetWidth;
    const L=cur(),others=L.filter(x=>x!==drag.b),c=lp-drag.grab+sz(drag.b)/2;
    let idx=others.findIndex(x=>c<pos(x)+sz(x)/2);if(idx<0)idx=others.length;
    const want=[...others];want.splice(idx,0,drag.b);
    if(want.some((x,i)=>x!==L[i])){const before=new Map(others.map(x=>[x,pos(x)]));want.forEach((x,i)=>x.style.order=10+i);
      others.forEach(x=>{const d=before.get(x)-pos(x);if(!d)return;x.style.transition="none";x.style.transform=v?`translateY(${d}px)`:`translateX(${d}px)`;void x.offsetWidth;x.style.transition="transform .22s cubic-bezier(.2,.8,.3,1)";x.style.transform=""})}
    const off=lp-drag.grab-pos(drag.b);drag.b.style.transform=v?`translateY(${off}px)`:`translateX(${off}px)`},{capture:true,passive:false});
  document.addEventListener("touchmove",e=>{if(drag)e.preventDefault()},{capture:true,passive:false});
  const end=()=>{clearTimeout(hold);hold=0;if(!drag)return;const db=drag.b;db.style.transition="transform .2s cubic-bezier(.2,.8,.3,1)";db.style.transform="";setTimeout(()=>{db.style.transition="";db.classList.remove("nav-drag")},220);A().classList.remove("nav-dragging");
    const o=cur().map(x=>x.dataset.tab);try{localStorage.setItem(K,JSON.stringify(o))}catch(_){}try{if(typeof tab!=="undefined"&&tab==="dash"&&typeof render==="function")render()}catch(_){}/* Overview follows the new tab order */
    justDragged=true;setTimeout(()=>justDragged=false,350);drag=null};
  document.addEventListener("pointerup",end,true);document.addEventListener("pointercancel",end,true);
  document.addEventListener("click",e=>{if(justDragged&&e.target.closest&&e.target.closest("aside")){e.stopPropagation();e.preventDefault()}},true);
  document.addEventListener("contextmenu",e=>{if(e.target.closest&&e.target.closest("aside>.navbtn"))e.preventDefault()},true);
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init()})();
