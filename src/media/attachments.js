/* ===== task attachments: photos, videos and YouTube links ===== */
const CLIP='<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5l-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8l9.2-9.2a3.7 3.7 0 0 1 5.2 5.2l-9.2 9.2a1.8 1.8 0 0 1-2.6-2.6l8.5-8.5"/></svg>';
const ytId=u=>{const m=String(u||"").match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/|v\/))([\w-]{11})/);return m?m[1]:null};
const MDB={db:null,open(){return this.db||(this.db=new Promise((ok,no)=>{try{const r=indexedDB.open("aot-media",1);r.onupgradeneeded=()=>r.result.createObjectStore("f");r.onsuccess=()=>{const d=r.result;/* iPad Safari can close this connection on its own (after the app was in the background): forget it so the next read opens a fresh one */d.onclose=()=>{if(MDB.db)MDB.db=null};d.onversionchange=()=>{try{d.close()}catch(_){}MDB.db=null};ok(d)};r.onerror=()=>{MDB.db=null;no(r.error)}}catch(e){MDB.db=null;no(e)}}))},
  /* v1672: every read/write retries once on a fresh connection if the old one was closed by Safari (clips then looked missing until the app was restarted) */
  async tx(fn){for(let i=0;i<2;i++){try{const db=await this.open();return await fn(db)}catch(e){this.db=null;if(i)throw e}}},
  /* stored as raw bytes + type: iPhone Safari can't play a video Blob that was read back from IndexedDB */
  async put(k,v){try{const rec=v instanceof Blob?{t:v.type||"",b:await v.arrayBuffer()}:v;await this.tx(db=>new Promise((ok,no)=>{const x=db.transaction("f","readwrite");x.objectStore("f").put(rec,k);x.oncomplete=ok;x.onerror=()=>no(x.error);x.onabort=()=>no(x.error)}));return true}catch(e){return false}},
  async get(k){try{const r=await this.tx(db=>new Promise((ok,no)=>{const q=db.transaction("f").objectStore("f").get(k);q.onsuccess=()=>ok(q.result||null);q.onerror=()=>no(q.error)}));
    if(!r)return null;if(r.b)return new Blob([r.b],{type:r.t||""});if(r instanceof Blob){const b=new Blob([await r.arrayBuffer()],{type:r.type||""});this.put(k,b);return b}return null}catch(e){return null}},
  async keys(){try{return await this.tx(db=>new Promise((ok,no)=>{const q=db.transaction("f").objectStore("f").getAllKeys();q.onsuccess=()=>ok(q.result||[]);q.onerror=()=>no(q.error)}))}catch(e){return []}},
  async rec(k){try{return await this.tx(db=>new Promise((ok,no)=>{const q=db.transaction("f").objectStore("f").get(k);q.onsuccess=()=>ok(q.result||null);q.onerror=()=>no(q.error)}))}catch(e){return null}},
  async del(k){try{const db=await this.open();db.transaction("f","readwrite").objectStore("f").delete(k)}catch(e){}}};
const attURLs=new Map();
/* v1263: set a video's account link by its id in the current data (after a sync merge the old object is no longer the live one, so the link was being lost) */
function attSetPath(id,pth,parts){let hit=false;(data.passions||[]).forEach(pp=>(pp.tasks||[]).forEach(t=>(t.att||[]).forEach(a=>{if(a.id===id&&(a.path!==pth||(a.parts||0)!==(parts||0))){a.path=pth;if(parts)a.parts=parts;else delete a.parts;hit=true}})));if(hit)save();return hit}
/* v1678: every photo/video is kept in your account, whatever its size: files over 40 MB go up in 40 MB pieces
   (the account storage refuses single files that big) and are joined back together when they come down. */
const ATT_PART=40*1024*1024;
async function attUpload(id,blob,ext,type){const base=sbUser.id+"/att/"+id+"."+ext,ct=blob.type||type||"application/octet-stream";
  if(blob.size<=ATT_PART){const {error}=await sb.storage.from("models").upload(base,blob,{upsert:true,contentType:ct});if(error)throw error;attSetPath(id,base,0);return base}
  const n=Math.ceil(blob.size/ATT_PART);for(let i=0;i<n;i++){let err=null;for(let k=0;k<3;k++){const {error}=await sb.storage.from("models").upload(base+".p"+i,blob.slice(i*ATT_PART,Math.min(blob.size,(i+1)*ATT_PART)),{upsert:true,contentType:"application/octet-stream"});err=error;if(!error)break;await new Promise(r=>setTimeout(r,3000))}if(err)throw err}
  attSetPath(id,base,n);return base}
async function attDownParts(a){const L=[];for(let i=0;i<a.parts;i++){let d=null;for(let k=0;k<3&&!d;k++){try{const r=await sb.storage.from("models").download(a.path+".p"+i);d=r.data}catch(_){}if(!d)await new Promise(r=>setTimeout(r,2000))}if(!d)return null;L.push(d)}return new Blob(L,{type:a.type||(a.kind==="vid"?"video/mp4":"image/jpeg")})}
/* remove an item's file from your account only when no other item (a duplicate) still uses it */
function attCloudRm(a){if(!a||!a.path||typeof sbOn!=="function"||!sbOn())return;let shared=false;(data.passions||[]).forEach(pp=>(pp.tasks||[]).forEach(t=>(t.att||[]).forEach(x=>{if(x!==a&&x.id!==a.id&&x.path===a.path)shared=true})));if(shared)return;
  const P=[a.path];for(let i=0;i<(a.parts||0);i++)P.push(a.path+".p"+i);try{sb.storage.from("models").remove(P)}catch(_){}}
let attCloudAt=0;
const attWhy=new Map();   /* v1270: why a video could not be loaded, shown on the player */

/* v1272: our own control bar for the main player and full screen. It covers only the trimmed part (0:00 = trim start), so there is nothing outside the trim to drag to and nothing snaps back */
function tvLive(id){for(const p of data.passions||[])for(const t of p.tasks||[]){const x=(t.att||[]).find(y=>y.id===id);if(x)return x}return null}
/* v1369: back / forward 10 seconds, like the YouTube player */
const CMP_SKIP=d=>`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g${d>0?' transform="translate(24 0) scale(-1 1)"':""}><path d="M12 5V2L7 6l5 4V7a6 6 0 11-6 6"/></g><text x="12" y="16.2" font-size="7.4" font-weight="700" text-anchor="middle" fill="currentColor" stroke="none" font-family="Inter,system-ui,sans-serif">10</text></svg>`;
/* previous / next video in the playlist */
const CMP_NV=d=>`<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><g${d<0?' transform="translate(24 0) scale(-1 1)"':""}><path d="M6 5l9 7-9 7z"/><rect x="17" y="5" width="2.4" height="14" rx="1"/></g></svg>`;
function tvNav(b,m,d){const st=b.closest("[data-attstage]"),key=document.getElementById("attViewer")&&b.closest("#attViewer")?attView:(st&&st.dataset.attstage);if(!key)return;const [tid,aid]=key.split(":"),t=findTaskAny(tid);if(!t)return;const q=attvSeq(t,false),i=q.findIndex(x=>x.id===aid),n=i<0?null:q[i+d];if(!n){try{if(b.closest("#attViewer"))attvToast(d>0?"This is the last video":"This is the first video");else toast(d>0?"This is the last video":"This is the first video")}catch(_){}return}try{m.pause()}catch(_){}
  if(b.closest("#attViewer")){window.__attvAuto=1;attView=tid+":"+n.id;attSel[tid]=n.id;window.attFsSync=1;attHydrate()}else{window.__attpAuto=n.id;document.querySelectorAll(`[data-attstage^="${tid}:"] video`).forEach(v=>v.pause());attSel[tid]=n.id;render();attpPlay(tid,n.id)}}
/* v1421: get the NEXT video ready while this one plays (its address resolved and its first seconds downloaded), so moving on has no wait */
const attWarmed=new Set();
function attWarm(a){try{if(!a||a.kind!=="vid"||a.combo||attWarmed.has(a.id))return;attWarmed.add(a.id);attURL(a).then(u=>{if(!u||/^blob:/.test(u))return;const v=document.createElement("video");v.preload="auto";v.muted=true;v.playsInline=true;v.setAttribute("playsinline","");v.style.cssText="position:fixed;left:-9999px;top:0;width:2px;height:2px;opacity:0;pointer-events:none";v.src=u;document.body.appendChild(v);setTimeout(()=>{try{v.removeAttribute("src");v.load()}catch(_){}v.remove();attWarmed.delete(a.id)},25000)}).catch(()=>{})}catch(_){}}
function attWarmNext(t,a){try{if(!t||!a)return;const mode=attvMode();if(mode==="repeat"||mode==="shuffle")return;const q=attvSeq(t,mode==="round"),i=q.findIndex(x=>x.id===a.id);if(i<0)return;attWarm(q[i+1]);attWarm(q[i+2])}catch(_){}}
/* start the page player on the video that was just picked (its player may already exist, so this cannot wait for it to be built) */
function attpPlay(tid,id){let k=0;const t=setInterval(()=>{const v=document.querySelector(`[data-attstage="${tid}:${id}"] video`);if(v&&v.readyState>=2||++k>60){clearInterval(t);if(v&&window.__attpAuto===id){window.__attpAuto=null;const q=v.play();q&&q.catch(()=>{v.muted=true;const r=v.play();r&&r.catch(()=>{});toast("Playing without sound · tap the speaker")})}}},50)}
/* v1444: Free-form player. Off = the whole video always shows (black bars). On = it zooms to fill the frame;
   one finger drags it, two fingers pinch (zoom around the fingers), double-tap resets, the wheel zooms on a computer. */
const FF_ICO='<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4.5" y="4.5" width="15" height="15" rx="2.5" stroke-dasharray="2.6 2.4"/><circle cx="4.5" cy="4.5" r="1.7" fill="currentColor"/><circle cx="19.5" cy="4.5" r="1.7" fill="currentColor"/><circle cx="4.5" cy="19.5" r="1.7" fill="currentColor"/><circle cx="19.5" cy="19.5" r="1.7" fill="currentColor"/><path d="M12 8v8M8 12h8M10.4 9.6 12 8l1.6 1.6M10.4 14.4 12 16l1.6-1.6M9.6 10.4 8 12l1.6 1.6M14.4 10.4 16 12l-1.6 1.6"/></svg>';
const FF_MAX=8;
let ffOn=false;try{ffOn=localStorage.getItem("aot-ff")==="1"}catch(_){}
const ffHosts=new Set();
function ffInit(m,host,btn){
  const st={s:1,x:0,y:0,auto:true};
  const dims=()=>{const r=host.getBoundingClientRect(),W=r.width,H=r.height,vw=m.videoWidth||0,vh=m.videoHeight||0;if(!W||!H||!vw||!vh)return null;
    const k=Math.min(W/vw,H/vh);return{W,H,cx:r.left+W/2,cy:r.top+H/2,cw:vw*k,ch:vh*k,cover:Math.max(W/(vw*k),H/(vh*k))}};
  const clamp=D=>{st.s=Math.max(1,Math.min(FF_MAX,st.s));const mx=Math.abs(D.cw*st.s-D.W)/2,my=Math.abs(D.ch*st.s-D.H)/2;st.x=Math.max(-mx,Math.min(mx,st.x));st.y=Math.max(-my,Math.min(my,st.y))};
  const put=()=>{if(!ffOn){m.style.removeProperty("scale");m.style.removeProperty("translate");host.classList.remove("ff-on");return}
    host.classList.add("ff-on");m.style.scale=String(+st.s.toFixed(4));m.style.translate=st.x.toFixed(1)+"px "+st.y.toFixed(1)+"px"};
  const reset=()=>{const D=dims();st.auto=true;st.x=0;st.y=0;st.s=D?D.cover:1;put()};
  const sync=()=>{btn.classList.toggle("on",ffOn);btn.setAttribute("aria-pressed",ffOn?"true":"false");if(ffOn)reset();else put()};
  const refit=()=>{if(!ffOn)return;const D=dims();if(!D)return;if(st.auto){st.s=D.cover;st.x=0;st.y=0}else clamp(D);put()};
  host.__ffSync=sync;ffHosts.add(host);
  btn.addEventListener("click",e=>{e.stopPropagation();ffOn=!ffOn;try{localStorage.setItem("aot-ff",ffOn?"1":"0")}catch(_){}ffHosts.forEach(h=>{if(!h.isConnected){ffHosts.delete(h);return}h.__ffSync&&h.__ffSync()})});
  ["pointerdown","touchstart","mousedown"].forEach(k=>btn.addEventListener(k,e=>e.stopPropagation(),{passive:true}));
  m.addEventListener("loadedmetadata",sync);
  if(window.ResizeObserver)new ResizeObserver(refit).observe(host);else addEventListener("resize",refit);
  /* gestures */
  const P=new Map();let g=null,lastDrag=0,tap=null;
  const skip=t=>{const x=t.closest&&t.closest("button,input,.acmp-cb,.tvb-top,.att-vp-grip,.att-plopen");return !!x&&!x.classList.contains("attv-cp")};/* the big play button is part of the picture: a drag that starts on it still pans */
  const pinchStart=()=>{const D=dims();if(!D)return;const [a,b]=[...P.values()],mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
    g={pinch:true,d0:Math.hypot(a.x-b.x,a.y-b.y)||1,s0:st.s,qx:(mx-D.cx-st.x)/st.s,qy:(my-D.cy-st.y)/st.s}};
  const panStart=(x,y)=>{g={x0:x,y0:y,tx:st.x,ty:st.y,moved:false}};
  host.addEventListener("pointerdown",e=>{if(!ffOn||skip(e.target))return;P.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(P.size===2){e.preventDefault();pinchStart()}else if(P.size===1)panStart(e.clientX,e.clientY)},true);
  host.addEventListener("pointermove",e=>{if(!g||!P.has(e.pointerId))return;P.set(e.pointerId,{x:e.clientX,y:e.clientY});const D=dims();if(!D)return;
    if(g.pinch){if(P.size<2)return;e.preventDefault();const [a,b]=[...P.values()],mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
      st.s=g.s0*Math.hypot(a.x-b.x,a.y-b.y)/g.d0;st.s=Math.max(1,Math.min(FF_MAX,st.s));st.x=mx-D.cx-st.s*g.qx;st.y=my-D.cy-st.s*g.qy}
    else{const dx=e.clientX-g.x0,dy=e.clientY-g.y0;if(!g.moved&&Math.hypot(dx,dy)<5)return;g.moved=true;e.preventDefault();st.x=g.tx+dx;st.y=g.ty+dy}
    st.auto=false;lastDrag=Date.now();clamp(D);put()},true);
  const up=e=>{if(!P.has(e.pointerId))return;const wasTap=g&&!g.pinch&&!g.moved&&P.size===1;P.delete(e.pointerId);
    if(wasTap&&ffOn){const n=Date.now();if(tap&&n-tap.t<320&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<30){tap=null;reset();lastDrag=n}else tap={t:n,x:e.clientX,y:e.clientY}}
    if(!P.size){g=null;return}if(g&&g.pinch&&P.size===1){const q=[...P.values()][0];panStart(q.x,q.y)}};
  host.addEventListener("pointerup",up,true);host.addEventListener("pointercancel",e=>{P.delete(e.pointerId);if(!P.size)g=null},true);
  /* a drag or double-tap must not also press play/pause */
  host.addEventListener("click",e=>{if(ffOn&&Date.now()-lastDrag<350&&!skip(e.target)){e.stopPropagation();e.preventDefault()}},true);
  host.addEventListener("wheel",e=>{if(!ffOn||skip(e.target))return;const D=dims();if(!D)return;e.preventDefault();
    const f=Math.exp(-e.deltaY*(e.ctrlKey?.01:.0025)),s1=Math.max(1,Math.min(FF_MAX,st.s*f)),qx=(e.clientX-D.cx-st.x)/st.s,qy=(e.clientY-D.cy-st.y)/st.s;
    st.s=s1;st.x=e.clientX-D.cx-s1*qx;st.y=e.clientY-D.cy-s1*qy;st.auto=false;clamp(D);put()},{passive:false});
  sync()}
function tvBar(m,host,pg){if(!m||m.__tvb)return;m.__tvb=1;m.controls=false;m.removeAttribute("controls");host=host||m.parentNode;host.classList.add("tvb-host");
  const b=document.createElement("div");b.className="acmp-cb tvb";b.innerHTML=`<button type="button" class="acmp-skip acmp-pv" aria-label="Previous video" title="Previous video">${CMP_NV(-1)}</button><button type="button" class="acmp-skip acmp-rw" aria-label="Back 10 seconds" title="Back 10 seconds">${CMP_SKIP(-1)}</button><button type="button" class="acmp-pp" aria-label="Play">${CMP_PLAY}</button><button type="button" class="acmp-skip acmp-fw" aria-label="Forward 10 seconds" title="Forward 10 seconds">${CMP_SKIP(1)}</button><button type="button" class="acmp-skip acmp-nx" aria-label="Next video" title="Next video">${CMP_NV(1)}</button><span class="acmp-tm">0:00</span><input type="range" class="acmp-seek" min="0" max="1000" value="0" aria-label="Seek"><span class="acmp-tm acmp-dur">0:00</span><button type="button" class="acmp-mute" aria-label="Sound">${CMP_SND}</button><button type="button" class="acmp-fs" aria-label="Full screen"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>`;
  host.appendChild(b);if(pg||host.closest&&host.closest("#attViewer")){const md=document.createElement("button");md.type="button";md.className="acmp-mode";md.innerHTML=attvModeIco(attvMode());md.title=md.ariaLabel=attvModeLbl(attvMode());md.dataset.lb=attvModeShort(attvMode());b.insertBefore(md,b.querySelector(".acmp-fs"));md.addEventListener("click",e=>{e.stopPropagation();attvModeCycle()});
    /* v1361: Comparisons button in the video's own bar, so it is there even with the playlist minimized */
    const tid=(attView||"").split(":")[0],cb=document.createElement("button");cb.type="button";cb.className="acmp-vcmp"+(window.cmpPlOn?" on":"");cb.dataset.cmpopen=tid;cb.title=cb.ariaLabel="Comparisons";cb.innerHTML='<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="1.8" y="5" width="8" height="14" rx="2"/><rect x="14.2" y="5" width="8" height="14" rx="2"/><path d="M10.2 12h3.6M12.4 9.8l1.7 2.2-1.7 2.2"/></svg>';b.insertBefore(cb,md);cb.addEventListener("pointerdown",e=>e.stopPropagation())}
  const pp=b.querySelector(".acmp-pp"),sk=b.querySelector(".acmp-seek"),tm=b.querySelector(".acmp-tm"),du=b.querySelector(".acmp-dur"),mu=b.querySelector(".acmp-mute"),fs=b.querySelector(".acmp-fs");
  const rng=()=>{if(m.__cmb){const C=m.__cmb,k=C.i();return [C.sw?(m.currentTime||0)-C.pre[k]:(C.P[k].t0||0)-C.pre[k],C.len]}const a=m.dataset.attid?attLiveAny(m.dataset.attid):null,D=m.duration||0,s0=a&&a.t0?Math.min(a.t0,D||a.t0):0,e0=a&&a.t1!=null?Math.min(a.t1,D||a.t1):D;return [s0,Math.max(0,e0-s0)]};
  const mk=()=>{const C=m.__cmb;if(!C||!C.len||!sk.offsetWidth)return;if(b.__mk!==C.len+"|"+sk.offsetWidth){b.__mk=C.len+"|"+sk.offsetWidth;b.querySelectorAll(".tvb-split").forEach(e=>e.remove());C.pre.slice(1).forEach(q=>{const e=document.createElement("button");e.type="button";e.className="tvb-split";e.dataset.k=C.pre.indexOf(q);e.setAttribute("aria-label","Transition");e.style.left=(sk.offsetLeft+7+q/C.len*(sk.offsetWidth-14))+"px";e.style.top=(sk.offsetTop+sk.offsetHeight/2)+"px";b.appendChild(e)})}};
  b.addEventListener("click",ev=>{const e=ev.target.closest(".tvb-split");if(!e)return;ev.stopPropagation();ev.preventDefault();const C=m.__cmb,k=+e.dataset.k,h=b.parentNode,old=h.querySelector(".tvb-tpop");if(old){const same=old.dataset.k==k;old.remove();if(same)return}const cur=(C.a.tr&&C.a.tr[k-1])||C.a.trans||"fade",O=[["cut","Cut"],["fade","Fade"],["black","Dip to black"],["white","Dip to white"],["slide","Slide"]];const pop=document.createElement("div");pop.className="tvb-tpop";pop.dataset.k=k;pop.innerHTML=`<b>Transition · clip ${k} → ${k+1}</b><div>${O.map(o=>`<button type="button" data-t="${o[0]}" class="${o[0]===cur?"on":""}">${o[1]}</button>`).join("")}</div><button type="button" class="tvb-swap" data-swap="1">⇄ Swap order of clip ${k} and ${k+1}</button>`;h.appendChild(pop);const bl=e.offsetLeft,pw=Math.min(h.clientWidth-12,300);pop.style.width=pw+"px";pop.style.left=Math.max(6,Math.min(h.clientWidth-pw-6,bl-pw/2))+"px";
    ["pointerdown","touchstart","mousedown","click"].forEach(q=>pop.addEventListener(q,x=>x.stopPropagation()));pop.addEventListener("click",x=>{if(x.target.closest("[data-swap]")){const cb=C.a.combo;if(cb&&cb.length>k){const q=cb[k-1];cb[k-1]=cb[k];cb[k]=q;try{save()}catch(_){}[...attStageEls.keys()].forEach(z=>{if(z.slice(-C.a.id.length-1)===":"+C.a.id){const w0=attStageEls.get(z);if(w0&&w0.querySelectorAll)w0.querySelectorAll("video").forEach(v=>{try{v.pause()}catch(_){}});C.destroy&&C.destroy();attStageEls.delete(z)}});pop.remove();render();toast("Order changed")}return}const t=x.target.closest("[data-t]");if(!t)return;C.a.tr=C.a.tr||[];C.a.tr[k-1]=t.dataset.t;for(let z=0;z<k;z++)if(!C.a.tr[z])C.a.tr[z]=C.a.trans||"fade";try{save()}catch(_){}pop.remove()})});
  const upd=()=>{mk();const [s0,len]=rng();pp.innerHTML=m.paused?CMP_PLAY:CMP_PAUSE;const c=Math.max(0,Math.min(len,(m.currentTime||0)-s0));tm.textContent=attMS(c);du.textContent=attMS(len);if(len&&!sk.matches(":active"))sk.value=Math.round(c/len*1000);sk.style.setProperty("--p","calc(7px + "+(sk.value/1000)+" * (100% - 14px))");mu.innerHTML=m.muted?CMP_MUTE:CMP_SND};
  ["timeupdate","play","pause","loadedmetadata","durationchange","volumechange","seeked"].forEach(k=>m.addEventListener(k,upd));
  const tog=()=>{if(m.paused){const [s0,len]=rng();if(len&&m.currentTime>=s0+len-0.05)m.currentTime=s0;const q=m.play();q&&q.catch(()=>{})}else m.pause()};
  const pr=()=>{if(m.__cmb&&m.__cmb.prime)m.__cmb.prime()};pp.addEventListener("click",e=>{e.stopPropagation();pr();tog()});let ptT="";m.addEventListener("pointerdown",e=>{ptT=e.pointerType},{passive:true});m.addEventListener("click",e=>{e.stopPropagation();/* v1544: on touch, a tap on the task's video only shows/hides its title (like YouTube); play/pause is the round button */if(ptT&&ptT!=="mouse"&&m.closest(".tk2-thr")){ptT="";return}pr();tog()});
  try{new ResizeObserver(()=>{b.classList.toggle("narrow",b.clientWidth>0&&b.clientWidth<340);b.classList.toggle("tight",b.clientWidth>0&&b.clientWidth<460)}).observe(b)}catch(_){}/* a very narrow bar (phone, playlist beside) drops the ±10 s buttons so nothing else is pushed off it */
  const skip=d=>{pr();const [s0,len]=rng();if(!len)return;const c=Math.max(0,Math.min(len,(m.currentTime||0)-s0+d));if(m.__cmb)m.__cmb.seek(c);else m.currentTime=s0+c;upd()};
  [["acmp-pv",-1],["acmp-nx",1]].forEach(([c,d])=>{const x=b.querySelector("."+c);x.addEventListener("click",e=>{e.stopPropagation();tvNav(b,m,d)});x.addEventListener("pointerdown",e=>e.stopPropagation())});
  [["acmp-rw",-10],["acmp-fw",10]].forEach(([c,d])=>{const x=b.querySelector("."+c);x.addEventListener("click",e=>{e.stopPropagation();skip(d)});x.addEventListener("pointerdown",e=>e.stopPropagation())});
  sk.addEventListener("input",()=>{pr();const [s0,len]=rng();if(m.__cmb&&len){m.__cmb.seek(sk.value/1000*len);upd();return}if(len)m.currentTime=s0+sk.value/1000*len;upd()});
  ["pointerdown","touchstart","mousedown"].forEach(k=>b.addEventListener(k,e=>e.stopPropagation(),{passive:true}));
  mu.addEventListener("click",e=>{e.stopPropagation();m.muted=!m.muted;upd()});
  fs.addEventListener("click",e=>{e.stopPropagation();const d=document;
    /* v1363: inside the viewer the full-screen button is the way out (the × is gone while a video bar is showing): it leaves full screen and closes the viewer, like the × did */
    if(host.closest&&host.closest("#attViewer")){try{if(d.fullscreenElement||d.webkitFullscreenElement)(d.exitFullscreen||d.webkitExitFullscreen).call(d)}catch(_){}attView=null;attHydrate();return}
    if(d.fullscreenElement||d.webkitFullscreenElement){(d.exitFullscreen||d.webkitExitFullscreen).call(d);return}/* v1352: full screen = the full-screen viewer, with the playlist on the side */
    let vw=document.getElementById("attViewer");if(!vw){const st=host.closest("[data-attstage]");if(st&&st.dataset.attstage&&!st.querySelector(".acmp-p")){try{m.pause()}catch(_){}attView=st.dataset.attstage;attHydrate();vw=document.getElementById("attViewer")}}
    /* v1606: the viewer goes full screen as the WHOLE page (not just #attViewer), so menus and pop-ups added to the page (View menu: Side/Bottom panel, the clip ⋮ menu, rename, toasts) still show on top of it */
    const tgt=vw?document.documentElement:host,r=tgt.requestFullscreen||tgt.webkitRequestFullscreen;if(r){try{const q=r.call(tgt);q&&q.catch&&q.catch(()=>{})}catch(_){}}else if(!vw&&m.webkitEnterFullscreen)m.webkitEnterFullscreen()});
  /* v1417: viewer only: sound / compare / play-all / full screen sit in a bar across the TOP (same look as the timeline: no solid fill, just a fade), and Play/Pause is one big button in the middle of the video that fades out while it plays, like YouTube */
  if(pg||(host.closest&&host.closest("#attViewer"))){host.classList.add("tvb-ht");const top=document.createElement("div");top.className="tvb-top";
    /* v1444: Free-form: fill the frame, drag with one finger, pinch with two (same feel as Align in comparison) */
    {const ff=document.createElement("button");ff.type="button";ff.className="acmp-ff";ff.title=ff.ariaLabel="Free-form: zoom to fill, drag and pinch";ff.innerHTML=FF_ICO;b.insertBefore(ff,b.querySelector(".acmp-fs"));ffInit(m,host,ff)}
    [[".acmp-mute","Sound"],[".acmp-vcmp","Compare"],[".acmp-mode",null],[".acmp-ff","Free-form"],[".acmp-fs","Full screen"]].forEach(([c,l])=>{const e=b.querySelector(c);if(!e)return;if(l)e.dataset.lb=l;top.appendChild(e)});
    /* v1495: Snap on/off, right of Full screen (page player only): yellow = the corner grip snaps to the video's own shape */
    if(!(host.closest&&host.closest("#attViewer"))){const sn=document.createElement("button");sn.type="button";sn.className="acmp-snap"+(vpSnapOn()?" on":"");sn.dataset.lb="Snap";sn.innerHTML=SNAP_ICO;vpSnapLbl(sn);sn.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();data.prefs=data.prefs||{};data.prefs.vpSnap=!vpSnapOn();save();document.querySelectorAll(".acmp-snap").forEach(x=>{x.classList.toggle("on",vpSnapOn());vpSnapLbl(x)})});top.appendChild(sn)}
    host.appendChild(top);["pointerdown","touchstart","mousedown"].forEach(k=>top.addEventListener(k,e=>e.stopPropagation(),{passive:true}));
    top.classList.add("ico");/* v1437: the buttons over the video are always icon-only, whatever the width */
    const cp=document.createElement("button");cp.type="button";cp.className="attv-cp";host.appendChild(cp);let ct=0;
    const cshow=()=>{cp.classList.add("show");clearTimeout(ct);if(!m.paused)ct=setTimeout(()=>cp.classList.remove("show"),1800)};
    const csync=()=>{cp.innerHTML=m.paused?CMP_PLAY:CMP_PAUSE;cp.setAttribute("aria-label",m.paused?"Play":"Pause");if(m.paused){clearTimeout(ct);cp.classList.add("show")}else cshow()};
    ["play","pause","ended","loadedmetadata"].forEach(k=>m.addEventListener(k,csync));
    host.addEventListener("pointermove",cshow);host.addEventListener("pointerdown",cshow);
    cp.addEventListener("click",e=>{e.stopPropagation();pr();tog()});["pointerdown","touchstart","mousedown"].forEach(k=>cp.addEventListener(k,e=>{e.stopPropagation();cshow()},{passive:true}));csync()}
  upd()}

