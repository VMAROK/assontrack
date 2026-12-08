/* ===== trimmer like the iPhone Photos app: a strip of frames, a yellow frame with a handle on each end, the rest dimmed, a white playhead ===== */
/* Instagram-style timeline: seconds ruler on top, a strip of frames you roll sideways under a white playhead in the middle.
   Rolling it only moves the video position. Tap the strip and the yellow trim frame pops up (drag its ends); tap outside the frame to hide it again. */
function mkIG(o){const host=o.host,v=o.v,max=o.max||ATT_VMAX,FH=58;let PPS=36;
  const CH=d=>`<svg viewBox="0 0 10 20" width="8" height="16" aria-hidden="true"><path d="${d}" fill="none" stroke="#1a1400" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  host.innerHTML=`<div class="ig"><i class="ig-now">0:00.0</i><div class="ig-track"><div class="ig-in"><div class="ig-rul"></div><div class="ig-fr"></div><i class="ig-sh l"></i><i class="ig-sh r"></i><i class="ig-kept"></i><div class="ig-sel"><span class="ig-h l" data-h="l">${CH("M7 3L3 10l4 7")}</span><span class="ig-h r" data-h="r">${CH("M3 3l4 7-4 7")}</span></div></div></div><i class="ig-ph"></i></div>`;
  const root=host.firstElementChild,tr=root.querySelector(".ig-track"),inn=root.querySelector(".ig-in"),rul=root.querySelector(".ig-rul"),fr=root.querySelector(".ig-fr"),shL=root.querySelector(".ig-sh.l"),shR=root.querySelector(".ig-sh.r"),kept=root.querySelector(".ig-kept"),sel=root.querySelector(".ig-sel"),now=root.querySelector(".ig-now");
  let dur=0,t0=0,t1=0,PAD=0,trim=!!o.trim,drag=null,alive=true,last=0,usr=false,ut=0,md=null;
  const api={get dur(){return dur},get t0(){return t0},get t1(){return t1},get trim(){return trim},get dragging(){return !!drag},destroy(){alive=false;removeEventListener("resize",lay)}};
  const fm=t=>attMS(t)+"."+Math.floor((t%1)*10),px=t=>PAD+t*PPS;
  function paint(){if(!dur)return;const a=px(t0),b=px(t1);sel.style.left=a+"px";sel.style.width=(b-a)+"px";shL.style.left=PAD+"px";shL.style.width=(t0*PPS)+"px";shR.style.left=b+"px";shR.style.width=((dur-t1)*PPS)+"px";kept.style.left=a+"px";kept.style.width=(b-a)+"px";
    root.classList.toggle("trim",trim);o.onChange&&o.onChange(api)}
  function build(){const st=[1,2,5,10,15,30,60,120,300].find(x=>x*PPS>=70)||300;let h="";for(let q=0;q<=dur+1e-6;q+=st){h+=`<b style="left:${px(q)}px">${q<60?q+"s":Math.floor(q/60)+":"+String(q%60).padStart(2,"0")}</b>`;if(q+st/2<dur)h+=`<i style="left:${px(q+st/2)}px"></i>`}rul.innerHTML=h}
  function lay(){if(!dur||!host.isConnected)return;PAD=(tr.clientWidth||host.clientWidth||300)/2;inn.style.width=(PAD*2+dur*PPS)+"px";fr.style.left=PAD+"px";fr.style.width=(dur*PPS)+"px";build();paint();tr.scrollLeft=v.currentTime*PPS;last=tr.scrollLeft}
  function frames(){const n=Math.max(6,Math.min(90,Math.round(dur*36/(FH*.9)))),fv=document.createElement("video");fv.muted=true;fv.playsInline=true;fv.setAttribute("playsinline","");fv.preload="auto";
    fv.innerHTML=`<source src="${o.url}" type="${o.type||"video/mp4"}">`;const cv=[];for(let i=0;i<n;i++){const c=document.createElement("canvas");c.height=FH*2;fr.appendChild(c);cv.push(c)}let i=0;
    const next=()=>{if(i>=n||!alive||!host.isConnected){fv.removeAttribute("src");return}try{fv.currentTime=Math.min(dur-0.05,(i+0.5)/n*dur)}catch(_){}};
    fv.addEventListener("seeked",()=>{const c=cv[i];if(c&&fv.videoWidth){c.width=Math.round(c.height*Math.max(.5,Math.min(2,fv.videoWidth/fv.videoHeight)));const g=c.getContext("2d"),k=Math.max(c.width/fv.videoWidth,c.height/fv.videoHeight);g.drawImage(fv,(c.width-fv.videoWidth*k)/2,(c.height-fv.videoHeight*k)/2,fv.videoWidth*k,fv.videoHeight*k)}i++;next()});
    fv.addEventListener("loadeddata",next,{once:true});fv.load()}
  /* keep the strip under the playhead while the video plays (never while you're rolling it or dragging a handle) */
  function head(){if(!alive||!host.isConnected)return;if(dur){if(!usr&&!drag&&!(md&&md.moved)){const x=v.currentTime*PPS;if(Math.abs(tr.scrollLeft-x)>.5){tr.scrollLeft=x;last=tr.scrollLeft}}now.textContent=fm(v.currentTime);o.onFrame&&o.onFrame(api)}requestAnimationFrame(head)}
  /* rolling the strip = moving the video position, nothing else */
  tr.addEventListener("scroll",()=>{if(!dur||Math.abs(tr.scrollLeft-last)<1.5)return;usr=true;clearTimeout(ut);ut=setTimeout(()=>{usr=false},220);v.pause();const t=Math.max(0,Math.min(dur,tr.scrollLeft/PPS));try{v.currentTime=t}catch(_){}o.onScrub&&o.onScrub(t)});
  /* mouse: drag the strip sideways (touch uses the browser's own scrolling) */
  tr.addEventListener("pointerdown",e=>{if(!dur||e.target.closest(".ig-h,.ig-sel"))return;md={x:e.clientX,sl:tr.scrollLeft,moved:false,touch:e.pointerType!=="mouse"};if(!md.touch){try{tr.setPointerCapture(e.pointerId)}catch(_){}}});
  tr.addEventListener("pointermove",e=>{if(!md||md.touch)return;const dx=e.clientX-md.x;if(Math.abs(dx)>4)md.moved=true;if(md.moved)tr.scrollLeft=md.sl-dx});
  const tapped=e=>{const r=tr.getBoundingClientRect(),cx=e.clientX-r.left+tr.scrollLeft;if(e.clientY-r.top<22||cx<PAD||cx>PAD+dur*PPS)return;const inside=trim&&cx>=px(t0)&&cx<=px(t1);if(!trim)trim=true;else if(!inside)trim=false;paint()};
  const mu=e=>{const m=md;md=null;if(m&&!m.moved&&Math.abs(e.clientX-m.x)<6)tapped(e)};
  tr.addEventListener("pointerup",mu);tr.addEventListener("pointercancel",()=>{md=null});
  /* trim handles */
  sel.querySelectorAll(".ig-h").forEach(h=>{
    h.addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();v.pause();drag={k:h.dataset.h,x0:e.clientX,a:t0,b:t1};root.classList.add("dragging");try{h.setPointerCapture(e.pointerId)}catch(_){}o.onDragStart&&o.onDragStart(drag.k)});
    h.addEventListener("pointermove",e=>{if(!drag||drag.k!==h.dataset.h)return;const dt=(e.clientX-drag.x0)/PPS;if(drag.k==="l"){t0=Math.max(0,Math.min(drag.a+dt,t1-.5));try{v.currentTime=t0}catch(_){}}else{t1=Math.min(dur,Math.max(drag.b+dt,t0+.5));try{v.currentTime=t1}catch(_){}}paint()});
    const up=()=>{if(!drag)return;const k=drag.k;drag=null;root.classList.remove("dragging");o.onDragEnd&&o.onDragEnd(k)};h.addEventListener("pointerup",up);h.addEventListener("pointercancel",up)});
  /* zoom: pinch with two fingers, or scroll the wheel / trackpad up and down over the strip (sideways scroll still rolls it) */
  const fitP=()=>Math.max(1,((tr.clientWidth||host.clientWidth||300)-28)/dur);
  function setZoom(p){if(!dur)return;p=Math.max(Math.min(fitP(),36),Math.min(p,Math.max(240,fitP())));if(Math.abs(p-PPS)<.01)return;PPS=p;lay()}
  tr.addEventListener("wheel",e=>{if(!dur||(!e.ctrlKey&&Math.abs(e.deltaY)<=Math.abs(e.deltaX)))return;e.preventDefault();setZoom(PPS*Math.exp(-e.deltaY*.0025*(e.ctrlKey?4:1)))},{passive:false});
  let pz=null;const dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
  tr.addEventListener("touchstart",e=>{if(e.touches.length===2){pz={d:dist(e.touches)||1,p:PPS};md=null}},{passive:true});
  tr.addEventListener("touchmove",e=>{if(pz&&e.touches.length===2){e.preventDefault();setZoom(pz.p*dist(e.touches)/pz.d)}},{passive:false});
  tr.addEventListener("touchend",e=>{if(e.touches.length<2)pz=null});
  /* drag the yellow frame itself to slide the whole kept part along the video (same length) */
  sel.addEventListener("pointerdown",e=>{if(!dur||!trim||e.target.closest(".ig-h"))return;e.preventDefault();e.stopPropagation();v.pause();drag={k:"m",x0:e.clientX,a:t0,b:t1};root.classList.add("dragging");try{sel.setPointerCapture(e.pointerId)}catch(_){}o.onDragStart&&o.onDragStart("m")});
  sel.addEventListener("pointermove",e=>{if(!drag||drag.k!=="m")return;const L=drag.b-drag.a;t0=Math.max(0,Math.min(dur-L,drag.a+(e.clientX-drag.x0)/PPS));t1=t0+L;try{v.currentTime=t0}catch(_){}paint()});
  const mup=()=>{if(!drag||drag.k!=="m")return;drag=null;root.classList.remove("dragging");o.onDragEnd&&o.onDragEnd("m")};sel.addEventListener("pointerup",mup);sel.addEventListener("pointercancel",mup);
  const start=()=>{if(dur||!isFinite(v.duration)||!(v.duration>0))return;dur=v.duration;t0=Math.min(o.t0||0,dur);t1=o.t1!=null?Math.min(o.t1,dur):Math.min(dur,t0+max);PPS=Math.min(36,fitP());lay();frames();requestAnimationFrame(head);o.onReady&&o.onReady(api)};
  addEventListener("resize",lay);
  if(v.readyState>=1)start();else{v.addEventListener("loadedmetadata",start);v.addEventListener("durationchange",start)}
  return api}
function trimUI(o){return new Promise(done=>{const max=o.max||ATT_VMAX;
  const w=document.createElement("div");w.className="attv ptrim";w.setAttribute("role","dialog");w.setAttribute("aria-modal","true");
  w.innerHTML=`<div class="pt-box"><div class="pt-top"><button type="button" class="pt-txt" data-x>${o.isNew?"":"Cancel"}</button><b>${o.title||"Trim"}</b><button type="button" class="pt-txt pt-done" data-ok>Done</button></div>
    <div class="pt-vid"><video playsinline preload="auto"><source src="${o.url}" type="${o.type||"video/mp4"}"></video></div>
    <div class="pt-row"><button type="button" class="pt-pp" aria-label="Play"><svg viewBox="0 0 24 24" width="22" height="22"><path class="pt-ico" d="M7 5l12 7-12 7z" fill="currentColor"/></svg></button><div class="pt-igh"></div></div>
    <div class="pt-info"><span class="pt-len"></span><span class="pt-rec"></span>${o.isNew||o.canReset?`<button type="button" class="pt-txt pt-all" data-all>${o.isNew?"Use whole video":"Full video"}</button>`:""}</div></div>`;
  document.body.appendChild(w);
  const v=w.querySelector("video"),len=w.querySelector(".pt-len"),rec=w.querySelector(".pt-rec"),pp=w.querySelector(".pt-pp");let G=null;
  const recTxt=g=>(g&&g.trim?"Drag the frame to slide it, or its ends to resize · tap outside to hide":"Roll the strip to look around · tap it to trim")+" · Recommended: "+(max>=60?Math.round(max/60)+" min":max+" s")+" or less";
  const paintLen=g=>{g=g||G;if(!g||!g.dur)return;const t0=g.t0,t1=g.t1;len.textContent=attMS(t0)+" – "+attMS(t1)+" · "+(t1-t0).toFixed(1).replace(/\.0$/,"")+"s"+(t1-t0>max+0.05?" · longer than recommended":"");len.classList.toggle("pt-over",t1-t0>max+0.05);rec.textContent=recTxt(g)};
  const setPP=()=>{w.querySelector(".pt-ico").setAttribute("d",v.paused?"M7 5l12 7-12 7z":"M7 5h3.5v14H7zM13.5 5H17v14h-3.5z")};
  v.addEventListener("play",setPP);v.addEventListener("pause",setPP);
  /* playing stays inside the kept part; rolling the strip pauses, so you can look anywhere */
  v.addEventListener("timeupdate",()=>{if(!G||!G.dur||G.dragging||v.paused)return;if(v.currentTime>=G.t1-0.03||v.currentTime<G.t0-0.3)v.currentTime=G.t0});
  const play=()=>{const p=v.play();p&&p.catch(()=>{})};
  G=mkIG({host:w.querySelector(".pt-igh"),v,url:o.url,type:o.type,t0:o.t0,t1:o.t1,max,trim:!!o.isNew,onChange:paintLen,onReady:g=>{try{v.currentTime=g.t0}catch(_){}paintLen(g)},onDragEnd:()=>{v.currentTime=G.t0;play()}});
  v.load();
  pp.onclick=()=>{if(v.paused){if(v.currentTime>=G.t1-0.05||v.currentTime<G.t0-0.3)v.currentTime=G.t0;play()}else v.pause()};
  const end=r=>{v.pause();G.destroy();w.remove();done(r)};
  const x=w.querySelector("[data-x]");if(x&&!o.isNew)x.onclick=()=>end(null);else if(x)x.style.visibility="hidden";
  const all=w.querySelector("[data-all]");if(all)all.onclick=()=>end("all");
  w.querySelector("[data-ok]").onclick=()=>end(G.dur?(G.t0<=0.05&&G.t1>=G.dur-0.05?"all":[+G.t0.toFixed(1),+G.t1.toFixed(1)]):null)})}
/* the same Photos-style strip, but built under a video that stays on screen (used in compare so you can line the two up) */
function mkTrimStrip(o){const host=o.host,v=o.v,max=o.max||ATT_VMAX;
  host.innerHTML=`<div class="pt-igh"></div>${o.free?`<div class="pt-rp"><button type="button" class="pt-sb" data-rp>↻ Replay kept part</button><button type="button" class="pt-sb" data-lp aria-pressed="false">Loop kept part</button></div>`:""}
    <div class="pt-info"><span class="pt-len"></span><span><button type="button" class="pt-txt" data-trx>${o.free?"Undo":"Cancel"}</button><button type="button" class="pt-txt pt-done" data-trok>${o.free?"Save trim":"Done"}</button></span></div>`;
  const len=host.querySelector(".pt-len");let G=null,loopOn=false,part=false,alive=true;
  const paintLen=g=>{g=g||G;if(!g||!g.dur)return;len.textContent=attMS(g.t0)+" – "+attMS(g.t1)+" · "+(g.t1-g.t0).toFixed(1).replace(/\.0$/,"")+"s"+(g.trim?"":" · tap the strip to trim")};
  const play=()=>{const p=v.play();p&&p.catch(()=>{})};
  /* free (Watch original): the whole video plays unless you ask to replay / loop just the kept part */
  const frame=g=>{if(!o.free||g.dragging||v.paused)return;const c=v.currentTime;if(loopOn){if(c>=g.t1-0.03||c<g.t0-0.3)v.currentTime=g.t0}else if(part&&c>=g.t1-0.03){part=false;v.pause();try{v.currentTime=g.t1}catch(_){}}};
  G=mkIG({host:host.querySelector(".pt-igh"),v,url:o.url,type:o.type,t0:o.t0,t1:o.t1,max,trim:!o.free,onChange:paintLen,onFrame:frame,onDragStart:()=>{part=false},
    onDragEnd:()=>{if(o.free){if(loopOn){v.currentTime=G.t0;play()}}else v.currentTime=G.t0}});
  const loop=()=>{if(o.free||!G||!G.dur||G.dragging||v.paused)return;if(v.currentTime>=G.t1-0.03||v.currentTime<G.t0-0.3)v.currentTime=G.t0};v.addEventListener("timeupdate",loop);
  const rp=host.querySelector("[data-rp]"),lp=host.querySelector("[data-lp]");
  if(rp)rp.onclick=e=>{e.stopPropagation();if(!G.dur)return;part=true;v.currentTime=G.t0;play()};
  if(lp)lp.onclick=e=>{e.stopPropagation();loopOn=!loopOn;lp.classList.toggle("on",loopOn);lp.setAttribute("aria-pressed",loopOn);if(loopOn&&G.dur){part=false;v.currentTime=G.t0;play()}};
  const fin=r=>{alive=false;G.destroy();v.removeEventListener("timeupdate",loop);host.innerHTML="";o.done(r)};
  host.querySelector("[data-trx]").onclick=e=>{e.stopPropagation();fin(null)};
  host.querySelector("[data-trok]").onclick=e=>{e.stopPropagation();fin(G.dur?(G.t0<=0.05&&G.t1>=G.dur-0.05?"all":[+G.t0.toFixed(1),+G.t1.toFixed(1)]):null)}}
/* over 1 minute when added: pick the minute to keep */
function attTrimAsk(f,dur){const u=URL.createObjectURL(f);return trimUI({url:u,type:f.type,max:ATT_VMAX,title:"Trim video"}).then(r=>{URL.revokeObjectURL(u);return r})}
/* trim a saved video (also opens right after adding one) */
function attTrimEdit(tid,aid,isNew){const t=findTaskAny(tid),a=t&&(t.att||[]).find(x=>x.id===aid);if(!a)return Promise.resolve();
  return attURL(a).then(u=>{if(!u){toast("This video isn't on this device yet");return}
    return trimUI({url:u,type:a.type,t0:a.t0,t1:a.t1,isNew,canReset:true}).then(r=>{if(!r)return;if(r==="all"){delete a.t0;delete a.t1}else{a.t0=r[0];a.t1=r[1]}
      [...attStageEls.keys()].forEach(k=>{if(k.endsWith(":"+a.id))attStageEls.delete(k)});save();render();if(!isNew)toast(r==="all"?"Showing the full video":"Trim saved")})})}
/* old trimmers (single 1-minute box / two range sliders), kept for reference, not used: */
function attTrimAskOld(f,dur){return new Promise(done=>{const u=URL.createObjectURL(f),L=ATT_VMAX;let max=Math.max(0,dur-L),st=0;
  const w=document.createElement("div");w.className="attv atrim";w.setAttribute("role","dialog");w.setAttribute("aria-modal","true");
  w.innerHTML=`<div class="atrim-box"><div class="atrim-h"><b>Trim video</b><small>We recommend 1 minute or less so the app stays fast. Slide the box to the part you want.</small></div>
    <video playsinline muted autoplay src="${u}"></video>
    <div class="atrim-bar"><i style="width:${dur?L/dur*100:100}%"></i><input type="range" min="0" max="${max}" step="0.1" value="0" aria-label="Start of the clip"></div>
    <div class="atrim-t"><span></span><span class="atrim-tot">${dur?attMS(dur)+" total":"Loading…"}</span></div>
    <div class="atrim-b"><button type="button" class="att-b" data-x>Cancel</button><button type="button" class="btn" data-ok>Use this minute</button></div></div>`;
  document.body.appendChild(w);const v=w.querySelector("video"),r=w.querySelector("input"),box=w.querySelector(".atrim-bar i"),lab=w.querySelector(".atrim-t span");
  const upd=()=>{box.style.left=(max?st/dur*100:0)+"%";lab.textContent=dur?attMS(st)+" – "+attMS(Math.min(dur,st+L)):""};upd();
  const meta=()=>{if(dur||!isFinite(v.duration)||!(v.duration>0))return;dur=v.duration;if(dur<=L+0.5){end("all");return}
    max=dur-L;r.max=max;box.style.width=L/dur*100+"%";w.querySelector(".atrim-tot").textContent=attMS(dur)+" total";upd()};
  v.addEventListener("loadedmetadata",meta);v.addEventListener("durationchange",meta);
  r.addEventListener("input",()=>{st=+r.value;upd();try{v.currentTime=st;v.play()}catch(e){}});
  v.addEventListener("timeupdate",()=>{if(v.currentTime>=st+L||v.currentTime<st-0.5)v.currentTime=st});
  const end=val=>{v.pause();v.removeAttribute("src");URL.revokeObjectURL(u);w.remove();done(val)};
  w.querySelector("[data-x]").onclick=()=>end(null);w.querySelector("[data-ok]").onclick=()=>end(dur?[st,Math.min(dur,st+L)]:"all")})}
/* a small "are you sure?" window */
function aotConfirm(o){return new Promise(done=>{const w=document.createElement("div");w.className="attv aconf";w.setAttribute("role","alertdialog");w.setAttribute("aria-modal","true");
  w.innerHTML=`<div class="aconf-box"><b>${esc(o.title||"Are you sure?")}</b>${o.text?`<p>${esc(o.text)}</p>`:""}<div class="aconf-b"><button type="button" class="aconf-no">${esc(o.no||"Cancel")}</button><button type="button" class="aconf-ok${o.danger?" danger":""}">${esc(o.ok||"OK")}</button></div></div>`;
  document.body.appendChild(w);const fin=v=>{w.remove();document.removeEventListener("keydown",k,true);done(v)};const k=e=>{if(e.key==="Escape"){e.stopPropagation();fin(false)}};document.addEventListener("keydown",k,true);
  w.addEventListener("click",e=>{e.stopPropagation();if(e.target===w)fin(false)});w.querySelector(".aconf-no").onclick=()=>fin(false);const okb=w.querySelector(".aconf-ok");
  if(!o.hold)okb.onclick=()=>fin(true);
  else{/* must be held: the button fills up, letting go early cancels */let ht=null;okb.insertAdjacentHTML("afterbegin",'<i class="aconf-fill"></i>');
    const go=e=>{if(e)e.preventDefault();if(ht)return;okb.classList.add("holding");ht=setTimeout(()=>{ht=null;okb.classList.remove("holding");okb.classList.add("done");setTimeout(()=>fin(true),120)},900)};
    const stop=()=>{if(!ht)return;clearTimeout(ht);ht=null;okb.classList.remove("holding")};
    okb.addEventListener("pointerdown",go);["pointerup","pointerleave","pointercancel"].forEach(t=>okb.addEventListener(t,stop));okb.addEventListener("contextmenu",e=>e.preventDefault());
    okb.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&!e.repeat)go(e)});okb.addEventListener("keyup",e=>{if(e.key==="Enter"||e.key===" ")stop()})}setTimeout(()=>w.querySelector(".aconf-no").focus(),30)})}
/* duplicate a task, with or without its media (time, deadline and progress start fresh) */
function aotChoose(o){return new Promise(done=>{const w=document.createElement("div");w.className="attv aconf";w.setAttribute("role","dialog");w.setAttribute("aria-modal","true");
  w.innerHTML=`<div class="aconf-box"><b>${esc(o.title)}</b>${o.text?`<p>${esc(o.text)}</p>`:""}<div class="aconf-b aconf-col">${o.opts.map((x,i)=>`<button type="button" class="${i===0?"aconf-ok":""}" data-v="${x[0]}">${esc(x[1])}</button>`).join("")}<button type="button" class="aconf-no" data-v="">Cancel</button></div></div>`;
  document.body.appendChild(w);const fin=v=>{w.remove();done(v)};w.addEventListener("click",e=>{e.stopPropagation();const b=e.target.closest("[data-v]");if(b)fin(b.dataset.v||null);else if(e.target===w)fin(null)})})}
async function tkDuplicate(id){const p=(data.passions||[]).find(x=>(x.tasks||[]).some(q=>q.id===id));if(!p)return;const t=p.tasks.find(x=>x.id===id);
  let withMedia=false;if((t.att||[]).length){const v=await aotChoose({title:"Duplicate \u201c"+t.title+"\u201d",text:"The copy starts fresh: no time logged and no deadline.",opts:[["with","Duplicate with media ("+t.att.length+")"],["without","Duplicate without media"]]});if(!v)return;withMedia=v==="with"}
  const c={id:uid(),title:t.title+" (copy)",created:Date.now(),runs:[]};["proj","planH","note","startOn"].forEach(k=>{if(t[k]!=null&&t[k]!=="")c[k]=t[k]});
  if(withMedia){c.att=[];for(const a of t.att){const n=Object.assign({},a,{id:uid(),at:Date.now(),src:a.src||a.id});delete n.path;
    if(a.kind!=="yt"&&a.kind!=="aud"&&!a.flk){const bl=await MDB.get(a.id);if(!bl&&!(a.path&&typeof sbOn==="function"&&sbOn()))continue;if(bl){await MDB.put(n.id,bl);if(typeof sbOn==="function"&&sbOn()){const ext=(a.path||"").split(".").pop()||(a.kind==="vid"?"mp4":"jpg"),pth=sbUser.id+"/att/"+n.id+"."+ext;sb.storage.from("models").upload(pth,bl,{upsert:true,contentType:bl.type||"application/octet-stream"}).then(({error})=>{if(!error){attSetPath(n.id,pth)}}).catch(()=>{})}}else n.path=a.path}
    c.att.push(n)}}
  const i=p.tasks.indexOf(t);p.tasks.splice(i+1,0,c);tkOpen.add(c.id);save();render();toast("Task duplicated"+(withMedia?" with media":""))}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-tkdup]");if(!b)return;e.preventDefault();e.stopPropagation();tkDuplicate(b.dataset.tkdup)},true);
/* replace: the new item takes the old one's place */
let attRepl=null;
function attDrop(a){if(!a)return;MDB.del(a.id);MDB.del(a.id+":p"+(a.t0||0));if(a.path&&typeof sbOn==="function"&&sbOn())try{sb.storage.from("models").remove([a.path])}catch(_){}if(attURLs.has(a.id)){URL.revokeObjectURL(attURLs.get(a.id));attURLs.delete(a.id)}[...attStageEls.keys()].forEach(k=>{if(k.endsWith(":"+a.id))attStageEls.delete(k)})}
/* v1404: Delete in the item menu is instant; an Undo bar keeps the video for 8 seconds before its file is really removed */
function attUndoDel(t,a,idx){const old=document.getElementById("undoBar");if(old&&old._fin)old._fin();const bar=document.createElement("div");bar.id="undoBar";bar.setAttribute("role","status");bar.innerHTML='<span>Deleted</span><button type="button">Undo</button>';document.body.appendChild(bar);
  const fin=()=>{clearTimeout(bar._t);bar._fin=null;bar.remove();attDrop(a)};bar._fin=fin;bar._t=setTimeout(fin,8000);
  bar.querySelector("button").onclick=()=>{clearTimeout(bar._t);bar._fin=null;bar.remove();const A=t.att||(t.att=[]);A.splice(Math.min(Math.max(idx,0),A.length),0,a);save();render()}}
function attPut(t,a){const r=attRepl&&attRepl.tid===t.id?attRepl.aid:null;t.att=t.att||[];const i=r?t.att.findIndex(x=>x.id===r):-1;
  /* replacing keeps what you did to the old one: trim, alignment (move / zoom / mirror), speed and saved spot */
  if(i>=0){const old=t.att[i];if(old.kind==="vid"&&a.kind==="vid"){["t0","t1","view"].forEach(k=>{if(old[k]!=null&&a[k]==null)a[k]=JSON.parse(JSON.stringify(old[k]))})}t.att[i]=a;attDrop(old);attRepl=null}else t.att.push(a);attSel[t.id]=a.id}
/* trim any saved video: drag the start and end handles (keeps the file, just plays that part) */
function attTrimEditOld(tid,aid,isNew){return new Promise(done=>{const t=findTaskAny(tid),a=t&&(t.att||[]).find(x=>x.id===aid);if(!a){done();return}
  attURL(a).then(u=>{if(!u){toast("This video isn't on this device yet");done();return}
    const w=document.createElement("div");w.className="attv atrim";w.setAttribute("role","dialog");w.setAttribute("aria-modal","true");
    w.innerHTML=`<div class="atrim-box"><div class="atrim-h"><b>Trim video</b><small>Drag the two handles to keep just the part you want.</small></div>
      <video playsinline muted autoplay preload="auto"><source src="${u}" type="${a.type||"video/mp4"}"></video>
      <div class="atrim-bar atrim-2"><i></i><input type="range" class="r0" min="0" max="1" step="0.1" value="0" aria-label="Start"><input type="range" class="r1" min="0" max="1" step="0.1" value="1" aria-label="End"></div>
      <div class="atrim-t"><span></span><span class="atrim-tot">Loading…</span></div>
      <div class="atrim-b">${isNew?"":`<button type="button" class="att-b" data-x>Cancel</button>`}<button type="button" class="att-b" data-reset>${isNew?"Use whole video":"Full video"}</button><button type="button" class="btn" data-ok>${isNew?"Use this part":"Save trim"}</button></div></div>`;
    document.body.appendChild(w);const v=w.querySelector("video"),r0=w.querySelector(".r0"),r1=w.querySelector(".r1"),box=w.querySelector(".atrim-bar i"),lab=w.querySelector(".atrim-t span");let dur=0;
    const upd=()=>{if(!dur)return;let s0=+r0.value,s1=+r1.value;if(s1-s0<0.5){if(document.activeElement===r0)s0=r0.value=Math.max(0,s1-0.5);else s1=r1.value=Math.min(dur,s0+0.5)}
      
      box.style.left=s0/dur*100+"%";box.style.width=(s1-s0)/dur*100+"%";lab.textContent=attMS(s0)+" – "+attMS(s1)+"  ("+Math.round(s1-s0)+"s)"};
    const meta=()=>{if(dur||!isFinite(v.duration)||!(v.duration>0))return;dur=v.duration;r0.max=r1.max=dur;r0.value=a.t0||0;r1.value=a.t1!=null?Math.min(a.t1,dur):Math.min(dur,(a.t0||0)+ATT_VMAX);w.querySelector(".atrim-tot").textContent=attMS(dur)+" total";upd();try{v.currentTime=+r0.value}catch(_){}};
    v.addEventListener("loadedmetadata",meta);v.addEventListener("durationchange",meta);
    r0.addEventListener("input",()=>{upd();try{v.currentTime=+r0.value;v.play()}catch(_){}});
    r1.addEventListener("input",()=>{upd();try{v.currentTime=Math.max(+r0.value,+r1.value-1.5);v.play()}catch(_){}});
    v.addEventListener("timeupdate",()=>{if(dur&&(v.currentTime>=+r1.value||v.currentTime<+r0.value-0.5))v.currentTime=+r0.value});
    const end=ch=>{v.pause();w.remove();done();if(!ch)return;if(ch==="reset"){delete a.t0;delete a.t1}else{a.t0=+(+r0.value).toFixed(1);a.t1=+(+r1.value).toFixed(1);if(a.t0<=0.05&&a.t1>=dur-0.05){delete a.t0;delete a.t1}}
      [...attStageEls.keys()].forEach(k=>{if(k.endsWith(":"+a.id))attStageEls.delete(k)});save();render();if(!isNew)toast(ch==="reset"?"Showing the full video":"Trim saved")};
    const x=w.querySelector("[data-x]");if(x)x.onclick=()=>end(null);w.querySelector("[data-reset]").onclick=()=>end("reset");w.querySelector("[data-ok]").onclick=()=>end(dur?"ok":null)})})}
const attWait=(p,ms)=>Promise.race([p,new Promise(ok=>setTimeout(ok,ms))]);
async function attAddFiles(tid,files){const t=findTaskAny(tid);if(!t)return;attBusy=tid;render();
  try{for(const f of files){const vid=/^video\//.test(f.type)||/\.(mov|mp4|m4v|webm)$/i.test(f.name||"");if(!vid&&!/^image\//.test(f.type))continue;
    {const dp=attDupe(t,f);if(dp)toast("Heads up: \""+(dp.name||"a video")+"\" is already here — long-press ⋮ › Watch original to compare")}
    let cut=null,dlen=0;if(vid){const d=await attDur(f);dlen=d||0;if(!d||d>ATT_VMAX+0.5){cut=await attTrimAsk(f,d);if(!cut)continue;if(cut==="all")cut=null}}
    const vt=f.type||(/\.mov$/i.test(f.name||"")?"video/quicktime":"video/mp4");
    const blob=vid?(f.type?f:new Blob([f],{type:vt})):await attShrink(f),id=uid(),a={id,kind:vid?"vid":"img",name:f.name||"",type:vid?vt:"image/jpeg",at:Date.now(),size:blob.size};if(cut){a.t0=cut[0];a.t1=cut[1]}if(vid&&dlen>0)a.dur=Math.round(dlen*10)/10;if(vid){const md=await attMade(f);if(md){a.made=md.at;a.madeSrc=md.src}}
    try{attURLs.set(id,URL.createObjectURL(blob))}catch(_){}   /* v1263: plays right away on this device, even before it is stored */
    const stored=await attWait(MDB.put(id,blob),20000);if(stored===false)toast("This video is too big to keep offline on this device · it will play from your account once backed up");
    attPut(t,a);
    if(vid&&!cut){save();render();await attTrimEdit(t.id,a.id,true)}
    /* upload in the background so the screen never waits on it */
    if(typeof sbOn==="function"&&sbOn()){const ext=vid?((f.name||"").split(".").pop()||"mp4").toLowerCase():"jpg",pth=sbUser.id+"/att/"+id+"."+ext;
      const nm=a.name||"video";sb.storage.from("models").upload(pth,blob,{upsert:true,contentType:blob.type||"application/octet-stream"}).then(({error})=>{if(!error){attSetPath(id,pth)}else toast("Couldn't back up "+nm+" to your account"+(/size|large|413|exceed/i.test(error.message||"")?" · the file is too big (try trimming it shorter)":" · it stays on this device"))}).catch(()=>toast("Couldn't back up "+nm+" right now · it stays on this device"))}}}
  finally{attBusy=null;attRepl=null;save();render()}}
/* one file picker that lives outside the redrawn screen — the screen redraws while the phone's photo picker is open,
   which threw away the old picker, so tapping the check mark did nothing */
let attPickFor=null,attPickEl=null,attPickAt=0;
/* while the photo/video picker is open (or a video is being added or trimmed), never reload the page for an update —
   a reload kills the picker, so tapping its check mark did nothing */
window.attHold=()=>(attPickAt&&Date.now()-attPickAt<600000)||!!attBusy||!!document.querySelector(".atrim,.ptrim");
function attPicker(){if(attPickEl)return attPickEl;const i=document.createElement("input");i.type="file";
  i.style.cssText="position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0";
  i.addEventListener("cancel",()=>{attPickAt=0;attRepl=null});i.addEventListener("change",()=>{attPickAt=0;const fs=[...(i.files||[])],tid=attPickFor;i.value="";if(fs.length&&tid)attAddFiles(tid,fs)});
  document.body.appendChild(i);return attPickEl=i}
document.addEventListener("submit",e=>{const f=e.target;if(!f.dataset||!f.dataset.attlinkform)return;e.preventDefault();e.stopImmediatePropagation();
  const u=(f.querySelector("#attUrl").value||"").trim(),y=ytId(u);if(!y){toast("That doesn't look like a YouTube link");return}
  const t=findTaskAny(f.dataset.attlinkform);if(!t)return;attPut(t,{id:uid(),kind:"yt",url:"https://youtu.be/"+y,at:Date.now()});attLinkFor=null;save();render()},true);
document.addEventListener("click",e=>{if(!document.getElementById("attViewer"))return;const b=e.target.closest&&e.target.closest("#attViewer [data-attsel]");if(!b)return;e.preventDefault();e.stopPropagation();const [tid,aid]=b.dataset.attsel.split(":");if(attView===tid+":"+aid)return;document.querySelectorAll("#attViewer video").forEach(v=>v.pause());attSel[tid]=aid;window.attFsSync=1;attView=tid+":"+aid;attHydrate()},true);
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-attlink],[data-attdel],[data-attview],[data-attclose],[data-attpick],[data-attsel],[data-attrep],[data-atttrim]");
  if(!b){if(attView&&e.target.id==="attViewer"){attView=null;attHydrate()}return}
  e.preventDefault();e.stopPropagation();
  if(b.dataset.attlink){attRepl=null;attLinkFor=attLinkFor===b.dataset.attlink?null:b.dataset.attlink;render();if(attLinkFor)setTimeout(()=>{const i=document.getElementById("attUrl");i&&i.focus({preventScroll:true})},30);return}
  if(b.dataset.attpick){attRepl=null;attPickFor=b.dataset.attpick;attPickAt=Date.now();const i=attPicker();i.accept=b.dataset.attacc||"image/*,video/*";i.multiple=/image/.test(i.accept);i.click();return}
  if(b.dataset.atttrim){const [tid,aid]=b.dataset.atttrim.split(":");document.querySelectorAll(".att-stage video").forEach(v=>v.pause());attTrimEdit(tid,aid);return}
  if(b.dataset.attrep){const [tid,aid]=b.dataset.attrep.split(":"),t=findTaskAny(tid),a=t&&(t.att||[]).find(x=>x.id===aid);if(!a)return;attRepl={tid,aid};
    if(a.kind==="yt"){attLinkFor=tid;render();setTimeout(()=>{const i=document.getElementById("attUrl");i&&i.focus({preventScroll:true})},30);return}
    attPickFor=tid;attPickAt=Date.now();const i=attPicker();i.accept="image/*,video/*";i.multiple=false;i.click();return}
  if(b.dataset.attsel){const [tid,aid]=b.dataset.attsel.split(":");if(attSel[tid]!==aid){document.querySelectorAll(`[data-attstage^="${tid}:"] video`).forEach(v=>v.pause());attSel[tid]=aid;render()}return}
  if(b.dataset.attview){document.querySelectorAll(".att-stage video").forEach(v=>v.pause());attView=b.dataset.attview;attHydrate();return}
  if(b.dataset.attclose!==undefined){attView=null;attHydrate();return}
  if(b.dataset.attdel){const [tid,aid]=b.dataset.attdel.split(":"),t=findTaskAny(tid);if(!t)return;
    const inMenuDel=!!b.closest(".fmenu,.tk2-menu");if(b.dataset.armed!=="1"&&!inMenuDel){const inM=false;b.dataset.orig=b.innerHTML;b.dataset.armed="1";b.dataset.armedAt=Date.now();b.textContent=inM?"Tap again to delete":"Remove?";b.classList.add("armed");setTimeout(()=>{if(b.isConnected){b.dataset.armed="";b.innerHTML=b.dataset.orig||"×";b.classList.remove("armed")}},3500);return}
    const a=(t.att||[]).find(x=>x.id===aid),idx0=(t.att||[]).findIndex(x=>x.id===aid);t.att=(t.att||[]).filter(x=>x.id!==aid);if(a&&!a.combo&&inMenuDel){save();render();attUndoDel(t,a,idx0);return}if(a&&a.combo){(t.att||[]).forEach(x=>{if(x.inCombo===a.id)delete x.inCombo});save();render();return}if(a){MDB.del(a.id);if(a.path&&typeof sbOn==="function"&&sbOn())try{sb.storage.from("models").remove([a.path])}catch(_){}if(attURLs.has(a.id)){URL.revokeObjectURL(attURLs.get(a.id));attURLs.delete(a.id)}}
    save();render()}},true);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&attView){attView=null;attHydrate()}});

/* compare: two media side by side (e.g. your dance next to the original) */
let attCmp=null;
const passOfTask=id=>(data.passions||[]).find(p=>(p.tasks||[]).some(t=>t.id===id));
const attSame=a=>a.kind==="aud"?"aud:"+a.url:a.kind==="yt"?"yt:"+ytId(a.url):a.src?"id:"+a.src:(a.size&&a.name?"f:"+a.name+":"+a.size:"id:"+a.id);
function cmpPool(tid){const t=findTaskAny(tid),p=passOfTask(tid);if(!t)return [];if(attCmp&&attCmp.cid&&attCmp.tid===tid&&attCmp.vs)return ["L","R"].map(k=>attCmp.vs[k]).filter(Boolean).map(a=>({a,t}));const out=(t.att||[]).filter(a=>a.kind!=="aud").map(a=>({a,t}));
  /* only this task's own media (was: every task in the passion) */
  /* the same video shows once, even if a duplicated task carries a copy of it */
  const seen=new Set();return out.filter(x=>{const k=attSame(x.a)+(x.a.t1!=null?"@"+(x.a.t0||0)+"-"+x.a.t1:"");if(seen.has(k))return false;seen.add(k);return true})}
function cmpOpen(tid){const P=cmpPool(tid);if(P.length<2){toast("Add 2 videos or photos to compare them side by side");return}const own=P.filter(x=>x.t.id===tid);
  attCmp={tid,L:own[0].a.id,R:(own[1]||P.find(x=>x.a.id!==own[0].a.id)).a.id,mL:false,mR:false,sp:1,spL:1,spR:1,align:false,hide:false,tf:{L:{x:0,y:0,s:1},R:{x:0,y:0,s:1}}};cmpRender()}
function cmpOpenView(tid){return cmpDrop(document.querySelector(`[data-tkdfull="${tid}"]`),tid,true);cmpOpen(tid);if(!attCmp)return;attCmp.ro=true;attCmp.lock=true;const w=document.getElementById("attCmp");if(w){w.classList.add("ro");const h=w.querySelector(".acmp-h small");if(h)h.textContent="Finished · view only"}cmpStyle()}
function cmpVids(){return [...document.querySelectorAll("#attCmp video[data-cmpv]")]}
function cmpRender(){let w=document.getElementById("attCmp");
  if(!attCmp){if(w)w.remove();return}
  const P=cmpPool(attCmp.tid);const get=id=>P.find(x=>x.a.id===id);if(!get(attCmp.L)||!get(attCmp.R)){attCmp=null;w&&w.remove();return}
  const key=attCmp.L+"|"+attCmp.R;
  if(!w){w=document.createElement("div");w.id="attCmp";w.className="attv acmp";w.setAttribute("role","dialog");w.setAttribute("aria-modal","true");w.setAttribute("aria-label","Compare side by side");const vw=document.getElementById("attViewer");if(vw)vw.querySelectorAll("video").forEach(x=>{try{x.pause()}catch(_){}});/* v1359: opened from the full-screen viewer, it lives inside it (a full-screen element hides everything outside it) */(vw||document.body).appendChild(w)}
  if(w.dataset.k===key){cmpStyle();return}w.dataset.k=key;w.classList.toggle("ro",!!attCmp.ro);
  const pane=side=>{const it=get(attCmp[side]),a=it.a,y=a.kind==="yt"?ytId(a.url):null;
    const m=a.kind==="yt"?`<iframe src="https://www.youtube-nocookie.com/embed/${y}?playsinline=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="YouTube video"></iframe>`:a.kind==="vid"?`<video data-cmpv="${side}" playsinline webkit-playsinline preload="auto" ${side==="R"?"muted":""}></video>`:`<img data-cmpi="${side}" alt="${esc(a.name||"Photo")}">`;
    const BD=`<span class="acmp-bdgs">${a.t1!=null?`<i class="acmp-bdg" title="Trimmed">${ICO_CUT}</i>`:""}<i class="acmp-bdg acmp-bdg-al" title="Aligned" hidden>${ICO_MOVE}</i><i class="acmp-bdg acmp-bdg-sp" title="Speed" hidden></i><i class="acmp-bdg acmp-bdg-at" title="Saved spot" ${a.view&&a.view.at!=null?"":"hidden"}>${ICO_PIN}</i></span>`;
    return `<div class="acmp-p" data-side="${side}"><div class="acmp-m">${m}${BD}<button type="button" class="acmp-mir" data-cmpmir="${side}" aria-pressed="false" title="Mirror (flip left to right)">⇋ Mirror</button>${a.kind==="vid"?`<button type="button" class="acmp-spd" data-cmpsp="${side}" title="Speed of this side">${attCmp["sp"+side]}×</button>`:""}${a.kind==="vid"?`<button type="button" class="acmp-trim${a.t1!=null?" on":""}" data-cmptrim="${side}" aria-label="Trim this video" title="Trim"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12"/></svg></button>`:""}</div>
      ${a.kind==="vid"?`<div class="acmp-cb" data-side="${side}"><button type="button" class="acmp-j" data-cmpjump="${side}:-30" aria-label="Back 30 seconds" title="Back 30s"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.3-5.6"/><path d="M4 4v4h4"/><text x="12.2" y="15.2" font-size="7.2" font-weight="700" text-anchor="middle" fill="currentColor" stroke="none" font-family="system-ui">30</text></svg></button><button type="button" class="acmp-pp" data-cmppp="${side}" aria-label="Play"></button><button type="button" class="acmp-j" data-cmpjump="${side}:30" aria-label="Forward 30 seconds" title="Forward 30s"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v4h-4"/><text x="11.8" y="15.2" font-size="7.2" font-weight="700" text-anchor="middle" fill="currentColor" stroke="none" font-family="system-ui">30</text></svg></button><span class="acmp-tm">0:00</span><input type="range" class="acmp-seek" data-cmpseek="${side}" min="0" max="1000" value="0" aria-label="Seek"><span class="acmp-tm acmp-dur">0:00</span><button type="button" class="acmp-mute" data-cmpmute="${side}" aria-label="Sound"></button><button type="button" class="acmp-fs" data-cmpfs="${side}" aria-label="Full screen" title="Full screen"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div>`:""}
      <div class="acmp-lab">${side==="L"?"Left":"Right"}<b class="acmp-ttl"> · ${esc(attTitle(a))}</b></div>
      ${P.length>2?`<div class="acmp-pick" role="group" aria-label="Choose the ${side==="L"?"left":"right"} media">${P.map(x=>`<button type="button" class="acmp-th${x.a.id===attCmp[side]?" on":""}" data-cmppick="${side}:${x.a.id}" aria-pressed="${x.a.id===attCmp[side]}" title="${esc(x.t.title)}">${attThumb(x.a)}</button>`).join("")}</div>`:""}</div>`};
  w.innerHTML=`<div class="acmp-box"><div class="acmp-h"><b>${attCmp.cid?esc(cmpName()):"Compare"}</b>${P.length>2?`<small>Pick what goes on each side</small>`:""}<button type="button" class="attv-x acmp-x" data-cmpclose aria-label="Close">×</button></div>
    <div class="acmp-panes">${pane("L")}${pane("R")}</div>
    <div class="acmp-ctl">${attCmp.cid&&!attCmp.ro?`<button type="button" class="att-b" data-cmpgo="swap" title="Swap left and right"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h12l-3-3M17 17H5l3 3"/></svg> Swap</button>`:""}<button type="button" class="att-b" data-cmpgo="restart">⟲ Restart both</button><button type="button" class="btn" data-cmpgo="play">▶ Play both</button><button type="button" class="att-b" data-cmpgo="pause">❚❚ Pause both</button>${attCmp.cid&&!attCmp.ro?`<button type="button" class="att-b" data-cmpgo="replace" title="Pick different videos for this comparison"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="13" height="10" rx="2"/><path d="M20 9v8a2 2 0 0 1-2 2H8"/></svg> Replace media</button>`:""}<button type="button" class="att-b" data-cmpgo="speed">Speed both ${attCmp.sp}×</button><button type="button" class="att-b acmp-al${attCmp.align?" on":""}" data-cmpgo="align" aria-pressed="${attCmp.align}">✥ Align</button>${attCmp.align?`<button type="button" class="att-b" data-cmpgo="alignreset">Reset</button>`:""}<button type="button" class="att-b acmp-lk${attCmp.lock?" on":""}" data-cmpgo="lock" aria-pressed="${!!attCmp.lock}" aria-label="${attCmp.lock?"Unlock position and zoom":"Lock position and zoom"}" title="Lock position and zoom">${attCmp.lock?ICO_LOCK:ICO_UNLOCK}</button><button type="button" class="att-b acmp-sv" data-cmpgo="savealign" disabled aria-label="Save alignment" title="Save alignment"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg> Save</button></div>
    ${attCmp.align?`<p class="acmp-hint">Drag a video to move it · pinch (or scroll) to zoom · tap Align again when they line up</p>`:""}</div>`;
  ["L","R"].forEach(side=>{const a=get(attCmp[side]).a;if(a.kind==="yt")return;
    attURL(cmpReal(a)).then(u=>{const el=w.querySelector(a.kind==="vid"?`[data-cmpv="${side}"]`:`[data-cmpi="${side}"]`);if(!el)return;
      if(!u){el.replaceWith(Object.assign(document.createElement("p"),{className:"attv-miss",textContent:"This file isn't on this device yet."}));return}
      if(a.kind!=="vid"){el.src=u;return}
      el.dataset.attid=a.id;attPoster(cmpReal(a)).then(pu=>{if(pu)el.poster=pu});const so=document.createElement("source");so.src=u;so.type=a.type||"video/mp4";el.appendChild(so);el.playbackRate=attCmp["sp"+side];el.controls=false;cmpBar(el,side);
      el.addEventListener("loadedmetadata",()=>{try{el.currentTime=a.view&&a.view.at!=null?Math.max(a.t0||0,Math.min(a.view.at,(a.t1!=null?a.t1:el.duration)-0.05)):(a.t0||0)}catch(_){}el.playbackRate=attCmp?attCmp["sp"+side]:1},{once:true});
      if(a.t1!=null)el.addEventListener("timeupdate",()=>{if(el.currentTime>=a.t1)el.currentTime=a.t0||0});
      el.load()})});
  /* bring back a saved alignment (stored per video as a share of the pane, so it fits any screen) */
  ["L","R"].forEach(side=>{const a=get(attCmp[side]).a,m=w.querySelector(`.acmp-p[data-side="${side}"] .acmp-m`);if(!m)return;const r=m.getBoundingClientRect(),vw=a.view;
    attCmp.tf[side]=vw?{x:vw.x*r.width,y:vw.y*r.height,s:vw.s}:{x:0,y:0,s:1};if(vw&&vw.m!=null)attCmp["m"+side]=!!vw.m;if(vw&&vw.sp)attCmp["sp"+side]=vw.sp;if(vw&&vw.lk)attCmp.lock=true});{const lb=w.querySelector('[data-cmpgo="lock"]');if(lb){lb.classList.toggle("on",!!attCmp.lock);lb.innerHTML=attCmp.lock?ICO_LOCK:ICO_UNLOCK}}
  attCmp.base=cmpSnap();
  cmpStyle()}
/* compare's own player bar (the phone's built-in one turned a pinch into full screen) */
function cmpBar(v,side){const bar=document.querySelector(`#attCmp .acmp-cb[data-side="${side}"]`);if(!bar)return;const pp=bar.querySelector(".acmp-pp"),sk=bar.querySelector(".acmp-seek"),tm=bar.querySelector(".acmp-tm"),du=bar.querySelector(".acmp-dur");
  /* v1272: the bar covers only the trimmed part: 0:00 is the trim start, the end is the trimmed length */
  const rng=()=>{const a=attLiveAny(v.dataset.attid);const D=v.duration||0,s0=a&&a.t0?Math.min(a.t0,D||a.t0):0,e0=a&&a.t1!=null?Math.min(a.t1,D||a.t1):D;return [s0,Math.max(0,e0-s0)]};
  const upd=()=>{const [s0,len]=rng();pp.innerHTML=v.paused?CMP_PLAY:CMP_PAUSE;pp.setAttribute("aria-label",v.paused?"Play":"Pause");const c=Math.max(0,Math.min(len,(v.currentTime||0)-s0));tm.textContent=attMS(c);du.textContent=attMS(len);if(len&&!sk.matches(":active"))sk.value=Math.round(c/len*1000);sk.style.setProperty("--p","calc(7px + "+(sk.value/1000)+" * (100% - 14px))");mu&&(mu.innerHTML=v.muted?CMP_MUTE:CMP_SND)};
  const mu=bar.querySelector(".acmp-mute");
  ["timeupdate","play","pause","loadedmetadata","durationchange","volumechange"].forEach(k=>v.addEventListener(k,upd));
  sk.addEventListener("input",()=>{const [s0,len]=rng();if(len)v.currentTime=s0+sk.value/1000*len;upd()});upd()}
