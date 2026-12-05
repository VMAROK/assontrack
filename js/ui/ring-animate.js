/* rings grow/shrink smoothly: every arc tagged data-ak animates from where it was on the last render (fast, like the water ring) */
/* v1483: one watcher for every donut. It never knows WHY a donut changed (checklist, challenge, timer, delete…), only that it did.
   Group options:  data-akz  = sweep up from 0 the first time the group appears (and again after it leaves the screen and comes back)
                   data-akd  = duration in ms (default 350)
   Arc options:    data-ak="group:key" on a circle drawn with stroke-dasharray (as before)
                   data-ak + data-akv="0..1" on a PATH arc drawn clockwise to its value (grows by revealing, shrinks with a fading copy of the old arc)
                   data-akn="group:key" on the number in the middle: counts from the old number to the new one */
(()=>{const P=new Map(),G=new Set(),px=v=>String(v||"0").trim().split(/[\s,]+/).map(x=>(parseFloat(x)||0)+"px").join(" "),EZ="cubic-bezier(.25,.8,.3,1)";
  const num=s=>{const m=String(s).match(/-?\d+(\.\d+)?/);return m?parseFloat(m[0]):null};
  const count=(el,a,b,ms)=>{const txt=el.textContent,t0=performance.now();if(!window.requestAnimationFrame)return;const step=t=>{if(!el.isConnected)return;const q=Math.min(1,(t-t0)/ms),e=1-Math.pow(1-q,3);el.textContent=q<1?txt.replace(/-?\d+(\.\d+)?/,String(Math.round(a+(b-a)*e))):txt;if(q<1)requestAnimationFrame(step)};el.textContent=txt.replace(/-?\d+(\.\d+)?/,String(Math.round(a)));requestAnimationFrame(step)};
  const run=root=>{if(!root.querySelectorAll)return;const gs=[...(root.matches&&root.matches("[data-akg]")?[root]:[]),...root.querySelectorAll("[data-akg]")];
    gs.forEach(g=>{const gk=g.dataset.akg,zero=G.has(gk)||g.hasAttribute("data-akz"),had=G.has(gk),seen=new Set(),D=+g.dataset.akd||350;G.add(gk);g.querySelectorAll("[data-ak]").forEach(el=>seen.add(el.dataset.ak));g.querySelectorAll("[data-akn]").forEach(el=>seen.add(el.dataset.akn));
      g.querySelectorAll("[data-akw],[data-akf]").forEach(el=>{const w=el.dataset.akw,k=w||el.dataset.akf;seen.add(k);const v=w?el.style.width:el.style.flexGrow,p=P.get(k)||(had?{v:w?"0%":"0"}:null);P.set(k,{v});if(!p||p.v==null||p.v===v||!el.animate)return;try{el.animate(w?[{width:p.v},{width:v}]:[{flexGrow:p.v},{flexGrow:v}],{duration:D,easing:EZ})}catch(_){}});
      for(const k of [...P.keys()])if(k.startsWith(gk+":")&&!seen.has(k))P.delete(k);
      g.querySelectorAll("[data-ak]").forEach(el=>{const k=el.dataset.ak;
        if(el.hasAttribute("data-akv")){/* path arc: no dasharray of its own */const v=Math.max(0,Math.min(1,+el.dataset.akv||0)),h=el.outerHTML,p=P.get(k)||(zero?{v:0}:null);P.set(k,{v,h});if(!p||p.v===v||!el.animate||!el.getTotalLength)return;
          try{if(v>p.v){const L=el.getTotalLength();el.animate([{strokeDasharray:`${(L*p.v/v).toFixed(2)}px ${(L+2).toFixed(2)}px`},{strokeDasharray:`${L.toFixed(2)}px ${(L+2).toFixed(2)}px`}],{duration:D,easing:EZ})}
            else if(p.h){el.insertAdjacentHTML("afterend",p.h);const o=el.nextElementSibling;if(!o)return;o.removeAttribute("data-ak");const L=o.getTotalLength();const a=o.animate([{strokeDasharray:`${L.toFixed(2)}px ${(L+2).toFixed(2)}px`,opacity:1},{strokeDasharray:`${(L*v/p.v).toFixed(2)}px ${(L+2).toFixed(2)}px`,opacity:.15}],{duration:D,easing:EZ,fill:"forwards"});a.onfinish=a.oncancel=()=>o.remove()}}catch(_){}return}
        const da=el.getAttribute("stroke-dasharray")||"0",of=el.getAttribute("stroke-dashoffset")||"0",tot=(da.split(/[\s,]+/)[1]||"0"),p=P.get(k)||(zero?{da:"0 "+tot,of}:null);P.set(k,{da,of});
        if(!p||(p.da===da&&p.of===of)||!el.animate)return;try{el.animate([{strokeDasharray:px(p.da),strokeDashoffset:px(p.of)},{strokeDasharray:px(da),strokeDashoffset:px(of)}],{duration:D,easing:EZ})}catch(_){}});
      g.querySelectorAll("[data-akn]").forEach(el=>{const k=el.dataset.akn,v=num(el.textContent),p=P.get(k)||(zero&&v!=null?{n:0}:null);P.set(k,{n:v});if(!p||p.n==null||v==null||p.n===v)return;count(el,p.n,v,D)})})};
  /* a data-akz group that left the screen (tab or passion switched) is forgotten, so it sweeps up again when it comes back */
  const gone=ns=>{ns.forEach(n=>{if(n.nodeType!==1||!n.querySelectorAll)return;[...(n.matches("[data-akz]")?[n]:[]),...n.querySelectorAll("[data-akz]")].forEach(g=>{const gk=g.dataset.akg;if(!gk)return;let on=false;try{on=!!document.querySelector(`[data-akg="${CSS.escape(gk)}"]`)}catch(_){}if(on)return;G.delete(gk);for(const k of [...P.keys()])if(k.startsWith(gk+":"))P.delete(k)})})};
  new MutationObserver(ms=>{for(const m of ms)gone(m.removedNodes);for(const m of ms)m.addedNodes.forEach(n=>{if(n.nodeType===1)run(n)})}).observe(document.documentElement,{childList:true,subtree:true})})();