/* v1274: saved comparisons. Each one picks 2 items from the playlist (any section) and keeps its OWN trim, position, zoom, mirror and speed.
   Nothing done in a comparison changes the playlist video. t.cmps=[{id,name,at,L:{src,t0,t1,view},R:{...}}] */
function attLiveAny(id){if(!id)return null;if(typeof attCmp!=="undefined"&&attCmp&&attCmp.vs){for(const k of ["L","R"]){const v=attCmp.vs[k];if(v&&v.id===id)return v}}return attFind(id)}
function cmpReal(a){return a&&a.src0?(attFind(a.src0)||a):a}
function cmpVirt(c,side){const s=c[side]||{},o=attFind(s.src);if(!o)return null;const v=Object.assign({},o);v.id=c.id+"-"+side;v.src0=o.id;delete v.t0;delete v.t1;delete v.view;if(s.t0!=null)v.t0=s.t0;if(s.t1!=null)v.t1=s.t1;if(s.view)v.view=JSON.parse(JSON.stringify(s.view));return v}
function cmpRec(){if(!attCmp||!attCmp.cid)return null;const t=findTaskAny(attCmp.tid);return t&&(t.cmps||[]).find(x=>x.id===attCmp.cid)||null}
function cmpName(){const c=cmpRec();return c&&c.name||"Comparison"}
function cmpSync(){const c=cmpRec();if(!c)return;["L","R"].forEach(k=>{const v=attCmp.vs[k];if(!v)return;const s=c[k]||(c[k]={});s.src=v.src0;if(v.t0!=null)s.t0=v.t0;else delete s.t0;if(v.t1!=null)s.t1=v.t1;else delete s.t1;if(v.view)s.view=JSON.parse(JSON.stringify(v.view));else delete s.view});c.ed=Date.now()}
function cmpOpenSaved(tid,cid,ro){const t=findTaskAny(tid),c=t&&(t.cmps||[]).find(x=>x.id===cid);if(!c)return;const vs={L:cmpVirt(c,"L"),R:cmpVirt(c,"R")};
  if(!vs.L||!vs.R){toast("A video in this comparison was deleted from the playlist");return}
  c.used=Date.now();
  attCmp={tid,cid,vs,L:vs.L.id,R:vs.R.id,mL:false,mR:false,sp:1,spL:1,spR:1,align:false,hide:false,tf:{L:{x:0,y:0,s:1},R:{x:0,y:0,s:1}}};if(ro){attCmp.ro=true;attCmp.lock=true}
  cmpGalSt=null;const g=document.getElementById("cmpGal");g&&g.remove();cmpRender();attHydrate();if(ro){const w=document.getElementById("attCmp");if(w){w.classList.add("ro");cmpStyle()}}}
let cmpGalSt=null;
/* v1503: a video's title as shown on the comparison sides and in the picker (its name without the file extension) */
function attTitle(a){return String(a&&a.name||(a&&a.kind==="yt"?"YouTube video":a&&a.kind==="aud"?"Album":"Video")).replace(/\.[a-z0-9]{2,4}$/i,"")}
function cmpGal(tid,ro){cmpGalSt={tid,ro:!!ro,pick:null,ren:null};cmpGalR()}
const cgId=()=>"c"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
function cgThumb(a){return a?`<span class="cg-th">${attThumb(a)}</span>`:`<span class="cg-th cg-gone">Deleted</span>`}
function cmpGalR(){let g=document.getElementById("cmpGal");if(!cmpGalSt){if(g)g.remove();return}const S=cmpGalSt,t=findTaskAny(S.tid);if(!t){cmpGalSt=null;g&&g.remove();return}
  if(!g){g=document.createElement("div");g.id="cmpGal";g.setAttribute("role","dialog");g.setAttribute("aria-modal","true");g.setAttribute("aria-label","Comparisons");(document.getElementById("attViewer")||document.body).appendChild(g)}
  const A=t.att||[],C=t.cmps||[];let body;
  if(S.pick){const P=S.pick,it=a=>{const n=P.indexOf(a.id)+1;return `<button type="button" class="cg-it${n?" on":""}" data-cgpick="${a.id}" aria-pressed="${!!n}">${cgThumb(a)}${n?`<b class="cg-n">${n}</b>`:""}<span class="cg-nm">${esc(a.name||(a.kind==="yt"?"YouTube":"Video"))}</span></button>`};
    const secs=(t.secs||[]).filter(x=>x&&x.id),ids=new Set(secs.map(x=>x.id)),loose=A.filter(a=>!a.sec||!ids.has(a.sec));let h="";
    if(loose.length)h+=(secs.length?`<div class="cg-sec">Not in a section</div>`:"")+`<div class="cg-grid">${loose.map(it).join("")}</div>`;
    secs.forEach(sc=>{const L=A.filter(a=>a.sec===sc.id);if(L.length)h+=`<div class="cg-sec">${esc(sc.name||"Section")}</div><div class="cg-grid">${L.map(it).join("")}</div>`});
    body=`<p class="cg-tip">Pick 2 from your playlist, from any section. Tap 1 first (left), then 2 (right).</p>${h||`<p class="cg-empty">Add videos to the playlist first.</p>`}`;
  }else{body=(S.ro?"":`<button type="button" class="btn cg-new" data-cgnew>+ New comparison</button>`)+(C.length?`<div class="cg-list">${C.slice().sort((a,b)=>(b.at||0)-(a.at||0)).map(c=>{const L=attFind(c.L&&c.L.src),R=attFind(c.R&&c.R.src);
      return `<div class="cg-card" data-cgopen="${c.id}" role="button" tabindex="0"><div class="cg-pair">${cgThumb(L)}${cgThumb(R)}</div><div class="cg-meta">${S.ren===c.id?`<input class="cg-ren" data-cgren="${c.id}" value="${esc(c.name||"")}" aria-label="Name">`:`<b>${esc(c.name||"Comparison")}</b>`}<small>${new Date(c.at||Date.now()).toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"})}${(c.L&&c.L.t1!=null)||(c.R&&c.R.t1!=null)?" · trimmed":""}</small></div>${S.ro?"":`<button type="button" class="cg-more" data-cgmore="${c.id}" aria-label="More"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="5" r="1.8" fill="currentColor"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><circle cx="12" cy="19" r="1.8" fill="currentColor"/></svg></button>`}</div>`}).join("")}</div>`:`<p class="cg-empty">No comparisons yet.${S.ro?"":" Tap New comparison and pick 2 videos from your playlist."}</p>`)}
  g.innerHTML=`<div class="cg-box"><div class="cg-h"><b>${S.replace?"Replace media":S.pick?"New comparison":"Comparisons"}</b><small>${esc(t.title||"")}</small><button type="button" class="cg-x" data-cgclose aria-label="Close">×</button></div><div class="cg-body">${body}</div>${S.pick?`<div class="cg-foot"><div class="cg-picks">${[0,1].map(i=>{const a=S.pick[i]&&attFind(S.pick[i]);return `<div class="cg-pk${a?"":" none"}"><b>${i+1}</b><span>${a?esc(attTitle(a)):i?"Pick the right video":"Pick the left video"}</span></div>`}).join("")}</div><button type="button" class="att-b" data-cgcancel>Cancel</button><button type="button" class="btn" data-cggo ${S.pick.length<2?"disabled":""}>Compare</button></div>`:""}</div>`;
  attHydrate();const ri=g.querySelector(".cg-ren");if(ri){ri.focus({preventScroll:true});ri.select()}}
function cgRenDone(inp,keep){const t=cmpGalSt&&findTaskAny(cmpGalSt.tid),c=t&&(t.cmps||[]).find(x=>x.id===inp.dataset.cgren);if(c&&keep){const v=inp.value.trim();if(v&&v!==c.name){c.name=v;save()}}cmpGalSt.ren=null;cmpGalR()}
document.addEventListener("keydown",e=>{const i=e.target.closest&&e.target.closest(".cg-ren");if(!i)return;if(e.key==="Enter"){e.preventDefault();cgRenDone(i,true)}else if(e.key==="Escape")cgRenDone(i,false)});
document.addEventListener("focusout",e=>{const i=e.target.closest&&e.target.closest(".cg-ren");if(i&&cmpGalSt&&cmpGalSt.ren)setTimeout(()=>{if(cmpGalSt&&cmpGalSt.ren===i.dataset.cgren)cgRenDone(i,true)},0)});
document.addEventListener("click",async e=>{const g=e.target.closest&&e.target.closest("#cmpGal");if(!g||!cmpGalSt)return;const S=cmpGalSt,t=findTaskAny(S.tid);if(!t)return;
  if(e.target===g||e.target.closest("[data-cgclose]")){cmpGalSt=null;cmpGalR();return}
  if(e.target.closest(".cg-ren"))return;
  if(e.target.closest("[data-cgnew]")){S.pick=[];cmpGalR();return}
  if(e.target.closest("[data-cgcancel]")){if(S.only){cmpGalSt=null;cmpGalR();return}S.pick=null;cmpGalR();return}
  const pk=e.target.closest("[data-cgpick]");if(pk){const id=pk.dataset.cgpick,i=S.pick.indexOf(id);if(i>=0)S.pick.splice(i,1);else{if(S.pick.length>=2)S.pick.shift();S.pick.push(id)}cmpGalR();return}
  if(e.target.closest("[data-cggo]")){if(S.pick.length<2)return;const L=attFind(S.pick[0]),R=attFind(S.pick[1]);const nm=(a,d)=>(a&&a.name||d).replace(/\.[a-z0-9]{2,4}$/i,"").slice(0,28);
    const side=(id,a)=>{const o={src:id};if(a&&a.t0!=null)o.t0=a.t0;if(a&&a.t1!=null)o.t1=a.t1;return o};/* v1501: a comparison starts from the video exactly as the playlist plays it (its trim), not the untrimmed original */
    if(S.replace){const c=(t.cmps||[]).find(x=>x.id===S.replace);if(c){const o0=c.L&&attFind(c.L.src),o1=c.R&&attFind(c.R.src),auto=nm(o0,"Video 1")+" vs "+nm(o1,"Video 2");
      const keep=(old,id,a)=>old&&old.src===id?old:side(id,a);/* a side that kept the same video keeps its own trim / position */c.L=keep(c.L,S.pick[0],L);c.R=keep(c.R,S.pick[1],R);if(!c.name||c.name===auto)c.name=nm(L,"Video 1")+" vs "+nm(R,"Video 2");c.ed=Date.now();save();cmpOpenSaved(S.tid,c.id,false);return}}
    const c={id:cgId(),name:nm(L,"Video 1")+" vs "+nm(R,"Video 2"),at:Date.now(),L:side(S.pick[0],L),R:side(S.pick[1],R)};t.cmps=(t.cmps||[]).concat([c]);save();cmpOpenSaved(S.tid,c.id,false);return}
  const mo=e.target.closest("[data-cgmore]");if(mo){e.stopPropagation();const c=(t.cmps||[]).find(x=>x.id===mo.dataset.cgmore);if(!c)return;
    const v=await aotChoose({title:c.name||"Comparison",opts:[["ren","Rename"],["dup","Duplicate"],["del","Delete"]]});if(!v||!cmpGalSt)return;
    if(v==="ren"){S.ren=c.id;cmpGalR();return}
    if(v==="dup"){const d=JSON.parse(JSON.stringify(c));d.id=cgId();d.name=(c.name||"Comparison")+" copy";d.at=Date.now();t.cmps=(t.cmps||[]).concat([d]);save();cmpGalR();return}
    if(v==="del"){const ok=await aotChoose({title:"Delete this comparison?",text:"Only the comparison goes. The videos stay in your playlist.",opts:[["del","Delete"],["no","Keep"]]});if(ok==="del"){t.cmps=(t.cmps||[]).filter(x=>x.id!==c.id);save();cmpGalR()}return}}
  const op=e.target.closest("[data-cgopen]");if(op){cmpOpenSaved(S.tid,op.dataset.cgopen,S.ro);return}},true);

/* v1275: a section can't silently vanish. Every section's name is also kept in t.secN; if videos still belong to a section that's missing
   from the list (e.g. lost in a sync), the section is put back with its name */
function attSecRepair(t){if(!t)return;attSecRecover(t);const S=t.secs=t.secs||[],ids=new Set(S.map(x=>x&&x.id)),N=t.secN=t.secN||{};let fix=false;
  S.forEach(x=>{if(x&&x.id&&x.name&&N[x.id]!==x.name)N[x.id]=x.name});
  (t.att||[]).forEach(a=>{if(a.sec&&!ids.has(a.sec)){ids.add(a.sec);S.push({id:a.sec,name:N[a.sec]||"Recovered section"});fix=true}});
  if(fix)setTimeout(()=>{try{save()}catch(_){}},0)}

/* v1276: bring back sections that were lost before v1275. The device keeps earlier copies of your data (taken before each merge with another
   device, plus the last synced copy). If an earlier copy has a section this task no longer has, and its videos are now under "No section",
   the section is put back with its name and position and those videos go back into it. Sections you removed yourself (with the confirm) stay removed. */
let secOld=null;
function secOldMap(){if(secOld)return secOld;secOld={};const add=d=>{try{(d&&d.passions||[]).forEach(p=>(p.tasks||[]).forEach(t=>{(t.secs||[]).forEach((x,i)=>{if(!x||!x.id)return;
    const k=t.id+"|"+x.id;if(secOld[k])return;secOld[k]={tid:t.id,id:x.id,name:x.name||"Section",i,mem:(t.att||[]).filter(a=>a.sec===x.id).map(a=>a.id)}})}))}catch(_){}};
  try{JSON.parse(localStorage.getItem("aot-snaps")||"[]").forEach(x=>add(x&&x.data))}catch(_){}try{add(syncBase)}catch(_){}return secOld}
const secTried=new Set();
function attSecRecover(t){if(secTried.has(t.id))return;secTried.add(t.id);const M=secOldMap(),S=t.secs=t.secs||[],have=new Set(S.map(x=>x&&x.id)),gone=new Set(t.secGone||[]),A=t.att||[];let n=0;
  Object.values(M).filter(o=>o.tid===t.id&&!have.has(o.id)&&!gone.has(o.id)).sort((a,b)=>a.i-b.i).forEach(o=>{const back=A.filter(a=>o.mem.includes(a.id)&&!a.sec);if(!back.length)return;
    S.splice(Math.min(o.i,S.length),0,{id:o.id,name:o.name});have.add(o.id);back.forEach(a=>a.sec=o.id);(t.secN=t.secN||{})[o.id]=o.name;n++});
  if(n)setTimeout(()=>{try{save();render();toast(n===1?"Brought back a lost section":"Brought back "+n+" lost sections")}catch(_){}},0)}
/* v1276: the playlist uses the theme's own panel colour (it was hard-coded navy) */
function plCol(c){const m=c.match(/rgba?\(([^)]+)\)/);if(m){const v=m[1].split(/[ ,\/]+/).filter(Boolean).map(Number);return [v[0],v[1],v[2],v.length>3?v[3]:1]}
  const k=c.match(/color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?\)/);if(k)return [k[1]*255,k[2]*255,k[3]*255,k[4]!=null?+k[4]:1];return [0,0,0,0]}
function plBg(el){const L=[];let p=el;while(p&&p.nodeType===1){const c=plCol(getComputedStyle(p).backgroundColor);if(c[3]>0)L.push(c);if(c[3]>=.99)break;p=p.parentElement}
  let r=[12,12,14];for(let i=L.length-1;i>=0;i--){const c=L[i],a=c[3];r=[c[0]*a+r[0]*(1-a),c[1]*a+r[1]*(1-a),c[2]*a+r[2]*(1-a)]}return `rgb(${r.map(x=>Math.round(x)).join(",")})`}
function plTheme(){if(plTheme.c)document.querySelectorAll(".att-strip").forEach(st=>{if(!st.style.getPropertyValue("--plbg"))st.style.setProperty("--plbg",plTheme.c)});/* last colour straight away (no measuring), checked again after the frame */cancelAnimationFrame(plTheme.r);plTheme.r=requestAnimationFrame(()=>{const L=[...document.querySelectorAll(".att-strip")].map(st=>{try{return [st,plBg(st)]}catch(_){return null}}).filter(Boolean);L.forEach(([st,c])=>{plTheme.c=c;if(st.style.getPropertyValue("--plbg")!==c)st.style.setProperty("--plbg",c)})})}
{const _ah=attHydrate;attHydrate=function(){const r=_ah.apply(this,arguments);try{plTheme()}catch(_){}return r}}

/* v1277: reorder playlist sections by dragging the grip on the section header (up/down in View 1, left/right in View 2) */
(()=>{let d=null;const blk=h=>h.closest(".att-sgrp")||h;
  const heads=()=>[...d.st.querySelectorAll(".att-sec-h[data-secid]:not(.loose)")].filter(h=>h!==d.h);
  document.addEventListener("pointerdown",e=>{const g=e.target.closest&&e.target.closest("[data-secgrip]");if(!g||e.button>0)return;e.preventDefault();e.stopPropagation();
    const h=g.closest(".att-sec-h"),st=h&&h.closest(".att-strip");if(!st)return;const [tid,sid]=g.dataset.secgrip.split(":"),x=st.closest(".mv2")?"x":"y",b=blk(h),r=b.getBoundingClientRect();
    const gh=b.cloneNode(true);gh.classList.add("sec-ghost");Object.assign(gh.style,{position:"fixed",left:r.left+"px",top:r.top+"px",width:r.width+"px",height:(x==="x"?r.height:Math.min(r.height,h.getBoundingClientRect().height))+"px",overflow:"hidden",zIndex:9800,pointerEvents:"none",margin:0});document.body.appendChild(gh);
    const ln=document.createElement("div");ln.className="sec-ins "+x;st.appendChild(ln);b.classList.add("sec-dragging");
    d={tid,sid,h,b,st,gh,ln,ax:x,x0:e.clientX,y0:e.clientY,r,id:e.pointerId,to:undefined,t:null};try{g.setPointerCapture(e.pointerId)}catch(_){}
    const tick=()=>{if(!d)return;const sr=d.st.getBoundingClientRect(),p=d.ax==="x"?d.px:d.py,lo=d.ax==="x"?sr.left:sr.top,hi=d.ax==="x"?sr.right:sr.bottom;if(p!=null){if(p<lo+44)d.st[d.ax==="x"?"scrollLeft":"scrollTop"]-=10;else if(p>hi-44)d.st[d.ax==="x"?"scrollLeft":"scrollTop"]+=10}d.t=requestAnimationFrame(tick)};d.t=requestAnimationFrame(tick)},true);
  document.addEventListener("pointermove",e=>{if(!d||e.pointerId!==d.id)return;e.preventDefault();d.px=e.clientX;d.py=e.clientY;
    if(d.ax==="x")d.gh.style.left=(d.r.left+e.clientX-d.x0)+"px";else d.gh.style.top=(d.r.top+e.clientY-d.y0)+"px";
    const H=heads(),sr=d.st.getBoundingClientRect();let to=null,at=null;
    for(const h of H){const R=blk(h).getBoundingClientRect(),c=d.ax==="x"?R.left+R.width/2:h.getBoundingClientRect().top+h.getBoundingClientRect().height/2;if((d.ax==="x"?e.clientX:e.clientY)<c){to=h.dataset.secid;at=d.ax==="x"?R.left:R.top;break}}
    if(to===null){const last=H.length?blk(H[H.length-1]):null;let end=null;if(last){if(d.ax==="x")end=last.getBoundingClientRect().right;else{let n=last,e2=last.getBoundingClientRect().bottom;while((n=n.nextElementSibling)&&!n.matches(".att-sec-h:not(.loose),.sec-ins")){if(n!==d.b)e2=Math.max(e2,n.getBoundingClientRect().bottom)}end=e2}}at=end}
    d.to=to;if(at==null){d.ln.style.display="none";return}d.ln.style.display="block";
    if(d.ax==="x"){d.ln.style.left=(at-sr.left+d.st.scrollLeft-2)+"px"}else{d.ln.style.top=(at-sr.top+d.st.scrollTop-1)+"px"}},{passive:false});
  const end=e=>{if(!d||(e&&e.pointerId!==d.id))return;const D=d;d=null;cancelAnimationFrame(D.t);D.gh.remove();D.ln.remove();D.b.classList.remove("sec-dragging");
    if(D.to===undefined)return;const t=findTaskAny(D.tid);if(!t||!t.secs)return;const S=t.secs,i=S.findIndex(x=>x.id===D.sid);if(i<0)return;const [x]=S.splice(i,1);
    let j=D.to===null?S.length:S.findIndex(q=>q.id===D.to);if(j<0)j=S.length;S.splice(j,0,x);if(i!==S.indexOf(x)||true){save();render()}};
  document.addEventListener("pointerup",end,true);document.addEventListener("pointercancel",end,true);
  /* a tap on the grip shouldn't do anything else */
  document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("[data-secgrip]")){e.preventDefault();e.stopPropagation()}},true)})();