const CMP_PLAY='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg>',CMP_PAUSE='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect x="6" y="4.5" width="4" height="15" rx="1.2" fill="currentColor"/><rect x="14" y="4.5" width="4" height="15" rx="1.2" fill="currentColor"/></svg>',
  CMP_SND='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18.3 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
  CMP_MUTE='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>';
/* what the alignment looks like now (as shares of each pane), to tell if it changed and to save it */
function cmpSnap(){const o={};["L","R"].forEach(side=>{const m=document.querySelector(`#attCmp .acmp-p[data-side="${side}"] .acmp-m`),t=attCmp.tf[side];if(!m)return;const r=m.getBoundingClientRect();
  o[side]={x:+(t.x/r.width).toFixed(4),y:+(t.y/r.height).toFixed(4),s:+t.s.toFixed(3),m:!!attCmp["m"+side],sp:attCmp["sp"+side]||1,lk:!!attCmp.lock,pa:+(r.width/r.height).toFixed(3)}});return JSON.stringify(o)}
function cmpIsDef(v){return Math.abs(v.x||0)<.002&&Math.abs(v.y||0)<.002&&Math.abs((v.s||1)-1)<.01}
function cmpSave(){const P=cmpPool(attCmp.tid),snap=JSON.parse(cmpSnap());["L","R"].forEach(side=>{const it=P.find(x=>x.a.id===attCmp[side]);if(!it||it.a.kind==="yt"||!snap[side])return;const v=snap[side];
  const vid=document.querySelector(`#attCmp video[data-cmpv="${side}"]`);if(vid&&vid.currentTime>((it.a.t0||0)+0.3))v.at=+vid.currentTime.toFixed(2);
  if(cmpIsDef(v)&&!v.m&&v.sp===1&&v.at==null&&!v.lk)delete it.a.view;else it.a.view=v});attCmp.base=cmpSnap();cmpSync();save();render();cmpStyle();cmpBadges();toast("Saved: position, zoom, speed and spot in the video")}
