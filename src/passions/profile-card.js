/* v1568: profile card — instead of the 3D avatar, the user can show a square background picture with their profile picture on it
   (circle, oval or square). Avatar stays the default; the choice is made in the figure's Customize (sliders) panel. */
const phOf=()=>Object.assign({bg:"",pic:"",shape:"circle"},(data.profile||{}).photo||{});
const figMode=()=>((data.profile||{}).figMode==="photo"?"photo":"avatar");
let phSnap=null;const phKeep=()=>{if(phSnap==null)phSnap=JSON.stringify({m:(data.profile||{}).figMode||null,p:(data.profile||{}).photo||null})};
function phCard(){const ph=phOf(),nm=((data.profile||{}).name||"").trim();
  return `<div class="phcard${ph.bg?" hasbg":""}" role="img" aria-label="Your profile">${ph.bg?`<img class="phc-bg" src="${ph.bg}" alt="">`:""}<span class="phc-shade"></span>
    <span class="phc-pic sh-${ph.shape}">${ph.pic?`<img src="${ph.pic}" alt="">`:`<svg viewBox="0 0 24 24" width="40%" height="40%" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="9" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>`}</span>${nm?`<b class="phc-name">${esc(nm)}</b>`:""}</div>`}
function phModeSwitch(){const m=figMode();return `<div class="phmode seg2" role="group" aria-label="Show"><button data-figmode="avatar" aria-pressed="${m==="avatar"}">Avatar</button><button data-figmode="photo" aria-pressed="${m==="photo"}">Photo</button></div>`}
function phEditor(){const ph=phOf();const th=k=>ph[k]?`<img class="phthumb sh-${k==="pic"?ph.shape:"bg"}" src="${ph[k]}" alt="">`:`<span class="phthumb empty sh-${k==="pic"?ph.shape:"bg"}"></span>`;
  const pick=(k,l,has)=>th(k)+`<label class="btn ghost phpick">${has?"Change":"Add"} ${l}<input type="file" accept="image/*" data-phup="${k}" hidden></label>${has?`<button class="btn ghost phrm" data-phrm="${k}">Remove</button>`:""}`;
  return `<div class="aved phed"><div class="phrow"><span class="lk-label">Background</span><span class="phbtns">${pick("bg","background",!!ph.bg)}</span></div>
    <div class="phrow"><span class="lk-label">Profile picture</span><span class="phbtns">${pick("pic","picture",!!ph.pic)}</span></div>
    <div class="phrow"><span class="lk-label">Shape</span><div class="seg2" role="group" aria-label="Picture shape">${[["circle","Circle"],["oval","Oval"],["square","Square"]].map(([k,l])=>`<button data-phshape="${k}" aria-pressed="${ph.shape===k}">${l}</button>`).join("")}</div></div></div>`}
/* hook into the figure panel: the card replaces the 3D figure; the editor gets an Avatar / Photo switch on top */
(()=>{const fp=figurePanel;figurePanel=function(){let h=fp.apply(this,arguments);if(typeof figFit==="function"&&figFit())return h;
    if(avEdit){const i=h.indexOf('<div class="avfoot">');if(i>=0){const j=i+'<div class="avfoot">'.length;h=h.slice(0,j)+phModeSwitch()+(figMode()==="photo"?h.slice(j).replace(/^<div class="aved">[\s\S]*?(?=<div class="av-actions">)/,phEditor()):h.slice(j))}}
    if(avEdit)h=h.replace('<div class="panel holopanel','<div class="panel holopanel avopen');
    if(figMode()==="photo"){const a=h.indexOf('<div class="holo'),b=h.indexOf('<div class="avfoot">');if(a>=0&&b>a)h=h.slice(0,a)+phCard()+h.slice(b)}
    return h};
  /* the editor opens as a window on top of the page: lifted out of the (scaled, clipped) page into the body after every redraw */
  const lift=()=>{document.querySelectorAll("body>.avwin").forEach(x=>x.remove());if(!avEdit)return;const f=document.querySelector("#view .holopanel.avopen .avfoot");if(!f||!f.children.length)return;
    const w=document.createElement("div");w.className="avwin";w.setAttribute("data-avwinbg","");const pnl=document.createElement("div");pnl.className="avwin-p";pnl.setAttribute("role","dialog");pnl.setAttribute("aria-label","Customize your figure");
    while(f.firstChild)pnl.appendChild(f.firstChild);w.appendChild(pnl);document.body.appendChild(w)};
  {const r0=render;render=function(){const x=r0.apply(this,arguments);try{lift()}catch(_){}return x}}
  document.addEventListener("click",e=>{if(e.target&&e.target.matches&&e.target.matches("[data-avwinbg]")){const c=document.querySelector("[data-avcancel]");if(c)c.click()}});
  const rv=avRevert;avRevert=function(){const r=rv.apply(this,arguments);if(phSnap!=null){const s=JSON.parse(phSnap);data.profile=data.profile||{};if(s.m)data.profile.figMode=s.m;else delete data.profile.figMode;if(s.p)data.profile.photo=s.p;else delete data.profile.photo;phSnap=null}return r};
  document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-figmode],[data-phshape],[data-phrm],[data-avsave]");if(!b)return;
    if(b.dataset.avsave!==undefined){phSnap=null;return}
    e.preventDefault();e.stopPropagation();phKeep();data.profile=data.profile||{};
    if(b.dataset.figmode){data.profile.figMode=b.dataset.figmode}
    else if(b.dataset.phshape){data.profile.photo=Object.assign(phOf(),{shape:b.dataset.phshape})}
    else if(b.dataset.phrm){const p=phOf();p[b.dataset.phrm]="";data.profile.photo=p}
    render()},true);
  const onFile=async e=>{const inp=e.target;if(!inp.dataset||!inp.dataset.phup||inp.__phDone===e)return;inp.__phDone=e;const f=inp.files&&inp.files[0],k=inp.dataset.phup;inp.value="";if(!f)return;
    if(f.type&&!/^image\//.test(f.type)){toast("Pick a photo or image file");return}
    try{const r=await shrinkImage(f,k==="bg"?900:500,.85);phKeep();data.profile=data.profile||{};const p=phOf();p[k]=r.src;data.profile.photo=p;render()}catch(_){toast("Couldn't open that picture. Try a different photo")}};
  document.addEventListener("change",onFile);
  const bindUp=()=>document.querySelectorAll("[data-phup]").forEach(i=>{if(!i.__phB){i.__phB=1;i.addEventListener("change",onFile)}});
  {const r1=render;render=function(){const x=r1.apply(this,arguments);try{bindUp()}catch(_){}return x}}})();