/* v1390: press and hold a video tile, then drag it up/down across the sections and let go on a section to move it there */
(()=>{let d=null,pend=null,heldTouch=false;
  /* v1429: pressing anywhere on the video item (picture, name, date, empty part of the row) can lift it; only the 3 dots / its menu are left alone */
  const tileBtn=el=>{const tl=el&&el.closest&&el.closest(".att-strip .att-t");if(!tl||el.closest(".att-imore,.tk2-menu,input,textarea"))return null;return tl.querySelector(":scope>.att-open[data-attsel]")};
  const secOf=(x,y)=>{const el=document.elementFromPoint(x,y);if(!el)return null;
    let h=el.closest&&el.closest(".att-sec-h");if(h&&h.closest(".att-strip"))return h;
    const g=el.closest&&el.closest(".att-col,.att-sgrp");if(g&&g.closest(".att-strip"))return g.querySelector(".att-sec-h");
    let tl=el.closest&&el.closest(".att-strip>.att-t");if(tl){let n=tl;while((n=n.previousElementSibling)){if(n.matches&&n.matches(".att-sec-h"))return n}}return null};
  const clear=()=>document.querySelectorAll(".sec-drop").forEach(e=>e.classList.remove("sec-drop"));
  /* v1406: one place that shows the 3-dot menu for a held tile (timer, iPad touchcancel, contextmenu and iPad native drag all end up here) */
  /* v1454: hold = ~0.4 s the 3-dot dropdown opens and STAYS open while the finger holds still (no timer closes it). Moving the finger after it opened lifts the video for dragging (classify). */
  const menuOn=P=>{if(!P||P.menu)return;const bt=P.tile&&P.tile.isConnected&&P.tile.querySelector(".att-idots");if(!bt)return;P.menu=true;if(document.querySelector("body>.fmenu"))return;
    heldTouch=P.id==="t";try{navigator.vibrate&&navigator.vibrate(18)}catch(_){}window.__attNoClick=0;bt.click();window.__attHoldUp=P.id!=="t";fxOn(P)};
  const menuOff=P=>{if(!P||!P.menu)return;const bt=P.tile&&P.tile.querySelector(".att-idots");if(bt&&bt.getAttribute("aria-expanded")==="true"){window.__attNoClick=0;bt.click()}else document.querySelectorAll("body>.fmenu").forEach(m=>m.remove());heldTouch=false;window.__attHoldUp=false};
  /* v1432: looks like holding an app icon on the iPad home screen: press = shrink+dim, hold = pop up + everything else dims + menu under it, hold longer = menu goes, lifts for drag */
  const unp=()=>document.querySelectorAll(".att-t.att-press").forEach(x=>x.classList.remove("att-press"));
  const fxOff=()=>{unp();document.body.classList.remove("att-hold");document.querySelectorAll(".att-t.att-held").forEach(x=>x.classList.remove("att-held"))};
  const fxOn=P=>{const t=P.tile;if(!t||!t.isConnected)return;const r=t.getBoundingClientRect();unp();t.classList.add("att-held");document.body.classList.add("att-hold");
    const f=document.querySelector("body>.fmenu");if(!f)return;f.classList.add("held");const w=f.offsetWidth,h=f.offsetHeight,pad=r.height*.04;let top=r.bottom+pad+8,orgY="top";if(top+h>innerHeight-8){top=Math.max(8,r.top-pad-8-h);orgY="bottom"}
    f.style.top=top+"px";f.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left))+"px";f.style.transformOrigin=orgY+" left"};
  new MutationObserver(()=>{if(document.body.classList.contains("att-hold")&&!document.querySelector("body>.fmenu"))fxOff()}).observe(document.body,{childList:true});
  ["pointerup","pointercancel","touchend","touchcancel"].forEach(n=>document.addEventListener(n,()=>setTimeout(unp,0),true));
  /* v1434: how a touch is classified (same idea as dnd-kit's delay + tolerance): moving before the hold time = the finger is scrolling, so nothing starts; once the hold time is reached the item is "armed" (menu shown) and from then on MOVING the finger starts the drag at once, while holding still starts it after a further moment. Returns true when the drag has just begun. */
  const SCROLL_TOL=10,LIFT_MOVE=6;
  const classify=(P,x,y)=>{const m=Math.hypot(x-P.x,y-P.y);
    if(P.menu){if(m>LIFT_MOVE){clearTimeout(P.tm);begin();return true}return false}
    if(m>SCROLL_TOL){clearTimeout(P.tm);clearTimeout(P.pt);pend=null;unp()}return false};
  const arm=o=>{o.pt=setTimeout(()=>{if(pend===o&&o.tile&&o.tile.isConnected)o.tile.classList.add("att-press")},120);o.tm=setTimeout(()=>{if(pend!==o)return;menuOn(o)},400);return o};
  const begin=()=>{if(!pend)return;const P=pend;pend=null;menuOff(P);fxOff();const tile=P.tile,r=tile.getBoundingClientRect();
    /* v1428: the lifted copy is a small self-contained card (picture + name), so it looks the same wherever it is dragged */
    const im=tile.querySelector("img"),lb=tile.querySelector(".att-lbl"),gh=document.createElement("div");gh.className="att-gw"+(lb?"":" only");
    const gi=document.createElement("img");gi.alt="";gi.draggable=false;gi.src=im?(im.currentSrc||im.src):"";gh.appendChild(gi);
    if(lb){const sp=document.createElement("span"),bb=lb.querySelector("b"),sm=lb.querySelector("small"),b1=document.createElement("b"),s1=document.createElement("small");b1.textContent=bb?bb.textContent:"";s1.textContent=sm?sm.textContent:"";sp.appendChild(b1);sp.appendChild(s1);gh.appendChild(sp)}
    Object.assign(gh.style,{left:r.left+"px",top:r.top+"px",width:r.width+"px",height:r.height+"px"});document.body.appendChild(gh);tile.classList.add("dragging");document.body.classList.add("att-dragging");
    try{navigator.vibrate&&navigator.vibrate(12)}catch(_){}
    d={tid:P.tid,aid:P.aid,tile,gh,st:P.st,sc:P.st.classList.contains("cols")?P.st.querySelector(":scope>.att-cols"):P.st,dx:P.x-r.left,dy:P.y-r.top,id:P.id,px:P.x,py:P.y,x0:P.x,y0:P.y,zone:0,zt:0,to:undefined,t:null,mt:null,key:null,closedTo:undefined,grid:!!(typeof attTiles==="function"&&attTiles()),orig:(()=>{const h=headOf(tile);return (h?h.dataset.secid||"":"")+"|"+idsOf(h).join()})()};
    /* v1434: dragging NEVER scrolls by itself while the finger is in the middle of the list. It scrolls only when the finger is pushed right up against an edge (top / bottom / left / right) of the list or the screen, slowly, and only after it has lingered there a moment. The lists are also locked against finger scrolling for the whole drag (see CSS body.att-dragging) */
    /* v1436: while dragging, EVERYTHING that can scroll around the video (the lists, the panel, the whole page) is frozen under the finger. Each one scrolls only when the finger is pushed against its own edge, and an outer one only when the finger is at the edge of the screen itself. */
    const canS=(n,ax)=>{const c=getComputedStyle(n),o=ax==="y"?c.overflowY:c.overflowX;return (o==="auto"||o==="scroll")&&(ax==="y"?n.scrollHeight>n.clientHeight+1:n.scrollWidth>n.clientWidth+1)};
    const root=document.scrollingElement||document.documentElement;
    d.locks=[];for(let n=tile.parentElement;n;n=n.parentElement){if(n===document.body||n===document.documentElement){if(!d.locks.includes(root)&&(root.scrollHeight>root.clientHeight+1||root.scrollWidth>root.clientWidth+1))d.locks.push(root);continue}if(canS(n,"y")||canS(n,"x"))d.locks.push(n)}
    const frozen=[...d.locks,document.documentElement,document.body];d.freeze=frozen.map(n=>[n,n.style.overflow,n.style.overscrollBehavior]);
    frozen.forEach(n=>{n.style.setProperty("overflow","hidden","important");n.style.setProperty("overscroll-behavior","none","important")});
    const rect=n=>n===root?{left:0,top:0,right:innerWidth,bottom:innerHeight}:n.getBoundingClientRect();
    const tick=()=>{if(!d)return;const E=10,now=performance.now(),moved=Math.hypot(d.px-d.x0,d.py-d.y0)>16;let zy=0,zx=0,vs=null,hs=null,dy=0,dx=0;
      if(moved)for(const n of d.locks){const r=rect(n),lo=Math.max(r.top,0),hi=Math.min(r.bottom,innerHeight),l=Math.max(r.left,0),rr=Math.min(r.right,innerWidth);
        if(!vs&&n.scrollHeight>n.clientHeight+1){if(d.py<lo+E&&n.scrollTop>0){vs=n;zy=-1;dy=(lo+E-d.py)/E}else if(d.py>hi-E&&n.scrollTop+n.clientHeight<n.scrollHeight-1){vs=n;zy=1;dy=(d.py-(hi-E))/E}}
        if(!hs&&n.scrollWidth>n.clientWidth+1){if(d.px<l+E&&n.scrollLeft>0){hs=n;zx=-1;dx=(l+E-d.px)/E}else if(d.px>rr-E&&n.scrollLeft+n.clientWidth<n.scrollWidth-1){hs=n;zx=1;dx=(d.px-(rr-E))/E}}}
      const zone=zy*2+zx*5;if(zone!==d.zone){d.zone=zone;d.zt=now}
      if(zone&&now-d.zt>500){const rp=Math.min(1,(now-d.zt-500)/1500),sp=k=>Math.max(1,(1+3*rp)*Math.max(.5,Math.min(1,k)));if(zy)vs.scrollTop+=zy*sp(dy);if(zx)hs.scrollLeft+=zx*sp(dx)}
      hit();d.t=requestAnimationFrame(tick)};d.t=requestAnimationFrame(tick)};
  /* v1428: drag a video AMONG the other videos (like Trello / YouTube playlists): the others slide aside (FLIP animation) and the gap follows the finger; let go to drop it there; across sections too */
  const headOf=tl=>{const g=tl.closest(".att-col,.att-sgrp");if(g)return g.querySelector(".att-sec-h");let n=tl;while((n=n.previousElementSibling)){if(n.matches&&n.matches(".att-sec-h"))return n}return null};
  const bodyOf=h=>{const g=h&&h.closest(".att-col,.att-sgrp");return g?g.querySelector(".att-col-b,.att-sgrp-r"):null};
  const itemsOf=h=>{if(!h)return [];const b=bodyOf(h);if(b)return [...b.querySelectorAll(":scope>.att-t")];const o=[];let n=h.nextElementSibling;while(n&&!n.matches(".att-sec-h")){if(n.matches(".att-t"))o.push(n);n=n.nextElementSibling}return o};
  const idsOf=h=>itemsOf(h).map(x=>x.querySelector(":scope>.att-open[data-attsel]")).filter(Boolean).map(b=>b.dataset.attsel.split(":")[1]);
  const mark=h=>{clear();if(h){h.classList.add("sec-drop");const g=h.closest(".att-col,.att-sgrp");g&&g.classList.add("sec-drop")}};
  const flip=fn=>{const T=[...d.st.querySelectorAll(".att-t")].filter(x=>x!==d.tile),R=T.map(x=>x.getBoundingClientRect());fn();const M=[];
    T.forEach((x,i)=>{const r=x.getBoundingClientRect(),dx=R[i].left-r.left,dy=R[i].top-r.top;if(dx||dy){x.style.transition="none";x.style.transform=`translate3d(${dx}px,${dy}px,0)`;M.push(x)}});
    if(!M.length)return;void d.st.offsetWidth;requestAnimationFrame(()=>{M.forEach(x=>{x.style.transition="transform .2s cubic-bezier(.2,.7,.3,1)";x.style.transform=""});setTimeout(()=>M.forEach(x=>{x.style.transition=""}),260)})};
  /* v1483: nothing moves while dragging. The finger only picks a drop spot; a yellow line shows it (vertical between tiles in a grid, horizontal in a list) and the video is moved there when let go */
  const line=()=>{let l=document.querySelector(".att-dline");if(!l){l=document.createElement("div");l.className="att-dline";document.body.appendChild(l)}return l};
  const noLine=()=>{document.querySelectorAll(".att-dline").forEach(x=>x.remove())};
  /* v1487: which way a tile's neighbours run: side by side (sideways rows, grids) or stacked (lists) - read from the real layout, not from a setting */
  const flowX=n=>{const sb=[...(n.parentElement?n.parentElement.children:[])].filter(x=>x!==n&&x.classList&&x.classList.contains("att-t")),r=n.getBoundingClientRect();return sb.length?sb.some(x=>{const q=x.getBoundingClientRect();return Math.abs(q.top-r.top)<r.height*.5&&Math.abs(q.left-r.left)>8}):!!d.grid};
  const showLine=g=>{if(!g){noLine();return}const r=g.ref.getBoundingClientRect(),l=line(),G=5;
    if(g.x){l.className="att-dline v";Object.assign(l.style,{left:((g.before?r.left-G:r.right+G)-1.5)+"px",top:(r.top+4)+"px",width:"3px",height:Math.max(20,r.height-8)+"px"})}
    else{l.className="att-dline h";Object.assign(l.style,{left:(r.left+8)+"px",top:((g.before?r.top-2:r.bottom+2)-1.5)+"px",width:Math.max(20,r.width-16)+"px",height:"3px"})}};
  const hit=()=>{if(!d)return;const el=document.elementFromPoint(d.px,d.py);if(!el||!el.closest){showLine(d.tgt);return}const st=d.st,TL=d.tile;let act=null,key=null,tgt=undefined,hd=null;
    const tl=el.closest(".att-t");
    if(tl&&tl===d.tile){d.key=null;d.pend=null;d.tgt=null;d.closedTo=undefined;clear();noLine();return}
    if(tl&&st.contains(tl)&&tl.querySelector(":scope>.att-open[data-attsel]")){const r=tl.getBoundingClientRect(),fx=flowX(tl),before=fx?d.px<r.left+r.width/2:d.py<r.top+r.height/2;
      key=tl.querySelector(":scope>.att-open").dataset.attsel+(before?"<":">");if(key!==d.key){act=()=>before?tl.before(TL):tl.after(TL);tgt={ref:tl,before,x:fx};hd=headOf(tl)}}
    else if(!tl){const h=el.closest(".att-sec-h");
      if(h&&st.contains(h)){key="h"+(h.dataset.secid||"");if(key!==d.key){if(h.classList.contains("closed")){d.key=key;d.closedTo=h.dataset.secid||"";d.pend=null;d.tgt=null;noLine();mark(h);return}act=()=>{const b=bodyOf(h);b?b.prepend(TL):h.after(TL)};const f=itemsOf(h).find(x=>x!==d.tile);tgt=f?{ref:f,before:true,x:flowX(f)}:{ref:h,before:false,x:false};hd=h}}
      else{const g=el.closest(".att-col,.att-sgrp");if(g&&st.contains(g)){const b=g.querySelector(".att-col-b,.att-sgrp-r");key="g"+[...st.querySelectorAll(".att-col,.att-sgrp")].indexOf(g);if(b&&key!==d.key&&b.lastElementChild!==d.tile){act=()=>b.appendChild(TL);const L=[...b.querySelectorAll(":scope>.att-t")].filter(x=>x!==d.tile).pop();tgt=L?{ref:L,before:false,x:flowX(L)}:null;hd=g.querySelector(".att-sec-h")}}}}
    if(act){d.key=key;d.closedTo=undefined;d.pend=act;d.tgt=tgt||null;mark(hd)}
    showLine(d.tgt)};
  document.addEventListener("pointerdown",e=>{if(e.pointerType==="touch")return;const b=tileBtn(e.target);if(!b||e.button>0||d)return;
    if(window.attCmb)return;const tile=b.closest(".att-t"),st=b.closest(".att-strip");if(!tile||!st||tile.classList.contains("cmb-no"))return;
    const [tid,aid]=b.dataset.attsel.split(":"),t=findTaskAny(tid);if(!t)return;
    pend=arm({tid,aid,tile,st,x:e.clientX,y:e.clientY,id:e.pointerId,t0:Date.now()})},true);
  document.addEventListener("pointermove",e=>{if(pend&&e.pointerId===pend.id){if(!classify(pend,e.clientX,e.clientY))return}
    if(!d||e.pointerId!==d.id)return;e.preventDefault();d.px=e.clientX;d.py=e.clientY;d.gh.style.transform=`translate3d(${e.clientX-d.dx-parseFloat(d.gh.style.left)}px,${e.clientY-d.dy-parseFloat(d.gh.style.top)}px,0) scale(1.05)`},{passive:false,capture:true});
  const end=e=>{if(pend&&(!e||e.pointerId===pend.id)){clearTimeout(pend.tm);pend=null}
    if(!d||(e&&e.pointerId!==d.id&&!(d.id==="t"&&e.type==="pointerup"&&e.pointerType==="touch"&&Math.hypot(d.px-d.x0,d.py-d.y0)<16)))return;const D=d;d=null;clearTimeout(D.mt);cancelAnimationFrame(D.t);D.gh.remove();D.tile.classList.remove("dragging");document.querySelectorAll(".att-dline").forEach(x=>x.remove());if(D.pend&&!(e&&e.type==="pointercancel")&&Math.hypot(D.px-D.x0,D.py-D.y0)>=16)D.pend();(D.freeze||[]).forEach(([n,o,b])=>{n.style.removeProperty("overflow");n.style.removeProperty("overscroll-behavior");if(o)n.style.overflow=o;if(b)n.style.overscrollBehavior=b});document.body.classList.remove("att-dragging");clear();window.__attNoClick=Date.now();
    if(e&&e.type==="pointercancel"){render();return}if(Math.hypot(D.px-D.x0,D.py-D.y0)<16){render();return}
    const t=findTaskAny(D.tid),a=t&&(t.att||[]).find(x=>x.id===D.aid);if(!a){render();return}const was=a.sec||"";let secId,ids=null;
    if(D.closedTo!==undefined)secId=D.closedTo;else{const h=headOf(D.tile);if(!h){render();return}secId=h.dataset.secid||"";ids=idsOf(h);if(secId+"|"+ids.join()===D.orig){render();return}}
    if(ids)ids.forEach((id,i)=>{const q=t.att.find(x=>x.id===id);if(q)q.ord=i});
    else{const peers=t.att.filter(x=>(x.sec||"")===secId&&x!==a);a.ord=Math.min(0,...peers.map(x=>x.ord==null?-1e9:x.ord))-1}
    if(secId)a.sec=secId;else delete a.sec;save();render();
    if(was!==secId){const nm=secId?((t.secs||[]).find(x=>x.id===secId)||{}).name:"No section";toast("Moved to "+(nm||"section"))}};
  /* touch screens: follow the finger with touch events on the tile itself (iPad Safari cancels pointer events as soon as it thinks you are scrolling) */
  /* v1406: touch handling lives on the document from page load (iPad Safari ignores listeners added mid-touch), and a touchcancel while holding still = the iPad took over the hold, so show the menu.
     v1410: iPad stops sending touch events to the page if the element you first touched gets rebuilt (any re-render while the finger is down), so (1) re-renders wait until the finger is up and (2) the touched element also forwards its own touch events */
  const onTM=e=>{const q=e.touches[0];if(!q)return;
    if(pend&&pend.id==="t"){if(!classify(pend,q.clientX,q.clientY))return;e.preventDefault()}
    if(d&&d.id==="t"){e.preventDefault();d.px=q.clientX;d.py=q.clientY;d.gh.style.transform=`translate3d(${q.clientX-d.dx-parseFloat(d.gh.style.left)}px,${q.clientY-d.dy-parseFloat(d.gh.style.top)}px,0) scale(1.05)`}};
  const onTE=ev=>{if(pend&&pend.id==="t"){clearTimeout(pend.tm);pend=null}
    if(heldTouch){heldTouch=false;ev.preventDefault();window.__attHoldUp=false;return}
    if(d&&d.id==="t"){ev.preventDefault();end({pointerId:"t",type:"touchend"})}};
  const onTC=ev=>{heldTouch=false;
    if(d&&d.id==="t"){end({pointerId:"t",type:"pointercancel"});return}
    if(pend&&pend.id==="t"){const P=pend;clearTimeout(P.tm);pend=null;if(Date.now()-(P.t0||0)>150)menuOn(P)}};
  const flush=()=>{if(window.__attDefer&&!pend&&!d){window.__attDefer=0;try{render()}catch(_){}}};
  {const _r=render;render=function(){if(pend||d){window.__attDefer=1;return}return _r.apply(this,arguments)}}
  setInterval(flush,600);
  document.addEventListener("touchstart",e=>{heldTouch=false;if(d||e.touches.length!==1||window.attCmb)return;const b=tileBtn(e.target);if(!b)return;
    const tile=b.closest(".att-t"),st=b.closest(".att-strip");if(!tile||!st||tile.classList.contains("cmb-no"))return;const [tid,aid]=b.dataset.attsel.split(":"),t=findTaskAny(tid);if(!t)return;
    const f=e.touches[0];if(pend)clearTimeout(pend.tm);pend=arm({tid,aid,tile,st,x:f.clientX,y:f.clientY,id:"t",t0:Date.now()});
    const tg=e.target,fw=(fn)=>ev=>{if(!tg.isConnected)fn(ev)},m=fw(onTM),en=fw(onTE),c=fw(onTC),off=()=>{tg.removeEventListener("touchmove",m);tg.removeEventListener("touchend",en);tg.removeEventListener("touchend",off);tg.removeEventListener("touchcancel",c);tg.removeEventListener("touchcancel",off)};
    tg.addEventListener("touchmove",m,{passive:false});tg.addEventListener("touchend",en,{passive:false});tg.addEventListener("touchend",off);tg.addEventListener("touchcancel",c);tg.addEventListener("touchcancel",off)},{passive:true,capture:true});
  document.addEventListener("touchmove",onTM,{passive:false,capture:true});
  document.addEventListener("touchend",ev=>{onTE(ev);setTimeout(flush,0)},{passive:false,capture:true});
  document.addEventListener("touchcancel",ev=>{onTC(ev);setTimeout(flush,0)},{capture:true});
  document.addEventListener("pointerup",e=>{if(window.__attHoldUp&&e.pointerType!=="touch"){window.__attHoldUp=false;window.__attNoClick=Date.now()}},true);
  document.addEventListener("pointerup",end,true);document.addEventListener("pointercancel",end,true);
  document.addEventListener("click",e=>{if(window.__attNoClick&&Date.now()-window.__attNoClick<400&&e.target.closest&&e.target.closest(".att-strip .att-t")){e.preventDefault();e.stopImmediatePropagation();window.__attNoClick=0}},true);
  document.addEventListener("contextmenu",e=>{if(d||pend){e.preventDefault();if(pend)menuOn(pend);window.__attNoClick=Date.now();return}const tl=e.target.closest&&e.target.closest(".att-strip .att-t");const bt=tl&&tl.querySelector(".att-idots");if(bt){e.preventDefault();window.__attNoClick=0;bt.click();window.__attNoClick=Date.now()}},true);
  document.addEventListener("dragstart",e=>{if(e.target.closest&&e.target.closest(".att-strip")){e.preventDefault();if(pend){menuOn(pend);window.__attNoClick=Date.now()}}},true);
  document.addEventListener("selectstart",e=>{if((d||pend)&&e.target.closest)e.preventDefault()},true)})();

/* v1606: the whole page is what goes full screen for the viewer, so when the viewer closes by any route (×, Escape, swipe) leave full screen too */
new MutationObserver(()=>{const d=document,f=d.fullscreenElement||d.webkitFullscreenElement;if(f===d.documentElement&&!d.getElementById("attViewer")){try{(d.exitFullscreen||d.webkitExitFullscreen).call(d)}catch(_){}}}).observe(document.body,{childList:true});
/* v1416: one "View" button in the Media tab header; the tile / panel-location / scroll-sideways buttons it replaces stay in the DOM (hidden) and the menu items press them.
   v1420: the menu now SURVIVES a redraw of the page (it used to close on every render, which made it blink shut), and finds the live button again when an item is chosen */