function cmpStyle(){const w=document.getElementById("attCmp");if(!w||!attCmp)return;
  /* changed since last save: the Save button lights up; a side that's been moved/zoomed/mirrored gets the yellow move badge */
  const snapNow=attCmp.base!=null?cmpSnap():null,dirty=snapNow!=null&&snapNow!==attCmp.base,sv=w.querySelector('[data-cmpgo="savealign"]');if(sv){sv.classList.toggle("dirty",dirty);sv.disabled=!dirty}
  if(snapNow){const o=JSON.parse(snapNow);["L","R"].forEach(side=>{const b=w.querySelector(`.acmp-p[data-side="${side}"] .acmp-bdg-al`);if(b)b.hidden=!o[side]||(cmpIsDef(o[side])&&!o[side].m);
    const q=w.querySelector(`.acmp-p[data-side="${side}"] .acmp-bdg-sp`);if(q){const sp=o[side]?o[side].sp:1;q.hidden=sp===1;q.textContent=sp+"×"}})}w.classList.toggle("aligning",!!attCmp.align);w.classList.toggle("chrome-off",!!attCmp.hide);
  ["L","R"].forEach(s=>{const on=attCmp["m"+s];const p=w.querySelector(`.acmp-p[data-side="${s}"]`);if(!p)return;p.classList.toggle("mir",on);const b=p.querySelector("[data-cmpmir]");b&&b.setAttribute("aria-pressed",on);
    const t=attCmp.tf[s],m=p.querySelector(".acmp-m video,.acmp-m img");if(m){m.style.transform=`translate(${t.x}px,${t.y}px) scale(${t.s}) scaleX(${on?-1:1})`}
    const sp=p.querySelector("[data-cmpsp]");if(sp)sp.textContent=attCmp["sp"+s]+"×"})}
