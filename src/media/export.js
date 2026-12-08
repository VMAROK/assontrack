/* ===== Export a task as a .zip: Task name / one folder per section / the videos (trimmed, edited and combined — never the originals unless asked) ===== */
(function(){
const BAD=/[\\/:*?"<>|\u0000-\u001f]/g;
const clean=(s,d)=>{let x=String(s||"").replace(BAD,"_").replace(/\s+/g," ").trim().replace(/^\.+|\.+$/g,"");if(!x)x=d||"Untitled";return x.slice(0,90)};
const stripExt=n=>String(n||"").replace(/\.(mp4|m4v|mov|webm|mkv|avi|3gp|jpe?g|png|gif|webp|heic|heif)$/i,"");
const EXT={"video/mp4":"mp4","video/quicktime":"mov","video/webm":"webm","video/x-m4v":"m4v","video/3gpp":"3gp","image/jpeg":"jpg","image/png":"png","image/gif":"gif","image/webp":"webp","image/heic":"heic","image/heif":"heif"};
const extOf=(type,name,kind)=>{type=String(type||"").toLowerCase();if(EXT[type])return EXT[type];const m=/\.([a-z0-9]{2,4})$/i.exec(name||"");return m?m[1].toLowerCase():(kind==="img"?"jpg":"mp4")};
const uniq=(set,name,ext)=>{let n=name,k=2;while(set.has((n+"."+ext).toLowerCase()))n=name+" ("+k+++")";set.add((n+"."+ext).toLowerCase());return n+"."+ext};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
/* ---- zip (stored, no compression: videos are already compressed) ---- */
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
async function crcOf(blob){let c=0xFFFFFFFF;const CH=4*1024*1024;for(let o=0;o<blob.size;o+=CH){const u=new Uint8Array(await blob.slice(o,o+CH).arrayBuffer());for(let i=0;i<u.length;i++)c=CRC[(c^u[i])&255]^(c>>>8)}return(c^0xFFFFFFFF)>>>0}
async function zipBlob(entries){const enc=new TextEncoder(),parts=[],cen=[];let off=0,cs=0;const d=new Date(),dt=(d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1),dd=((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate();
  for(const e of entries){const nm=enc.encode(e.path),dir=e.path.endsWith("/"),size=dir?0:e.blob.size,crc=dir?0:await crcOf(e.blob);if(off+size>4e9)throw new Error("The export is bigger than 4 GB — export fewer videos at a time.");
    const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);h.setUint16(10,dt,true);h.setUint16(12,dd,true);h.setUint32(14,crc,true);h.setUint32(18,size,true);h.setUint32(22,size,true);h.setUint16(26,nm.length,true);h.setUint16(28,0,true);
    parts.push(h.buffer,nm);if(!dir)parts.push(e.blob);
    const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint16(10,0,true);c.setUint16(12,dt,true);c.setUint16(14,dd,true);c.setUint32(16,crc,true);c.setUint32(20,size,true);c.setUint32(24,size,true);c.setUint16(28,nm.length,true);c.setUint32(38,dir?0x10:0,true);c.setUint32(42,off,true);cen.push(c.buffer,nm);cs+=46+nm.length;off+=30+nm.length+size}
  const z=new DataView(new ArrayBuffer(22));z.setUint32(0,0x06054b50,true);z.setUint16(8,entries.length,true);z.setUint16(10,entries.length,true);z.setUint32(12,cs,true);z.setUint32(16,off,true);
  return new Blob([...parts,...cen,z.buffer],{type:"application/zip"})}
/* ---- re-record trimmed / combined videos into a real file (plays them once, in real time) ---- */
const MIMES=["video/mp4;codecs=avc1.42E01E,mp4a.40.2","video/mp4;codecs=avc1,mp4a.40.2","video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm","video/mp4"];
const pickMime=()=>{if(typeof MediaRecorder==="undefined"||!HTMLCanvasElement.prototype.captureStream)return null;return MIMES.find(t=>{try{return MediaRecorder.isTypeSupported(t)}catch(_){return false}})||null};
const seekTo=(v,t)=>new Promise(ok=>{let done=false;const f=()=>{if(done)return;done=true;v.removeEventListener("seeked",f);ok()};v.addEventListener("seeked",f);try{v.currentTime=t}catch(_){f()}setTimeout(f,2500)});
async function record(clips,o){const AC=window.AudioContext||window.webkitAudioContext,ac=o.ac||new AC();try{await ac.resume()}catch(_){}
  const dest=ac.createMediaStreamDestination(),els=[];let rec=null,stream=null;
  const cleanup=()=>{try{stream&&stream.getTracks().forEach(t=>t.stop())}catch(_){}els.forEach(e=>{try{e.v.pause();e.v.removeAttribute("src");e.v.load();e.v.remove();URL.revokeObjectURL(e.u)}catch(_){}});if(!o.ac)try{ac.close()}catch(_){}};
  try{
    const load=blob=>new Promise((ok,no)=>{const v=document.createElement("video");v.playsInline=true;v.setAttribute("playsinline","");v.preload="auto";v.style.cssText="position:fixed;left:-9999px;top:0;width:2px;height:2px;opacity:0;pointer-events:none";const u=URL.createObjectURL(blob);const e={v,u};els.push(e);v.onloadedmetadata=()=>ok(v);v.onerror=()=>no(new Error("A video couldn't be read"));v.src=u;document.body.appendChild(v)});
    const first=await load(clips[0].blob);let W=first.videoWidth||720,H=first.videoHeight||1280;const sc=Math.min(1,1920/Math.max(W,H));W=Math.max(2,Math.round(W*sc/2)*2);H=Math.max(2,Math.round(H*sc/2)*2);
    const cv=document.createElement("canvas");cv.width=W;cv.height=H;const g=cv.getContext("2d",{alpha:false}),snap=document.createElement("canvas");snap.width=W;snap.height=H;const sg=snap.getContext("2d");
    const fit=(ctx,v,dx,alpha)=>{const vw=v.videoWidth||W,vh=v.videoHeight||H,k=Math.min(W/vw,H/vh),w=vw*k,h=vh*k;ctx.globalAlpha=alpha==null?1:alpha;ctx.drawImage(v,(W-w)/2+(dx||0),(H-h)/2,w,h);ctx.globalAlpha=1};
    g.fillStyle="#000";g.fillRect(0,0,W,H);
    stream=cv.captureStream(30);dest.stream.getAudioTracks().forEach(t=>stream.addTrack(t));
    rec=new MediaRecorder(stream,Object.assign({mimeType:o.mime},{videoBitsPerSecond:W*H>1e6?8e6:5e6,audioBitsPerSecond:128000}));
    const chunks=[];rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};const stopped=new Promise(r=>{rec.onstop=r});rec.start(1000);
    let total=0;for(let k=0;k<clips.length;k++){const c=clips[k],v=k===0?first:await load(c.blob);
      const dur=v.duration||0,t0=c.t0||0,t1=c.t1!=null?Math.min(c.t1,dur||c.t1):dur;c.len=Math.max(.2,t1-t0);
      try{ac.createMediaElementSource(v).connect(dest)}catch(_){}
      await seekTo(v,t0);
      const tr=k>0?(c.tr||"fade"):"cut",dip=tr==="black"||tr==="white";
      if(k>0){sg.drawImage(cv,0,0)}
      let started=false,ts=performance.now();
      const startPlay=()=>{started=true;ts=performance.now();const p=v.play();p&&p.catch(()=>{})};
      if(!dip)startPlay();
      await new Promise((ok,no)=>{const step=()=>{if(o.cancelled&&o.cancelled()){no(new Error("cancel"));return}
        const now=performance.now(),el=(now-ts)/1000;
        if(dip&&!started){const q=Math.min(1,(now-ts)/200);g.drawImage(snap,0,0);g.globalAlpha=q;g.fillStyle=tr==="white"?"#fff":"#000";g.fillRect(0,0,W,H);g.globalAlpha=1;if(now-ts>=210)startPlay();requestAnimationFrame(step);return}
        if(k>0&&tr==="fade"&&el<.3){g.drawImage(snap,0,0);fit(g,v,0,el/.3)}
        else if(k>0&&tr==="slide"&&el<.38){const p=Math.min(1,el/.38),e=1-Math.pow(1-p,3);g.drawImage(snap,0,0);fit(g,v,(1-e)*W)}
        else if(k>0&&dip&&el<.25){g.fillStyle=tr==="white"?"#fff":"#000";g.fillRect(0,0,W,H);fit(g,v,0,Math.min(1,el/.25))}
        else{g.fillStyle="#000";g.fillRect(0,0,W,H);fit(g,v,0,1)}
        const pos=Math.max(0,v.currentTime-t0);o.tick&&o.tick(k,Math.min(1,pos/c.len));
        if(v.ended||v.currentTime>=t1-0.03||(started&&el>c.len+8)){ok();return}
        requestAnimationFrame(step)};requestAnimationFrame(step)});
      v.pause();total+=c.len}
    await sleep(100);if(rec.state!=="inactive")rec.stop();await stopped;
    const type=o.mime.split(";")[0];return new Blob(chunks,{type})
  }finally{cleanup()}}
/* ---- build the zip for one task ---- */
async function run(tid,opts,ui){const t=findTaskAny(tid);if(!t)throw new Error("Task not found");
  const A=t.att||[],vis=A.filter(a=>!a.inCombo),root=clean(t.title||t.name,"Task"),S=(t.secs||[]).filter(x=>x&&x.id),entries=[],notes=[],links=[];
  const blobOf=async a=>{try{const u=await attURL(a);if(!u)return null;const r=await fetch(u);return await r.blob()}catch(_){return null}};
  const folders=new Map(),names=new Map();let fset=new Set();
  const folderFor=a=>{if(!S.length)return"";const s=S.find(x=>x.id===a.sec);const key=s?s.id:"_loose";if(!folders.has(key)){const nm=clean(s?s.name:"No section","Section");let n=nm,k=2;while(fset.has(n.toLowerCase()))n=nm+" ("+k+++")";fset.add(n.toLowerCase());folders.set(key,n);entries.push({path:root+"/"+n+"/"})}return folders.get(key)+"/"};
  entries.push({path:root+"/"});
  S.forEach(s=>{folderFor({sec:s.id})});/* every section gets its folder, even an empty one */
  const nameSet=p=>{if(!names.has(p))names.set(p,new Set());return names.get(p)};
  const jobs=vis.map(a=>({a}));const mime=pickMime();let done=0;const N=jobs.length+(opts.orig?1:0);
  const upd=(txt,frac)=>ui.set(txt,(done+(frac||0))/Math.max(1,N));
  for(const j of jobs){const a=j.a;if(ui.cancelled())throw new Error("cancel");const label=a.name||(a.kind==="img"?"Photo":a.kind==="yt"?"YouTube video":a.kind==="aud"?"Album":"Video"),dir=folderFor(a);
    if(a.kind==="yt"||a.kind==="aud"){const s=S.find(x=>x.id===a.sec);links.push((s?s.name+" — ":"")+label+" — "+(a.url||""));done++;continue}
    upd("Preparing “"+label+"”…",0);
    if(a.kind==="img"){const b=await blobOf(a);if(!b){notes.push(label+" (photo wasn't on this device)");done++;continue}const ext=extOf(b.type||a.type,a.name,"img");entries.push({path:root+"/"+dir+uniq(nameSet(dir),clean(stripExt(label),"Photo"),ext),blob:b});done++;continue}
    const base=clean(stripExt(label),"Video");
    if(a.combo){const P=a.combo.map(id=>A.find(x=>x.id===id)).filter(Boolean),cl=[];let ok=true;
      for(let k=0;k<P.length;k++){const b=await blobOf(P[k]);if(!b){ok=false;break}cl.push({blob:b,t0:P[k].t0||0,t1:P[k].t1!=null?P[k].t1:null,tr:k>0?((a.tr&&a.tr[k-1])||a.trans||"fade"):null})}
      if(!ok||!cl.length){notes.push(label+" (one of its clips wasn't on this device)");done++;continue}
      if(!mime){notes.push(label+" (this browser can't re-record videos)");done++;continue}
      const out=await record(cl,{mime,ac:ui.ac,cancelled:ui.cancelled,tick:(k,f)=>upd("Combining “"+label+"” · clip "+(k+1)+" of "+cl.length,(k+f)/cl.length)});
      entries.push({path:root+"/"+dir+uniq(nameSet(dir),base,/mp4/.test(out.type)?"mp4":"webm"),blob:out});done++;continue}
    const b=await blobOf(a);if(!b){notes.push(label+" (video wasn't on this device)");done++;continue}
    if(a.t1!=null||(a.t0||0)>0){if(!mime){notes.push(label+" (this browser can't re-record videos)");done++;continue}
      const out=await record([{blob:b,t0:a.t0||0,t1:a.t1!=null?a.t1:null}],{mime,ac:ui.ac,cancelled:ui.cancelled,tick:(k,f)=>upd("Cutting “"+label+"”…",f)});
      entries.push({path:root+"/"+dir+uniq(nameSet(dir),base,/mp4/.test(out.type)?"mp4":"webm"),blob:out})}
    else entries.push({path:root+"/"+dir+uniq(nameSet(dir),base,extOf(b.type||a.type,a.name,"vid")),blob:b});
    done++}
  if(opts.orig){upd("Adding the original videos…",0);const od="Original videos/",oset=new Set();let any=false;
    for(const a of A){if(a.kind!=="vid"||a.combo)continue;const b=await blobOf(a);const label=a.name||"Video";if(!b){notes.push(label+" (original wasn't on this device)");continue}
      if(!any){entries.push({path:root+"/"+od});any=true}entries.push({path:root+"/"+od+uniq(oset,clean(stripExt(label),"Video"),extOf(b.type||a.type,a.name,"vid")),blob:b})}
    done++}
  const enc=s=>new Blob([s],{type:"text/plain"});
  if(links.length)entries.push({path:root+"/Links.txt",blob:enc(links.join("\r\n")+"\r\n")});
  if(notes.length)entries.push({path:root+"/Not exported.txt",blob:enc("These could not be exported:\r\n\r\n"+notes.join("\r\n")+"\r\n")});
  ui.set("Packing the zip…",1);const z=await zipBlob(entries);return{blob:z,name:root+".zip",notes,count:entries.filter(e=>!e.path.endsWith("/")).length}}
/* ---- the dialog ---- */
function open(tid){const t=findTaskAny(tid);if(!t)return;const old=document.getElementById("tkx");if(old)old.remove();
  const vids=(t.att||[]).filter(a=>a.kind==="vid"&&!a.inCombo),rec=vids.filter(a=>a.combo||a.t1!=null||(a.t0||0)>0),orig=(t.att||[]).filter(a=>a.kind==="vid"&&!a.combo).length;
  const w=document.createElement("div");w.id="tkx";w.className="tkx";w.setAttribute("role","dialog");w.setAttribute("aria-modal","true");
  w.innerHTML=`<div class="tkx-in"><div class="tkx-h"><b>Export “${esc(t.title||t.name||"Task")}”</b><button type="button" class="tkx-x" aria-label="Close">×</button></div>
    <p class="tkx-p">One zip: a folder named after the task, a folder for each section, and your videos inside, named as they are in the app. Trimmed and combined videos are exported as you edited them.</p>
    <p class="tkx-p tkx-s">${(t.att||[]).filter(a=>!a.inCombo).length} item${(t.att||[]).filter(a=>!a.inCombo).length===1?"":"s"} · ${rec.length?rec.length+" will be re-recorded as they play (about as long as they are), the rest copy over instantly.":"nothing to re-record, so it's quick."}</p>
    <label class="tkx-c"><input type="checkbox" id="tkxOrig"><span>Also export the original videos <small>(in a separate “Original videos” folder · ${orig} file${orig===1?"":"s"})</small></span></label>
    <div class="tkx-prog" hidden><div class="tkx-bar"><i></i></div><div class="tkx-t"></div></div><div class="tkx-r"></div>
    <div class="tkx-b"><button type="button" class="btn tkx-go">Export</button><button type="button" class="tk-cancel tkx-cn">Cancel</button></div></div>`;
  document.body.appendChild(w);
  let cancel=false,busy=false,url=null;const go=w.querySelector(".tkx-go"),cn=w.querySelector(".tkx-cn"),pg=w.querySelector(".tkx-prog"),bar=w.querySelector(".tkx-bar i"),tx=w.querySelector(".tkx-t"),res=w.querySelector(".tkx-r");
  const close=()=>{cancel=true;if(url)setTimeout(()=>URL.revokeObjectURL(url),60000);w.remove()};
  w.querySelector(".tkx-x").onclick=()=>{if(busy&&!confirm("Stop the export?"))return;close()};cn.onclick=()=>{if(busy&&!confirm("Stop the export?"))return;close()};
  go.onclick=async()=>{if(busy)return;busy=true;cancel=false;go.disabled=true;go.textContent="Exporting…";pg.hidden=false;res.textContent="";
    let ac=null;try{const AC=window.AudioContext||window.webkitAudioContext;ac=AC?new AC():null}catch(_){}/* created inside the tap so iPad lets it run */
    const keep=()=>{try{if(navigator.wakeLock)navigator.wakeLock.request("screen").catch(()=>{})}catch(_){}};keep();
    const ui={ac,cancelled:()=>cancel,set:(s,f)=>{tx.textContent=s;bar.style.width=Math.round(Math.max(0,Math.min(1,f))*100)+"%"}};
    try{const r=await run(tid,{orig:w.querySelector("#tkxOrig").checked},ui);if(cancel)return;url=URL.createObjectURL(r.blob);
      bar.style.width="100%";tx.textContent="Done · "+r.count+" file"+(r.count===1?"":"s")+" · "+(r.blob.size/1048576).toFixed(r.blob.size>1e8?0:1)+" MB";
      res.innerHTML=`<a class="btn tkx-save" href="${url}" download="${esc(r.name)}">Save “${esc(r.name)}”</a>${r.notes.length?`<p class="tkx-warn">${r.notes.length} item${r.notes.length===1?"":"s"} couldn't be exported — see “Not exported.txt” in the zip.</p>`:""}`;
      go.style.display="none";cn.textContent="Close";try{const a=res.querySelector("a");a.click()}catch(_){}
    }catch(e){if(String(e&&e.message)==="cancel"||cancel)return;tx.textContent="Export failed: "+(e&&e.message||e)}
    finally{busy=false;if(go.style.display!=="none"){go.disabled=false;go.textContent="Export"}try{ac&&ac.close()}catch(_){}}}}
window.tkExport={open,run,zipBlob,record,pickMime};
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-tkexp]");if(!b)return;e.preventDefault();e.stopPropagation();const f=document.querySelector("body>.fmenu");if(f)f.remove();open(b.dataset.tkexp)},true);
})();