(()=>{let M=null,B=null,VW=false;
 const close=()=>{if(M){M.remove();M=null}if(B){try{B.setAttribute("aria-expanded","false")}catch(_){}B=null}};
 const hdr=vw=>vw?document.querySelector("#attViewer .att-pl-h"):[...document.querySelectorAll(".att-pl-h")].find(h=>!h.closest("#attViewer"));
 const SEL={tile:".att-tilev",side:'[data-attvpos="side"]',below:'[data-attvpos="below"]',cols:"[data-seccols]",secvis:"[data-secvis]"};
 const sv=(h,sel,w,hh)=>{const e=h.querySelector(sel+" svg");return e?e.outerHTML.replace(/width="\d+"/,'width="'+w+'"').replace(/height="\d+"/,'height="'+hh+'"'):""};
 const open=b=>{close();const h=b.closest(".att-pl-h");if(!h)return;VW=!!b.closest("#attViewer");const q=k=>h.querySelector(SEL[k]);
  const R=[];
  if(q("tile"))R.push({k:"tile",ic:sv(h,SEL.tile,22,22),t:"Tile view",s:"Videos as a grid of tiles",on:q("tile").classList.contains("on")});
  if(q("side"))R.push({k:"side",ic:sv(h,SEL.side,28,19),t:"Side panel",s:"Playlist beside the video",on:q("side").getAttribute("aria-pressed")==="true"});
  if(q("below"))R.push({k:"below",ic:sv(h,SEL.below,28,19),t:"Bottom panel",s:"Playlist under the video",on:q("below").getAttribute("aria-pressed")==="true"});
  if(q("cols"))R.push({k:"cols",ic:sv(h,SEL.cols,22,22),t:"Scroll sideways",s:"Sections scroll left and right",on:q("cols").classList.contains("on")});
  if(!R.length)return;
  M=document.createElement("div");M.className="att-vmenu";M.setAttribute("role","menu");
  M.innerHTML=R.map((r,i)=>`<button type="button" role="menuitem" data-k="${i}" class="${r.on?"on":""}"><i>${r.ic}</i><span><b>${r.t}</b><small>${r.s}</small></span>${r.on?'<em>\u2713</em>':""}</button>`).join("");
  M.__R=R;document.body.appendChild(M);B=b;b.setAttribute("aria-expanded","true");
  const r=b.getBoundingClientRect(),w=Math.min(300,innerWidth-16);M.style.width=w+"px";M.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left))+"px";M.style.top=(r.bottom+6)+"px";M.style.zIndex="2147483000"};
 /* after a redraw the header is a new element: keep the menu, re-point it, and mark the new View button as open */
 const resync=()=>{if(!M)return;const h=hdr(VW);const nb=h&&h.querySelector("[data-attviewmenu]");if(!nb){close();return}if(nb!==B){B=nb;nb.setAttribute("aria-expanded","true")}};
 document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-attviewmenu]");
  if(b){e.preventDefault();e.stopPropagation();if(M)close();else open(b);return}
  const it=e.target.closest&&e.target.closest(".att-vmenu [data-k]");
  if(it&&M){e.preventDefault();e.stopPropagation();const r=M.__R[+it.dataset.k],vw=VW;close();const h=hdr(vw),el=h&&r&&h.querySelector(SEL[r.k]);if(el)el.click();return}
  if(M&&!(e.target.closest&&e.target.closest(".att-vmenu")))close()},true);
 document.addEventListener("keydown",e=>{if(M&&e.key==="Escape"){e.stopPropagation();close()}},true);
 window.addEventListener("resize",close);
 {const _r=render;render=function(){const x=_r.apply(this,arguments);if(M)resync();return x}}
})();

/* v1421: a redraw pulls the player out of the page and puts it back; if a video was playing, make sure it is still playing afterwards (iOS pauses it on the way) */
{const _r=render;render=function(){const pl=[...document.querySelectorAll("video")].filter(v=>!v.paused&&!v.ended);const x=_r.apply(this,arguments);if(pl.length)setTimeout(()=>pl.forEach(v=>{if(v.paused&&!v.ended&&v.isConnected){const q=v.play();q&&q.catch(()=>{})}}),80);return x}}
/* v1277: the compare button opens a dropdown of this task's saved comparisons. Only "New comparison" opens a window (to pick the 2 videos) */
let cdSt=null;
function cdClose(){const m=document.getElementById("cmpDrop");cdSt=null;if(m){m.classList.add("out");setTimeout(()=>m.remove(),160)}}
function cmpDrop(btn,tid,ro){const was=cdSt;if(was&&was.tid===tid&&document.getElementById("cmpDrop")){cdClose();return}const old=document.getElementById("cmpDrop");old&&old.remove();cdSt={tid,ro:!!ro,ren:null,btn};cdR()}
function cdR(){if(!cdSt)return;const S=cdSt,t=findTaskAny(S.tid);if(!t){cdClose();return}let m=document.getElementById("cmpDrop");
  if(!m){m=document.createElement("div");m.id="cmpDrop";m.setAttribute("role","menu");document.body.appendChild(m)}
  const C=(t.cmps||[]).slice().sort((a,b)=>(b.used||b.at||0)-(a.used||a.at||0)),th=a=>a?`<span class="cd-th">${attThumb(a)}</span>`:`<span class="cd-th cd-gone"></span>`;
  m.innerHTML=(S.ro?"":`<button type="button" class="cd-new" data-cdnew role="menuitem"><span class="cd-plus">+</span> New comparison</button>`)
   +(C.length?`<div class="cd-list">${C.map(c=>{const L=attFind(c.L&&c.L.src),R=attFind(c.R&&c.R.src),tr=(c.L&&c.L.t1!=null)||(c.R&&c.R.t1!=null);
      return `<div class="cd-row${attCmp&&attCmp.cid===c.id?" cur":""}"><button type="button" class="cd-open" data-cdopen="${c.id}" role="menuitem"><span class="cd-pair">${th(L)}${th(R)}</span><span class="cd-t">${S.ren===c.id?`<input class="cd-ren" data-cdren="${c.id}" value="${esc(c.name||"")}" aria-label="Name">`:`<b>${esc(c.name||"Comparison")}</b>`}<small>${new Date(c.at||Date.now()).toLocaleDateString(undefined,{month:"short",day:"numeric"})}${tr?" · trimmed":""}</small></span></button>${S.ro?"":`<button type="button" class="cd-more" data-cdmore="${c.id}" aria-label="More"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="12" cy="5" r="1.8" fill="currentColor"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><circle cx="12" cy="19" r="1.8" fill="currentColor"/></svg></button>`}</div>`}).join("")}</div>`
   :`<p class="cd-empty">No comparisons yet${S.ro?".":" · tap New comparison and pick 2 videos"}</p>`);
  cdPlace();attHydrate();const ri=m.querySelector(".cd-ren");if(ri){ri.focus({preventScroll:true});ri.select()}}
function cdPlace(){const m=document.getElementById("cmpDrop");if(!m||!cdSt)return;let b=cdSt.btn;if(!b||!b.isConnected){b=document.querySelector(`[data-cmpopen="${cdSt.tid}"]`)||document.querySelector(`[data-tkdfull="${cdSt.tid}"]`);cdSt.btn=b}
  /* v1282: drops down over the whole player + Media area of this task (from right under the title row), as drawn */
  const th=b&&b.closest&&b.closest(".tk2-thr"),area=th&&(th.querySelector(".tk2-media")||th.querySelector(".att-theater"));
  if(area){const A=area.getBoundingClientRect(),top=Math.max(8,A.top),hh=Math.max(160,Math.min(A.height,innerHeight-top-8));m.classList.add("wide");m.classList.remove("up");
    m.style.left=Math.max(0,A.left)+"px";m.style.width=Math.min(A.width,innerWidth)+"px";m.style.top=top+"px";m.style.maxHeight=hh+"px";return}
  m.classList.remove("wide");m.style.maxHeight="";
  const W=Math.min(340,innerWidth-16);m.style.width=W+"px";if(!b){m.style.left=(innerWidth-W)/2+"px";m.style.top="80px";return}const r=b.getBoundingClientRect(),H=m.offsetHeight;
  let x=Math.max(8,Math.min(r.right-W,innerWidth-W-8)),y=r.bottom+6;if(y+H>innerHeight-8&&r.top-6-H>8){y=r.top-6-H;m.classList.add("up")}else m.classList.remove("up");m.style.left=x+"px";m.style.top=Math.max(8,y)+"px"}
addEventListener("resize",cdPlace);addEventListener("scroll",()=>{if(cdSt)cdPlace()},true);
function cdRenDone(i,keep){const t=cdSt&&findTaskAny(cdSt.tid),c=t&&(t.cmps||[]).find(x=>x.id===i.dataset.cdren);if(c&&keep){const v=i.value.trim();if(v&&v!==c.name){c.name=v;save()}}if(cdSt){cdSt.ren=null;cdR()}}
document.addEventListener("keydown",e=>{const i=e.target.closest&&e.target.closest(".cd-ren");if(i){if(e.key==="Enter"){e.preventDefault();cdRenDone(i,true)}else if(e.key==="Escape")cdRenDone(i,false);return}if(e.key==="Escape"&&cdSt)cdClose()});
document.addEventListener("focusout",e=>{const i=e.target.closest&&e.target.closest(".cd-ren");if(i&&cdSt&&cdSt.ren)setTimeout(()=>{if(cdSt&&cdSt.ren===i.dataset.cdren)cdRenDone(i,true)},0)});
document.addEventListener("pointerdown",e=>{if(!cdSt)return;if(e.target.closest&&(e.target.closest("#cmpDrop")||e.target.closest("[data-cmpopen]")||e.target.closest(".aconf")))return;cdClose()},true);
document.addEventListener("click",async e=>{const m=e.target.closest&&e.target.closest("#cmpDrop");if(!m||!cdSt)return;e.preventDefault();e.stopPropagation();const S=cdSt,t=findTaskAny(S.tid);if(!t)return;
  if(e.target.closest(".cd-ren"))return;
  if(e.target.closest("[data-cdnew]")){cdClose();cmpGalSt={tid:S.tid,ro:false,pick:[],ren:null,only:true};cmpGalR();return}
  const mo=e.target.closest("[data-cdmore]");if(mo){const c=(t.cmps||[]).find(x=>x.id===mo.dataset.cdmore);if(!c)return;
    const v=await aotChoose({title:c.name||"Comparison",opts:[["ren","Rename"],["dup","Duplicate"],["del","Delete"]]});if(!cdSt)return;
    if(v==="ren"){S.ren=c.id;cdR();return}
    if(v==="dup"){const d=JSON.parse(JSON.stringify(c));d.id=cgId();d.name=(c.name||"Comparison")+" copy";d.at=Date.now();t.cmps=(t.cmps||[]).concat([d]);save();cdR();return}
    if(v==="del"){const ok=await aotChoose({title:"Delete this comparison?",text:"Only the comparison goes. The videos stay in your playlist.",opts:[["del","Delete"],["no","Keep"]]});if(ok==="del"){t.cmps=(t.cmps||[]).filter(x=>x.id!==c.id);save();if(attCmp&&attCmp.cid===c.id){const nx=(t.cmps||[]).slice().sort((a,b)=>(b.used||b.at||0)-(a.used||a.at||0))[0];cdClose();if(nx)cmpOpenSaved(S.tid,nx.id,S.ro);else{attCmp=null;cmpRender()}return}}if(cdSt)cdR();return}return}
  const op=e.target.closest("[data-cdopen]");if(op){const ro=S.ro,id=op.dataset.cdopen;cdClose();if(attCmp&&attCmp.cid===id)return;
    if(attCmp&&!attCmp.ro&&typeof cmpDirty==="function"&&cmpDirty()){const v=await aotChoose({title:"Save your changes?",text:"You changed the position, zoom, mirror or speed of this comparison and haven't saved.",opts:[["save","Save and switch"],["drop","Switch without saving"]]});if(!v)return;if(v==="save")cmpSave()}
    cmpOpenSaved(S.tid,id,ro)}},true);

/* v1278: section ⋮ → Rename puts the cursor in the section name */
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-secrenm]");if(!b)return;e.preventDefault();e.stopPropagation();try{fmClose()}catch(_){}
  const k=b.dataset.secrenm;window.secRen=k;render();setTimeout(()=>{const i=document.querySelector(`[data-secname="${k}"]`);if(i){i.focus({preventScroll:true});i.select()}},60)},true);
/* v1506: the title bar over the video hides after 2.5s without a touch while the video plays (shows again on any touch / mouse move, or when paused); --tk2-hh = its height so the player's own buttons sit just under it */
(()=>{let T=0;const thr=()=>document.querySelector(".tk2-thr");
  const playing=t=>{const v=t&&t.querySelector(".att-stage video");return !!(v&&!v.paused&&!v.ended)};
  const fit=t=>{if(t)t.classList.toggle("hasvid",!!t.querySelector(".att-stage"));const h=t&&t.querySelector(":scope>.tk2-thr-h");if(h&&t.querySelector(".att-stage")){if(fit.v&&!t.style.getPropertyValue("--tk2-hh"))t.style.setProperty("--tk2-hh",fit.v);cancelAnimationFrame(fit.r);fit.r=requestAnimationFrame(()=>{const v=h.offsetHeight+"px";fit.v=v;if(t.style.getPropertyValue("--tk2-hh")!==v)t.style.setProperty("--tk2-hh",v)})}};/* measured after the frame and written only when it changed */
  /* v1539: like YouTube — tap the video and the title fades in; tap it again while it shows and it hides; it fades out by itself after 4 s without a touch */
  const IDLE=4000,hide=()=>{const u=thr();if(u&&playing(u))u.classList.add("hdr-idle")};
  const wake=()=>{const t=thr();if(!t)return;fit(t);t.classList.remove("hdr-idle");clearTimeout(T);T=setTimeout(hide,IDLE)};
  const onVideo=e=>{const st=e.target.closest&&e.target.closest(".tk2-thr .att-stage");return !!st&&!e.target.closest("button,a,input,select,textarea,[role=slider],[role=button],.tvb-bar,.tvb-top,.att-more,.tvb-b,.tvb-seek")};
  document.addEventListener("pointerdown",e=>{if(!(e.target.closest&&e.target.closest(".tk2-thr")))return;const t=thr();
    if(e.pointerType!=="mouse"&&onVideo(e)&&t&&!t.classList.contains("hdr-idle")&&playing(t)){clearTimeout(T);hide();return}wake()},{passive:true,capture:true});
  ["pointermove","keydown"].forEach(k=>document.addEventListener(k,e=>{if(k==="pointermove"&&e.pointerType!=="mouse")return;if(e.target.closest&&e.target.closest(".tk2-thr"))wake()},{passive:true,capture:true}));
  document.addEventListener("play",e=>{if(e.target.closest&&e.target.closest(".tk2-thr .att-stage"))wake()},true);
  document.addEventListener("pause",e=>{if(e.target.closest&&e.target.closest(".tk2-thr .att-stage")){clearTimeout(T);const t=thr();t&&t.classList.remove("hdr-idle")}},true);
  {const _r=render;render=function(){const x=_r.apply(this,arguments);try{const t=thr();fit(t);if(t&&playing(t))wake()}catch(_){}return x}}
  addEventListener("resize",()=>{try{fit(thr())}catch(_){}})})();
/* v1490: one button beside View: collapse every section, or (when all are collapsed) expand them all */
function attSecGroups(t,A){const ids=new Set((t.secs||[]).map(x=>x.id)),g=(t.secs||[]).map(x=>x.id);if(A.some(a=>!a.sec||!ids.has(a.sec)))g.unshift("_loose");return g}
function attSecAllBtn(t,A){if(!(t.secs||[]).length)return "";const G=attSecGroups(t,A),CL=new Set(t.secClosed||[]),all=G.length&&G.every(k=>CL.has(k)),lab=all?"Expand all sections":"Collapse all sections";
  return `<button type="button" class="att-seccols att-secall" data-secall="${t.id}:${all?0:1}" aria-label="${lab}" title="${lab}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${all?'<path d="M7 9l5-5 5 5M7 15l5 5 5-5"/>':'<path d="M7 4l5 5 5-5M7 20l5-5 5 5"/>'}</svg></button>`}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-secall]");if(!b)return;e.preventDefault();e.stopPropagation();const [tid,v]=b.dataset.secall.split(":"),t=findTaskAny(tid);if(!t)return;
  const nx=v==="1"?attSecGroups(t,attVis(t)):[],was=new Set(t.secClosed||[]),ch=attSecGroups(t,attVis(t)).filter(k=>was.has(k)!==nx.includes(k));
  {const f=()=>{t.secClosed=nx;save();render()};f.data=()=>{t.secClosed=nx};secAnim(b,tid,ch,v!=="1",f)}},true);
/* v1281: tap a section header to collapse / expand it; renaming ends when the name field loses focus */
document.addEventListener("click",e=>{let b=e.target.closest&&e.target.closest("[data-sectog]");/* v1635: the whole header bar toggles, not just the 16px-tall name; its other buttons and the rename box keep their own jobs */if(!b&&e.target.closest){const h=e.target.closest(".att-sec-h");if(h&&!e.target.closest("button,input,a,[data-secgrip],[data-secmenu]"))b=h.querySelector("[data-sectog]")}if(!b)return;e.preventDefault();e.stopPropagation();const [tid,sid]=b.dataset.sectog.split(":"),t=findTaskAny(tid);if(!t)return;
  const C=new Set(t.secClosed||[]),open=C.has(sid);open?C.delete(sid):C.add(sid);{const f=()=>{t.secClosed=[...C];save();render()};f.data=()=>{t.secClosed=[...C]};secAnim(b,tid,[sid],open,f)}},true);
/* smooth open / close: the section's videos fold away (or unfold) instead of jumping. A section's videos are whatever sits between its header and the next header */
/* only the section's own videos (or its empty note / column body): the last section must not take the list's other rows with it */
function secItems(h){const L=[];let n=h.nextElementSibling;while(n&&n.matches(".att-t,.att-sgrp-empty,.att-col-b,.att-sgrp-r")){L.push(n);n=n.nextElementSibling}return L}
function secHead(root,tid,sid){return [...root.querySelectorAll("[data-sectog]")].find(b=>b.dataset.sectog===tid+":"+(sid||"_loose"))}
/* v1634: fold each video row itself (no wrapper box: the list's own styles keep applying, so thumbnails never change size mid-fold) */
function secFold(L,open,D,E,fin){if(!L.length){fin&&fin();return}const par=L[0].parentElement,cs=par&&getComputedStyle(par),g=cs?(parseFloat(cs.rowGap)||parseFloat(cs.gap)||0):0;
  /* the app's styles are !important, which beats CSS animations, so this drives the fold frame by frame with !important inline values. Everything is measured first, then written */
  const M=L.map(el=>{const c=getComputedStyle(el);return {el,H:el.getBoundingClientRect().height,mt:parseFloat(c.marginTop)||0,mb:parseFloat(c.marginBottom)||0,pt:parseFloat(c.paddingTop)||0,pb:parseFloat(c.paddingBottom)||0}});
  const P=["height","opacity","margin-top","margin-bottom","padding-top","padding-bottom","overflow","min-height","max-height"],ease=x=>1-Math.pow(1-x,3);
  const put=k=>M.forEach(m=>{const st=m.el.style,f=1-k;st.setProperty("overflow","hidden","important");st.setProperty("min-height","0px","important");st.setProperty("max-height","none","important");st.setProperty("height",(m.H*f)+"px","important");st.setProperty("opacity",String(f),"important");st.setProperty("margin-top",(m.mt*f)+"px","important");st.setProperty("margin-bottom",(m.mb*f-g*k)+"px","important");st.setProperty("padding-top",(m.pt*f)+"px","important");st.setProperty("padding-bottom",(m.pb*f)+"px","important")});
  const clear=()=>M.forEach(m=>P.forEach(q=>m.el.style.removeProperty(q)));
  const t0=performance.now();put(open?1:0);const step=now=>{const x=Math.min(1,(now-t0)/D),k=open?1-ease(x):ease(x);put(k);if(x<1)requestAnimationFrame(step);else{if(open)clear();fin&&fin()}};requestAnimationFrame(step)}
/* a tap during a fold waits for it to finish (two folds at once left the list out of step with what was saved) */
function secAnim(btn,tid,ids,open,done){if(secAnim.busy&&performance.now()-secAnim.busy<600)return;secAnim.busy=performance.now();setTimeout(()=>secAnim.busy=0,320);try{secAnim0(btn,tid,ids,open,done)}catch(e){console.warn("section fold",e);secAnim.busy=0;done()}}
function secAnim0(btn,tid,ids,open,done){const inV=!!btn.closest("#attViewer"),t=findTaskAny(tid),strip=btn.closest(".att-strip");
  /* no redraw: only this Media list changes, so nothing else on the page flashes. (Full screen and odd cases still redraw) */
  if(inV||!t||!strip||matchMedia("(prefers-reduced-motion: reduce)").matches||!ids.length){done();return}
  const E="cubic-bezier(.2,.7,.2,1)",D=240,H0=document.documentElement;H0.classList.add("secanim-on");clearTimeout(secAnim.t);secAnim.t=setTimeout(()=>H0.classList.remove("secanim-on"),D+500);
  const fresh=()=>{const A=attVis(t),cur=A.find(x=>x.id===(attSel||{})[t.id])||A[0];if(!cur)return null;const d=document.createElement("div");d.innerHTML=attStripHtml(t,A,cur,Math.max(0,A.indexOf(cur)));return d.firstElementChild};
  const head=(r,id)=>{const b=secHead(r,tid,id==="_loose"?"":id);return b&&b.closest(".att-sec-h")};
  const swapAll=F=>{const a=strip.querySelector("[data-secall]"),b=F&&F.querySelector("[data-secall]");if(a&&b)a.replaceWith(b)};
  done.data();try{save()}catch(_){}
  if(!open){let n=0,fin=0;const end=()=>{if(fin++)return;const F=fresh();ids.forEach(id=>{const h=head(strip,id),fh=F&&head(F,id);if(!h)return;const old=secItems(h);let last=old.length?old[old.length-1]:h;
        if(fh)secItems(fh).forEach(x=>{last.after(x);last=x});old.forEach(x=>x.remove());if(fh)h.replaceWith(fh)});swapAll(F);try{attHydrate()}catch(_){}};
    ids.forEach(id=>{const h=head(strip,id);if(!h)return;h.classList.add("closed");const L=secItems(h);if(!L.length)return;n++;secFold(L,false,D,E,()=>{if(--n===0)end()})});
    if(!n)end();else setTimeout(end,D+150);return}
  const F=fresh();if(!F){render();return}
  ids.forEach(id=>{const h=head(strip,id),fh=head(F,id);if(!h||!fh)return;const fi=secItems(fh);secItems(h).forEach(x=>x.remove());const cv=fh.querySelector(".att-secchev");h.replaceWith(fh);
    let last=fh;fi.forEach(x=>{last.after(x);last=x});if(cv)cv.animate([{transform:"rotate(0deg)"},{transform:"rotate(90deg)"}],{duration:D,easing:E});secFold(fi,true,D+40,E)});
  swapAll(F);try{attHydrate()}catch(_){}}
document.addEventListener("focusout",e=>{const i=e.target;if(!i||!i.matches||!i.matches("[data-secname]"))return;setTimeout(()=>{if(window.secRen===i.dataset.secname){window.secRen=null;render()}},120)});

/* v1281: the compare button goes straight into compare mode (last used comparison). No comparisons yet → the picker window. */
function cmpEnter(tid,ro){const t=findTaskAny(tid);if(!t)return;const C=(t.cmps||[]).slice().sort((a,b)=>(b.used||b.at||0)-(a.used||a.at||0));
  for(const c of C){if(attFind(c.L&&c.L.src)&&attFind(c.R&&c.R.src)){cmpOpenSaved(tid,c.id,ro);return}}
  if(ro){toast("No comparisons were made for this task");return}
  if((t.att||[]).length<2){toast("Add 2 videos or photos to compare them side by side");return}
  cmpGalSt={tid,ro:false,pick:[],ren:null,only:true};cmpGalR()}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-cmpswitch]");if(!b||!attCmp)return;e.preventDefault();e.stopPropagation();cmpDrop(b,attCmp.tid,!!attCmp.ro)},true);