const cmpStart=side=>{const a=attCmp&&cmpPool(attCmp.tid).find(x=>x.a.id===attCmp[side]);return a?a.a.t0||0:0};
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-cmpopen],[data-cmpclose],[data-cmppick],[data-cmpmir],[data-cmpgo],[data-cmptrim],[data-cmpsp],[data-cmppp],[data-cmpfs],[data-cmpmute],[data-cmpjump]");
  if(!b){/* was: tapping outside closed the window. Now a tap on empty space hides / shows the video controls; only × or a hard swipe up closes */
    /* double-tap a video: left half back 10s, right half forward 10s (YouTube-style), playing or paused */
    const mv=attCmp&&!attCmp.align&&e.target.closest&&e.target.closest("#attCmp .acmp-m");
    if(mv&&mv.querySelector("video")&&!e.target.closest("button")&&Date.now()-cmpDragAt>400){const side=mv.closest(".acmp-p").dataset.side,r=mv.getBoundingClientRect(),now=Date.now();
      if(cmpTap&&cmpTap.side===side&&now-cmpTap.t<320){clearTimeout(cmpTapT);cmpTapT=null;cmpTap={side,t:now,chain:true};cmpJump(side,e.clientX<r.left+r.width/2?-10:10);return}
      cmpTap={side,t:now};clearTimeout(cmpTapT);cmpTapT=setTimeout(()=>{cmpTapT=null;if(attCmp){attCmp.hide=!attCmp.hide;cmpStyle()}},320);return}
    if(attCmp&&Date.now()-cmpDragAt>400&&e.target.closest&&e.target.closest("#attCmp")&&!e.target.closest("iframe,.acmp-tr,.acmp-pick,.acmp-ctl,.acmp-cb,button,input")&&!(attCmp.align&&e.target.closest(".acmp-m"))){attCmp.hide=!attCmp.hide;cmpStyle()}return}
  e.preventDefault();e.stopPropagation();
  if(b.dataset.cmpopen){cmpPlToggle(b.dataset.cmpopen);return}
  if(b.dataset.cmpclose!==undefined){cmpClose();return}
  if(!attCmp)return;
  if(b.dataset.cmppick){const [s,id]=b.dataset.cmppick.split(":");attCmp[s]=id;cmpRender();attHydrate();return}
  if(b.dataset.cmptrim){const side=b.dataset.cmptrim,it=cmpPool(attCmp.tid).find(x=>x.a.id===attCmp[side]);if(!it)return;
    /* trim right there under this side's video, the other side keeps playing so you can line them up (old: full-screen trimmer) */
    const pane=b.closest(".acmp-p"),v=pane&&pane.querySelector("video[data-cmpv]");if(!v||pane.querySelector(".acmp-tr"))return;
    const host=document.createElement("div");host.className="acmp-tr";pane.insertBefore(host,pane.querySelector(".acmp-lab"));pane.classList.add("trimming");
    attURL(cmpReal(it.a)).then(u=>mkTrimStrip({host,v,url:u,type:it.a.type,t0:it.a.t0,t1:it.a.t1,done:r=>{host.remove();pane.classList.remove("trimming");if(!r)return;const a=it.a;
      if(r==="all"){delete a.t0;delete a.t1}else{a.t0=r[0];a.t1=r[1]}[...attStageEls.keys()].forEach(k=>{if(k.endsWith(":"+a.id))attStageEls.delete(k)});cmpSync();save();render();
      const w=document.getElementById("attCmp");if(w)w.dataset.k="";cmpRender();attHydrate();toast("Trim saved")}}));return}
  if(b.dataset.cmpmir){const k="m"+b.dataset.cmpmir;attCmp[k]=!attCmp[k];cmpStyle();return}
  if(b.dataset.cmpjump){const [sd,n]=b.dataset.cmpjump.split(":");cmpJump(sd,+n);return}
  if(b.dataset.cmppp||b.dataset.cmpfs||b.dataset.cmpmute){const sd=b.dataset.cmppp||b.dataset.cmpfs||b.dataset.cmpmute,v=document.querySelector(`#attCmp video[data-cmpv="${sd}"]`);if(!v)return;
    if(b.dataset.cmppp){if(v.paused){const p=v.play();p&&p.catch(()=>{})}else v.pause()}
    else if(b.dataset.cmpmute){v.muted=!v.muted;b.innerHTML=v.muted?CMP_MUTE:CMP_SND}
    else{/* full screen only from this button */if(v.webkitEnterFullscreen&&!v.requestFullscreen)v.webkitEnterFullscreen();else{const f=v.requestFullscreen||v.webkitRequestFullscreen;try{const r=f&&f.call(v);r&&r.catch&&r.catch(()=>{v.webkitEnterFullscreen&&v.webkitEnterFullscreen()})}catch(_){v.webkitEnterFullscreen&&v.webkitEnterFullscreen()}}}
    return}
  if(b.dataset.cmpsp){const k="sp"+b.dataset.cmpsp,n=attCmp[k]===1?.75:attCmp[k]===.75?.5:attCmp[k]===.5?.25:1;attCmp[k]=n;const v=document.querySelector(`#attCmp video[data-cmpv="${b.dataset.cmpsp}"]`);if(v)v.playbackRate=n;cmpStyle();return}
  const V=cmpVids(),g=b.dataset.cmpgo;if(g==="swap"){cmpSwap();return}
  /* v1502: Replace media — the "New comparison" picker again, with this comparison's two videos already picked; Compare swaps them in */
  if(g==="replace"){const c=cmpRec();if(!c)return;V.forEach(v=>v.pause());cmpGalSt={tid:attCmp.tid,ro:false,pick:[c.L&&c.L.src,c.R&&c.R.src].filter(Boolean),ren:null,only:true,replace:c.id};cmpGalR();return}
  if(g==="play")V.forEach(v=>{const p=v.play();p&&p.catch(()=>{})});
  if(g==="pause")V.forEach(v=>v.pause());
  if(g==="restart")V.forEach(v=>{try{v.currentTime=cmpStart(v.dataset.cmpv)}catch(_){}const p=v.play();p&&p.catch(()=>{})});
  if(g==="speed"){attCmp.sp=attCmp.sp===1?.75:attCmp.sp===.75?.5:attCmp.sp===.5?.25:1;attCmp.spL=attCmp.spR=attCmp.sp;V.forEach(v=>v.playbackRate=attCmp.sp);b.textContent="Speed both "+attCmp.sp+"×";cmpStyle()}
  if(g==="savealign"){cmpSave();return}
  if(g==="lock"){attCmp.lock=!attCmp.lock;if(attCmp.lock&&attCmp.align){attCmp.align=false;const w=document.getElementById("attCmp");w&&w.querySelectorAll('[data-cmpgo="alignreset"],.acmp-hint').forEach(x=>x.remove());const ab=w&&w.querySelector('[data-cmpgo="align"]');if(ab){ab.classList.remove("on");ab.setAttribute("aria-pressed","false")}}
    b.classList.toggle("on",attCmp.lock);b.setAttribute("aria-pressed",attCmp.lock);b.innerHTML=attCmp.lock?ICO_LOCK:ICO_UNLOCK;cmpStyle();toast(attCmp.lock?"Locked: fingers won't move or zoom the videos":"Unlocked");return}
  if(g==="align"||g==="alignreset"){if(g==="align")attCmp.align=!attCmp.align;if(attCmp.align&&attCmp.lock){attCmp.lock=false;const lb=document.querySelector('#attCmp [data-cmpgo="lock"]');if(lb){lb.classList.remove("on");lb.innerHTML=ICO_UNLOCK}}else attCmp.tf={L:{x:0,y:0,s:1},R:{x:0,y:0,s:1}};const w=document.getElementById("attCmp");
    const c=w&&w.querySelector(".acmp-ctl");if(c){const h=document.createElement("div");h.innerHTML=`<button type="button" class="att-b acmp-al${attCmp.align?" on":""}" data-cmpgo="align" aria-pressed="${attCmp.align}">✥ Align</button>${attCmp.align?`<button type="button" class="att-b" data-cmpgo="alignreset">Reset</button>`:""}`;
      c.querySelectorAll('[data-cmpgo="align"],[data-cmpgo="alignreset"]').forEach(x=>x.remove());{const sv=c.querySelector(".acmp-sv");[...h.children].forEach(x=>c.insertBefore(x,sv))}const box=w.querySelector(".acmp-box");let hint=box.querySelector(".acmp-hint");if(attCmp.align&&!hint)box.insertAdjacentHTML("beforeend",`<p class="acmp-hint">Drag a video to move it · pinch (or scroll) to zoom · tap Align again when they line up</p>`);if(!attCmp.align&&hint)hint.remove()}
    cmpStyle()}},true);
