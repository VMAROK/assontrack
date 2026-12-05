/* Light template: the app's colours were written for dark screens (thousands of hand-picked whites, greys and near-blacks).
   Instead of patching each one, this re-maps neutral colours on the fly while Light is on: dark neutral surfaces turn light,
   light neutral text / lines turn dark, colours keep their hue but are deepened until they read on white. Turning Light off puts every original value back. */
(()=>{const ON=()=>document.documentElement.classList.contains("tpl-light");
  const touched=new Set(),PSC=new Map();let busy=false;
  const parse=c=>{if(!c||c==="transparent")return null;let m=c.match(/[\d.]+/g);if(!m||m.length<3)return null;let [r,g,b,a]=m.map(Number);if(a===undefined)a=1;if(/^color\(/.test(c)){r*=255;g*=255;b*=255}return {r,g,b,a}};
  const hsl=({r,g,b})=>{r/=255;g/=255;b/=255;const M=Math.max(r,g,b),m=Math.min(r,g,b),l=(M+m)/2,d=M-m;let h=0,s=0;if(d){s=l>.5?d/(2-M-m):d/(M+m);h=M===r?((g-b)/d+(g<b?6:0)):M===g?(b-r)/d+2:(r-g)/d+4;h*=60}return {h,s,l}};
  const rgbOf=(h,s,l)=>{const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,9-k(n),1));return [f(0),f(8),f(4)].map(x=>Math.round(x*255))};
  const str=(r,g,b,a)=>a>=.999?`rgb(${r},${g},${b})`:`rgba(${r},${g},${b},${+a.toFixed(3)})`;
  const lum=({r,g,b})=>(0.2126*r+0.7152*g+0.0722*b)/255;
  /* surfaces */
  function mapBg(c){const p=parse(c);if(!p||p.a<.01)return null;const H=hsl(p);
    if(p.a<.6){ /* overlays: white wash on dark = grey wash on light; black wash stays but softer */
      if(H.l>.6&&H.s<.25)return str(124,100,220,Math.min(.07,p.a*.7));   /* lavender look: white wash on dark = faint lavender tint */
      if(H.l<.2&&H.s<.4)return str(255,255,255,Math.min(.55,.3+p.a*.4));   /* black wash (inner cards, day cells, headers) = white frosted card */
      if(H.s>=.25&&H.l<.45)return str(...rgbOf(H.h,Math.min(1,H.s+.1),Math.min(.92,1-H.l*.35)),Math.min(1,p.a+.2)); /* dark tinted glass → pale tint */
      return null}
    if(H.l<.32&&H.s<.45){const L=Math.min(.975,1-H.l*.6);return str(...rgbOf(248,.32,L),Math.min(p.a,.72))}  /* near-black / charcoal / navy → soft lavender-white, a little see-through so the glass shows */
    if(H.l<.32&&H.s>=.45){return str(...rgbOf(H.h,Math.min(1,H.s),Math.max(.88,1-H.l*.4)),p.a)} /* deep tinted surface → pale tint */
    return null}
  function mapGrad(v){if(!v||v==="none"||!/gradient/.test(v))return null;let ch=false;const o=v.replace(/(rgba?\([^)]*\)|color\(srgb[^)]*\))/g,m=>{const n=mapBg(m);if(n){ch=true;return n}return m});return ch?o:null}
  /* text & lines on a light surface */
  function mapFg(c,bgL,line){const p=parse(c);if(!p||p.a<.02)return null;const H=hsl(p),L=lum(p);
    if(bgL<.55)return null;   /* still on something dark (an accent button, a photo): leave it */
    if(H.s<.28||H.l>.86){ if(L<.45)return null; const t=line?Math.min(.16,p.a*.9):p.a; const nl=line?.4:Math.max(.1,Math.min(.48,(1-H.l)*.9)); return str(...rgbOf(248,line?.25:.12,nl),line?t:Math.max(.6,t))}
    if(line)return null;
    if(H.l>.45){const nl=Math.max(.3,Math.min(.42,H.l-.25));return str(...rgbOf(H.h,Math.min(1,H.s*1.05),nl),Math.max(.75,p.a))}   /* bright accents (neon green, pink…) → deeper shade of the same colour */
    return null}
  const save=(el,prop)=>{const st=el.style;el.__lt=el.__lt||{};if(!(prop in el.__lt))el.__lt[prop]=[st.getPropertyValue(prop),st.getPropertyPriority(prop)];touched.add(el)};
  const setP=(el,prop,v)=>{if((prop==="background-image"||prop==="background-color")&&el.matches&&el.matches("aside,header.topbar"))return;/* lavender: the top bar and side nav keep their see-through glass */save(el,prop);el.style.setProperty(prop,v,"important");const L=el.style.getPropertyValue("--ltp");if(!(" "+L+" ").includes(" "+prop+" "))el.style.setProperty("--ltp",(L+" "+prop).trim())};
  function restore(el){const o=el.__lt;if(o){for(const k in o){const [v,pr]=o[k];if(v)el.style.setProperty(k,v,pr);else el.style.removeProperty(k)}el.__lt=null;touched.delete(el);el.style.removeProperty("--ltp");return}
    /* a copy of an element made while Light was on (some views reuse their old HTML) carries the light colours but not the originals: drop them */
    const L=el.style&&el.style.getPropertyValue("--ltp");if(L){L.trim().split(/\s+/).forEach(k=>el.style.removeProperty(k));el.style.removeProperty("--ltp")}}
  function bgLum(el,cache){for(let e=el;e&&e.nodeType===1;e=e.parentElement){if(cache.has(e))return cache.get(e);const cs=getComputedStyle(e),p=parse(cs.backgroundColor);
      if(p&&p.a>.55){const L=lum(p);cache.set(e,L);return L}
      if(cs.backgroundImage&&cs.backgroundImage!=="none"&&/gradient/.test(cs.backgroundImage)){const cols=cs.backgroundImage.match(/(rgba?\([^)]*\)|color\(srgb[^)]*\))/g)||[];const ps=cols.map(parse).filter(x=>x&&x.a>.55);if(ps.length){const L=ps.reduce((a,x)=>a+lum(x),0)/ps.length;cache.set(e,L);return L}}}
    return lum(parse(getComputedStyle(document.body).backgroundColor)||{r:238,g:241,b:245})}
  function pass(root){const els=[root,...root.querySelectorAll("*")].filter(e=>e.nodeType===1);
    els.forEach(restore);
    if(!ON()){PSC.clear();return}
    /* read everything first, then write once: interleaving would make the browser restyle the page after every single change */
/* v1480: .pl-ring.na,.pl-bar.na in SKS = Inactive passion bar+ring keep their own (panel) colour */
    const SKS="#aotSplash,.holo-wrap,.lk-sw,.tpl-pv,.wp-th,.spl-c,[data-wall],.cal-add,.pl-ring.na,.pl-bar.na,.navbtn[aria-selected=\"true\"],.ntop-k,.pl-img",W=[],bgL=new Map();
    const skipTag=/^(CANVAS|IMG|VIDEO|SCRIPT|STYLE|IFRAME|defs|filter|linearGradient|radialGradient|stop|feGaussianBlur|feOffset|feMerge|feMergeNode|feFlood|feComposite|clipPath|mask)$/;
    const baseL=lum(parse(getComputedStyle(document.body).backgroundColor)||{r:238,g:241,b:245});
    const R=els.map(el=>{if(skipTag.test(el.tagName))return null;const skip=!!el.closest(SKS);const cs=getComputedStyle(el);
      const o={el,skip,bg:cs.backgroundColor,bi:cs.backgroundImage,sh:cs.boxShadow,c:cs.color,tf:cs.webkitTextFillColor,bw:["top","right","bottom","left"].map(sd=>parseFloat(cs["border-"+sd+"-width"])>0?cs["border-"+sd+"-color"]:null),svg:el instanceof SVGElement,st:cs.stroke,fl:cs.fill,ps:[]};
      if(!skip&&!o.svg){const ck=el.tagName+"|"+(typeof el.className==="string"?el.className:"")+"|"+(el.getAttribute("aria-pressed")||"")+(el.getAttribute("aria-selected")||"");let pv=PSC.get(ck);
        if(!pv){pv=[];["before","after"].forEach(ps=>{const pc=getComputedStyle(el,"::"+ps);if(pc.content&&pc.content!=="none")pv.push([ps,pc.backgroundColor,pc.backgroundImage,/^["']./.test(pc.content)?pc.color:null])});PSC.set(ck,pv)}o.ps=pv}   /* pseudo-element colours are the same for the same classes: look each kind up once */
      return o});
    const lumOfBg=(bg,bi)=>{const p=parse(bg);if(p&&p.a>.55)return lum(p);if(bi&&bi!=="none"&&/gradient/.test(bi)){const ps=(bi.match(/(rgba?\([^)]*\)|color\(srgb[^)]*\))/g)||[]).map(parse).filter(x=>x&&x.a>.55);if(ps.length)return ps.reduce((a,x)=>a+lum(x),0)/ps.length}return null};
    const effL=el=>{for(let e=el;e&&e.nodeType===1;e=e.parentElement){if(bgL.has(e)){const v=bgL.get(e);if(v!=null)return v}}return baseL};
    R.forEach(o=>{if(!o)return;const el=o.el;let nb=null,ng=null;
      if(!o.skip&&!o.svg){nb=mapBg(o.bg);if(nb)W.push([el,"background-color",nb]);ng=mapGrad(o.bi);if(ng)W.push([el,"background-image",ng]);
        if(o.sh&&o.sh!=="none"&&/rgb|color\(/.test(o.sh)){let ch=false;const v=o.sh.split(/,(?![^(]*\))/).map(part=>{const ins=/inset/.test(part),big=(part.match(/(\d+(?:\.\d+)?)px/g)||[]).some(v=>parseFloat(v)>=200);return part.replace(/(rgba?\([^)]*\)|color\(srgb[^)]*\))/,m=>{const p=parse(m);if(!p)return m;const H=hsl(p);if(big){const n=mapBg(m);if(n){ch=true;return n}}   /* a 100vmax spread is a background fill, not a shadow: map it like a background so no gaps show */
            if(H.s<.35&&H.l<.3){ch=true;return ins?str(20,28,40,Math.min(.05,p.a*.25)):str(20,28,40,Math.min(.12,p.a*.3))}
            if(H.s<.25&&H.l>.6){ch=true;return str(20,28,40,Math.min(.1,p.a*.8))}return m})});if(ch)W.push([el,"box-shadow",v.join(",")])}
        o.ps.forEach(([ps,b,gi])=>{const b2=mapBg(b);if(b2)W.push([el,"--lt-"+ps+"-bg",b2]);const g2=mapGrad(gi);if(g2)W.push([el,"--lt-"+ps+"-gi",g2])})}
      bgL.set(el,lumOfBg(nb||o.bg,ng||o.bi))});
    R.forEach(o=>{if(!o||o.el.closest("#aotSplash,.tpl-pv,[data-wall]"))return;const el=o.el,bl=effL(el);
      const hasTxt=[...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())||/^(INPUT|TEXTAREA|SELECT|BUTTON|svg)$/.test(el.tagName);
      o.ps.forEach(([ps,,,pc])=>{if(pc){const f=mapFg(pc,bl);if(f)W.push([el,"--lt-"+ps+"-c",f])}});   /* words written by ::before / ::after (sheet titles…) */
      if(hasTxt&&!(o.skip&&o.el.closest(".bgpic"))){const f=mapFg(o.c,bl);if(f)W.push([el,"color",f]);if(o.tf&&o.tf!==o.c){const g=mapFg(o.tf,bl);if(g)W.push([el,"-webkit-text-fill-color",g])}}
      o.bw.forEach((c,k)=>{if(!c)return;const f=mapFg(c,bl,true);if(f)W.push([el,"border-"+["top","right","bottom","left"][k]+"-color",f])});
      if(o.svg&&!o.skip&&el.tagName!=="svg"&&el.tagName!=="g"){/* skipped areas (the calendar ＋ etc.) keep their icon colours */const st=o.st;if(st&&st!=="none"&&!/url\(/.test(st)){const p=parse(st);if(p){const H=hsl(p);if(H.s<.28&&H.l>.5)W.push([el,"stroke",str(20,28,40,Math.min(.12,p.a))]);else if(H.l<.15&&H.s<.3&&p.a>.3)W.push([el,"stroke",str(20,28,40,.12)])}}
        const fl=o.fl;if(fl&&fl!=="none"&&!/url\(/.test(fl)){const p=parse(fl);if(p){const H=hsl(p);if(H.s<.28&&H.l>.6&&p.a<.5)W.push([el,"fill",str(20,28,40,Math.min(.1,p.a))]);else if(el.tagName==="text"&&H.l>.6&&H.s<.3)W.push([el,"fill","#1b2230"])}}}});
    if(!W.length)return;const H=document.documentElement;H.setAttribute("data-ltnow","");   /* no fade from the dark colour to the light one */
    W.forEach(([el,k,v])=>setP(el,k,v));void document.body.offsetHeight;requestAnimationFrame(()=>H.removeAttribute("data-ltnow"))}
  let q=new Set(),raf=0;
  const flush=()=>{raf=0;if(busy)return;busy=true;try{const roots=[...q];q.clear();const top=roots.filter(r=>!roots.some(o=>o!==r&&o.contains(r)));top.forEach(r=>{if(r.isConnected)pass(r)})}finally{busy=false}};
  const mo=new MutationObserver(ms=>{if(busy)return;if(!ON()&&!touched.size)return;ms.forEach(m=>{const t=m.type==="childList"?m.target:m.target;if(t&&t.nodeType===1)q.add(t)});if(!raf){raf=1;queueMicrotask(flush)}});
  const start=()=>{mo.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:["class","aria-pressed","aria-selected","aria-expanded","hidden","open","data-on"]});
    new MutationObserver(()=>{PSC.clear();q.add(document.body);if(!raf){raf=1;queueMicrotask(flush)}}).observe(document.documentElement,{attributes:true,attributeFilter:["class"]});
    if(ON()){q.add(document.body);flush()}};
  if(document.body)start();else addEventListener("DOMContentLoaded",start)})();