/* v1445: grab bar on the edge of the projects panel: tap it, or drag it left / right, to close / open the panel (saved) */
(()=>{let d=null;
  let raf=0;
  /* v1449: the projects panel slides shut / open (width, spacing and fade together, one frame at a time, so it never snaps) */
  const slide=c=>{const all=[...document.querySelectorAll(".tkw")],body=document.querySelector(".tkw .tk2-body"),list=body&&(body.querySelector(":scope>.ptp-c1")||body.querySelector(".tk2-list")),flip=v=>all.forEach(x=>x.classList.toggle("pj-closed",v));
    if(raf){cancelAnimationFrame(raf);raf=0}
    if(!body||!list){flip(c);return}
    const clear=()=>{body.style.removeProperty("grid-template-columns");body.style.removeProperty("column-gap");["transform","clipPath","opacity","width","minWidth","justifySelf","overflow","willChange"].forEach(k=>list.style[k]="")};
    clear();if(c===body.closest(".tkw").classList.contains("pj-closed"))return;
    flip(false);const W=list.offsetWidth/* layout px: getBoundingClientRect is scaled by the page zoom on narrower iPads, which made the list a different width mid-slide than at rest */,cols=getComputedStyle(body).gridTemplateColumns.trim().split(/\s+/).length;
    /* v1528: Bootstrap columns (flex row): column 1 slides out to the left under the panel edge while column 2 widens */
    if(getComputedStyle(body).display.indexOf("flex")>=0){const side=body.querySelector(":scope>.ptp-c2")||body.querySelector(".tk2-side"),hc=side&&side.querySelector(".ptp-hcol");if(W<40||!side){flip(c);return}
      const hH=hc?hc.offsetHeight:0,D=480,t0=performance.now(),ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,S=(e,k,v)=>e.style.setProperty(k,v,"important");
      const fin=()=>{["width","min-width","max-width","flex","margin-left","opacity","will-change"].forEach(k=>list.style.removeProperty(k));["width","flex"].forEach(k=>side.style.removeProperty(k));if(hc)hc.style.removeProperty("height")};
      S(list,"width",W+"px");S(list,"min-width",W+"px");S(list,"max-width",W+"px");S(list,"flex","0 0 "+W+"px");S(list,"will-change","margin-left,opacity");S(side,"width","auto");S(side,"flex","1 1 0%");if(hc&&!c){/* opening: the block ends at the picture height */}if(hc&&c)S(hc,"height",hH+"px");
      const put=p=>{const w=W*(c?1-p:p);S(list,"margin-left",(w-W).toFixed(2)+"px");list.style.opacity=(.1+.9*(w/W)).toFixed(3)};put(0);
      const step=now=>{const t=Math.min(1,(now-t0)/D);put(ease(t));if(t<1){raf=requestAnimationFrame(step)}else{raf=0;fin();flip(c)}};raf=requestAnimationFrame(step);return}
    if(W<40||cols<2){flip(c);return}
    const gap=parseFloat(getComputedStyle(body).columnGap)||0,D=480,t0=performance.now(),ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
    list.style.width=W+"px";list.style.minWidth=W+"px";list.style.justifySelf="start";list.style.overflow="hidden";list.style.willChange="transform,opacity";
    const put=p=>{const w=W*(c?1-p:p),off=W-w;body.style.setProperty("grid-template-columns",w.toFixed(2)+"px minmax(0,1fr)","important");body.style.setProperty("column-gap",(gap*w/W).toFixed(2)+"px","important");
      list.style.transform="translateX("+(-off).toFixed(2)+"px)";list.style.clipPath="inset(0 0 0 "+off.toFixed(2)+"px)";list.style.opacity=(.1+.9*(w/W)).toFixed(3)};
    put(0);
    const step=now=>{const t=Math.min(1,(now-t0)/D);put(ease(t));if(t<1){raf=requestAnimationFrame(step)}else{raf=0;clear();flip(c)}};
    raf=requestAnimationFrame(step)};
  const set=c=>{slide(c);data.prefs=Object.assign({},data.prefs,{pjClosed:!!c});try{save()}catch(_){}};
  document.addEventListener("pointerdown",e=>{const h=e.target.closest&&e.target.closest("[data-pjgrab]");if(!h||e.button>0)return;e.preventDefault();e.stopPropagation();
    d={h,x0:e.clientX,id:e.pointerId,was:!!(data.prefs||{}).pjClosed,moved:false,done:false};h.classList.add("on");try{h.setPointerCapture(e.pointerId)}catch(_){}},true);
  document.addEventListener("pointermove",e=>{if(!d||e.pointerId!==d.id)return;const dx=e.clientX-d.x0;if(Math.abs(dx)>6)d.moved=true;if(d.done)return;
    if(!d.was&&dx<-40){d.done=true;set(true)}else if(d.was&&dx>40){d.done=true;set(false)}},{passive:true});
  const end=e=>{if(!d||(e&&e.pointerId!==d.id))return;const D=d;d=null;D.h.classList.remove("on");if(!D.moved&&e&&e.type==="pointerup")set(!D.was)};
  document.addEventListener("pointerup",end,true);document.addEventListener("pointercancel",end,true);
  document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("[data-pjgrab]")){e.preventDefault();e.stopPropagation()}},true)})();
/* v1283: drag the line between the folders and General tasks to give one more room and the other less (saved, as a share of the column) */
(()=>{let d=null;
  document.addEventListener("pointerdown",e=>{const h=e.target.closest&&e.target.closest("[data-tksplit]");if(!h||e.button>0)return;e.preventDefault();e.stopPropagation();
    const L=h.parentElement,g=L&&L.querySelector(".g-pjs");if(!g)return;d={h,L,g,y0:e.clientY,h0:g.getBoundingClientRect().height,H:L.getBoundingClientRect().height,id:e.pointerId};h.classList.add("on");L.classList.add("splitting");try{h.setPointerCapture(e.pointerId)}catch(_){}},true);
  document.addEventListener("pointermove",e=>{if(!d||e.pointerId!==d.id)return;e.preventDefault();const nh=Math.max(70,Math.min(d.H-90,d.h0+e.clientY-d.y0));d.f=nh/d.H;d.g.style.flex=`0 0 ${(d.f*100).toFixed(2)}%`},{passive:false});
  const end=e=>{if(!d||(e&&e.pointerId!==d.id))return;const D=d;d=null;D.h.classList.remove("on");D.L.classList.remove("splitting");if(D.f){data.prefs=Object.assign({},data.prefs,{pjSplit:+D.f.toFixed(4)});save()}};
  document.addEventListener("pointerup",end,true);document.addEventListener("pointercancel",end,true);
  document.addEventListener("dblclick",e=>{if(e.target.closest&&e.target.closest("[data-tksplit]")){const P=Object.assign({},data.prefs);delete P.pjSplit;data.prefs=P;save();render()}})})();

/* v1283: comparisons show in the Media panel as a playlist (rows like the videos), switched on by the compare button. × goes back to Media. */
window.cmpPlT=null;window.pcRen=null;try{window.cmpPlOn=localStorage.getItem("aot-cmppl")==="1"}catch(_){window.cmpPlOn=false}
const cmpPlSet=on=>{window.cmpPlOn=!!on;try{localStorage.setItem("aot-cmppl",on?"1":"0")}catch(_){}};
/* v1285: Comparisons is one mode for every task (was: only the task where it was switched on) */
function cmpPlToggle(tid){cmpPlSet(!window.cmpPlOn);if(window.cmpPlOn&&(data.prefs||{}).plHide)data.prefs=Object.assign({},data.prefs,{plHide:false});try{cdClose()}catch(_){}render()}
function cmpPlHtml(t){const C=(t.cmps||[]).slice().sort((a,b)=>(b.used||b.at||0)-(a.used||a.at||0)),ro=false,DOTS='<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>';
  const th=a=>a?`<span class="pc-h">${attThumb(a)}</span>`:`<span class="pc-h pc-gone"></span>`;
  const row=c=>{const L=attFind(c.L&&c.L.src),R=attFind(c.R&&c.R.src),k=t.id+":"+c.id,tr=(c.L&&c.L.t1!=null)||(c.R&&c.R.t1!=null),ren=window.pcRen===k;
    return `<div class="att-t pc-t"><button type="button" class="att-open" data-pcopen="${k}" aria-label="Open this comparison"><span class="pc-pair">${th(L)}${th(R)}</span></button>${ren?`<span class="att-lbl"><input class="att-renin pc-renin" data-pcrenin="${k}" value="${esc(c.name||"")}" placeholder="Name" maxlength="80" enterkeyhint="done"></span>`:`<button type="button" class="att-lbl" data-pcopen="${k}" tabindex="-1"><b>${esc(c.name||"Comparison")}</b><small>${new Date(c.at||Date.now()).toLocaleDateString(undefined,{month:"short",day:"numeric"})}${tr?" · trimmed":""}</small></button>`}${tr?`<span class="att-bdgs"><i title="Trimmed">${ICO_CUT}</i></span>`:""}${ro?"":`<span class="tk2-more att-imore"><button type="button" class="att-idots" data-tk2more aria-haspopup="menu" aria-expanded="false" aria-label="Options for this comparison">${DOTS}</button><div class="tk2-menu" role="menu"><button type="button" role="menuitem" data-pcswap="${k}"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h12l-3-3M17 17H5l3 3"/></svg><span>Swap sides</span></button><button type="button" role="menuitem" data-pcren="${k}">${I2.pen}<span>Rename</span></button><button type="button" role="menuitem" data-pcdup="${k}">${I2.dup}<span>Duplicate</span></button><button type="button" role="menuitem" class="del" data-pcdel="${k}">${I2.del}<span>Delete</span></button></div></span>`}</div>`};
  return `<div class="att-pl-h"><b>Comparisons</b><small>${C.length}</small>${ro?"":`<button type="button" class="att-secadd" data-pcnew="${t.id}" title="New comparison">+ New</button>`}<button type="button" class="att-plx" data-pcback="${t.id}" aria-label="Back to media" title="Back to media">×</button></div>`
    +(C.length?C.map(row).join(""):`<div class="pc-none">No comparisons yet${ro?"":" · tap + New and pick 2 videos from this task"}</div>`)}
function cmpPlApply(){if(!window.cmpPlOn)return;
  document.querySelectorAll(".att-strip").forEach(st=>{const ad=st.querySelector("[data-secadd]"),tid=st.dataset.pctid||(ad&&ad.dataset.secadd),t=tid&&findTaskAny(tid);if(!t)return;st.dataset.pctid=tid;st.classList.add("att-cmpl");st.innerHTML=cmpPlHtml(t)});
  /* a task with no videos yet: its empty Media side shows the Comparisons panel too */
  document.querySelectorAll(".att-none-pl").forEach(el=>{const th=el.closest("[data-tkthr]"),t=th&&findTaskAny(th.dataset.tkthr);if(!t)return;el.classList.add("pc-empty");el.innerHTML=`<div class="pc-eh"><b>Comparisons</b><small>0</small><button type="button" class="att-plx" data-pcback="${t.id}" aria-label="Back to media" title="Back to media">×</button></div><p>Add 2 videos to this task, then tap + New to compare them.</p>`});
  document.querySelectorAll("[data-cmpopen]").forEach(b=>b.classList.add("on"));const ri=document.querySelector(".pc-renin");if(ri&&document.activeElement!==ri){ri.focus({preventScroll:true});ri.select()}}
{const _ah2=attHydrate;attHydrate=function(){try{cmpPlApply()}catch(_){}return _ah2.apply(this,arguments)}}
const pcK=v=>{const [tid,cid]=v.split(":"),t=findTaskAny(tid);return {tid,cid,t,c:t&&(t.cmps||[]).find(x=>x.id===cid)}};
function pcRenDone(i,keep){const {c}=pcK(i.dataset.pcrenin);if(c&&keep){const v=i.value.trim();if(v&&v!==c.name){c.name=v;save()}}window.pcRen=null;render()}
document.addEventListener("keydown",e=>{const i=e.target.closest&&e.target.closest(".pc-renin");if(!i)return;if(e.key==="Enter"){e.preventDefault();pcRenDone(i,true)}else if(e.key==="Escape"){e.preventDefault();pcRenDone(i,false)}},true);
document.addEventListener("focusout",e=>{const i=e.target.closest&&e.target.closest(".pc-renin");if(i&&window.pcRen)setTimeout(()=>{if(window.pcRen===i.dataset.pcrenin)pcRenDone(i,true)},0)});
document.addEventListener("click",async e=>{const b=e.target.closest&&e.target.closest("[data-pcopen],[data-pcnew],[data-pcback],[data-pcren],[data-pcdup],[data-pcdel],[data-pcswap]");if(!b)return;e.preventDefault();e.stopPropagation();try{fmClose()}catch(_){}
  if(b.dataset.pcback){cmpPlSet(false);window.cmpPlT=null;render();return}
  if(b.dataset.pcnew){cmpGalSt={tid:b.dataset.pcnew,ro:false,pick:[],ren:null,only:true};cmpGalR();return}
  const k=b.dataset.pcopen||b.dataset.pcren||b.dataset.pcdup||b.dataset.pcdel||b.dataset.pcswap,{tid,c,t}=pcK(k);if(!c)return;
  if(b.dataset.pcswap){cmpSwapRec(c);save();if(attCmp&&attCmp.cid===c.id){const w=document.getElementById("attCmp");if(w)w.dataset.k="";cmpOpenSaved(tid,c.id,!!attCmp.ro)}render();toast("Swapped sides");return}
  if(b.dataset.pcopen){cmpOpenSaved(tid,c.id,false);return}
  if(b.dataset.pcren){window.pcRen=k;render();return}
  if(b.dataset.pcdup){const d=JSON.parse(JSON.stringify(c));d.id=cgId();d.name=(c.name||"Comparison")+" copy";d.at=Date.now();delete d.used;t.cmps=(t.cmps||[]).concat([d]);save();render();return}
  if(b.dataset.pcdel){const ok=await aotChoose({title:"Delete this comparison?",text:"Only the comparison goes. The videos stay in your playlist.",opts:[["del","Delete"],["no","Keep"]]});if(ok==="del"){t.cmps=(t.cmps||[]).filter(x=>x.id!==c.id);save();render()}}},true);
/* v1289: swap a comparison's sides — video 1 goes right, video 2 goes left; each keeps its own trim, position, mirror and speed */
function cmpSwapRec(c){const L=c.L;c.L=c.R;c.R=L;const m=/^(.+?) vs (.+)$/.exec(c.name||"");if(m)c.name=m[2]+" vs "+m[1];c.ed=Date.now()}
function cmpSwap(){const c=cmpRec();if(!c||!attCmp)return;if(typeof cmpDirty==="function"&&cmpDirty())cmpSave();else cmpSync();cmpSwapRec(c);save();
  const w=document.getElementById("attCmp");if(w)w.dataset.k="";cmpOpenSaved(attCmp.tid,c.id,!!attCmp.ro);try{render()}catch(_){}toast("Swapped sides")}
/* v1272: one load per video at a time (thumbnails + player were each starting their own full download), and videos that are only in your account stream straight away instead of waiting for the whole file */
const attURLp=new Map(),attDLp=new Map();
function attURL(a){if(attURLs.has(a.id))return Promise.resolve(attURLs.get(a.id));if(attURLp.has(a.id))return attURLp.get(a.id);const pr=attURL0(a).finally(()=>attURLp.delete(a.id));attURLp.set(a.id,pr);return pr}
function attKeep(a,pth){/* save a copy on this device in the background, once */if(attDLp.has(a.id))return;attDLp.set(a.id,(async()=>{for(let i=0;i<3;i++){try{const {data:d}=await sb.storage.from("models").download(pth);if(d){const bl=a.type&&d.type!==a.type?new Blob([d],{type:a.type}):d;await MDB.put(a.id,bl);return}}catch(_){}await new Promise(r=>setTimeout(r,4000))}})().finally(()=>attDLp.delete(a.id)))}
async function attStream(a,pth,why){try{const {data:sd,error:se}=await sb.storage.from("models").createSignedUrl(pth,21600);if(se){why.dl=String(se.message||se.error||se.statusCode||"error");return null}const u=sd&&(sd.signedUrl||sd.signedURL);if(!u)return null;attURLs.set(a.id,u);setTimeout(()=>{if(attURLs.get(a.id)===u)attURLs.delete(a.id)},sd.ms||21000000);attKeep(a,pth);return u}catch(e){why.dl=String(e&&e.message||e||"network error");return null}}
async function attURL0(a){if(a.flk&&a.url)return a.url;if(attURLs.has(a.id))return attURLs.get(a.id);let blob=await MDB.get(a.id);const why={local:!!blob,path:!!a.path,online:navigator.onLine,signed:!!(typeof sbOn==="function"&&sbOn())};
  if(!blob&&a.parts&&a.path&&typeof sbOn==="function"&&sbOn()){blob=await attDownParts(a);if(blob)MDB.put(a.id,blob);else why.dl="couldn't download all of it"}
  if(!blob&&a.path&&!a.parts&&typeof sbOn==="function"&&sbOn()){if(sb.storage.from("models").createSignedUrl){const u=await attStream(a,a.path,why);if(u)return u}else{try{const {data,error:de}=await sb.storage.from("models").download(a.path);if(de)why.dl=String(de.message||de.error||de.statusCode||"error");if(data){blob=a.type&&data.type!==a.type?new Blob([data],{type:a.type}):data;MDB.put(a.id,blob)}}catch(e){why.dl=String(e&&e.message||"network error")}}}
  /* not on this device and no saved link: look in your account's backup folder for a file with this video's name (the upload can finish after the link was lost) */
  if(!blob&&typeof sbOn==="function"&&sbOn()&&sbUser){try{let L=await attCloudList(),hit=L.find(f=>!/\.p\d+$/.test(f.name)&&(f.name.split(".")[0]===a.id||(a.src&&f.name.split(".")[0]===a.src)));if(!hit&&Date.now()-attCloudAt>15000){attCloudL=null;attCloudAt=Date.now();L=await attCloudList();hit=L.find(f=>!/\.p\d+$/.test(f.name)&&(f.name.split(".")[0]===a.id||(a.src&&f.name.split(".")[0]===a.src)))}
    if(hit&&sb.storage.from("models").createSignedUrl){const pth=sbUser.id+"/att/"+hit.name;if(!a.path){a.path=pth;attSetPath(a.id,pth)}const u=await attStream(a,pth,why);if(u)return u}
    else if(hit){const pth=sbUser.id+"/att/"+hit.name,{data:dl}=await sb.storage.from("models").download(pth);if(dl){blob=a.type&&dl.type!==a.type?new Blob([dl],{type:a.type}):dl;MDB.put(a.id,blob);if(!a.path){a.path=pth;attSetPath(a.id,pth)}}}}catch(e){}}
  if(!blob){why.cloud=typeof attCloudL!=="undefined";attWhy.set(a.id,why);return null}if(a.kind==="vid"&&!a.made&&!a.__mk){a.__mk=1;attMade(blob).then(md=>{if(md&&md.src!=="file"){let hit=false;(data.passions||[]).forEach(pp=>(pp.tasks||[]).forEach(t=>(t.att||[]).forEach(x=>{if(x.id===a.id&&!x.made){x.made=md.at;x.madeSrc=md.src;hit=true}})));if(hit){save();if(typeof softRender==="function")softRender()}}})}
  const u=URL.createObjectURL(blob);attURLs.set(a.id,u);return u}
let attCloudL=null;
function attCloudList(){if(!attCloudL){attCloudAt=Date.now();attCloudL=(async()=>{const out=[];for(let off=0;off<5000;off+=1000){const {data:l,error}=await sb.storage.from("models").list(sbUser.id+"/att",{limit:1000,offset:off});if(error||!l)break;out.push(...l);if(l.length<1000)break}return out})().catch(()=>{attCloudL=null;return []})}return attCloudL}
let attLinkFor=null,attBusy=null,attView=null;
/* theater: the big player keeps its element between redraws so a playing video doesn't restart */
const attSel={},attStageEls=new Map(),attMissTry=new Map();
/* v1323: combined video = its clips played back to back (oldest first); each clip keeps its own trim */
function attComboPlay(m,a,play){const P=(a.combo||[]).map(id=>attFind(id)).filter(Boolean);if(!P.length)return m;let i=0,ov=null,cur=m,nx=null,ready=-1,busy=false,noGap=false;const LS=[],sh={};const L=P.map(c=>tkEff(c)||0),pre=[];L.reduce((q,x,k)=>(pre[k]=q,q+x),0);
  /* v1328: gapless — the next clip is already loaded and parked on a hidden second player; at the join it just starts (cut / fade / dip / slide). Falls back to loading it on the fly (with a still of the last frame) if the parked one isn't ready. a.tr[k] = transition for join k, a.trans = default */
  const TR=n=>(a.tr&&a.tr[n-1])||a.trans||"fade";let ovT="fade";
  const px=new Proxy(sh,{get(t,k){if(typeof k==="string"&&k.slice(0,2)==="__")return sh[k];if(k==="addEventListener")return(ev,fn,o)=>{LS.push([ev,fn,o]);cur.addEventListener(ev,fn,o);if(nx)nx.addEventListener(ev,fn,o)};const v=cur[k];return typeof v==="function"?v.bind(cur):v},set(t,k,v){if(typeof k==="string"&&k.slice(0,2)==="__"){sh[k]=v;return true}cur[k]=v;return true}});
  const C=m.__cmb=sh.__cmb={a,P,pre,len:L.reduce((q,x)=>q+x,0),sw:false,i:()=>i,pos:()=>pre[i]+(cur.currentTime||0)-(P[i].t0||0),seek:sec=>{let j=P.length-1;for(let k=0;k<P.length;k++)if(sec<pre[k]+L[k]){j=k;break}const at=(P[j].t0||0)+Math.max(0,sec-pre[j]);if(j===i){try{cur.currentTime=at}catch(_){}}else{const was=!cur.paused;load(j,was,at)}}};
  const geo=(A,B)=>{B.style.cssText=`position:absolute;left:${A.offsetLeft}px;top:${A.offsetTop}px;width:${A.clientWidth}px;height:${A.clientHeight}px;object-fit:${getComputedStyle(A).objectFit};pointer-events:none;opacity:0;z-index:1`};
  const mkNx=()=>{if(nx||!cur.parentNode)return;const n=cur.cloneNode(false);[...n.attributes].forEach(x=>{if(x.name.slice(0,5)==="data-"||x.name==="controls"||x.name==="src")n.removeAttribute(x.name)});n.controls=false;n.preload="auto";n.playsInline=true;n.setAttribute("playsinline","");geo(cur,n);cur.parentNode.insertBefore(n,cur.nextSibling);LS.forEach(q=>n.addEventListener(q[0],q[1],q[2]));nx=n;hook(n)};
  const preload=k=>{ready=-1;if(k>=P.length)return;mkNx();if(!nx)return;const n=nx;attURL(P[k]).then(u=>{if(!u||nx!==n)return;n.src=u;n.addEventListener("loadedmetadata",()=>{try{n.currentTime=P[k].t0||0.01}catch(_){}},{once:true});n.addEventListener("seeked",()=>{if(nx===n)ready=k},{once:true});n.load()})};
  const snap=n=>{const T=n>0?TR(n):(a.trans||"fade");ovT=T;if(T==="cut"||!cur.parentNode)return;try{const h=cur.parentNode,cv=document.createElement("canvas"),w=cur.clientWidth||h.clientWidth,ht=cur.clientHeight||h.clientHeight,dp=Math.min(2,devicePixelRatio||1);cv.width=w*dp;cv.height=ht*dp;cv.className="tvb-snap";cv.style.cssText=`position:absolute;left:${cur.offsetLeft}px;top:${cur.offsetTop}px;width:${w}px;height:${ht}px;pointer-events:none;z-index:2;opacity:1`;const x=cv.getContext("2d");x.fillStyle=T==="white"?"#fff":"#000";x.fillRect(0,0,cv.width,cv.height);if((T==="fade"||T==="slide")&&cur.videoWidth){const r=Math.min(cv.width/cur.videoWidth,cv.height/cur.videoHeight),dw=cur.videoWidth*r,dh=cur.videoHeight*r;x.drawImage(cur,(cv.width-dw)/2,(cv.height-dh)/2,dw,dh)}if(ov)ov.remove();ov=cv;h.appendChild(cv)}catch(_){ov=null}};
  const lift=()=>{const o=ov;ov=null;C.sw=false;preload(i+1);if(!o)return;if(ovT==="slide"){o.style.transition="transform .38s cubic-bezier(.5,0,.2,1)";requestAnimationFrame(()=>{o.style.transform="translateX(-101%)"})}else{o.style.transition="opacity "+((ovT==="black"||ovT==="white")?".45s":".3s")+" ease";requestAnimationFrame(()=>{o.style.opacity="0"})}setTimeout(()=>o.remove(),520)};
  const load=(n,go,at,first)=>{i=n;const c=P[n];if(!first){C.sw=true;snap(n)}attURL(c).then(u=>{if(!u){lift();return}const e=cur;e.src=u;e.addEventListener("loadedmetadata",()=>{e.addEventListener("seeked",()=>{if(go){const pl=e.play();pl&&pl.catch(()=>{});e.addEventListener("playing",lift,{once:true})}else lift()},{once:true});try{e.currentTime=at!=null?at:(c.t0||0.01)}catch(_){lift()}},{once:true});e.load()})};
  const advance=()=>{const T=TR(i+1),A=cur,B=nx;busy=true;geo(A,B);B.muted=A.muted;B.volume=A.volume;B.playbackRate=A.playbackRate;i++;cur=B;nx=A;ready=-1;A.pause();
    const fin=()=>{A.style.transition="";A.style.opacity="0";B.style.transition="";B.style.transform="";B.style.opacity="1";B.style.zIndex="1";A.style.zIndex="0";busy=false;preload(i+1)};
    const go=()=>{const pl=B.play();pl&&pl.catch(()=>{cur=A;nx=B;i--;busy=false;noGap=true;[A,B].forEach(e=>{e.style.transition="";e.style.transform=""});A.style.opacity="1";B.style.opacity="0";A.style.zIndex="1";B.style.zIndex="0";load(i+1,true)})};
    if(T==="cut"){B.style.opacity="1";go();A.style.opacity="0";fin()}
    else if(T==="slide"){B.style.zIndex="2";B.style.transform="translateX(100%)";B.style.opacity="1";go();requestAnimationFrame(()=>{B.style.transition="transform .38s cubic-bezier(.5,0,.2,1)";B.style.transform="translateX(0)"});setTimeout(fin,420)}
    else if(T==="fade"){B.style.zIndex="2";go();requestAnimationFrame(()=>{B.style.transition="opacity .3s ease";B.style.opacity="1"});setTimeout(fin,340)}
    else{const h=A.parentNode,o=document.createElement("div");o.style.cssText=`position:absolute;left:${A.offsetLeft}px;top:${A.offsetTop}px;width:${A.clientWidth}px;height:${A.clientHeight}px;background:${T==="white"?"#fff":"#000"};opacity:0;z-index:3;pointer-events:none;transition:opacity .2s ease`;h.appendChild(o);requestAnimationFrame(()=>{o.style.opacity="1"});setTimeout(()=>{B.style.opacity="1";A.style.opacity="0";go();o.style.transition="opacity .25s ease";o.style.opacity="0";setTimeout(()=>{o.remove();fin()},260)},210)}};
  const next=()=>{if(C.sw||busy)return;if(i<P.length-1){if(!noGap&&nx&&ready===i+1)advance();else load(i+1,true)}else{cur.pause();const h=C.onend&&C.onend();if(h==="rep"){load(0,true)}else if(h!=="adv")load(0,false)}};
  const hook=e=>{e.addEventListener("ended",()=>{if(e===cur)next()})};hook(m);
  C.prime=()=>{if(!nx||noGap||nx.__pr||!nx.src)return;const was=nx.muted;nx.muted=true;const pl=nx.play();if(pl&&pl.then)pl.then(()=>{nx.pause();nx.muted=was;try{nx.currentTime=P[Math.min(i+1,P.length-1)].t0||0.01}catch(_){}nx.__pr=1}).catch(e=>{if(e&&e.name==="NotAllowedError")noGap=true});else{nx.pause();nx.muted=was}};
  let dead=false;C.destroy=()=>{dead=true;try{cur.pause()}catch(_){}if(nx){try{nx.pause();nx.removeAttribute("src");nx.load();nx.remove()}catch(_){}}if(ov){ov.remove();ov=null}};
  const tick=()=>{if(dead)return;requestAnimationFrame(tick);if(C.sw||busy||cur.paused)return;const c=P[i];if(!c)return;const end=c.t1!=null?c.t1:(cur.duration||1e9);if(cur.currentTime>=end-0.04)next()};requestAnimationFrame(tick);
  load(0,!!play,null,true);return px}
function attStageEl(tid,a){const k=tid+":"+a.id;if(attStageEls.has(k))return attStageEls.get(k);const y=a.kind==="yt"?ytId(a.url):null;
  const w=document.createElement("div");w.className="att-stage-in";
  if(a.kind==="aud")w.innerHTML=musFrame(a,false);
  else if(a.kind==="yt")w.innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${y}?playsinline=1&rel=0&modestbranding=1" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="YouTube video" loading="lazy"></iframe>`;
  else{const m=document.createElement(a.kind==="vid"?"video":"img");if(a.kind==="vid"){m.dataset.attid=a.id;m.controls=true;m.playsInline=true;m.setAttribute("playsinline","");m.setAttribute("webkit-playsinline","");m.preload="auto"}else m.alt=a.name||"Photo";w.appendChild(m);
    if(a.combo){m.controls=true;attPoster(a).then(pu=>{if(pu)m.poster=pu});{const px=attComboPlay(m,a,false);if(px.__cmb)px.__cmb.onend=()=>attvOnEnd(tid,a,px);px.addEventListener("play",()=>{px.__ae=0});tvBar(px,m.parentNode,true);if(window.__attpAuto===a.id){window.__attpAuto=null;setTimeout(()=>{const q=px.play();q&&q.catch(()=>{})},60)}}attStageEls.set(k,w);return w}
    attURL(a).then(u=>{if(!u){const wy=attWhy.get(a.id)||{};w.innerHTML='<p class="attv-miss">'+(!wy.signed?(DBX?"Connect your Dropbox to load this video.":"Sign in to load this video from your account."):!wy.online?"You're offline · this video isn't stored on this device.":wy.dl?"Couldn't download this video from your account ("+esc(wy.dl)+"). Retrying…":wy.path?"Getting this video from your account…":"This video file isn't on this device or in your account. Pick it again from your Photos and it goes back in place, with its trim, name and section kept.")+'</p>'+(!wy.dl&&!wy.path?'<div class="attv-btns"><button type="button" class="attv-relink" data-attrelink>Find my videos in Photos</button>'+(attMissInfo(a)?'<button type="button" class="attv-relink attv-det" data-attinfo="'+esc(a.id)+'">Video details</button>':"")+'</div>':"");attStageEls.delete(k);/* v1264: try again shortly — the other device may still be backing it up */const tries=(attMissTry.get(k)||0)+1;attMissTry.set(k,tries);if(tries>24){w.innerHTML='<p class="attv-miss">This video never finished backing up from the device it was added on. Open it there, or add it again.</p>';return}setTimeout(()=>{if(w.isConnected&&typeof softRender==="function")softRender()},tries<6?3000:10000);return}
      if(a.kind!=="vid"){m.src=u;return}/* same as the full-screen player (which plays on iPhone): plain file address, no "#t=" on it — iPhone won't play a saved video addressed that way */
      attPoster(a).then(pu=>{if(pu)m.poster=pu});
      const so=document.createElement("source");so.src=u;so.type=a.type||"video/mp4";m.appendChild(so);tvBar(m,m.parentNode,true);attWarmNext(findTaskAny(tid),a);
      m.addEventListener("loadedmetadata",()=>{try{m.currentTime=a.t0||0.01}catch(_){}},{once:true});
      m.addEventListener("ended",()=>attvOnEnd(tid,a,m));m.addEventListener("play",()=>{m.__ae=0});/* the page keeps this player between visits, so it must be able to hand over again */
      if(a.t1!=null){m.addEventListener("loadedmetadata",()=>{try{m.currentTime=a.t0||0}catch(_){}},{once:true});m.addEventListener("timeupdate",()=>{if(m.currentTime>=a.t1){m.pause();m.currentTime=a.t0||0;attvOnEnd(tid,a,m)}})}
      m.load();if(window.__attpAuto===a.id){window.__attpAuto=null;const go=()=>{const q=m.play();q&&q.catch(()=>{m.muted=true;const r=m.play();r&&r.catch(()=>{});toast("Playing without sound · tap the speaker")})};m.addEventListener("loadeddata",go,{once:true})}})}
  attStageEls.set(k,w);return w}
/* v1441: drag the gold corner of the video player to change its height only (the video inside grows with it). Smallest = the default wide strip, biggest = a square. The shape is saved as width / height in prefs.vpAr. */
/* the shape (width / height) of what is showing in the player: a video's own size, a photo's own size, YouTube = 16:9 */
function vpFitAr(st){const v=st.querySelector("video");if(v&&v.videoWidth&&v.videoHeight)return v.videoWidth/v.videoHeight;const i=st.querySelector(".att-slot img");if(i&&i.naturalWidth&&i.naturalHeight)return i.naturalWidth/i.naturalHeight;if(st.querySelector("iframe"))return 16/9;return 0}
/* v1495: the Snap button on the player turns this on/off (on by default) */
const vpSnapOn=()=>(data.prefs||{}).vpSnap!==false,vpSnapLbl=b=>{b.title=b.ariaLabel=vpSnapOn()?"Snap to the video's shape: on":"Snap to the video's shape: off";b.setAttribute("aria-pressed",String(vpSnapOn()))};
const SNAP_ICO='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4v7a3 3 0 0 0 6 0V4h4v7a7 7 0 0 1-14 0z"/><path d="M5 8h4M15 8h4"/></svg>';
const VP_SNAP=10;/* px: how close the bottom edge has to come before it snaps (10 = only when the black bars are almost gone) */
(()=>{const MIN_AR=3.6,MAX_AR=1;let g=null;
  document.addEventListener("pointerdown",e=>{const b=e.target.closest&&e.target.closest(".att-vp-grip");if(!b)return;const st=b.closest(".att-stage");if(!st)return;e.preventDefault();e.stopPropagation();
    const r=st.getBoundingClientRect();g={id:e.pointerId,b,st,y0:e.clientY,w:r.width,h0:r.height,ar:r.width/r.height};try{b.setPointerCapture(e.pointerId)}catch(_){}b.classList.add("on");document.body.classList.add("vp-sizing")},true);
  document.addEventListener("pointermove",e=>{if(!g||e.pointerId!==g.id)return;e.preventDefault();let h=Math.max(g.w/MIN_AR,Math.min(g.w/MAX_AR,g.h0+e.clientY-g.y0));
    /* v1489: magnet — when the player's shape comes close to the video's own shape (no black bars), it snaps to it; keep dragging and it lets go */
    const fit=vpSnapOn()?vpFitAr(g.st):0,ht=fit?g.w/fit:0,on=!!(fit&&ht>=g.w/MIN_AR-1&&ht<=g.w/MAX_AR+1&&Math.abs(h-ht)<=VP_SNAP);if(on)h=ht;g.st.classList.toggle("vp-snap",on);
    g.ar=g.w/h;g.st.style.setProperty("--vp-ar",g.ar.toFixed(4))},{passive:false,capture:true});
  const done=e=>{if(!g||(e&&e.pointerId!==g.id))return;const G=g;g=null;G.b.classList.remove("on");G.st.classList.remove("vp-snap");document.body.classList.remove("vp-sizing");try{G.b.releasePointerCapture(G.id)}catch(_){}
    data.prefs=data.prefs||{};data.prefs.vpAr=+G.ar.toFixed(3);save()};
  document.addEventListener("pointerup",done,true);document.addEventListener("pointercancel",done,true);
  document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest(".att-vp-grip")){e.preventDefault();e.stopPropagation()}},true)})();