let cmpDragAt=0;const CMP_ZMAX=15;   /* how far you can zoom in compare (was 5×) */
/* jump a side forward/back, inside its trim, keeping it playing or paused as it was */
function cmpJump(side,n){const v=document.querySelector(`#attCmp video[data-cmpv="${side}"]`);if(!v||!v.duration)return;const it=cmpPool(attCmp.tid).find(x=>x.a.id===attCmp[side]),a=it&&it.a||{};
  const lo=a.t0||0,hi=a.t1!=null?a.t1:v.duration;v.currentTime=Math.max(lo,Math.min(hi-0.05,v.currentTime+n));
  const m=v.closest(".acmp-m");if(m){const f=document.createElement("div");f.className="acmp-flash "+(n<0?"l":"r");f.innerHTML=`<span>${n<0?"«":"»"} ${Math.abs(n)}s</span>`;m.appendChild(f);setTimeout(()=>f.remove(),650)}}
let cmpTapT=null,cmpTap=null;
["gesturestart","gesturechange","gestureend"].forEach(k=>document.addEventListener(k,e=>{if(e.target.closest&&e.target.closest("#attCmp .acmp-m"))e.preventDefault()},{passive:false}));
document.addEventListener("touchmove",e=>{if(e.touches.length>1&&e.target.closest&&e.target.closest("#attCmp .acmp-m"))e.preventDefault()},{passive:false});
/* align mode: drag a side to move it, pinch / scroll to zoom it, so the two dancers line up */
(()=>{let d=null;const P=new Map();
  /* two fingers: zoom around the point between them and move with them (any time).
     one finger: moves the video in Align mode, or once it's zoomed in; a plain tap still reaches the buttons/double-tap */
  const ctr=side=>{const m=document.querySelector(`#attCmp .acmp-p[data-side="${side}"] .acmp-m`).getBoundingClientRect();return {x:m.left+m.width/2,y:m.top+m.height/2}};
  const pts=side=>[...P.values()].filter(q=>q.side===side);
  const startPinch=side=>{const t=attCmp.tf[side],[a,b]=pts(side),mx=(a.x+b.x)/2,my=(a.y+b.y)/2,c=ctr(side);
    d={side,pinch:true,d0:Math.hypot(a.x-b.x,a.y-b.y)||1,s0:t.s,qx:(mx-c.x-t.x)/t.s,qy:(my-c.y-t.y)/t.s}};
  const startPan=(side,x,y)=>{const t=attCmp.tf[side];d={side,x0:x,y0:y,tx:t.x,ty:t.y,moved:false}};
  document.addEventListener("pointerdown",e=>{if(!attCmp||attCmp.lock)return;const m=e.target.closest&&e.target.closest("#attCmp .acmp-m");if(!m||e.target.closest("button"))return;
    const side=m.closest(".acmp-p").dataset.side;P.set(e.pointerId,{x:e.clientX,y:e.clientY,side});const t=attCmp.tf[side];
    if(pts(side).length===2){e.preventDefault();startPinch(side)}
    else if(attCmp.align||t.s>1.01){if(attCmp.align)e.preventDefault();startPan(side,e.clientX,e.clientY)}},true);
  document.addEventListener("pointermove",e=>{if(!d||!P.has(e.pointerId))return;P.set(e.pointerId,{x:e.clientX,y:e.clientY,side:P.get(e.pointerId).side});const t=attCmp.tf[d.side];
    if(d.pinch){const q=pts(d.side);if(q.length<2)return;e.preventDefault();const [a,b]=q,mx=(a.x+b.x)/2,my=(a.y+b.y)/2,c=ctr(d.side);
      t.s=Math.max(attCmp.align?.5:1,Math.min(CMP_ZMAX,d.s0*Math.hypot(a.x-b.x,a.y-b.y)/d.d0));t.x=mx-c.x-t.s*d.qx;t.y=my-c.y-t.s*d.qy;cmpDragAt=Date.now()}
    else{const dx=e.clientX-d.x0,dy=e.clientY-d.y0;if(!d.moved&&Math.hypot(dx,dy)<5)return;d.moved=true;e.preventDefault();t.x=d.tx+dx;t.y=d.ty+dy;cmpDragAt=Date.now()}
    if(!attCmp.align&&t.s<=1.01){t.s=1;t.x=0;t.y=0}cmpStyle()},true);
  const up=e=>{P.delete(e.pointerId);if(!P.size){d=null;return}if(d&&d.pinch){const q=[...P.values()].filter(x=>x.side===d.side);if(q.length===1&&(attCmp.align||attCmp.tf[d.side].s>1.01))startPan(d.side,q[0].x,q[0].y);else d=null}};
  document.addEventListener("pointerup",up,true);document.addEventListener("pointercancel",up,true);
  document.addEventListener("wheel",e=>{if(!attCmp||!attCmp.align||attCmp.lock)return;const m=e.target.closest&&e.target.closest("#attCmp .acmp-m");if(!m)return;e.preventDefault();const t=attCmp.tf[m.closest(".acmp-p").dataset.side];t.s=Math.max(.5,Math.min(CMP_ZMAX,t.s*(e.deltaY<0?1.06:1/1.06)));cmpStyle()},{passive:false})})();