/* swipe the big player left/right: the picture follows your finger and the next one slides in (like the portfolio covers)
   old version (jumped on release), kept for reference:
/* swipe the big player left/right to go to the next/previous item (like the portfolio covers) * /
(()=>{let sx=null,sy=0,st=null;
  document.addEventListener("touchstart",e=>{const g=e.target.closest&&e.target.closest(".att-stage");if(!g||e.touches.length>1){sx=null;return}const r=g.getBoundingClientRect(),y=e.touches[0].clientY;if(y>r.bottom-56){sx=null;return}sx=e.touches[0].clientX;sy=y;st=g},{passive:true});
  document.addEventListener("touchend",e=>{if(sx==null||!st)return;const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;sx=null;if(Math.abs(dx)<45||Math.abs(dx)<Math.abs(dy)*1.3)return;
    const tid=st.dataset.atttid,tk=findTaskAny(tid);if(!tk)return;const A=attVis(tk);if(A.length<2)return;const cur=A.findIndex(a=>a.id===(attSel[tid]||A[0].id));const nx=A[(Math.max(0,cur)+(dx<0?1:-1)+A.length)%A.length];
    st.querySelectorAll("video").forEach(v=>v.pause());attSel[tid]=nx.id;render()},{passive:true})})();
*/
(()=>{let g=null;
  const peekSrc=a=>a.kind==="aud"?Promise.resolve(a.cover||null):a.kind==="yt"?Promise.resolve(`https://i.ytimg.com/vi/${ytId(a.url)}/hqdefault.jpg`):a.kind==="vid"?attPoster(a):attURL(a);
  const mkPeek=(st,a,side)=>{const d=document.createElement("div");d.className="att-peek";d.style.transform=`translate3d(${side*100}%,0,0)`;const im=document.createElement("img");im.alt="";d.appendChild(im);
    peekSrc(a).then(u=>{if(u)im.src=u});st.appendChild(d);return d};
  document.addEventListener("touchstart",e=>{const st=e.target.closest&&e.target.closest(".att-stage");if(!st||e.touches.length>1||g)return;
    const r=st.getBoundingClientRect(),t=e.touches[0];if(t.clientY>r.bottom-56)return;   // leave the video's own timeline alone
    const tid=st.dataset.atttid,tk=findTaskAny(tid),A=(tk&&tk.att)||[];if(A.length<2)return;
    const ci=Math.max(0,A.findIndex(a=>a.id===(attSel[tid]||A[0].id)));
    g={st,tid,A,ci,x0:t.clientX,y0:t.clientY,t0:performance.now(),dx:0,axis:null,w:r.width,cur:st.querySelector(".att-slot"),pv:null,nx:null}},{passive:true});
  document.addEventListener("touchmove",e=>{if(!g)return;const t=e.touches[0],dx=t.clientX-g.x0,dy=t.clientY-g.y0;
    if(!g.axis){if(Math.abs(dx)<6&&Math.abs(dy)<6)return;g.axis=Math.abs(dx)>Math.abs(dy)?"x":"y";if(g.axis==="y"){g=null;return}
      const n=g.A.length;g.pv=mkPeek(g.st,g.A[(g.ci-1+n)%n],-1);g.nx=mkPeek(g.st,g.A[(g.ci+1)%n],1);g.st.classList.add("swiping");
      g.st.querySelectorAll("video").forEach(v=>v.pause())}
    e.preventDefault();g.dx=dx;const p=dx/g.w*100;
    g.cur.style.transform=`translate3d(${p}%,0,0)`;g.pv.style.transform=`translate3d(${p-100}%,0,0)`;g.nx.style.transform=`translate3d(${p+100}%,0,0)`},{passive:false});
  const end=()=>{if(!g)return;const G=g;g=null;if(G.axis!=="x")return;
    const fast=Math.abs(G.dx)/Math.max(1,performance.now()-G.t0)>0.35,go=Math.abs(G.dx)>G.w*0.22||(fast&&Math.abs(G.dx)>20),d=G.dx<0?1:-1;
    const E="transform .32s cubic-bezier(.22,.61,.36,1)";[G.cur,G.pv,G.nx].forEach(el=>el.style.transition=E);
    if(go){G.cur.style.transform=`translate3d(${-d*100}%,0,0)`;(d>0?G.nx:G.pv).style.transform="translate3d(0,0,0)";(d>0?G.pv:G.nx).style.transform=`translate3d(${d>0?-200:200}%,0,0)`}
    else{G.cur.style.transform="translate3d(0,0,0)";G.pv.style.transform="translate3d(-100%,0,0)";G.nx.style.transform="translate3d(100%,0,0)"}
    setTimeout(()=>{G.st.classList.remove("swiping");G.cur.style.transition="";G.cur.style.transform="";
      if(go){const n=G.A.length;attSel[G.tid]=G.A[(G.ci+d+n)%n].id;render()}else{G.pv.remove();G.nx.remove()}},330)};
  document.addEventListener("touchend",end,{passive:true});document.addEventListener("touchcancel",end,{passive:true})})();

function attWarm(){document.querySelectorAll(".att-stage[data-atttid]").forEach(st=>{const tk=findTaskAny(st.dataset.atttid),A=(tk&&tk.att)||[];if(A.length<2)return;const ci=Math.max(0,A.findIndex(a=>a.id===(attSel[tk.id]||A[0].id))),n=A.length;
  [A[(ci+1)%n],A[(ci-1+n)%n]].forEach(a=>{if(a.kind==="vid")attPoster(a);else if(a.kind==="img")attURL(a);else if(a.kind==="yt"){const im=new Image();im.src=`https://i.ytimg.com/vi/${ytId(a.url)}/hqdefault.jpg`}})})}
function attStages(){setTimeout(attWarm,60);/* no auto-scroll: picking a video never moves the Media list */
  document.querySelectorAll("[data-attstage]").forEach(st=>{const [tid,aid]=st.dataset.attstage.split(":"),t=findTaskAny(tid),a=t&&(t.att||[]).find(x=>x.id===aid);if(!a)return;
  const el=attStageEl(tid,a);if(el.parentNode!==st){st.innerHTML="";st.appendChild(el)}})}
const findTaskAny=id=>{for(const p of data.passions||[]){const t=(p.tasks||[]).find(x=>x.id===id);if(t)return t}return null};
const ICO_CUT='<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12"/></svg>';
const ICO_PIN='<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg>';
function cmpBadges(){const w=document.getElementById("attCmp");if(!w||!attCmp)return;const P=cmpPool(attCmp.tid);["L","R"].forEach(side=>{const it=P.find(x=>x.a.id===attCmp[side]),b=w.querySelector(`.acmp-p[data-side="${side}"] .acmp-bdg-at`);if(b)b.hidden=!(it&&it.a.view&&it.a.view.at!=null)})}
const ICO_LOCK='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
const ICO_UNLOCK='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-2"/></svg>';
const ICO_NOTIME='<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M10 2h4M4 4l16 18"/></svg>';
const ICO_MOVE='<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/></svg>';
const ATT_PLAY='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="rgba(0,0,0,.55)"/><path d="M10 8l6 4-6 4z" fill="#fff"/></svg>';
/* v1267: the date a video was actually recorded — read from the file itself (the iPhone's "creation date" tag, else the movie's own creation time), not the file's modified date, so trimming or exporting never changes it */
async function attMade(f){try{const N=f.size,CH=4*1024*1024,parts=[f.slice(0,Math.min(N,CH))];if(N>CH)parts.push(f.slice(Math.max(CH,N-CH),N));
  for(const part of parts){const u=new Uint8Array(await part.arrayBuffer());let txt="";for(let i=0;i<u.length;i+=8192)txt+=String.fromCharCode.apply(null,u.subarray(i,i+8192));
    const k=txt.indexOf("com.apple.quicktime.creationdate");if(k>=0){const m=/(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})?)/.exec(txt.slice(k));if(m){const iso=m[1].replace(/([+-]\d{2})(\d{2})$/,"$1:$2"),t=Date.parse(iso);if(t>631152000000&&t<Date.now()+864e5)return {at:t,src:"tag"}}}
    let i=txt.indexOf("mvhd");while(i>=4){const v=u[i+4];let sec=0;if(v===1){const dv=new DataView(u.buffer,u.byteOffset+i+8,8);sec=dv.getUint32(0)*4294967296+dv.getUint32(4)}else if(v===0&&i+12<=u.length){sec=new DataView(u.buffer,u.byteOffset+i+8,4).getUint32(0)}
      const t=(sec-2082844800)*1000;if(t>946684800000&&t<Date.now()+864e5)return {at:t,src:"mvhd"};i=txt.indexOf("mvhd",i+4)}}}catch(_){}
  return null}   /* no recorded date inside the file: show none rather than the modified date */
function attMadeTxt(a){if(!a||!a.made)return "";const d=new Date(a.made),y=d.getFullYear()!==new Date().getFullYear();return d.toLocaleDateString(undefined,{month:"short",day:"numeric",year:y?"numeric":undefined})+", "+d.toLocaleTimeString(undefined,{hour:"numeric",minute:"2-digit"})}
/* v1322: a combined video carries every date it was filmed on (a.dates) — shown as one row you swipe sideways, not stacked */
function attDates(a){const D=(a&&Array.isArray(a.dates)?a.dates:[]).filter(Boolean);return D.length>1?D.slice().sort((x,y)=>x-y):null}
function attMadeSm(a){const D=attDates(a);return D?`<small class="att-dates" aria-label="Filmed on ${D.length} days">${D.map(d=>`<i>${attMadeTxt({made:d})}</i>`).join("")}</small>`:(a.made?`<small>${attMadeTxt(a)}</small>`:"")}
function attThumb(a){const y=a.kind==="yt"?ytId(a.url):null;if(a.kind==="aud")return musThumb(a);
  return a.kind==="img"?`<img draggable="false" data-attsrc="${a.id}" alt="${esc(a.name||"Photo")}"><i class="att-vk" aria-hidden="true"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-8 8"/></svg></i>`:a.kind==="vid"?`<img data-attposter="${a.id}" alt="Video"><i class="att-play">${ATT_PLAY}</i><i class="att-vk" aria-hidden="true"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="13" height="12" rx="2"/><path d="M15.5 10.5l6-3.5v10l-6-3.5z"/></svg></i>`:`<img src="https://i.ytimg.com/vi/${y}/hqdefault.jpg" alt="YouTube video" loading="lazy"><i class="att-play att-yt">${ATT_PLAY}</i><i class="att-vk" aria-hidden="true"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="13" height="12" rx="2"/><path d="M15.5 10.5l6-3.5v10l-6-3.5z"/></svg></i>`}
/* v1238: media playlist sections — items grouped under named sections (t.secs = [{id,name}], each item's a.sec) */
/* v1322: videos inside a section go newest (top) to oldest (bottom) by the date they were filmed (upload date if the file has none) */
const attNew=(a,b)=>{const x=a.ord==null?-1e9:a.ord,y=b.ord==null?-1e9:b.ord;return x!==y?x-y:((b.made||b.at||0)-(a.made||a.at||0))};/* v1428: a.ord = the place you dragged a video to inside its section */
function attGroups(t,A,row){attSecRepair(t);const S=(t.secs||[]).filter(x=>x&&x.id);if(!S.length)return A.map(row).join("");const ids=new Set(S.map(x=>x.id)),idx=a=>A.indexOf(a);
  const loose=A.filter(a=>!a.sec||!ids.has(a.sec)).sort(attNew);
  const g2=((data.prefs||{}).mview===2),cols=!g2&&!attTiles()&&!!(data.prefs||{}).secCols,W=(h,body)=>cols?`<div class="att-col">${h}<div class="att-col-b">${body}</div></div>`:g2?`<div class="att-sgrp">${h}<div class="att-sgrp-r">${body}</div></div>`:h+body;
  const CL=new Set(t.secClosed||[]),CH=`<svg class="att-secchev" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>`;
  const out=(loose.length?W(`<div class="att-sec-h loose${CL.has("_loose")?" closed":""}" data-secid=""><button type="button" class="att-sectg" data-sectog="${t.id}:_loose" aria-expanded="${!CL.has("_loose")}">${CH}<span>No section</span></button><i>${loose.length}</i></div>`,CL.has("_loose")?"":loose.map(a=>row(a,idx(a))).join("")):"")
   +S.map(x=>{const its=A.filter(a=>a.sec===x.id).sort(attNew);return W(`<div class="att-sec-h${CL.has(x.id)?" closed":""}" data-secid="${x.id}"><button type="button" class="att-secgrip" data-secgrip="${t.id}:${x.id}" aria-label="Drag to reorder this section" title="Drag to reorder"><svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg></button>${window.secRen===t.id+":"+x.id?`<input data-secname="${t.id}:${x.id}" value="${esc(x.name)}" maxlength="40" aria-label="Section name" enterkeyhint="done">`:`<button type="button" class="att-sectg" data-sectog="${t.id}:${x.id}" aria-expanded="${!CL.has(x.id)}">${CH}<span>${esc(x.name)}</span></button>`}<i>${its.length}</i><span class="tk2-more att-secmore"><button type="button" class="att-idots" data-tk2more aria-haspopup="menu" aria-expanded="false" aria-label="Section options"><svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg></button><div class="tk2-menu" role="menu"><button type="button" role="menuitem" data-secrenm="${t.id}:${x.id}">${I2.pen}<span>Rename</span></button>${flkMenu(t,x)}<button type="button" role="menuitem" class="del" data-secdel="${t.id}:${x.id}">${I2.del}<span>Delete section</span></button></div></span></div>`,CL.has(x.id)?"":its.length?its.map(a=>row(a,idx(a))).join(""):`<div class="att-sgrp-empty" data-secdrop="${x.id}">Empty · drag a video here</div>`)}).join("");return cols?`<div class="att-cols">${out}</div>`:out}
/* v1347: full screen shows the playlist on the side, like YouTube's full screen */
const attVis=t=>(t.att||[]).filter(a=>!a.inCombo);/* v1323: clips folded into a combined video stay stored but are hidden from the list */
/* the playlist (also used inside the full-screen viewer) */
/* v1353: the full-screen viewer's playlist is the page's own playlist (same markup, same 2 view types) */
/* v1355: switching videos in the viewer is seamless: the next video loads on top, the old picture stays until the new one has a frame, then it fades in */
function attvInHtml(a){const y=a.kind==="yt"?ytId(a.url):null;if(a.kind==="aud")return musFrame(a,true);return a.kind==="yt"?`<iframe src="https://www.youtube-nocookie.com/embed/${y}?autoplay=1&playsinline=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="YouTube video"></iframe>`:a.kind==="vid"?`<video playsinline preload="auto" data-attfull data-attid="${a.id}"></video>`:`<img data-attfull alt="${esc(a.name||"Photo")}">`}
function attvWire(host,a){
  const tid=(attView||"").split(":")[0],auto=window.__attvAuto;window.__attvAuto=0;
  if(a.combo){const m=host.querySelector("[data-attfull]");if(m){const px=attComboPlay(m,a,true);if(px.__cmb)px.__cmb.onend=()=>attvOnEnd(tid,a,px);tvBar(px,m.parentNode)}}else if(a.kind!=="yt"&&a.kind!=="aud")attURL(a).then(u=>{const m=host.querySelector("[data-attfull]");if(!m)return;
    if(!u){const mp=document.createElement("div");mp.innerHTML='<p class="attv-miss">This file isn\'t on this device yet.</p>'+(attMissInfo(a)?'<button type="button" class="attv-relink attv-det" data-attinfo="'+esc(a.id)+'">Video details</button>':"");m.replaceWith(mp);return}
    if(a.kind!=="vid"){m.src=u;return}
    /* iPhone needs the video's type spelled out to play it from the phone's storage */
    const so=document.createElement("source");so.src=u;so.type=a.type||"video/mp4";m.appendChild(so);tvBar(m,m.parentNode);attWarmNext(findTaskAny(tid),a);
    m.addEventListener("ended",()=>attvOnEnd(tid,a,m));
    if(a.t1!=null){m.addEventListener("loadedmetadata",()=>{try{m.currentTime=a.t0||0}catch(_){}},{once:true});m.addEventListener("timeupdate",()=>{if(m.currentTime>=a.t1){m.pause();m.currentTime=a.t0||0;attvOnEnd(tid,a,m)}})}
    m.load();const pl=m.play();pl&&pl.catch(()=>{if(auto){/* the phone blocks sound on a video it starts by itself: start it muted rather than stall */m.muted=true;const q=m.play();q&&q.catch(()=>{});attvToast("Playing without sound · tap the speaker")}})})}
/* v1371: the section you are in stays pinned right under the "Media" header while the list scrolls, so no video row ever shows in a gap between the two */
/* v1373: sideways-rows view: the section you are in is shown by a copy laid over the top of the list, under the Media header, so the phone cannot draw video thumbnails over or around it */
function attPinCols(st){const hd=st.querySelector(":scope>.att-pl-h"),sc=st.querySelector(":scope>.att-cols");let pin=st.querySelector(":scope>.att-pinc");
  const off=()=>{if(pin)pin.style.display="none"};
  if(!hd||!sc){off();return}
  const cols=[...sc.querySelectorAll(":scope>.att-col")];if(!cols.length||sc.scrollTop<=0){off();return}
  const t0=sc.getBoundingClientRect().top;let k=-1;cols.forEach((c,i)=>{if(c.getBoundingClientRect().top<=t0+1)k=i});if(k<0){off();return}
  const head=cols[k].querySelector(":scope>.att-sec-h");if(!head){off();return}
  if(!pin){pin=document.createElement("div");pin.className="att-pinc";st.appendChild(pin)}
  if(pin.__h!==head||pin.__n!==head.innerHTML){pin.__h=head;pin.__n=head.innerHTML;const c=head.cloneNode(true);[c,...c.querySelectorAll("*")].forEach(e=>{[...e.attributes].forEach(a=>{if(/^(data-|id$|draggable)/.test(a.name)&&a.name!=="data-secid")e.removeAttribute(a.name)})});c.classList.remove("closed");const w=document.createElement("div");w.className="att-col";w.appendChild(c);pin.replaceChildren(w)}
  const h0=head.offsetHeight||36,nx=cols[k+1],gap=nx?t0+h0-nx.getBoundingClientRect().top:0;
  pin.style.display="block";pin.style.top=sc.offsetTop+"px";pin.style.height=h0+"px";pin.style.background=getComputedStyle(hd).backgroundColor;pin.style.transform=gap>0?"translateY("+(-Math.min(gap,h0))+"px)":""}
function attPin(st){if(!st||!st.classList||!st.classList.contains("att-strip"))return;if(st.classList.contains("cols")){const o=st.querySelector(":scope>.att-pinc");if(o)o.remove();return}const hd=st.querySelector(":scope>.att-pl-h");let pin=st.querySelector(":scope>.att-pin");
  const off=()=>{if(pin){pin.style.display="none";pin.style.marginBottom="0"}};
  if(!hd||st.classList.contains("cols")){off();return}
  const heads=[...st.querySelectorAll(":scope>.att-sec-h")];if(!heads.length){off();return}
  const hb=hd.getBoundingClientRect().bottom;let cur=null;heads.forEach(h=>{if(h.getBoundingClientRect().top<=hb+1)cur=h});
  if(!cur){off();return}
  if(!pin){pin=document.createElement("div");pin.className="att-pin";hd.after(pin);pin.addEventListener("click",()=>{const c=pin.__h,id=c&&c.dataset.secid,h=c&&(c.isConnected?c:[...st.querySelectorAll(":scope>.att-sec-h")].find(x=>x.dataset.secid===id)),b=h&&h.querySelector("[data-sectog]");if(b)b.click()})/* v1635: the pinned copy sits on top of the section header, so a tap on it opens / closes that section (it used to only scroll) */}
  if(pin.__h!==cur||pin.__n!==cur.innerHTML){pin.__h=cur;pin.__n=cur.innerHTML;const c=cur.cloneNode(true);[c,...c.querySelectorAll("*")].forEach(e=>{[...e.attributes].forEach(a=>{if(/^(data-|id$|draggable)/.test(a.name)&&a.name!=="data-secid")e.removeAttribute(a.name)})});c.classList.remove("closed");pin.replaceChildren(c)}
  pin.style.display="block";pin.style.top=hd.offsetHeight+"px";{const nx=heads[heads.indexOf(cur)+1],h0=cur.offsetHeight||36,gap=nx?hb+h0-nx.getBoundingClientRect().top:0;pin.style.transform=gap>0?"translateY("+(-Math.min(gap,h0))+"px)":""}pin.style.background=getComputedStyle(hd).backgroundColor;const h=cur.offsetHeight||36;pin.style.height=h+"px";pin.style.marginBottom=(-h)+"px"}
document.addEventListener("scroll",e=>{const t=e.target;if(!t||!t.classList)return;if(t.classList.contains("att-strip"))attPin(t);else if(t.classList.contains("att-cols")&&t.parentNode)attPin(t.parentNode)},true);
/* v1358: play modes in the full-screen viewer: in order (section by section) · shuffle · repeat · one per section, then the next round */
function attvMode(){const m=(data.prefs||{}).plMode;return m==="shuffle"||m==="repeat"||m==="round"?m:"order"}
function attvModeShort(m){return m==="shuffle"?"Shuffle":m==="repeat"?"Repeat":m==="round"?"Rounds":"Play all"}
function attvModeLbl(m){return m==="shuffle"?"Shuffle":m==="repeat"?"Repeat this video":m==="round"?"One from each section, then the next round":"Play everything in order, section by section"}
function attvModeIco(m){const P={order:'<path d="M4 6h9M4 12h9M4 18h9"/><path d="M15.5 6.5l6.5 5.5-6.5 5.5z" fill="currentColor"/>',shuffle:'<path d="M3 7h3.5c5 0 5 10 10.5 10H21M3 17h3.5c1.8 0 3-.9 3.9-2.2M13.6 9.2C14.5 7.9 15.4 7 17 7h4"/><path d="M18.5 4.5L21 7l-2.5 2.5M18.5 14.5L21 17l-2.5 2.5"/>',repeat:'<path d="M17 2l3 3-3 3"/><path d="M4 11V9a4 4 0 014-4h12"/><path d="M7 22l-3-3 3-3"/><path d="M20 13v2a4 4 0 01-4 4H4"/><path d="M11 10.5l1.4-1v6" stroke-width="1.8"/>',round:'<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>'};return `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[m]||P.order}</svg>`}
function attvModeCycle(){const L=["order","shuffle","repeat","round"],n=L[(L.indexOf(attvMode())+1)%4];data.prefs=Object.assign({},data.prefs,{plMode:n});window.__plShuf=null;try{save()}catch(_){}document.querySelectorAll(".acmp-mode").forEach(b=>{b.innerHTML=attvModeIco(n);b.title=b.ariaLabel=attvModeLbl(n);b.dataset.lb=attvModeShort(n)});if(document.getElementById("attViewer"))attvToast(attvModeLbl(n));else toast(attvModeLbl(n))}
function attvToast(msg){/* the page's own toast sits behind a full-screen element, so the viewer shows its own */const h=document.querySelector("#attViewer .attv-in:last-of-type")||document.querySelector("#attViewer .attv-in");if(!h)return;h.querySelectorAll(".attv-toast").forEach(e=>e.remove());const e=document.createElement("div");e.className="attv-toast";e.textContent=msg;h.appendChild(e);setTimeout(()=>e.classList.add("out"),1500);setTimeout(()=>e.remove(),1900)}
function attvSeq(t,round){const A=attVis(t).filter(a=>a.kind==="vid"),S=(t.secs||[]).filter(x=>x&&x.id);if(!S.length)return A;const ids=new Set(S.map(x=>x.id)),G=[],lo=A.filter(a=>!a.sec||!ids.has(a.sec)).sort(attNew);if(lo.length)G.push(lo);S.forEach(x=>{const g=A.filter(a=>a.sec===x.id).sort(attNew);if(g.length)G.push(g)});
  if(!round)return G.flat();const o=[],n=Math.max(0,...G.map(g=>g.length));for(let k=0;k<n;k++)G.forEach(g=>{if(g[k])o.push(g[k])});return o}
function attvPick(t,a,mode){const q=attvSeq(t,mode==="round");if(!q.length)return null;
  if(mode==="shuffle"){const W=window.__plShuf&&window.__plShuf.t===t.id?window.__plShuf:(window.__plShuf={t:t.id,u:new Set()});W.u.add(a.id);let c=q.filter(x=>!W.u.has(x.id));if(!c.length){W.u.clear();W.u.add(a.id);c=q.filter(x=>x.id!==a.id)}if(!c.length)return a;return c[Math.floor(Math.random()*c.length)]}
  const i=q.findIndex(x=>x.id===a.id);return i<0?q[0]:(q[i+1]||null)}
/* the video reached its end (or its trimmed end): repeat it, or move on to the next one the mode picks */
function attvOnEnd(tid,a,m){const _t=findTaskAny(tid),_cur=_t&&(attSel[tid]||(attVis(_t)[0]||{}).id);if(m.__ae||(attView?attView!==tid+":"+a.id:(_cur!==a.id||!m.isConnected)))return;m.__ae=1;const t=findTaskAny(tid);if(!t)return"";const mode=attvMode();
  const again=()=>{m.__ae=0;if(m.__cmb)return"rep";try{m.currentTime=a.t0||0}catch(_){}const q=m.play();q&&q.catch(()=>{});return"rep"};
  if(mode==="repeat")return again();
  const n=attvPick(t,a,mode);if(!n)return"";if(n.id===a.id)return again();
  if(!attView){/* the page player: pick the next one the same way tapping its tile does */window.__attpAuto=n.id;document.querySelectorAll(`[data-attstage^="${tid}:"] video`).forEach(v=>v.pause());attSel[tid]=n.id;render();attpPlay(tid,n.id);return"adv"}
  window.__attvAuto=1;attView=tid+":"+n.id;attSel[tid]=n.id;window.attFsSync=1;attHydrate();return"adv"}
function attvSwap(v,t,a){v.dataset.k=attView;
  const A=attVis(t),i=A.findIndex(x=>x.id===a.id),pl=v.querySelector(".attv-pl");
  if(pl){pl.querySelectorAll(".att-t.on").forEach(e=>e.classList.remove("on"));pl.querySelectorAll(".att-open[data-attsel]").forEach(b=>{const on=b.dataset.attsel===t.id+":"+a.id;b.setAttribute("aria-pressed",on);if(on&&b.closest(".att-t"))b.closest(".att-t").classList.add("on")});const sm=pl.querySelector(".att-strip:not(.att-cmpl) .att-pl-h small");if(sm)sm.textContent=(i+1)+" / "+A.length}
  const all=[...v.querySelectorAll(".attv-in")];all.slice(0,-1).forEach(e=>e.remove());const cur=all[all.length-1];
  const nx=document.createElement("div");nx.className="attv-in attv-nx";nx.innerHTML=attvInHtml(a);cur.after(nx);attvWire(nx,a);
  let fin=0;const done=()=>{if(fin)return;fin=1;nx.classList.add("rdy");setTimeout(()=>{cur.remove();nx.classList.remove("attv-nx","rdy")},260)};
  const m=nx.querySelector("video,img,iframe");
  if(m){const ev=m.tagName==="VIDEO"?"loadeddata":"load";m.addEventListener(ev,done,{once:true});m.addEventListener("error",done,{once:true})}
  setTimeout(done,a.kind==="yt"?900:1800)}
function attvPanelHtml(t,a){const A=attVis(t),i=Math.max(0,A.findIndex(x=>x.id===a.id));let h=attStripHtml(t,A,a,i);
  /* v1359: the Comparisons button, same icon as the page's, so the full-screen playlist can switch to Comparisons too */
  h=h.replace('<button type="button" class="att-secadd att-secplus"',`<button type="button" class="att-ic att-ic-cmp att-vcmp${cmpPool(t.id).length<2?" dim":""}" data-cmpopen="${t.id}" aria-label="Comparisons" title="Comparisons"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="1.8" y="5" width="8" height="14" rx="2"/><rect x="14.2" y="5" width="8" height="14" rx="2"/><path d="M10.2 12h3.6M12.4 9.8l1.7 2.2-1.7 2.2"/></svg></button><span class="att-vpos" role="group" aria-label="Playlist location"><button type="button" data-attvpos="side" aria-pressed="${!attvBelow()}" title="View 1: playlist at the side"><svg viewBox="0 0 48 32" width="22" height="15" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="42" height="24" rx="3"/><path d="M31 4v24"/><path d="M35 10h6M35 16h6M35 22h6" stroke-width="2.2"/></svg></button><button type="button" data-attvpos="below" aria-pressed="${attvBelow()}" title="View 2: playlist below"><svg viewBox="0 0 48 32" width="22" height="15" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="42" height="24" rx="3"/><path d="M3 19h42"/><path d="M9 24h6M21 24h6M33 24h6" stroke-width="2.2"/></svg></button></span><button type="button" class="att-secadd att-secplus"`);
  return `<div class="attv-pl"><div class="tk2-thr mv1"><div class="att-theater has-pl">${h}</div></div></div>`}
function attvScroll(root){const g=[];root&&root.querySelectorAll(".att-strip,.att-cols,.att-col-b").forEach(e=>g.push([e.className,e.scrollTop,e.scrollLeft]));return g}
function attvRestore(root,g){const els=root.querySelectorAll(".att-strip,.att-cols,.att-col-b");g.forEach((x,k)=>{const e=els[k];if(e&&e.className===x[0]){e.scrollTop=x[1];e.scrollLeft=x[2]}})}
function attvPosters(v){v.querySelectorAll("img[data-attposter]").forEach(el=>{if(el.src||el.dataset.pw)return;el.dataset.pw=1;const q=attFind(el.dataset.attposter);if(q)attPoster(q).then(u=>{if(u)el.src=u;else el.closest(".att-t")&&el.closest(".att-t").classList.add("noposter")})})}
function attvPanel(v){v=v||document.getElementById("attViewer");if(!v||!attView)return;const [tid,aid]=attView.split(":"),t=findTaskAny(tid),a=t&&(t.att||[]).find(x=>x.id===aid),old=v.querySelector(".attv-pl");if(!a||!old)return;const sv=attvScroll(old),tmp=document.createElement("div");tmp.innerHTML=attvPanelHtml(t,a);const nw=tmp.firstElementChild;old.replaceWith(nw);attvRestore(nw,sv);try{cmpPlApply()}catch(_){}attvPosters(v)}
/* v1394: tile view: the Media tab can show only the videos, as tiles under their sections (no player). Off = the playlist + player we always had */
function attTiles(){const p=data.prefs||{};return !!p.tileV&&p.mview!==2}
function attStripHtml(t,A,cur,i){return `<div class="att-strip${(t.secs||[]).length&&(data.prefs||{}).secCols&&(data.prefs||{}).mview!==2&&!attTiles()?" cols":""}${attTiles()?" tiles":""}${(data.prefs||{}).mview===2&&(t.secs||[]).some(x=>x&&x.id)?" v2sec":""}"><div class="att-pl-h"><b>Media</b><small>${i+1} / ${A.length}</small>${window.attCmb&&attCmb.tid===t.id?`<span class="att-cmbbar"><button type="button" class="att-secadd" data-attcmbgo="${t.id}"${attCmb.ids.length<2?" disabled":""}>Combine ${attCmb.ids.length}</button><button type="button" class="att-plx" data-attcmbno="${t.id}" aria-label="Cancel combine">×</button></span>`:`<button type="button" class="att-viewb" data-attviewmenu aria-haspopup="menu" aria-expanded="false"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="1.4"/><rect x="13" y="4" width="7" height="7" rx="1.4"/><rect x="4" y="13" width="7" height="7" rx="1.4"/><rect x="13" y="13" width="7" height="7" rx="1.4"/></svg><span>View</span><svg class="att-viewc" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>${attSecAllBtn(t,A)}${(data.prefs||{}).mview!==2?`<button type="button" class="att-seccols att-tilev${attTiles()?" on":""}" data-tilev="${attTiles()?0:1}" aria-pressed="${attTiles()}" aria-label="${attTiles()?"Back to the playlist":"Show the videos as tiles"}" title="${attTiles()?"Back to the playlist":"Show the videos as tiles"}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="1.4"/><rect x="13" y="4" width="7" height="7" rx="1.4"/><rect x="4" y="13" width="7" height="7" rx="1.4"/><rect x="13" y="13" width="7" height="7" rx="1.4"/></svg></button>`:""}${(t.secs||[]).length&&(data.prefs||{}).mview!==2&&!attTiles()?`<button type="button" class="att-seccols${(data.prefs||{}).secCols?" on":""}" data-seccols="${(data.prefs||{}).secCols?0:1}" aria-pressed="${!!(data.prefs||{}).secCols}" aria-label="${(data.prefs||{}).secCols?"Videos wrap down in each section":"Videos scroll left and right in each section"}" title="${(data.prefs||{}).secCols?"Videos wrap down in each section":"Videos scroll left and right in each section"}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="6" width="10" height="12" rx="2.2"/><path d="M4.6 12H1.2M2.8 10.2L1 12l1.8 1.8M19.4 12h3.4M21.2 10.2L23 12l-1.8 1.8"/></svg></button>`:""}<button type="button" class="att-ic att-flkimp" data-flkimp="${t.id}" aria-label="Import from Flickr or YouTube" title="Import from Flickr or YouTube">${FLK_IC}</button><button type="button" class="att-secadd att-secplus" data-secadd="${t.id}" aria-label="Add a section" title="Add a section"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>`}</div>${attGroups(t,A,(a,ai)=>`<div class="att-t${a.id===cur.id?" on":""}${window.tkVidMark?tkVidMark(t,a):""}${window.attCmb&&attCmb.tid===t.id&&attCmb.ids.includes(a.id)?" cmb-on":""}${window.attCmb&&attCmb.tid===t.id&&(a.kind!=="vid"||a.combo)?" cmb-no":""}"><button type="button" class="att-open" data-attsel="${t.id}:${a.id}" aria-pressed="${a.id===cur.id}" aria-label="Show this ${a.kind==="img"?"photo":"video"}"${a.made?` title="Recorded ${attMadeTxt(a)}"`:""}>${attThumb(a)}${a.made?`<span class="att-made">${attMadeTxt(a)}${attDates(a)?" +"+(attDates(a).length-1):""}</span>`:""}</button>${window.attRen===t.id+":"+a.id?`<span class="att-lbl">`:`<button type="button" class="att-lbl" data-attsel="${t.id}:${a.id}" tabindex="-1">`}${window.attRen===t.id+":"+a.id?`<input class="att-renin" data-attrenin="${t.id}:${a.id}" value="${esc(a.name||"")}" placeholder="Name" maxlength="80" enterkeyhint="done">`:`<b>${esc(a.name||(a.kind==="img"?"Photo":a.kind==="vid"?"Video":"YouTube video"))}</b>`}${attMadeSm(a)}${window.attRen===t.id+":"+a.id?"</span>":"</button>"}${a.t1!=null?`<span class="att-bdgs"><i title="Trimmed">${ICO_CUT}</i></span>`:""}<span class="tk2-more att-imore"><button type="button" class="att-idots" data-tk2more aria-haspopup="menu" aria-expanded="false" aria-label="Options for this item"><svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg></button><div class="tk2-menu" role="menu"><button type="button" role="menuitem" data-attren="${t.id}:${a.id}">${I2.pen}<span>Edit name</span></button>${a.kind==="vid"&&(a.combo||a.t1!=null||a.t0>0)?`<button type="button" role="menuitem" data-attorig="${t.id}:${a.id}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M10 8.5l5 3.5-5 3.5z"/></svg><span>${a.combo?"Watch original clips":"Watch original (untrimmed)"}</span></button>`:""}${(a.kind==="vid"||a.kind==="img")&&!a.combo&&!a.flk&&!a.url?`<button type="button" role="menuitem" data-attinfo="${esc(a.id)}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg><span>Video details</span></button>`:""}${a.kind==="vid"&&!a.combo?`<button type="button" role="menuitem" data-attcmb="${t.id}:${a.id}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="7" width="8" height="10" rx="1.5"/><rect x="14" y="7" width="8" height="10" rx="1.5"/><path d="M10.5 12h3"/></svg><span>Combine videos</span></button>`:""}${a.combo?`<button type="button" role="menuitem" data-attsplit="${t.id}:${a.id}"><span>Split apart</span></button>`:""}${a.kind==="vid"&&!a.combo?`<button type="button" role="menuitem" data-atttrim="${t.id}:${a.id}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12"/></svg><span>Trim</span></button>`:""}<button type="button" role="menuitem" data-attdup="${t.id}:${a.id}">${I2.dup}<span>Duplicate</span></button><button type="button" role="menuitem" class="del" data-attdel="${t.id}:${a.id}">${I2.del}<span>Delete</span></button></div></span></div>`)}</div>`}
function attHtml(t){const A=attVis(t);
  const PLAY='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="rgba(0,0,0,.55)"/><path d="M10 8l6 4-6 4z" fill="#fff"/></svg>';
  const tile=a=>{const inner=attThumb(a);
    return `<div class="att-t"><button type="button" class="att-open" data-attview="${t.id}:${a.id}" aria-label="Open ${a.kind==="img"?"photo":a.kind==="vid"?"video":a.kind==="aud"?"album":"YouTube video"}">${inner}</button><button type="button" class="att-x" data-attdel="${t.id}:${a.id}" aria-label="Remove">×</button></div>`};
  const lost=attLost&&attLost.length?`<div class="att-lost"><b>${attLost.length} video${attLost.length>1?"s":""}/photo${attLost.length>1?"s":""} found on this device that aren't in any task.</b><button type="button" class="btn" data-attrecover="${t.id}">Put them back in this task</button></div>`:"";
  return lost+`<div class="att"><div class="att-h">${CLIP}<span>Media</span>${A.length?`<small>${A.length}</small>`:""}</div>
    ${A.length?(()=>{const cur=A.find(a=>a.id===attSel[t.id])||A[0],i=A.indexOf(cur);
      return `<div class="att-theater has-pl${(data.prefs||{}).plHide?" pl-off":""}${attTiles()?" tiles":""}"><div class="att-stage" data-atttid="${t.id}" style="--vp-ar:${+(data.prefs||{}).vpAr||2.65}"><div class="att-slot" data-attstage="${t.id}:${cur.id}"></div><button type="button" class="att-vp-grip" aria-label="Drag to change the player height" title="Drag to change the player height"><svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M10.5 2.5 2.5 10.5M10.5 6.5 6.5 10.5"/></svg></button><button type="button" class="att-plopen" data-plhide="0" title="Show playlist" aria-label="Show playlist"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h11M4 12h11M4 18h7M18 14l4 3-4 3z"/></svg><span>Playlist</span></button>
        ${A.length>1?`<span class="att-dots" aria-hidden="true">${A.map(a=>`<i${a.id===cur.id?' class="on"':""}></i>`).join("")}</span>`:""}
        <span class="tk2-more att-more"><button type="button" class="att-dotsb" data-tk2more aria-haspopup="menu" aria-expanded="false" aria-label="Media options" title="Options"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg></button><div class="tk2-menu" role="menu"><button type="button" class="att-rep${attRepl&&attRepl.aid===cur.id?" on":""}" data-attrep="${t.id}:${cur.id}" aria-label="Replace this ${cur.kind==="yt"?"link":cur.kind==="vid"?"video":"photo"}" title="Replace"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h13l-3-3M20 17H7l3 3"/></svg><span>Replace</span></button>
        ${cur.kind==="vid"?`<button type="button" class="att-trimb${cur.t1!=null?" on":""}" data-atttrim="${t.id}:${cur.id}" aria-label="Trim this video" title="Trim"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12"/></svg><span>Trim</span></button>`:""}
        ${cur.kind==="vid"&&(cur.combo||cur.t1!=null||cur.t0>0)?`<button type="button" class="att-orgb" data-attorig="${t.id}:${cur.id}" title="Watch the original, untrimmed video"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M10 8.5l5 3.5-5 3.5z"/></svg><span>${cur.combo?"Watch original clips":"Watch original"}</span></button>`:""}
        <button type="button" class="att-fs" data-attview="${t.id}:${cur.id}" aria-label="Full screen" title="Full screen"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg><span>Full screen</span></button></div></span></div>
      <!-- old caption bar ("2 of 3", type, full screen), replaced by the corner lines like the portfolio -->
      ${true?attStripHtml(t,A,cur,i):""}<button type="button" class="att-pl-grip" data-plhide="${(data.prefs||{}).plHide?0:1}" aria-label="${(data.prefs||{}).plHide?"Show playlist":"Hide playlist"}" title="${(data.prefs||{}).plHide?"Show playlist":"Hide playlist"}"><i></i></button></div>`})():""}
    <!-- old small grid: ${""}<div class="att-grid">tiles</div> -->
    ${attBusy===t.id?`<p class="att-msg"><span class="mini-spin"></span>Adding…</p>`:""}
    <!-- YouTube link box moved into the icon row, next to the YouTube icon -->
    <!-- old add pills + "Compare side by side" card, replaced by the icon row below:
    <div class="att-add">+ Photo / + Video / + YouTube link</div><button class="att-cmp">Compare side by side</button> -->
    <div class="att-tools"><!-- separate video button merged into the photo button (both opened the same library) --><button type="button" class="att-ic" data-attpick="${t.id}" data-attacc="image/*,video/*" aria-label="Add photo or video" title="Add photo or video"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="1"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-8 8"/></svg><b>+</b></button><button type="button" class="att-ic att-ic-yt${attLinkFor===t.id?" on":""}" data-attlink="${t.id}" aria-label="Add YouTube link" title="Add YouTube link"><svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true"><rect x="2" y="5.5" width="20" height="13" rx="3.5" fill="currentColor" opacity=".9"/><path d="M10 9l5 3-5 3z" fill="var(--yt-tri,#111)"/></svg><b>+</b></button>${attLinkFor===t.id?`<form class="att-link att-link-in" data-attlinkform="${t.id}"><input id="attUrl" type="url" inputmode="url" placeholder="${attRepl&&attRepl.tid===t.id?"Paste new link to replace":"Paste YouTube link"}" autocomplete="off" required><button class="att-go" aria-label="Add link">${attRepl&&attRepl.tid===t.id?"Replace":"Add"}</button></form>`:""}
      ${true?`<span class="att-tsep"></span><button type="button" class="att-ic att-ic-cmp${cmpPool(t.id).length<2?" dim":""}" data-cmpopen="${t.id}" aria-label="Compare two side by side" title="Compare side by side"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="1.8" y="5" width="8" height="14" rx="2"/><rect x="14.2" y="5" width="8" height="14" rx="2"/><path d="M10.2 12h3.6M12.4 9.8l1.7 2.2-1.7 2.2"/></svg></button>`:""}</div></div>`}