/* the only ways out of compare: the × or a hard swipe up. The window follows the finger and glides away;
   if something changed and wasn't saved, it asks first */
function cmpDirty(){return !!attCmp&&!attCmp.ro&&attCmp.base!=null&&cmpSnap()!==attCmp.base}
function cmpGone(){const w=document.getElementById("attCmp");if(!w){attCmp=null;return}w.querySelectorAll("video").forEach(v=>v.pause());w.style.transition="transform .32s cubic-bezier(.4,0,.2,1),opacity .32s";w.style.transform="translate3d(0,-100%,0)";w.style.opacity="0";setTimeout(()=>{attCmp=null;cmpRender()},330)}
function cmpBack(){const w=document.getElementById("attCmp");if(!w)return;w.style.transition="transform .28s cubic-bezier(.2,.8,.2,1),opacity .28s";w.style.transform="";w.style.opacity=""}
async function cmpClose(){if(!attCmp)return;if(cmpDirty()){cmpBack();const v=await aotChoose({title:"Save your changes?",text:"You changed the position, zoom, mirror or speed and haven't saved.",opts:[["save","Save and close"],["drop","Close without saving"]]});
    if(!v)return;if(v==="save")cmpSave()}cmpGone()}
(()=>{let s=null;document.addEventListener("touchstart",e=>{const w=e.target.closest&&e.target.closest("#attCmp");if(!w||!attCmp||attCmp.align||e.touches.length>1||e.target.closest(".acmp-tr,.acmp-pick,.acmp-cb")||(e.target.closest(".acmp-m")&&!attCmp.lock&&(attCmp.tf.L.s>1.01||attCmp.tf.R.s>1.01))){s=null;return}s={y:e.touches[0].clientY,x:e.touches[0].clientX,t:performance.now(),w}},{passive:true});
  document.addEventListener("touchmove",e=>{if(!s||!attCmp)return;if(e.touches.length>1){s=null;cmpBack();return}const dy=e.touches[0].clientY-s.y,dx=e.touches[0].clientX-s.x;
    if(dy<-12&&Math.abs(dx)<Math.abs(dy)){s.w.style.transition="none";s.w.style.transform=`translate3d(0,${Math.min(0,dy+12)}px,0)`;s.w.style.opacity=String(Math.max(.35,1+(dy+12)/700))}},{passive:true});
  document.addEventListener("touchend",e=>{if(!s||!attCmp)return;const t=e.changedTouches[0],dy=t.clientY-s.y,dx=t.clientX-s.x,dt=performance.now()-s.t;s=null;
    const up=Math.abs(dx)<Math.abs(dy)*.6&&((dy<-120&&-dy/dt>0.7)||dy<-innerHeight*.4);if(up)cmpClose();else cmpBack()},{passive:true})})();
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&attCmp&&!document.querySelector(".aconf")){cmpClose()}});
/* "didn't time it": the task counts as done/worked on without showing 00:00:00 */
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-tkuntimed]");if(!b)return;e.preventDefault();e.stopPropagation();const t=findTaskAny(b.dataset.tkuntimed);if(!t)return;
  t.untimed=!t.untimed;if(!t.untimed)delete t.untimed;save();render();toast(t.untimed?"Marked as not timed":"Timing shown again")},true);
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-tksave]");if(!b)return;e.preventDefault();e.stopPropagation();const t=findTaskAny(b.dataset.tksave);if(!t)return;
  const card=b.closest(".tkcard"),n=card&&card.querySelector("[data-tknote]"),g=card&&card.querySelector("[data-tkgoal]");if(n)t.note=n.value;if(g&&parseFloat(g.value)>0)t.planH=Math.round(parseFloat(g.value)*2)/2;
  clearTimeout(noteT);save();b.textContent="Saved ✓";b.classList.add("ok");setTimeout(()=>{if(b.isConnected){b.innerHTML='Save<span class="tk-save-x"> changes</span>';b.classList.remove("ok")}},1600);toast("Changes saved")},true);