/* video thumbnails: iPhone shows a blank box for a video until it plays, so grab a still frame and save it as a picture */
const attPosters=new Map();
function attPoster(a){if(a.flk&&a.poster)return Promise.resolve(a.poster);if(a.combo){const f=attFind(a.combo[0]);return f?attPoster(f):Promise.resolve(null)}const k=a.id+":p"+(a.t0||0);if(attPosters.has(k))return attPosters.get(k);
  const pr=(async()=>{let b=await MDB.get(k);
    if(!b){const u=await attURL(a);if(!u)return null;
      b=await new Promise(ok=>{const v=document.createElement("video");let fin=false;const out=r=>{if(fin)return;fin=true;v.removeAttribute("src");v.load&&0;v.remove();ok(r)};
        v.muted=true;v.playsInline=true;v.setAttribute("playsinline","");v.preload="auto";v.style.cssText="position:fixed;left:-9999px;top:0;width:2px;height:2px;opacity:0;pointer-events:none";
        v.innerHTML=`<source src="${u}" type="${a.type||"video/mp4"}">`;document.body.appendChild(v);
        v.addEventListener("loadeddata",()=>{try{v.currentTime=Math.min((a.t0||0)+0.15,(v.duration||1)-0.05)}catch(_){out(null)}},{once:true});
        v.addEventListener("seeked",()=>{try{const M=480,k2=Math.min(1,M/Math.max(v.videoWidth,v.videoHeight)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(v.videoWidth*k2));c.height=Math.max(1,Math.round(v.videoHeight*k2));c.getContext("2d").drawImage(v,0,0,c.width,c.height);c.toBlob(r=>out(r),"image/jpeg",.82)}catch(_){out(null)}},{once:true});
        v.onerror=()=>out(null);setTimeout(()=>out(null),12000);v.load()});
      if(b)MDB.put(k,b)}
    return b?URL.createObjectURL(b):null})();
  attPosters.set(k,pr);pr.then(u=>{if(!u)attPosters.delete(k)});return pr}
const attFind=id=>{for(const p of data.passions||[])for(const tk of p.tasks||[]){const a=(tk.att||[]).find(x=>x.id===id);if(a)return a}return null};
/* side bar + top bar wear the exact colour of the panels: copy it from a real panel on screen */
/* keep the bars matched to the panels whenever the look changes (sliders, template, borders…) — was only refreshed now and then */
new MutationObserver(()=>{cancelAnimationFrame(window.__bsR);window.__bsR=requestAnimationFrame(()=>barsSync())}).observe(document.documentElement,{attributes:true,attributeFilter:["class","style"]});
function barsSync(){const h=document.documentElement;if(!h.classList.contains("tpl-bars-pan"))return;const pn=document.querySelector("#view .panel:not(.kpan):not(.holopanel):not(.wallp)")||document.querySelector("#view .panel");if(!pn)return;
  const c=getComputedStyle(pn),r=h.style,W=(k,v)=>{if(r.getPropertyValue(k)!==v)r.setProperty(k,v)};W("--bar-bg",c.backgroundColor);W("--bar-bi",c.backgroundImage==="none"?"none":c.backgroundImage);W("--bar-bf",c.backdropFilter||c.webkitBackdropFilter||"none")}
/* safety net: files saved on this device that no task points to any more (e.g. after a sync replaced the task list) */
let attLost=null,attLostBusy=false;
async function attScanLost(){if(attLostBusy)return;attLostBusy=true;try{const used=new Set();(data.passions||[]).forEach(p=>(p.tasks||[]).forEach(t=>(t.att||[]).forEach(a=>used.add(a.id))));
  const ks=(await MDB.keys()).filter(k=>typeof k==="string"&&!k.includes(":")&&!k.startsWith("rc-")/* tax receipts */&&!used.has(k)),out=[];
  for(const k of ks){const r=await MDB.rec(k);const ty=r&&(r.t||r.type)||"";if(!r)continue;out.push({id:k,type:ty,kind:/^video\//.test(ty)?"vid":"img"})}
  const was=JSON.stringify(attLost);attLost=out;if(was!==JSON.stringify(out)&&document.querySelector(".att"))render()}finally{attLostBusy=false}}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-attrecover]");if(!b||!attLost)return;e.preventDefault();e.stopPropagation();const t=findTaskAny(b.dataset.attrecover);if(!t)return;
  t.att=t.att||[];attLost.forEach(x=>{t.att.push({id:x.id,kind:x.kind,type:x.kind==="vid"?(x.type||"video/mp4"):"image/jpeg",at:Date.now(),name:"Recovered"})});const n=attLost.length;attLost=[];save();render();toast(n+" put back")},true);
function attHydrate(){cancelAnimationFrame(window.__bsR);window.__bsR=requestAnimationFrame(()=>barsSync());if(document.querySelector(".att"))setTimeout(attScanLost,300);try{tkDoneHydrate()}catch(_){}attStages();document.querySelectorAll("img[data-attposter]").forEach(el=>{if(el.src||el.dataset.pw)return;el.dataset.pw=1;const a=attFind(el.dataset.attposter);if(a)attPoster(a).then(u=>{if(u)el.src=u;else el.closest(".att-t")&&el.closest(".att-t").classList.add("noposter")})});document.querySelectorAll("[data-attsrc]").forEach(el=>{if(el.src)return;const id=el.dataset.attsrc;const t=[...document.querySelectorAll("[data-attview]")].length;
  for(const p of data.passions||[])for(const tk of p.tasks||[]){const a=(tk.att||[]).find(x=>x.id===id);if(a){attURL(a).then(u=>{if(u){el.src=u+(a.kind==="vid"?"#t="+((a.t0||0)+0.1).toFixed(1):"")}else el.closest(".att-t")&&el.closest(".att-t").classList.add("missing")});return}}});
  if(attView){const [tid,aid]=attView.split(":"),t=findTaskAny(tid),a=t&&(t.att||[]).find(x=>x.id===aid);let v=document.getElementById("attViewer");
    if(!a){attView=null;v&&v.remove();return}
    if(!v){v=document.createElement("div");v.id="attViewer";v.className="attv";v.setAttribute("role","dialog");v.setAttribute("aria-modal","true");document.body.appendChild(v)}
    if(v.dataset.k===attView){attvPanel(v);return}
    const same=v.dataset.k&&v.dataset.k.split(":")[0]===tid&&v.querySelector(".attv-in")&&((attVis(t).length>1)===v.classList.contains("has-pl"))&&(!v.classList.contains("has-pl")||v.querySelector(".attv-pl"));
    if(same){attvSwap(v,t,a);return}
    v.dataset.k=attView;
    const hasPl=attVis(t).length>1,oldPl=v.querySelector(".attv-pl"),sv=attvScroll(oldPl),first=!oldPl;v.classList.toggle("has-pl",hasPl);v.classList.toggle("pl-off",hasPl&&!!(data.prefs||{}).vPlHide);attvLay(v);
    v.innerHTML=`<button type="button" class="attv-x" data-attclose aria-label="Close">×</button><div class="attv-in">${attvInHtml(a)}</div>${hasPl?attvPanelHtml(t,a)+`<button type="button" class="attv-grip" data-attvgrip aria-label="${(data.prefs||{}).vPlHide?"Show playlist":"Hide playlist"}"><i><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></i></button>`:""}`;
    {const pl=v.querySelector(".attv-pl");if(pl){attvRestore(pl,sv);try{cmpPlApply()}catch(_){}attvPosters(v);if(first){const on=pl.querySelector(".att-t.on");on&&on.scrollIntoView({block:"center",inline:"nearest"})}}}
    attvWire(v.querySelector(".attv-in"),a)}
  else{const v=document.getElementById("attViewer");if(v){v.remove();if(window.attFsSync){window.attFsSync=null;setTimeout(()=>render(),0)}}}}
/* shrink photos before saving so they don't fill the phone */
function attShrink(f){return new Promise(ok=>{if(!/^image\/(jpe?g|png|webp|heic|heif)/i.test(f.type)){ok(f);return}const u=URL.createObjectURL(f),im=new Image();
  im.onload=()=>{const M=1600,k=Math.min(1,M/Math.max(im.width,im.height));if(k>=1&&f.size<1.5e6){URL.revokeObjectURL(u);ok(f);return}const c=document.createElement("canvas");c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>ok(b||f),"image/jpeg",.86)};
  im.onerror=()=>{URL.revokeObjectURL(u);ok(f)};im.src=u})}
/* videos: 1 minute max — longer clips are too big for the phone to hold and upload */
const ATT_VMAX=60;
function attDur(f){return new Promise(ok=>{const u=URL.createObjectURL(f),v=document.createElement("video");let done=false;const fin=d=>{if(done)return;done=true;v.removeAttribute("src");v.remove();URL.revokeObjectURL(u);ok(d)};
  v.preload="metadata";v.muted=true;v.playsInline=true;v.setAttribute("playsinline","");v.style.cssText="position:fixed;left:-9999px;top:0;width:2px;height:2px;opacity:0;pointer-events:none";
  const rd=()=>{if(isFinite(v.duration)&&v.duration>0)fin(v.duration)};v.addEventListener("loadedmetadata",rd);v.addEventListener("durationchange",rd);v.onerror=()=>fin(0);setTimeout(()=>fin(0),6000);
  document.body.appendChild(v);v.src=u;try{v.load()}catch(e){}})}
/* trim window: a video longer than 1 minute opens this — slide the 1-minute window to the part you want */
const attMS=x=>Math.floor(x/60)+":"+String(Math.floor(x%60)).padStart(2,"0");

/* v1364: playlist location in the full-screen viewer — side or below, whichever the screen turn; the button in the playlist header flips it and the choice is remembered (data.prefs.vPlPos) */
function attvBelow(){const v=document.getElementById("attViewer"),P=(data.prefs||{}).vPlPos;if(P==="below")return true;if(P==="side")return false;try{return matchMedia("(max-width:760px),(orientation:portrait)").matches}catch(_){return false}}
function attvLay(v){v=v||document.getElementById("attViewer");if(!v)return;const P=(data.prefs||{}).vPlPos;v.classList.toggle("lay-below",P==="below");v.classList.toggle("lay-side",P==="side")}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-attvpos]");if(!b)return;e.preventDefault();e.stopPropagation();const v=document.getElementById("attViewer");if(!v)return;data.prefs=Object.assign({},data.prefs,{vPlPos:b.dataset.attvpos==="below"?"below":"side"});attvLay(v);try{attvPanel(v)}catch(_){}setTimeout(()=>{try{save()}catch(_){}},200)},true);
addEventListener("resize",()=>{const v=document.getElementById("attViewer");if(v&&!(data.prefs||{}).vPlPos){try{attvPanel(v)}catch(_){}}});
/* v1356: grab bar in the full-screen viewer — hides/shows the playlist (landscape: pure full screen; portrait: black above and below) */
document.addEventListener("click",e=>{const g=e.target.closest&&e.target.closest("[data-attvgrip]");if(!g)return;e.preventDefault();e.stopPropagation();const v=document.getElementById("attViewer");if(!v)return;attvPlOff(!v.classList.contains("pl-off"))},true);
function attvPlOff(off){const v=document.getElementById("attViewer");if(!v)return;v.classList.toggle("pl-off",off);data.prefs=Object.assign({},data.prefs,{vPlHide:off});const g=v.querySelector(".attv-grip");if(g)g.setAttribute("aria-label",off?"Show playlist":"Hide playlist");setTimeout(()=>{try{save()}catch(_){}},420)}

/* v1361: tapping the video bar's Comparisons button while the playlist is minimized brings the playlist back (in Comparisons); it only switches the mode off again when the playlist is already showing */
document.addEventListener("click",e=>{const c=e.target.closest&&e.target.closest("#attViewer .acmp-vcmp");if(!c)return;const v=document.getElementById("attViewer");if(!v)return;if(v.classList.contains("pl-off")){v.classList.remove("pl-off");data.prefs=Object.assign({},data.prefs,{vPlHide:false});const g=v.querySelector(".attv-grip");if(g)g.setAttribute("aria-label","Hide playlist");try{save()}catch(_){}if(window.cmpPlOn){e.stopImmediatePropagation();e.preventDefault()}}},true);
/* v1530: the weekly schedule has a fixed height; mark it when it holds more than fits (.ovf) and when scrolled to the bottom (.atend), so a fade shows there is more below */
(()=>{const mark=w=>{const o=w.scrollHeight>w.clientHeight+2;w.classList.toggle("ovf",o);w.classList.toggle("atend",!o||w.scrollTop+w.clientHeight>=w.scrollHeight-2)};
  const all=()=>document.querySelectorAll(".psched>.week:not(.rows)").forEach(mark);
  document.addEventListener("scroll",e=>{const w=e.target;if(w&&w.matches&&w.matches(".psched>.week"))mark(w)},true);
  new MutationObserver(()=>requestAnimationFrame(all)).observe(document.documentElement,{childList:true,subtree:true});addEventListener("resize",all)})();
/* v1676: back up every photo/video that is on this device but not yet in your account.
   On iPad, Safari and the home-screen app keep separate storage: a clip added in one is invisible to the other
   unless it was uploaded. Uploads used to happen only once, right after adding (and never again if that failed),
   so clips could stay stuck in one place. This runs a few seconds after start and every 10 minutes while signed in. */
let attBfRun=false;
/* ask the browser to keep this app's storage instead of clearing it when space runs low */
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(_){}
async function attBackfill(){if(attBfRun||typeof sbOn!=="function"||!sbOn()||!window.sbUser&&typeof sbUser==="undefined")return;if(!sbUser||!navigator.onLine)return;attBfRun=true;
  try{const todo=[];(data.passions||[]).forEach(pp=>(pp.tasks||[]).forEach(t=>(t.att||[]).forEach(a=>{if((a.kind==="vid"||a.kind==="img")&&!a.path&&!a.flk&&!a.url)todo.push(a)})));if(!todo.length)return;
    let L=[];try{attCloudL=null;L=await attCloudList()}catch(_){}
    let up=0,fail=0,tooBig=0;
    for(const a of todo){const hit=L.find(f=>f.name.split(".")[0]===a.id&&!/\.p\d+$/.test(f.name));if(hit){attSetPath(a.id,sbUser.id+"/att/"+hit.name);continue}
      const bl=await MDB.get(a.id);if(!bl)continue;
      const ext=a.kind==="vid"?(((a.name||"").split(".").pop()||"mp4").toLowerCase().replace(/[^a-z0-9]/g,"")||"mp4"):"jpg",pth=sbUser.id+"/att/"+a.id+"."+ext;
      try{await attUpload(a.id,bl,ext,a.type);up++}catch(e){fail++;if(/size|large|413|exceed/i.test((e&&e.message)||""))tooBig++}}
    if(up)toast("Backed up "+up+" video"+(up===1?"":"s")+" to your account");
    if(tooBig)toast(tooBig+" video"+(tooBig===1?" is":"s are")+" too big to back up · trim "+(tooBig===1?"it":"them")+" shorter");
  }finally{attBfRun=false}}
setTimeout(()=>{attBackfill()},8000);setInterval(()=>{attBackfill()},600000);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")setTimeout(()=>attBackfill(),3000)});

/* v1677: reconnect videos whose file is missing on this device (e.g. after the home-screen app was deleted, which erases its storage).
   Pick any number of videos from Photos at once: each one is matched to its missing entry by file size (then by name) and stored under
   that entry, so its trims, name, section and order stay exactly as they were. Then it backs up to your account. */
let attRlEl=null;
function attRelinkPick(){if(!attRlEl){attRlEl=document.createElement("input");attRlEl.type="file";attRlEl.multiple=true;attRlEl.accept="video/*,image/*";attRlEl.style.cssText="position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0";document.body.appendChild(attRlEl);attRlEl.addEventListener("change",()=>{const F=[...(attRlEl.files||[])];attRlEl.value="";if(F.length)attRelink(F)})}attRlEl.click()}
async function attRelink(F){const have=new Set(await MDB.keys()),miss=[];(data.passions||[]).forEach(pp=>(pp.tasks||[]).forEach(t=>(t.att||[]).forEach(a=>{if((a.kind==="vid"||a.kind==="img")&&!a.flk&&!a.url&&!have.has(a.id))miss.push(a)})));
  if(!miss.length){toast("Nothing is missing · every video is on this device");return}
  const used=new Set();let n=0;const base=x=>String(x||"").toLowerCase().replace(/\s*\(copy\)/g,"").replace(/\.[a-z0-9]+$/,"");
  for(const f of F){const vid=/^video/.test(f.type)||/\.(mov|mp4|m4v|webm)$/i.test(f.name||"");
    let hit=miss.filter(a=>!used.has(a.id)&&(a.kind==="vid")===vid&&a.size&&a.size===f.size);
    if(!hit.length)hit=miss.filter(a=>!used.has(a.id)&&(a.kind==="vid")===vid&&f.name&&base(a.name)===base(f.name));
    if(!hit.length)continue;
    let bl=f;if(!vid&&typeof attShrink==="function"){try{bl=await attShrink(f)}catch(_){}}else if(!f.type)bl=new Blob([f],{type:hit[0].type||"video/mp4"});
    for(const a of hit){if(await MDB.put(a.id,bl)){used.add(a.id);n++;attURLs.delete(a.id);try{attURLs.set(a.id,URL.createObjectURL(bl))}catch(_){}}}}
  try{attStageEls&&attStageEls.clear()}catch(_){}
  const left=miss.length-used.size;toast(n?"Reconnected "+n+" video"+(n===1?"":"s")+(left?" · "+left+" still missing":" · all back"):"None of those matched a missing video");
  try{save()}catch(_){}render();setTimeout(()=>{try{attBackfill()}catch(_){}},1500)}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-attrelink]");if(!b)return;e.preventDefault();e.stopPropagation();attRelinkPick()},true);

/* v1733: a missing video shows what it was, so it's easy to find on your phone or computer: name, size, length, date recorded, date added */
function attMissInfo(a){try{const fm=t=>{t=Math.round(+t||0);const h=Math.floor(t/3600),m=Math.floor(t%3600/60),x=t%60;return (h?h+":"+String(m).padStart(2,"0"):m)+":"+String(x).padStart(2,"0")},mb=b=>b>=1073741824?(b/1073741824).toFixed(2)+" GB":b>=1048576?(b/1048576).toFixed(1)+" MB":Math.max(1,Math.round(b/1024))+" KB",dt=ms=>new Date(ms).toLocaleString(undefined,{weekday:"short",month:"short",day:"numeric",year:"numeric",hour:"numeric",minute:"2-digit"}),ty=String(a.type||"").split("/")[1]||"";
  const nm=a.name&&a.name!=="Recovered"?a.name:"",bits=[a.dur?fm(a.dur)+" long":"",a.size?mb(a.size):"",ty?(ty==="quicktime"?"MOV":ty.toUpperCase()):""].filter(Boolean);
  const R=[];if(nm)R.push(["File name",nm]);if(a.made)R.push(["Recorded",dt(a.made)]);if(a.dur)R.push(["Length",fm(a.dur)]);if(a.size)R.push(["Size",mb(a.size)]);if(ty)R.push(["Type",ty==="quicktime"?"MOV (iPhone)":ty.toUpperCase()]);if(a.at)R.push(["Added to AssOnTrack",dt(a.at)]);if(a.t1!=null)R.push(["Part used",fm(a.t0||0)+" – "+fm(a.t1)]);
  if(!R.length)return "";const txt=R.map(r=>r[0]+": "+r[1]).join("\n");
  return `<div class="attv-info"><dl class="attv-dl">${R.map(r=>`<dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd>`).join("")}</dl><b class="attv-info-n">${esc(nm||"Untitled video")}</b>${bits.length?`<span class="attv-info-d">${esc(bits.join(" · "))}</span>`:""}${a.made?`<span class="attv-info-d">Recorded ${esc(dt(a.made))}</span>`:""}<button type="button" class="attv-copy" data-attcopy="${esc(txt)}">Copy details</button></div>`}catch(_){return ""}}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-attcopy]");if(!b)return;e.preventDefault();e.stopPropagation();const t=b.getAttribute("data-attcopy");(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast("Video details copied")).catch(()=>{try{const x=document.createElement("textarea");x.value=t;document.body.appendChild(x);x.select();document.execCommand("copy");x.remove();toast("Video details copied")}catch(_){toast("Couldn't copy")}})},true);

/* v1733: "Video details" opens a small sheet with everything known about the missing video */
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-attinfo]");if(!b)return;e.preventDefault();e.stopPropagation();let a=null;(data.passions||[]).some(pp=>(pp.tasks||[]).some(t=>(t.att||[]).some(x=>{if(x.id===b.dataset.attinfo){a=x;return true}})));if(!a)return;
  const ov=document.createElement("div");ov.className="attv-sheet-ov";ov.innerHTML=`<div class="attv-sheet" role="dialog" aria-label="Video details"><div class="attv-sheet-h"><b>Look for this video</b><button type="button" class="attv-sheet-x" aria-label="Close">✕</button></div>${attMissInfo(a).replace('class="attv-info"','class="attv-info attv-info-full"')}<p class="attv-sheet-tip">${a.made?"In Photos, search the date it was recorded. ":""}On a computer, search the file name.</p></div>`;
  const close=()=>ov.remove();ov.addEventListener("click",ev=>{if(ev.target===ov||ev.target.closest(".attv-sheet-x"))close()});document.body.appendChild(ov)},true);