/* task notes + hours goal: saved as you type, without redrawing the screen */
let noteT=null;
document.addEventListener("input",e=>{const n=e.target.closest&&e.target.closest("[data-tknote]");if(!n)return;const t=findTaskAny(n.dataset.tknote);if(!t)return;t.note=n.value;clearTimeout(noteT);noteT=setTimeout(save,600)});
document.addEventListener("change",e=>{const g=e.target.closest&&e.target.closest("[data-tkgoal]");if(!g)return;const t=findTaskAny(g.dataset.tkgoal),h=parseFloat(g.value);if(!t||!(h>0))return;t.planH=Math.round(h*2)/2;save();render()});
function tkFormHtml(d,p){const PR=prjOrdered(d,p);return `<form class="f addform" id="tkForm"><div class="ph tkn-h"><span>New task</span><button type="button" class="x" data-tknew aria-label="Close">×</button></div>
     <label>Task<input id="tkT" required placeholder="Describe the task" autocomplete="off"></label>
     ${PR.length?`<label>Project (optional)<select id="tkP"><option value="">No project</option>${PR.map(x=>`<option value="${x.id}" ${(prjFocus||tkFilter)===x.id?"selected":""}>${esc(prjLabel(x))}</option>`).join("")}</select></label>`:`<p class="note" style="margin:0">Tip: create a project in the Projects tab to group tasks.</p>`}
     <div class="f2"><label>Start date (optional)<input id="tkS" type="date" min="${today()}"></label><label>Hours to put in (optional)<input id="tkH" type="number" step="0.5" min="0" inputmode="decimal" placeholder="e.g. 5"></label></div>
     <div class="f2"><label>Due date (optional)<input id="tkD" type="date" min="${today()}"></label><label>Due time (optional)<input id="tkTm" type="time"></label></div>
     <div class="tk2-fchk"><label><input id="tkWk" type="checkbox"><span>Plan for this week</span></label><label><input id="tkRo" type="checkbox"><span>Reminder only <small>(doesn't count toward progress)</small></span></label></div>
     <label class="lockbox"><input id="tkAck" type="checkbox"><span><b>No turning back.</b> Once a deadline is set it can't be changed or removed, and the task can't be deleted. Missing it counts against your progress.</span></label>
     <button class="btn">Add task</button>
     <small class="note" style="margin:0">Hit Start when you begin, Pause when you stop, and Mark done when it's finished. Every timed session adds to your hours.</small></form>`}
function taskView(d,p){
  const PR=prjOrdered(d,p),TOPS=topsOf(d,p);if(tkFilter!=="all"&&tkFilter!=="none"&&!PR.some(x=>x.id===tkFilter))tkFilter="all";const fx=prjById(tkFilter),fIds=fx?treeIds(fx):[];const inF=t=>tkFilter==="all"||(tkFilter==="none"?!t.proj||!PR.some(x=>x.id===t.proj):fIds.includes(t.proj));
  const T=(p.tasks||[]).filter(inF),act=T.filter(t=>!t.doneAt).sort((a,b)=>(a.due||9e15)-(b.due||9e15)||a.created-b.created),fin=T.filter(t=>t.doneAt).sort((a,b)=>b.doneAt-a.doneAt);
  const PILL={new:"Not started",running:"In progress",paused:"Paused",overdue:"Deadline missed",planned:"Planned"};
  const card=t=>{const st=taskState(t),ms=taskMs(t),run=st==="running";
    if(!tkOpen.has(t.id)&&addTimeFor!==t.id){const left=t.due?t.due-Date.now():null;
      return `<div class="tkrow st-${st}"><button class="tkrow-main" data-tkopen="${t.id}" aria-expanded="false" aria-label="${esc(t.title)}, ${PILL[st]}. Tap to expand"><b class="tkr-title">${esc(t.title)}</b><span class="tk-pill">${PILL[st]}</span>${(()=>{const pj=t.proj&&PR.find(x=>x.id===t.proj);if(!pj)return "";const par=pj.parent&&PR.find(x=>x.id===pj.parent);return `<span class="tkr-prj">${par?esc(par.title)+" › ":""}${esc(pj.title)}</span>`})()}${(t.att||[]).length?`<span class="tkr-att" title="${t.att.length} attached">${CLIP}${t.att.length}</span>`:""}<span class="tkr-sp"></span>${t.untimed&&!ms&&!run?`<span class="tkr-time tk-untimed" title="Done without timing">${ICO_NOTIME}Not timed</span>`:`<span class="tkr-time"${run?` data-timer="${p.id}:${t.id}"`:""}>${fmtClock(ms)}</span>`}${t.due?`<span class="tkr-due${left<0?" late":left<864e5?" soon":""}">${LOCK} ${fmtDate(ymd(new Date(t.due)))}</span>`:""}<svg class="tk-chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>${st==="planned"?"":run?`<button class="tkr-act tkr-cancel" data-tkcancel="${t.id}" aria-label="Cancel timer" title="Cancel timer (nothing is logged)">×</button><button class="tkr-act" data-tkpause="${t.id}">Pause</button>`:`<button class="tkr-act" data-tkstart="${t.id}">${(t.runs||[]).length?"Resume":"Start"}</button>`}</div>`}
    const due=t.due?(()=>{const left=t.due-Date.now();return `<span class="tk-due${left<0?" late":left<864e5?" soon":""}">${LOCK} Due ${fmtDate(ymd(new Date(t.due)))}, ${clock(t.due)} · ${left<0?"missed "+fmtLeft(-left)+" ago":"in "+fmtLeft(left)}</span>`})():`<span class="tk-due none">No deadline</span>`;
    return `<div class="tkcard st-${st}"><div class="tk-top"><div class="tk-name">${isRn("task",t.id)?rnForm("task",t.id,t.title,PR.length?`<select id="rnP" class="rn-proj" aria-label="Project or sub-project" title="Project or sub-project">${["",...PR.map(x=>x.id)].map(id=>`<option value="${id}" ${(t.proj||"")===id?"selected":""}>${id?esc(prjLabel(PR.find(x=>x.id===id))):"No project"}</option>`).join("")}</select>`:""):`<b>${esc(t.title)}</b><span class="tk-pill">${PILL[st]}</span>`}</div>${isRn("task",t.id)?"":penBtn("task",t.id,t.title)}<button class="tk-fold" data-tkopen="${t.id}" aria-expanded="true" aria-label="Collapse task"><svg class="tk-chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button></div>
      ${attHtml(t)}
      <!-- old order (timer above media), kept for reference:
      tk-mid / track / tk-plan / tkadd / attHtml / tk-btns -->
      <div class="tk-bot">
      <!-- big clock row moved into the progress line (too big): <div class="tk-mid"><div class="tk-time"><b>00:00:00</b><small>of Nh planned</small></div>due</div> -->
      ${(()=>{const pc=t.planH?Math.min(ms/(t.planH*36e5),1):0;return `<div class="tk-prog"><div class="tk-prog-h"><span class="tk-clk"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M10 2h4"/></svg>${t.untimed&&!ms&&!run?"":`<b ${run?`data-timer="${p.id}:${t.id}"`:""}>${fmtClock(ms)}</b>`}${t.planH?`<small>/ ${t.planH}h</small>`:""}<i>·</i>${due}${!run?`<button type="button" class="tk-nt${t.untimed?" on":""}" data-tkuntimed="${t.id}" aria-pressed="${!!t.untimed}" title="I did this but didn't time it">${ICO_NOTIME}${t.untimed?"Not timed":"Didn't time it?"}</button>`:""}</span>${t.planH?`<b>${Math.round(pc*100)}%</b>`:`<label class="tk-goal">Goal <input type="number" min="0.5" step="0.5" inputmode="decimal" placeholder="—" data-tkgoal="${t.id}" aria-label="Hours goal"> h</label>`}</div><div class="track tk-prog-bar" style="--c:${pc>=1?"#3ddc84":"var(--cyan)"}"><i style="width:${pc*100}%"></i></div></div>`})()}
      ${st==="planned"?`<div class="tk-plan">Starts ${fmtDate(t.startOn)}. The timer unlocks that day.</div>`:""}
      ${addTimeFor===t.id?`<form class="tkadd" id="tkAddForm" data-tid="${t.id}"><label>Date<input id="taD" type="date" value="${today()}" max="${today()}" required></label><label>Hours<input id="taH" type="number" min="0" inputmode="numeric" value="1"></label><label>Minutes<input id="taM" type="number" min="0" max="59" inputmode="numeric" value="0"></label><button class="btn">Add</button></form>`:""}
      ${tkChecks(t)}${tkNotes(t)}
      </div>
      <div class="tk-btns">${st==="planned"?"":run?`<button class="btn" data-tkpause="${t.id}">Pause</button><button class="tk-cancel" data-tkcancel="${t.id}" title="Discard this timer session">Cancel timer</button>`:`<button class="btn" data-tkstart="${t.id}">${(t.runs||[]).length?"Resume":"Start"}</button>`}<button type="button" class="tk-save" data-tksave="${t.id}">Save<span class="tk-save-x"> changes</span></button><span class="tk-end"><button class="tk-ic tk-dup" data-tkdup="${t.id}" aria-label="Duplicate task" title="Duplicate task"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="1.5"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/></svg></button>${(t.runs||[]).length?`<button class="tk-ic tk-reset" data-tkreset="${t.id}" aria-label="Reset timer" title="Reset timer to 0"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg></button>`:""}${!t.due?`<button class="tk-ic tk-del" data-tkdel="${t.id}" aria-label="Delete task" title="Delete task"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg></button>`:`<span class="tk-ic tk-lock" title="Tasks with a deadline can't be deleted">${LOCK}</span>`}<button class="tk-ic tk-done" data-tkdone="${t.id}" aria-label="Mark done" title="Mark done"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button></span></div></div>`};
  const frow=t=>{const st=taskState(t);return `<div class="r" style="--c:${st==="late"?"var(--red)":"#3ddc84"}"><span class="dot"></span><div class="m"><div>${esc(t.title)}</div><small>${t.proj&&PR.find(x=>x.id===t.proj)?esc(PR.find(x=>x.id===t.proj).title)+" · ":""}Done ${fmtDate(ymd(new Date(t.doneAt)))}${t.planH?` · ${t.planH}h planned`:""} · ${!t.due?"no deadline":st==="late"?`<span class="miss">after the deadline</span>`:"before the deadline"}</small></div><div class="v">${t.untimed&&!taskMs(t)?`<span class="tk-untimed">${ICO_NOTIME}Not timed</span>`:fmtClock(taskMs(t))}</div><button class="tk-undo" data-tkundo="${t.id}" title="Move back to In progress"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg><span>Undo</span></button><button class="x" data-tkdel="${t.id}" aria-label="Delete">×</button></div>`};
  const tm=taskStats(p);
  return `<div class="tk-sec tk-top-band"><div class="ph"><span>In progress</span><span style="display:flex;align-items:center;gap:12px"><button class="tknew-b${tkNew?" on":""}" data-tknew="${p.id}" aria-expanded="${tkNew}">+ New task</button>${act.length?`<button class="tkall" data-tkall>${act.every(t=>tkOpen.has(t.id))?"Collapse all":"Expand all"}</button>`:""}<i>${act.length}</i></span></div>
     ${PR.length?(()=>{const cnt=ids=>(p.tasks||[]).filter(t=>!t.doneAt&&ids(t)).length;const openTop=fx?topOf(fx):null;const pop=openTop&&tkLastOpen!==openTop.id?" pop":"";tkLastOpen=openTop?openTop.id:null;
       return `<div class="tkfilter">${[["all","All"],...TOPS.map(x=>[x.id,x.title]),["none","No project"]].map(([k,l])=>{const x=prjById(k),K=x?kidsOf(x):[],ids=x?treeIds(x):[];
         const n=cnt(t=>k==="all"||(k==="none"?!t.proj||!PR.some(q=>q.id===t.proj):ids.includes(t.proj)));const open=x&&openTop===x&&K.length,branch=open&&tkFilter!==k;
         const btn=`<button class="fchip${open?" open":""}${branch?" branch":""}" data-tkf="${k}" aria-pressed="${tkFilter===k}" ${x?`style="--pc:${prjColor(d,x)}"`:""} ${K.length?`aria-expanded="${!!open}"`:""}>${x?`<span class="pj-dot"></span>`:""}${esc(l)}<i>${n}</i>${K.length?`<svg class="tkf-chev" viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>`:""}</button>`;
         return btn}).join("")}</div>${openTop&&kidsOf(openTop).length?`<div class="tkf-branch${pop}" style="--pc:${prjColor(d,openTop)}"><span class="tkf-wire" aria-hidden="true"></span><div class="tkfilter tkf-subbar" role="group" aria-label="${esc(openTop.title)} sub-projects">${kidsOf(openTop).map(c=>`<button class="fchip sub" data-tkf="${c.id}" aria-pressed="${tkFilter===c.id}">${esc(c.title)}<i>${cnt(t=>t.proj===c.id)}</i></button>`).join("")}</div></div>`:""}`})():""}
     </div><div class="tkwrap"><div>
     
     <div class="tklist">${!act.length?`<div class="empty" style="padding:22px 10px">${(p.tasks||[]).length&&tkFilter!=="all"?"No open tasks here":"No tasks yet"}</div>`:(()=>{
       const sub=(x,ts)=>{const own=ts.filter(t=>t.proj===x.id),K=kidsOf(x);return own.map(card).join("")+K.map(k=>{const kt=ts.filter(t=>t.proj===k.id);return kt.length?`<div class="tksub"><div class="tkg-h sm">↳ <b>${esc(k.title)}</b><small>${prjStats(p,k).done} of ${prjStats(p,k).total} done</small></div>${kt.map(card).join("")}</div>`:""}).join("")};
       const grp=(x,ts)=>`<div class="tkgroup" style="--pc:${prjColor(d,x)}"><div class="tkg-h"><span class="pj-dot"></span><b>${esc(x.title)}</b><small>${prjStats(p,x).done} of ${prjStats(p,x).total} done</small></div><div class="tkg-b">${sub(x,ts)}</div></div>`;
       if(tkFilter==="all"&&PR.length){const loose=act.filter(t=>!t.proj||!PR.some(x=>x.id===t.proj));return TOPS.map(x=>{const ids=treeIds(x),ts=act.filter(t=>ids.includes(t.proj));return ts.length?grp(x,ts):""}).join("")+(loose.length?`<div class="tkgroup"><div class="tkg-h"><b class="muted">No project</b></div><div class="tkg-b">${loose.map(card).join("")}</div></div>`:"")}
       if(fx&&!fx.parent&&kidsOf(fx).length)return sub(fx,act);
       return act.map(card).join("")})()}</div>
     <div class="ph tk-sec solo" style="margin-top:20px"><span>Completed</span><i>${tm.done} on time${tm.missed?` · ${tm.missed} missed`:""}</i></div>
     <div class="rows">${fin.length?fin.map(t=>`<div class="tkd${tkDoneSet.has(t.id)?" open":""}"><button type="button" class="tkd-open" data-tkdview="${t.id}" aria-expanded="${tkDoneSet.has(t.id)}" aria-label="View ${esc(t.title)}"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>${frow(t)}${tkDoneSet.has(t.id)?tkDoneView(t):""}</div>`).join(""):`<div class="empty" style="padding:16px">Nothing completed yet</div>`}</div></div>
</div>`;
}


/* v1323: combine videos — pick 2+ clips, they become one item that plays them in order and keeps every date */
window.attCmb=null;
document.addEventListener("click",e=>{const T=e.target.closest&&e.target.closest("[data-attorig],[data-attcmb],[data-atttrans],[data-attsplit],[data-attcmbgo],[data-attcmbno],[data-attsel]");if(!T)return;
  if(T.dataset.attorig){e.preventDefault();e.stopPropagation();const [tid,aid]=T.dataset.attorig.split(":"),t=findTaskAny(tid),a=t&&(t.att||[]).find(x=>x.id===aid);if(a)attOrigView(a,tid);return}
  if(T.dataset.attcmb){e.preventDefault();e.stopPropagation();const [tid,aid]=T.dataset.attcmb.split(":");window.attCmb={tid,ids:[aid]};toast("Tap the other clips to combine, then Combine");render();return}
  if(T.dataset.atttrans){e.preventDefault();e.stopPropagation();const [tid,aid]=T.dataset.atttrans.split(":"),t=findTaskAny(tid),c=t&&(t.att||[]).find(x=>x.id===aid);if(!c)return;const O=["cut","fade","black"];c.trans=O[(O.indexOf(c.trans||"fade")+1)%3];save();render();toast("Transition: "+({cut:"Cut",fade:"Fade",black:"Dip to black"})[c.trans]);return}
  if(T.dataset.attcmbno){e.preventDefault();e.stopPropagation();window.attCmb=null;render();return}
  if(T.dataset.attsplit){e.preventDefault();e.stopPropagation();const [tid,aid]=T.dataset.attsplit.split(":"),t=findTaskAny(tid);if(!t)return;t.att=(t.att||[]).filter(x=>x.id!==aid);(t.att||[]).forEach(x=>{if(x.inCombo===aid)delete x.inCombo});save();render();return}
  if(T.dataset.attcmbgo){e.preventDefault();e.stopPropagation();const t=findTaskAny(T.dataset.attcmbgo),C=window.attCmb;if(!t||!C||C.ids.length<2)return;
    const P=C.ids.map(id=>(t.att||[]).find(x=>x.id===id)).filter(a=>a&&a.kind==="vid"&&!a.combo).sort((x,y)=>(x.made||x.at||0)-(y.made||y.at||0));if(P.length<2)return;
    const id=uid(),f=P[0],c={id,kind:"vid",name:"Combined "+P.length+" clips",type:f.type||"video/mp4",at:Date.now(),made:f.made||f.at,dates:P.map(x=>x.made||x.at),combo:P.map(x=>x.id)};if(f.sec)c.sec=f.sec;
    const ds=P.map(x=>typeof tkEff==="function"?tkEff(x):null);if(ds.every(d=>d!=null))c.dur=Math.round(ds.reduce((q,d)=>q+d,0)*10)/10;
    P.forEach(x=>{x.inCombo=id});t.att.push(c);window.attCmb=null;attSel[t.id]=id;save();render();toast("Combined · dates kept");return}
  const sel=T.dataset.attsel;if(sel&&window.attCmb){const [tid,aid]=sel.split(":");if(tid!==attCmb.tid)return;e.preventDefault();e.stopPropagation();const t=findTaskAny(tid),a=t&&(t.att||[]).find(x=>x.id===aid);if(!a||a.kind!=="vid"||a.combo){toast("Only plain videos can be combined");return}
    const i=attCmb.ids.indexOf(aid);if(i>=0)attCmb.ids.splice(i,1);else attCmb.ids.push(aid);render()}},true);

/* v1328: watch the original, untrimmed file (the trim only marks a start and end, the full video is still stored) */
function attOrigView(a,tid){const old=document.getElementById("attOrig");if(old)old.remove();const o=document.createElement("div");o.id="attOrig";o.className="att-orig";
  const f=x=>typeof attMS==="function"?attMS(x):Math.round(x)+"s";
  const t=tid?findTaskAny(tid):null,L=a.combo?a.combo.map(id=>(t&&t.att||[]).find(x=>x.id===id)||attFind(id)).filter(Boolean):[a];
  o.innerHTML=`<div class="att-orig-in"><div class="att-orig-h"><b>${a.combo?"Original clips — before trimming":"Original — before trimming"}</b><button type="button" class="att-orig-x" aria-label="Close">×</button></div>${L.length>1?`<div class="att-orig-tabs">${L.map((c,k)=>`<button type="button" data-k="${k}"><b>Clip ${k+1}</b><small>${esc(c.name||"Video")}${c.made||c.at?" · "+attMadeTxt(c):""}</small></button>`).join("")}</div>`:""}<video controls playsinline preload="metadata"></video><div class="att-orig-tr"></div><div class="att-orig-f"><span class="att-orig-n"></span><span class="att-orig-i">Loading…</span></div></div>`;
  document.body.appendChild(o);const v=o.querySelector("video"),inf=o.querySelector(".att-orig-i"),nm=o.querySelector(".att-orig-n");
  const close=()=>{try{v.pause()}catch(_){}v.removeAttribute("src");v.load();o.remove()};
  o.querySelector(".att-orig-x").addEventListener("click",close);o.addEventListener("click",e=>{if(e.target===o)close()});
  const show=k=>{const c=L[k];o.querySelectorAll(".att-orig-tabs button").forEach((b,q)=>b.classList.toggle("on",q===k));nm.textContent=c.name||"Video";inf.textContent="Loading…";
    attURL(c).then(u=>{if(!u){inf.textContent="The original file isn't on this device.";return}v.src=u;v.addEventListener("loadedmetadata",()=>{const d=v.duration||0,host=o.querySelector(".att-orig-tr");
      const info=()=>{const t0=c.t0||0,t1=c.t1!=null?Math.min(c.t1,d||c.t1):d,tr=c.t1!=null||t0>0;inf.textContent="Full length "+f(d)+(tr?" · kept part "+f(t0)+" – "+f(t1):" · not trimmed")+(c.made?" · filmed "+attMadeTxt(c):"")};info();
      /* the yellow frame marks the part you kept; drag its ends to keep more or less, then Save trim */
      const mount=()=>mkTrimStrip({host,v,url:u,type:c.type,t0:c.t0||0,t1:c.t1!=null?Math.min(c.t1,d):d,free:true,done:r=>{if(r){if(r==="all"){delete c.t0;delete c.t1}else{c.t0=r[0];c.t1=r[1]}
          [...attStageEls.keys()].forEach(q=>{if(q.endsWith(":"+c.id))attStageEls.delete(q)});
          if(t)(t.att||[]).forEach(x=>{if(x.combo&&x.combo.includes(c.id)){const P=x.combo.map(i=>(t.att||[]).find(y=>y.id===i)).filter(Boolean),ds=P.map(y=>typeof tkEff==="function"?tkEff(y):null);if(ds.every(q=>q!=null))x.dur=Math.round(ds.reduce((q,y)=>q+y,0)*10)/10;[...attStageEls.keys()].forEach(q=>{if(q.endsWith(":"+x.id))attStageEls.delete(q)})}});
          save();render();info();toast("Trim saved")}mount()}});mount()},{once:true});const pl=v.play();pl&&pl.catch(()=>{})})};
  o.querySelectorAll(".att-orig-tabs button").forEach(b=>b.addEventListener("click",()=>show(+b.dataset.k)));show(0);
}
/* a clip with the same name and size already in this task is probably a duplicate */
window.attDupe=(t,f)=>(t.att||[]).find(x=>x.kind!=="yt"&&x.name&&x.name===(f.name||"")&&x.size===f.size);
