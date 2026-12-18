/* ---------- your own 3D model: stored in Supabase Storage, cached on the device ---------- */
const MODEL_EXT=["glb","gltf","fbx","obj"],MODEL_MAX=50*1024*1024;
const IDB={db:null,open(){return this.db||(this.db=new Promise((ok,no)=>{const r=indexedDB.open("aot-models",1);r.onupgradeneeded=()=>r.result.createObjectStore("m");r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}))},
  async get(k){try{const d=await this.open();return await new Promise(ok=>{const q=d.transaction("m").objectStore("m").get(k);q.onsuccess=()=>ok(q.result||null);q.onerror=()=>ok(null)})}catch(_){return null}},
  async put(k,v){try{const d=await this.open();return await new Promise(ok=>{const tx=d.transaction("m","readwrite");tx.objectStore("m").put(v,k);tx.oncomplete=()=>ok(true);tx.onerror=()=>ok(false)})}catch(_){return false}},
  async clear(){try{const d=await this.open();await new Promise(ok=>{const tx=d.transaction("m","readwrite");tx.objectStore("m").clear();tx.oncomplete=ok;tx.onerror=ok})}catch(_){}}};
const sbOn=()=>typeof sb!=="undefined"&&sb&&typeof sbUser!=="undefined"&&sbUser;
const mKey=m=>m.path+"@"+m.v;
async function modelBuffer(m){const hit=await IDB.get(mKey(m));if(hit)return hit;if(m.path==="local"||!sbOn())return null;
  const {data:blob,error}=await sb.storage.from("models").download(m.path);if(error||!blob)throw error||new Error("missing");const buf=await blob.arrayBuffer();IDB.put(mKey(m),buf);return buf}
async function parseModel(buf,ext){const L=new URL("lib/jsm/loaders/",document.baseURI).href;
  if(ext==="glb"||ext==="gltf"){const {GLTFLoader}=await import(L+"GLTFLoader.js");return await new Promise((ok,no)=>new GLTFLoader().parse(buf,"",g=>ok({obj:g.scene,clips:g.animations||[]}),no))}
  if(ext==="fbx"){const {FBXLoader}=await import(L+"FBXLoader.js");const o=new FBXLoader().parse(buf,"");return {obj:o,clips:o.animations||[]}}
  if(ext==="obj"){const {OBJLoader}=await import(L+"OBJLoader.js");const txt=new TextDecoder().decode(buf).replace(/^l\s.*$/gm,"");
    const om={};let cur=null;for(const m of txt.matchAll(/^(o|g|usemtl)\s+(.+)$/gm)){if(m[1]!=="usemtl")cur=m[2].trim();else if(cur&&!om[cur])om[cur]=m[2].trim()}
    const o=new OBJLoader().parse(txt);o.traverse(x=>{if(x.isMesh)x.userData.mtlName=om[x.name]||""});return {obj:o,clips:[]}}
  throw new Error("type")}
let mdl={key:null,obj:null,busy:false,fail:false},mdlBusy=false;
async function loadModel(m){const k=mKey(m);mdl={key:k,obj:null,busy:true,fail:false};
  try{const buf=await modelBuffer(m);if(!buf)throw new Error("nofile");const r=await parseModel(buf,m.ext);if(mdl.key!==k)return;mdl={key:k,obj:r.obj,clips:r.clips,busy:false}}
  catch(e){if(mdl.key===k){mdl={key:k,obj:null,busy:false,fail:true};toast(m.path==="local"&&!(await IDB.get(k))?"Your 3D model is on the device you added it from":"Couldn't load your 3D model")}}
  if(tab!=="set")render()}
function bmiInfo(d){const g=d.goals,h=+g.height||0,W=byDate(d.weights),lw=W.length?+W[W.length-1].v:null;if(!h||!lw)return {h,lw,bmi:null};
  const kg=g.unit==="kg"?lw:lw*.45359237,bmi=kg/Math.pow(h/100,2),c=bmi<18.5?["Underweight","#4cc9ff"]:bmi<25?["Healthy weight","#3ddc84"]:bmi<30?["Overweight","#ffb648"]:["Obese range","#ff7a5c"],k=g.unit==="kg"?1:2.20462;
  return {h,lw,bmi,cat:c[0],col:c[1],lo:18.5*h*h/1e4*k,hi:24.9*h*h/1e4*k}}
const bmiW=b=>b<22?Math.max(-1,-(22-b)/5):Math.min(1,(b-22)/11);
const bodyType=(b,mu)=>b==null?null:b<18.5?(mu>=.5?"Lean and toned":"Slim"):b<25?(mu>=.75?"Athletic":mu>=.5?"Toned":"Average"):b<30?(mu>=.5?"Strong build":"Soft"):(mu>=.75?"Powerful":"Heavy");
const hTxt=(h,imp)=>{if(!imp)return Math.round(h)+" cm";let t=Math.round(h/2.54),f=Math.floor(t/12);return f+"′"+(t-f*12)+"″"};
document.addEventListener("change",e=>{if(e.target.id==="wDate"){const t=$("#wDateTxt");if(t&&e.target.value)t.textContent=fmtDate(e.target.value)}});
document.addEventListener("click",e=>{const l=e.target.closest&&e.target.closest(".wd");if(!l)return;const i=l.querySelector("input");try{i.showPicker&&i.showPicker()}catch(_){}});
let bmiEdit=false,bmiDraft={};
document.addEventListener("input",e=>{const id=e.target.id;if(id==="bmFt"||id==="bmIn"||id==="bmCm"||id==="bmW")bmiDraft[id]=e.target.value},true);
function bmiPanel(d){const g=d.goals,b=bmiInfo(d),imp=g.len!=="cm",h=b.h,ti=h?Math.round(h/2.54*2)/2:0,ft=h?Math.floor(ti/12):"",inch=h?+(ti-ft*12).toFixed(1):"";
  if(b.bmi==null||bmiEdit)return `<div class="panel bmi"><div class="ph"><span>Your BMI</span><i>Sets your body type</i></div><p class="note" style="margin:0 0 10px">Add your height and weight. It works out your BMI, gives you a body type and shapes your figure to match.</p>
    <div class="bmi-form${imp?" ft3":""}">${imp?`<label>Feet<input id="bmFt" inputmode="numeric" autocomplete="off" value="${esc(bmiDraft.bmFt??ft)}"></label><label>Inches<input id="bmIn" inputmode="decimal" autocomplete="off" value="${esc(bmiDraft.bmIn??inch)}"></label>`:`<label>Height (cm)<input id="bmCm" inputmode="decimal" autocomplete="off" value="${esc(bmiDraft.bmCm??(h?Math.round(h):""))}"></label>`}<label>Weight (${g.unit})<input id="bmW" inputmode="decimal" autocomplete="off" value="${esc(bmiDraft.bmW??b.lw??"")}"></label></div>
    <div class="bmi-btns"><button class="btn" data-bmisave>Save</button>${bmiEdit&&b.bmi!=null?`<button class="btn ghost" data-bmicancel>Cancel</button>`:""}</div></div>`;
  const mu=fitLevel(d).m,ty=bodyType(b.bmi,mu),x=Math.max(2,Math.min(98,(b.bmi-15)/25*100));
  return `<div class="panel bmi"><div class="ph"><span>Your BMI</span><button class="dview" data-bmiedit style="margin:0">Edit</button></div>
    <div class="bmi-top"><div class="bmi-num"><b style="color:${b.col}">${b.bmi.toFixed(1)}</b><small>BMI</small></div><div class="bmi-txt"><b style="color:${b.col}">${b.cat}</b><span>Body type: <em>${ty}</em></span><small>${hTxt(b.h,imp)} · ${b.lw} ${g.unit} · healthy range ${Math.round(b.lo)}–${Math.round(b.hi)} ${g.unit}</small></div></div>
    <div class="bmi-bar"><i style="left:${x.toFixed(1)}%"></i></div><div class="bmi-scale"><span style="left:14%">18.5</span><span style="left:40%">25</span><span style="left:60%">30</span></div>
    <p class="note" style="margin:6px 0 0">BMI is a rough guide and can't tell muscle from fat, so your training shapes the figure too.</p></div>`}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-bmisave],[data-bmiedit],[data-bmicancel]");if(!b)return;
  if(b.dataset.bmiedit!==undefined){bmiEdit=true;bmiDraft={};render();return}if(b.dataset.bmicancel!==undefined){bmiEdit=false;bmiDraft={};render();return}
  const raw=id=>{const el=$("#"+id),v=el&&el.value!==""?el.value:bmiDraft[id];return v==null?"":String(v)},nums=t=>(t.replace(/,/g,".").match(/\d+(\.\d+)?/g)||[]).map(Number),g=data.goals,W=byDate(data.weights),lw=W.length?+W[W.length-1].v:null;let h;
  if(g.len!=="cm"){const f=nums(raw("bmFt")),i=nums(raw("bmIn"));if(!f.length){toast("Enter your height in feet");return}h=f[0]>=36?f[0]*2.54:(f[0]*12+(f.length>1?f[1]:i[0]||0))*2.54}   // 5 and 8, or 5'8 typed in one box, or 68 inches
  else{const c=nums(raw("bmCm"));if(!c.length){toast("Enter your height");return}h=c[0]<3?c[0]*100:c[0]}
  if(h<90||h>250){toast("That height doesn't look right");return}const wn=nums(raw("bmW")),w=wn.length?wn[0]:lw,kg=w==null?0:g.unit==="kg"?w:w*.45359237;if(w==null){toast("Enter your weight");return}if(kg<20||kg>400){toast("That weight doesn't look right for "+g.unit);return}
  bmiDraft={};g.height=Math.round(h*10)/10;if(lw!==w){data.weights.push({id:uid(),d:today(),v:w,at:Date.now()})}
  bmiEdit=false;render();save();toast("BMI saved")},true);
const figFit=()=>tab==="body"||tab==="train"||tab==="fuel";   /* nutrition shows your body too */
const FITST=[["Start",0],["Lean",.25],["Toned",.5],["Built",.75]];
function fitLevel(d){const days=new Set(d.workouts.filter(w=>{const a=(Date.now()-new Date(w.d+"T12:00"))/864e5;return a<14&&a>-1}).map(w=>w.d)).size,tr=Math.min(1,days/8),b=bodyInfo(d).pct,m=Math.round((b==null?tr:tr*.8+b*.2)*100)/100;
  let i=0;FITST.forEach((x,k)=>{if(m>=x[1])i=k});const nx=FITST[i+1];let cap="Top shape. Keep training to hold it.";
  if(nx){const need=Math.max(1,Math.ceil((b==null?nx[1]:(nx[1]-b*.2)/.8)*8-days));cap=`${days} training day${days===1?"":"s"} in the last 2 weeks. ${need} more to reach ${nx[0]}.`}
  return {m,name:FITST[i][0],cap,days,i}}
/* the body hologram (Nutrition/Training/Body) has its own plain figure: only man/woman (its own setting) and the level — nothing from the custom figure */
const fitBody=()=>{const pr=data.profile||{};/* condition: the hologram takes the user's own sex (the one the calorie calculator uses, data.profile.body.sex) — only when it's set as man or woman */
  const sx=(pr.body||{}).sex;if(sx==="m")return "man";if(sx==="f")return "woman";
  return pr.fitBody==="man"?"man":"woman"/* not set yet: the gear choice, else woman. (was: fell back to the custom figure's body) */};
const fitAv=()=>{const a={body:fitBody()};for(const k in AV_ITEMS)a[k]=AV_DEF[k];a.colors={};a.fx={kind:"none",color:"#4cc9ff",amount:0};a.useModel=false;/* was: const a=avatarOf(); */a.hat=a.top=a.shoes="none";a.wings="";a.cmode="solid";a.fit=fitLevel(D()).m;if(tab==="train")a.mheat=musHeat(D());const bm=bmiInfo(D());a.fitW=bm.bmi==null?null:Math.round(bmiW(bm.bmi)*40)/40;return a};
const figAv=()=>{const a=avatarOf();if(realStage()!=="real")a.cmode="figure";return a};
const fitLoad={};
let musLoad=null;function musEnsure(){if(musLoad||!window.H3ecoPut)return;
  musLoad=Promise.all([import(new URL("lib/",document.baseURI).href+"jsm/loaders/GLTFLoader.js"),import(new URL("lib/",document.baseURI).href+"jsm/libs/meshopt_decoder.module.js"),fetch("lib/ecorche-map-1.json").then(r=>{if(!r.ok)throw 0;return r.json()})])
    .then(([{GLTFLoader},{MeshoptDecoder},map])=>new Promise((ok,no)=>{const l=new GLTFLoader();l.setMeshoptDecoder(MeshoptDecoder);l.load("lib/ecorche-1.glb",g=>ok([g.scene,map]),undefined,no)}))
    .then(([root,map])=>{window.H3ecoPut(root,map);if(figFit())holoMount()}).catch(e=>{console.warn("anatomy model",e);setTimeout(()=>{musLoad=null},8000)})}
function fitEnsure(g){if(tab==="train")musEnsure();if(!H3F||H3F.fitHas(g)||fitLoad[g])return;fitLoad[g]=fetch("lib/body2-"+g+".txt").then(r=>{if(!r.ok)throw 0;return r.text()}).then(t=>{const q=atob(t.trim()),u=new Uint8Array(q.length);for(let i=0;i<q.length;i++)u[i]=q.charCodeAt(i);H3F.fitPut(g,u.buffer);if(figFit())holoMount()}).catch(()=>{setTimeout(()=>{fitLoad[g]=null;if(figFit())holoMount()},6000)})}
function holoMount(){const el=document.querySelector("[data-h3]");if(!el||!H3||!H3F){if(H3)H3.stop();if(H3F)H3F.stop();return}
  const fit=figFit(),E=fit?H3F:H3;(fit?H3:H3F).stop();/* only the engine on screen runs */
  if(fit){/* body hologram: its own figure, its own engine — nothing from the custom figure */
    const a=fitAv(),g=a.body==="man"?"m":"f";fitEnsure(g);
    if(!E.fitHas(g)){el.classList.add("h3wait","loading");return}
    a.fitMesh=g;E.set(a,"holo");el.classList.remove("loading")}
  else{const a=figAv(),hs=holoStage(),m=a.useModel&&a.model;
    if(m){const k=mKey(m);if(mdl.key!==k)loadModel(m);if(mdl.key===k&&mdl.obj){mdl.mtl=m.mtl||null;E.set(a,hs,mdl);el.classList.remove("loading")}else{E.set(a,hs);el.classList.toggle("loading",!mdl.fail)}}
    else{E.set(a,hs);el.classList.remove("loading")}}
  el.classList.add("h3wait");requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.remove("h3wait")));
  E.mount(el);if(heavyPaused)E.stop()}
/* was (one engine for both figures):
function holoMount(){const el=document.querySelector("[data-h3]");if(!el||!H3){if(H3)H3.stop();return}
  const fit=figFit(),a=fit?fitAv():figAv();let hs=fit?"real":holoStage();
  if(fit){const g=a.body==="woman"?"f":a.body==="man"?"m":"n";if(g==="n"){fitEnsure("m");fitEnsure("f")}else fitEnsure(g);a.useModel=false;if(H3.fitHas(g)){a.fitMesh=g;hs="holo"}
    /* body hologram only: never show the customised figure while the body mesh loads, nor the last frame left on the canvas from another tab * /
    else{el.classList.add("h3wait","loading");return}}
  el.classList.add("h3wait");requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.remove("h3wait")));
  const m=a.useModel&&a.model;
  if(m){const k=mKey(m);if(mdl.key!==k)loadModel(m);if(mdl.key===k&&mdl.obj){mdl.mtl=m.mtl||null;H3.set(a,hs,mdl);el.classList.remove("loading")}else{H3.set(a,hs);el.classList.toggle("loading",!mdl.fail)}}
  else{H3.set(a,hs);el.classList.remove("loading")}
  H3.mount(el);if(heavyPaused)H3.stop()}
*/
function parseMtl(t){const out={};let cur=null;t.split(/\r?\n/).forEach(l=>{const a=l.trim().split(/\s+/);if(a[0]==="newmtl")cur=a.slice(1).join(" ");else if(a[0]==="Kd"&&cur)out[cur]=a.slice(1,4).map(Number)});return out}
async function addModel(f,mtlFile){const ext=(f.name.split(".").pop()||"").toLowerCase();
  if(!MODEL_EXT.includes(ext)){toast("Use a .glb, .gltf, .fbx or .obj file");return}
  if(f.size>MODEL_MAX){toast("That model is over 50 MB. Try a smaller one");return}
  if(mdlBusy)return;mdlBusy=true;avEditMsg="Checking your model…";render();
  try{const buf=await f.arrayBuffer();await import(new URL("lib/",document.baseURI).href+"three-r160.module.js");await parseModel(buf,ext);   // make sure it opens before keeping it
    const v=Date.now();let path="local",note="";
    if(sbOn()){avEditMsg="Uploading…";render();const pth=sbUser.id+"/model."+ext;const {error}=await sb.storage.from("models").upload(pth,f,{upsert:true,contentType:"application/octet-stream",cacheControl:"3600"});
      if(error){note=/bucket|not found|policy|security/i.test(error.message||"")?" Saved on this device only: model storage isn't set up in Supabase yet.":" Saved on this device only: the upload didn't go through."}else path=pth}
    else note=" Saved on this device. Sign in to sync it.";
    await IDB.put(path+"@"+v,buf);
    const a=avatarOf();if(a.model&&a.model.path!=="local"&&path!=="local"&&a.model.path!==path&&sbOn())sb.storage.from("models").remove([a.model.path]);
    let mtl=null;if(mtlFile){try{mtl=parseMtl(await mtlFile.text());if(!Object.keys(mtl).length)mtl=null}catch(_){}}
    a.model={name:f.name.slice(0,60),ext,path,v,size:f.size};if(mtl)a.model.mtl=mtl;a.useModel=true;data.profile=Object.assign({},data.profile,{avatar:a});avEditMsg=null;render();save();toast("Your 3D model is in."+note)}
  catch(e){avEditMsg=null;render();toast("Couldn't open that file as a 3D model")}finally{mdlBusy=false}}
document.addEventListener("change",e=>{const i=e.target;if(!i.matches||!i.matches("[data-modelup]"))return;const fs=[...(i.files||[])];i.value="";const f=fs.find(x=>/\.(glb|gltf|fbx|obj)$/i.test(x.name)),m=fs.find(x=>/\.mtl$/i.test(x.name));
  if(!f){if(m){const a=avatarOf();if(a.model){m.text().then(t=>{const c=parseMtl(t);if(Object.keys(c).length){a.model.mtl=c;data.profile=Object.assign({},data.profile,{avatar:a});mdl={key:null};render();save();toast("Colors added from "+m.name)}})}else toast("Pick the model file too")}else toast("Use a .glb, .gltf, .fbx or .obj file");return}addModel(f,m)});
/* v1287: the flat backup figure (function hologram) was removed — the 3D figure is the only figure */

function pie(pct){
  const r=18,C=2*Math.PI*r,p=Math.max(0,Math.min(pct,1)),D=`${(p*C).toFixed(2)} ${C.toFixed(2)}`,hl=`${(C*.16).toFixed(2)} ${C.toFixed(2)}`;
  return `<svg class="pie pie-m" viewBox="0 0 48 48" aria-hidden="true"><circle class="pg-r" cx="24" cy="24" r="${r}" fill="none" stroke="url(#gRedMetal)" stroke-width="4"/>
   ${p>0?`<circle class="pg-g" cx="24" cy="24" r="${r}" fill="none" stroke="url(#gMetal)" stroke-width="4" stroke-linecap="${p<1?"round":"butt"}" stroke-dasharray="${D}" transform="rotate(-90 24 24)"/>
   <circle cx="24" cy="24" r="${r}" fill="none" stroke="url(#gSheen)" stroke-width="4" stroke-dasharray="${D}" transform="rotate(-90 24 24)" opacity=".55"/>`:""}
   <circle cx="24" cy="24" r="${r+2}" fill="none" stroke="rgba(255,255,255,.22)" stroke-width=".6"/><circle cx="24" cy="24" r="${r-2}" fill="none" stroke="rgba(0,0,0,.45)" stroke-width=".6"/>
   <circle cx="24" cy="24" r="${r-.9}" fill="none" stroke="#fff" stroke-width=".8" stroke-linecap="round" stroke-dasharray="${hl}" transform="rotate(-150 24 24)" opacity=".6"/></svg>`;
}
function emptyPie(){return `<svg class="pie pie-e" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="18" fill="none" style="stroke:rgba(var(--tD),.9)" stroke-width="4"/><circle cx="24" cy="24" r="18" fill="none" style="stroke:rgba(var(--tA),.28)" stroke-width="4"/></svg>`}
let addingP=false;
const LVR={Priority:0,Moderate:1,Bonus:2};
const sortPass=P=>P.map((p,i)=>[p,i]).sort((a,b)=>((LVR[a[0].lvl]??3)-(LVR[b[0].lvl]??3))||((a[0].order??a[1])-(b[0].order??b[1]))).map(x=>x[0]);
let holoRot=0,holoV=0,holoDrag=null,holoRAF=0;
function holoApply(){const h=document.querySelector(".holo");if(h&&!h.classList.contains("holo3d"))h.style.transform=`perspective(900px) rotateY(${holoRot.toFixed(2)}deg)`}
let holoPrev=null,windV=null;
function windSet(sp){if(typeof sfxOn!=="function"||!soundArmed||!sfxOn()){if(!windV)return;sp=0}const c=typeof acGet==="function"?acGet():null;if(!c)return;const t=c.currentTime;
  if(!windV){if(sp<.2)return;const buf=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=buf.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l+=(Math.random()*2-1-l)*.35;d[i]=l}
    const n=c.createBufferSource();n.buffer=buf;n.loop=true;const f=c.createBiquadFilter();f.type="bandpass";f.Q.value=.9;f.frequency.value=300;const g=c.createGain();g.gain.value=0;n.connect(f);f.connect(g);g.connect(fxOut);n.start(t);windV={n,f,g}}
  const v=Math.min(1,sp/9);windV.g.gain.setTargetAtTime(v*.55,t,.09);windV.f.frequency.setTargetAtTime(260+v*1500,t,.1);
  if(sp<.05){const w=windV;windV=null;w.g.gain.setTargetAtTime(0,t,.12);try{w.n.stop(t+1)}catch(_){}}}
function holoTick(now){holoRAF=0;let more=true;
  if(holoDrag){if(!holoDrag.moved&&now-holoDrag.t0>280)holoRot+=Math.min(4.5,(now-holoDrag.t0-280)/120)}
  else if(Math.abs(holoV)>.06){holoRot+=holoV;holoV*=.94}
  else{holoV=0;const per=document.querySelector(".holo3d")?360:180,tgt=Math.round(holoRot/per)*per,d=tgt-holoRot;if(Math.abs(d)<.15){holoRot=((tgt%360)+360)%360;more=false}else holoRot+=d*.07}
  holoApply();if(more){windSet(Math.abs(holoRot-(holoPrev??holoRot)));holoPrev=holoRot;holoRAF=requestAnimationFrame(holoTick)}else{windSet(0);holoPrev=null}}
const holoGo=()=>{if(!holoRAF)holoRAF=requestAnimationFrame(holoTick)};
document.addEventListener("pointerdown",e=>{const h=e.target.closest&&e.target.closest(".holo");if(!h)return;holoDrag={x0:e.clientX,x:e.clientX,t0:performance.now(),moved:false,id:e.pointerId};holoV=0;h.classList.add("grab");try{h.setPointerCapture(e.pointerId)}catch(_){}holoGo()});
document.addEventListener("pointermove",e=>{if(!holoDrag||e.pointerId!==holoDrag.id)return;const dx=e.clientX-holoDrag.x;holoDrag.x=e.clientX;if(Math.abs(e.clientX-holoDrag.x0)>4)holoDrag.moved=true;if(holoDrag.moved){holoRot+=dx*.9;holoV=dx*.9;holoApply()}});
const holoUp=e=>{if(!holoDrag||e.pointerId!==holoDrag.id)return;
  if(!holoDrag.moved&&tab==="train"&&H3F&&H3F.pick&&performance.now()-holoDrag.t0<450){const g=H3F.pick(e.clientX,e.clientY);if(g!=null){musPick(g>=0&&g!==musSel?g:null);holoDrag=null;const h=document.querySelector(".holo");h&&h.classList.remove("grab");return}}
  if(!holoDrag.moved)holoV=4.5;holoDrag=null;const h=document.querySelector(".holo");h&&h.classList.remove("grab");holoGo()};
document.addEventListener("pointerup",holoUp);document.addEventListener("pointercancel",holoUp);
document.addEventListener("contextmenu",e=>{if(e.target.closest&&e.target.closest(".holo"))e.preventDefault()});
document.addEventListener("touchmove",e=>{if(holoDrag||(e.target.closest&&e.target.closest(".holo")))e.preventDefault()},{passive:false});
let passCat="all",catAdding=false,catEditing=null,catThemeOpen=false,catMgr=false,catDelArm=null;try{passCat=localStorage.getItem("aot-pcat")||"all"}catch(_){}
const cats=()=>(D().categories||[]);
/* each passion category has a color (picked in category settings; a default from this palette until then) */
const CATPAL=["#ff6b8a","#5b8cff","#3ddc84","#ffb547","#a77bff","#2fd4d4","#ff8a3d","#f06bd8","#9ad14b","#e8e8e8"];
const CHAKRA=[["#e53935","Root"],["#fb8c00","Sacral"],["#fdd835","Solar plexus"],["#43a047","Heart"],["#1e88e5","Throat"],["#3949ab","Third eye"],["#8e24aa","Crown"]];
const catColor=c=>{if(!c)return null;if(c.color)return c.color;const i=cats().findIndex(x=>x.id===c.id);return CATPAL[(i<0?0:i)%6]};
const passCatColor=p=>{const c=p&&p.cat&&cats().find(x=>x.id===p.cat);return c?catColor(c):null};
const catName=id=>(cats().find(c=>c.id===id)||{}).name||"";
function gearTab(){return `<button class="cat-tab cat-gear${catMgr?" on":""}" data-catmgr aria-label="Category settings" aria-expanded="${catMgr}" title="Categories"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg></button>`}
/* v1713: the new-passion card looks exactly like a passion card, with a name line to type into; it sits where the passion will land (Moderate) - v1715: Bonus */
/* v1722: the line down the left of a passion is its level colour (same as the group headings); its category shows as a dot by the name */
const lvlColor=l=>({Priority:"#ff6b7a",Moderate:"#f2c14e",Bonus:"#5b8cff"})[l||""]||"";
function newPassCard(){const plE=plEmpty()||"color-mix(in srgb,rgb(var(--tA,22,52,120)) 70%,#000)";
  return `<form class="plrow pl-new has-cc" style="--catc:${lvlColor("Bonus")}" id="pForm" data-group="Bonus" autocomplete="off"><span class="pl-pic pl-pic-none" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-9 9"/></svg></span><div class="m"><div><input id="pName" class="pl-nm-in" placeholder="Name your passion" aria-label="New passion name" enterkeyhint="done"><span class="plvl" data-lvl="Bonus">Bonus</span></div><span class="pl-bar na" style="--plE:${plE};color:var(--plE)" aria-hidden="true"><i style="width:100%"></i></span><small><b class="pl-st na" style="color:#8a94a8">Inactive</b></small></div><div class="hrs hrs-ring"><svg class="pl-ring na" style="--plE:${plE};color:var(--plE)" viewBox="0 0 44 44" aria-hidden="true"><circle class="pl-rp" cx="22" cy="22" r="18"/><text x="22" y="28" text-anchor="middle" style="font-size:18px;fill:#8a94a8">?</text></svg></div><input type="hidden" id="pLvl" value="Bonus">${cats().length&&passCat!=="all"&&passCat!=="none"?`<input type="hidden" id="pCat" value="${esc(passCat)}">`:""}<button type="submit" class="pl-new-go" aria-label="Add passion">✓</button></form>`}
function newPassHdr(){return `<div class="pl-gh" data-lvl="Bonus"><span>Bonus</span><b>0m</b></div>`}
function catTabs(P){const C=cats();if(!C.length&&!catMgr)return `<div class="cat-bar empty"><button class="cat-new" data-catadd>+ Add a category</button></div>`;
  if(passCat!=="all"&&passCat!=="none"&&!C.some(c=>c.id===passCat))passCat="all";
  const n=id=>P.filter(p=>id==="all"?true:id==="none"?!p.cat||!C.some(c=>c.id===p.cat):p.cat===id).length,hasNone=C.length&&n("none")>0;
  const tabs=[["all","All"],...C.map(c=>[c.id,c.name]),...(hasNone?[["none","No category"]]:[])];
  const ed=catMgr,fixed=id=>id==="all"||id==="none";
  return `<div class="cat-bar${ed?" editing":""}" role="tablist" aria-label="Passion categories">${tabs.filter(([id])=>!(ed&&fixed(id))).map(([id,l])=>`<button class="cat-tab${ed&&catThemeOpen&&passCat===id?" edit-on":""}" role="tab" aria-selected="${ed?catThemeOpen&&passCat===id:passCat===id}" data-cat="${id}">${(()=>{const cc=C.find(c=>c.id===id);return cc?`<span class="ct-dot" style="background:${catColor(cc)}"></span>`:""})()}${ed?'<svg class="ct-pen" viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>':""}${esc(l)}<i>${n(id)}</i></button>`).join("")}${ed?(catAdding?`<form class="cat-tab cat-newtab" id="catAddForm"><input id="catAddIn" placeholder="Name it" maxlength="28" aria-label="New category name" autocomplete="off" enterkeyhint="done"></form>`:`<button class="cat-tab add" data-catadd aria-label="Add a category" title="Add a category">+</button>`):""}</div>`}
document.addEventListener("click",e=>{if(!catMgr)return;const t=e.target;if(!t.isConnected||t.closest(".cat-mgr")||t.closest("[data-catmgr]")||t.closest(".cat-bar.editing")||t.closest(".askbox"))return;if(catDirty()){e.preventDefault();e.stopPropagation();catGuard(()=>{catMgr=false;catEditing=null;catDelArm=null;catThemeOpen=false;render()});return}{const i=document.getElementById("catAddIn");if(catAdding&&i&&i.value.trim()&&i.form)i.form.requestSubmit();catAdding=false}catRevert();catMgr=false;catEditing=null;catDelArm=null;catThemeOpen=false;setTimeout(render,0)},true);
document.addEventListener("change",e=>{const t=e.target,f=t.form;if(!f||f.id!=="slotForm"||!f.dataset.inline)return;
  if(t.id==="slR"){const once=t.value==="once";f.querySelectorAll(".du").forEach(l=>l.hidden=once||(l.classList.contains("dud")&&f.querySelector("#slU").value!=="date"));f.querySelector("#slFl").textContent=once?"Date":"Starts"}
  else if(t.id==="slU"){const on=t.value==="date",l=f.querySelector(".dud");l.hidden=!on;if(on){const i=f.querySelector("#slUd");if(!i.value){const x=new Date((f.querySelector("#slF").value||today())+"T12:00");x.setDate(x.getDate()+28);i.value=ymd(x)}}}});
document.addEventListener("change",e=>{const t=e.target;if(!t.matches||!t.matches("[data-avflag]"))return;const a=avatarOf();if(t.value)a.flag=t.value;else delete a.flag;data.profile=Object.assign({},data.profile,{avatar:a});render();save()});
let catAddBusy=false,catDraft=null,catDraftName=null;
function catSnap(id){const c=cats().find(x=>x.id===id);if(!c)return null;return {id,c:JSON.stringify(c),p:JSON.stringify(data.passions.filter(p=>p.cat===id).map(p=>({id:p.id,wall:p.wall,look:p.look})))}}
function catDirty(){if(!catDraft)return false;const n=catSnap(catDraft.id),c=cats().find(x=>x.id===catDraft.id);if(!n||!c)return false;return n.c!==catDraft.c||n.p!==catDraft.p||!!catDraft.dirtyP||(catDraftName!=null&&catDraftName.trim()!==c.name)}
function catSaveNow(){const c=catDraft&&cats().find(x=>x.id===catDraft.id);if(c){const i=$("#catEditIn"),nm=((i?i.value:catDraftName??c.name)||"").trim();if(!nm){toast("Give the category a name");return false}if(cats().some(x=>x.id!==c.id&&x.name.toLowerCase()===nm.toLowerCase())){toast("You already have that category");return false}c.name=nm}catDraft=null;catDraftName=null;catThemeOpen=false;render();save();toast("Saved");return true}
let catAsk=null;
function catAskClose(){if(catAsk){catAsk.o.remove();catAsk=null}}
function catGuard(next){if(!catDirty())return false;if(catAsk)return true;const o=document.createElement("div");o.className="askbox";o.innerHTML=`<div class="panel ask-in" role="alertdialog" aria-label="Unsaved changes"><b>Unsaved changes</b><p>You changed <span>${esc(catDraftName&&catDraftName.trim()||catName(catDraft.id))}</span>. Save the changes or discard them?</p><div class="ask-btns"><button class="btn ghost" data-ask="keep">Keep editing</button><button class="btn ghost danger" data-ask="discard">Discard</button><button class="btn" data-ask="save">Save</button></div></div>`;document.body.appendChild(o);catAsk={o,next};sfx("back");return true}
document.addEventListener("click",e=>{if(!catAsk)return;const t=e.target,b=t.closest&&t.closest("[data-ask]");if(!b){if(t===catAsk.o)catAskClose();return}const k=b.dataset.ask,next=catAsk.next;catAskClose();
  if(k==="save"){if(catSaveNow())next&&next()}else if(k==="discard"){catRevert();catThemeOpen=false;render();toast("Changes discarded");next&&next()}});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&catAsk)catAskClose()});
function catRevert(){if(!catDraft)return;const d=catDraft;catDraft=null;catDraftName=null;const i=(data.categories||[]).findIndex(x=>x.id===d.id);if(i<0)return;
  const was=JSON.parse(d.c);if(JSON.stringify(data.categories[i])===d.c&&!d.dirtyP)return;data.categories[i]=was;
  JSON.parse(d.p).forEach(o=>{const p=data.passions.find(x=>x.id===o.id);if(!p)return;if(o.wall)p.wall=o.wall;else delete p.wall;if(o.look)p.look=o.look;else delete p.look});save()}
document.addEventListener("input",e=>{if(e.target.id==="catEditIn")catDraftName=e.target.value});
document.addEventListener("focusout",e=>{if(e.target.id!=="catAddIn"||catAddBusy)return;const f=e.target.form,inp=e.target;setTimeout(()=>{if(catAddBusy||!catAdding)return;if(inp.value.trim()&&f&&f.isConnected)f.requestSubmit();else{catAdding=false;render()}},120)});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&e.target.id==="catAddIn"){catAddBusy=true;catAdding=false;render();catAddBusy=false}});
function catManager(P){if(!catMgr)return "";const C=cats(),n=id=>P.filter(p=>p.cat===id).length;
  return `<div class="cat-mgr"><div class="cm-head"><b>Categories</b><small>${cats().length?"Tap a category to edit it, or + to add one.":"Tap + to add your first category."}</small><button class="x" data-catmgr aria-label="Close category settings">×</button></div>
  ${(()=>{const c=catThemeOpen&&C.find(x=>x.id===passCat);if(!c)return "";
   return `<div class="cm-body"><label class="cm-lab">Name<input id="catEditIn" value="${esc(catDraftName??c.name)}" maxlength="28" aria-label="Category name" autocomplete="off" enterkeyhint="done"></label>
     <div class="cm-lab">Color<div class="cat-cols" role="radiogroup" aria-label="Category color">${CATPAL.map(x=>`<button type="button" class="cat-col${catColor(c)===x?" on":""}" style="--sw:${x}" data-catcol="${c.id}|${x}" role="radio" aria-checked="${catColor(c)===x}" aria-label="Color ${x}"></button>`).join("")}<label class="cat-col cat-col-own" title="Pick any color" style="--sw:${catColor(c)}"><input type="color" value="${catColor(c)}" data-catcolin="${c.id}" aria-label="Pick any color"></label></div>
       <div class="cat-chak"><small>Chakras</small><div class="cat-cols" role="radiogroup" aria-label="Chakra colors">${CHAKRA.map(([x,nm])=>`<button type="button" class="cat-col${catColor(c)===x?" on":""}" style="--sw:${x}" data-catcol="${c.id}|${x}" role="radio" aria-checked="${catColor(c)===x}" aria-label="${nm} chakra" title="${nm}"></button>`).join("")}</div><div class="cat-chak-n">${CHAKRA.map(([x,nm])=>`<span>${nm}</span>`).join("")}</div></div></div>
     ${catThemePanel()}
     ${catDelArm===c.id?`<div class="cm-confirm"><span>Delete <b>${esc(c.name)}</b>? Its passions are kept, they just lose this category.</span><button class="cm-ic danger" data-catdel="${c.id}">Delete</button><button class="cm-ic" data-cmdelno>Cancel</button></div>`:`<div class="cm-actions"><button class="cm-delink" data-cmdel="${c.id}">Delete category</button><!-- Cancel / Save moved up next to the category tabs --></div>`}</div>`})()}
  </div>`}
function catThemePanel(){const c=cats().find(x=>x.id===passCat);if(!catThemeOpen||!c)return "";const cl=c.look||{},gl=lookOf(),inP=D().passions.filter(p=>p.cat===c.id),own=inP.filter(p=>p.wall||p.look).length;
  return `<div class="cat-theme"><div class="ct-head"><b>Theme for ${esc(c.name)}</b><small>Every passion in ${esc(c.name)} uses this unless it has its own theme.</small></div>
   <div class="theme-strip" role="radiogroup" aria-label="Wallpaper for ${esc(c.name)}"><button class="tcard" role="radio" aria-checked="${!c.wall}" data-cwall=""><span class="timg none">Main<br>wallpaper</span></button>${stripWalls(w=>`<button class="tcard" role="radio" aria-checked="${c.wall===w.id}" data-cwall="${w.id}"><span class="timg" style="background-image:url('${thumbOf(w)}')"></span><span class="tname">${esc(w.name)}</span></button>`)}<label class="tcard wadd" title="Use your own photo"><span class="timg wadd-i">+</span><span class="tname">Add your own</span><input type="file" accept="image/*" data-wallup="category"></label></div>
  <div class="anim-row cblur"><div><b>Blur the background</b><small>${c.wallBlur==null?"Same as main.":"Only while this category is showing."}</small></div><div class="seg2" role="group" aria-label="Blur the background for this category">${[["","Main"],[0,"Off"],[1,"Light"],[2,"Medium"],[3,"Heavy"]].map(([k,l])=>`<button data-cwallblur="${k}" aria-pressed="${k===""?c.wallBlur==null:c.wallBlur===k}">${l}</button>`).join("")}</div></div>${animOn()?`<p class="anim-note">Kaleidoscopes are animated. They may take a moment longer to load.</p>`:""}
   <div class="theme-look"><div class="lk-label">Boxes</div><div class="lk-row sm" role="radiogroup"><button class="lk" role="radio" aria-checked="${!cl.color}" data-clook=""><span class="lk-sw inherit">=</span><span>Same as<br>main</span></button><button class="lk" role="radio" aria-checked="${cl.color==="auto"}" data-clook="auto"><span class="lk-sw auto"></span><span>Match<br>wallpaper</span></button>${LOOKS.map(x=>`<button class="lk" role="radio" aria-checked="${cl.color===x.id}" data-clook="${x.id}"><span class="lk-sw" style="background:hsl(${x.h} ${Math.round(x.s*100)}% ${x.l?Math.round(x.l*100+4):42}%)"></span><span>${esc(x.name)}</span></button>`).join("")}</div>
    <div class="lk-label" style="margin-top:14px">Blur ${cl.glass==null?`<i class="lk-same">same as main</i>`:`<button type="button" class="lk-reset" data-creset="glass">Reset</button>`}</div><div class="glass-row"><span>Solid</span><input type="range" id="cGlass" min="0" max="100" value="${cl.glass??gl.glass}"><span>Blur</span><b id="cGlassVal">${cl.glass??gl.glass}%</b><button type="button" class="slall" data-slall="cat:glass" title="Use this for all passions in this category" aria-label="Apply Blur to all">All</button></div>
    <div class="lk-label" style="margin-top:14px">Transparency ${cl.trans==null?`<i class="lk-same">same as main</i>`:`<button type="button" class="lk-reset" data-creset="trans">Reset</button>`}</div><div class="glass-row"><span>Opaque</span><input type="range" id="cTrans" min="0" max="100" value="${cl.trans??gl.trans}"><span>See-through</span><b id="cTransVal">${cl.trans??gl.trans}%</b><button type="button" class="slall" data-slall="cat:trans" title="Use this for all passions in this category" aria-label="Apply Transparency to all">All</button></div><div class="lk-label" style="margin-top:14px">Color depth ${cl.tone==null?`<i class="lk-same">same as main</i>`:`<button type="button" class="lk-reset" data-creset="tone">Reset</button>`}</div><div class="glass-row"><span>Soft</span><input type="range" id="cTone" min="0" max="100" value="${cl.tone??gl.tone}" aria-label="Color depth"><span>Deep</span><b id="cToneVal">${cl.tone??gl.tone}%</b><button type="button" class="slall" data-slall="cat:tone" title="Use this for all passions in this category" aria-label="Apply Color depth to all">All</button></div></div>
   ${own?`<div class="ct-apply"><span>${own} passion${own>1?"s have their":" has its"} own theme in ${esc(c.name)}.</span><button class="mv" data-catapply="${c.id}">Use the ${esc(c.name)} theme for all</button></div>`:""}</div>`}
/* v1480: colour for an "Inactive" passion's bar and ring = the colour the theme's panels actually are, 30% darker. Read from a real panel (a hidden one inside #view so every theme's panel rules apply), so it follows any theme, template or custom colour */
function plEmpty(){try{const V=document.getElementById("view");if(!V)return "";const k=document.documentElement.className+"|"+document.documentElement.style.cssText;if(plEmpty.k===k)return plEmpty.v;/* an empty answer is cached too, so it is not measured again on every redraw */
  const e=document.createElement("div");e.className="panel";e.style.cssText="position:absolute;visibility:hidden;pointer-events:none;width:10px;height:10px";V.appendChild(e);const c=getComputedStyle(e),m=(c.backgroundColor+" "+c.backgroundImage).match(/rgba?\(([^)]+)\)/g)||[];e.remove();
  const q=m.map(x=>x.match(/[\d.]+/g).map(Number)).find(a=>a.length<4||a[3]>0);plEmpty.k=k;if(!q)return plEmpty.v="";return plEmpty.v=`color-mix(in srgb,rgb(${q[0]},${q[1]},${q[2]}) 70%,#000)`}catch(_){return ""}}
function passList(d,P,wk){P=sortPass(P);const ALL=P;const C=cats();if(C.length&&passCat!=="all")P=P.filter(p=>passCat==="none"?!p.cat||!C.some(c=>c.id===p.cat):p.cat===passCat);
  const rows=P.map(p=>{const w=d.sessions.filter(s=>s.pid===p.id&&weekKey(s.d)===wk).reduce((a,s)=>a+(+s.mins||0),0),gm=(p.goal||0)*60,tot=d.sessions.filter(s=>s.pid===p.id&&!s.planned).reduce((a,s)=>a+(+s.mins||0),0),last=byDate(d.sessions.filter(s=>s.pid===p.id&&!s.planned)).pop(),sc0=schedStats(d,p),tk=taskStats(p),sc={done:sc0.done+tk.done,missed:sc0.missed+tk.missed},res=sc.done+sc.missed,sched=res>0,pct=sched?sc.done/res:(gm?tot/gm:null);return {p,w,gm,pct,tot,last,sc,sched}});
  const withGoal=rows.filter(r=>r.pct!=null),overall=withGoal.length?withGoal.reduce((a,r)=>a+Math.min(r.pct,1),0)/withGoal.length:null;
  /* category tabs sit on top of the panel like folder tabs (while editing categories they stay inside the panel) */
  /* category tabs are the top strip inside the box; the "My passions" title is gone and the gear sticks out of the right side */
  const fold="",inTabs=cats().length>0;/* v1690: the category tabs stay visible while the category settings (gear) are open; they always show as normal tabs here *//* was: folder tabs above the panel (pfold) */
  try{passSummary(d)}catch(_){}/* fills window.__passPlan: where this week's planned time goes */
  return `<div class="panel pmine${inTabs?" has-tabs":""}" style="--c:var(--lime)">${inTabs?`<div class="ptabs-in">${gearTab()}${(()=>{const m=catMgr;catMgr=false;try{return catTabs(ALL)}finally{catMgr=m}})()}</div>`:""}${window.__passPlan||""}<div class="ph"><span class="pmine-t">My passions</span><span style="display:flex;align-items:center;gap:12px"><button class="addp gear${catMgr?" on":""}" data-catmgr aria-label="Category settings" aria-expanded="${catMgr}" title="Categories"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg></button></span></div>${!catMgr&&!cats().length?catTabs(ALL):""}${/* category editing opens in the panel beside this one (passCatPanel) */""}${(()=>{if(false){headShown="";return ""}const sp=selP&&D().passions.find(x=>x.id===selP);if(sp)return passHead(D(),sp);if(passCat!=="all"&&(passCat==="none"||cats().some(c=>c.id===passCat)))return catHead(D(),passCat);headShown="";return ""})()}${/* category tabs were here, under the passion box — now at the top of the panel */""}


   ${false?"":rows.length?`<div class="plist" data-akg="pl" data-akz data-akd="600">${rows.map((r,ri)=>{const plE=plEmpty()||"color-mix(in srgb,rgb(var(--tA,22,52,120)) 70%,#000)",ps=(s=>s==="off"&&r.sched?"on":s)(passState(d,r.p))/* v1475: on / done / off. v1651: a passion whose planned sessions are being tracked (even if all missed) is Active, not Inactive */,pc=passDonut(r.p)/* v1462: same number as the big donut on the passion (was: r.pct==null?null:Math.round(Math.min(r.pct,1)*100)) */;
     /* v1291 (mockup): a small header with the group's total time above each Priority / Moderate / Bonus group */
     const g=r.p.lvl||"",gh=ri===0||(rows[ri-1].p.lvl||"")!==g?`<div class="pl-gh" data-lvl="${esc(g||"none")}"><span>${esc(g||"Other")}</span><b>${fmtH(rows.filter(x=>(x.p.lvl||"")===g).reduce((a,x)=>a+x.tot,0))}</b></div>`:"";
     return gh+`<div class="plrow${selP===r.p.id?" on":""}${lvlColor(r.p.lvl)?" has-cc":""}${r.p.img?" haspic":""}" style="${lvlColor(r.p.lvl)?`--catc:${lvlColor(r.p.lvl)};`:""}" data-row data-group="${esc(r.p.lvl||"none")}" data-id="${r.p.id}" data-selp="${r.p.id}" role="button" tabindex="0" aria-expanded="${selP===r.p.id}"><button class="pjs-grip pl-grip" data-sort="pass" data-id="${r.p.id}" aria-label="Reorder ${esc(r.p.name)} within ${esc(r.p.lvl||"its group")}. Drag, or use the arrow keys" title="Drag to reorder within ${esc(r.p.lvl||"this group")}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 8h14M5 12h14M5 16h14"/></svg></button>${!r.last?emptyPie():r.pct==null?`<svg class="pie" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" fill="none" stroke="var(--dim)" stroke-width="2" stroke-dasharray="4 4"/></svg>`:pie(r.pct)}
       <span class="pl-picw">${r.p.img?`<img class="pl-pic" src="${r.p.img}" alt="">`:`<span class="pl-pic pl-pic-none" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-9 9"/></svg></span>`}${passCatColor(r.p)?`<span class="pl-cdot" style="background:${passCatColor(r.p)}" title="${esc((cats().find(c=>c.id===r.p.cat)||{}).name||"")}"></span>`:""}</span><div class="m"><div><span class="pl-nm">${esc(r.p.name)}</span>${r.p.lvl?`<span class="plvl" data-lvl="${esc(r.p.lvl)}">${esc(r.p.lvl)}</span>`:""}</div>${ps==="off"?`<span class="pl-bar na" style="--plE:${plE};color:var(--plE)" aria-hidden="true"><i style="width:100%"></i></span>`:pc==null?"":`<span class="pl-bar ${pc>75?"g":pc>25?"y":"r"}" style="color:${pcCol(pc)}" aria-hidden="true"><i style="width:${Math.min(pc,100)}%"></i></span>`}<small>${!r.sched&&r.gm?`Goal ${r.p.goal}h · `:""}${ps==="on"?`<b class="pl-st on" style="color:#4cc3ff">● Active</b>`:ps==="done"?`<b class="pl-st done" style="color:#3ddc84">✓ Completed</b>`:`<b class="pl-st na" style="color:#8a94a8">Inactive</b>`}</small></div>
       ${ps==="off"?`<div class="hrs hrs-ring" title="${fmtH(r.tot)} logged · nothing to measure"><svg class="pl-ring na" style="--plE:${plE};color:var(--plE)" viewBox="0 0 44 44" role="img" aria-label="Inactive"><circle class="pl-rp" cx="22" cy="22" r="18"/><text x="22" y="28" text-anchor="middle" style="font-size:18px;fill:#8a94a8">?</text></svg></div>`:pc==null?`<div class="hrs"><b>${fmtH(r.tot)}</b><small class="pl-pill">total</small></div>`:`<div class="hrs hrs-ring" title="${fmtH(r.tot)} logged"><svg class="pl-ring ${pc>75?"g":pc>25?"y":"r"}" style="color:${pcCol(pc)}" viewBox="0 0 44 44" role="img" aria-label="${pc}% of tasks done"><circle class="pl-rt" cx="22" cy="22" r="18"/><circle class="pl-rp" data-ak="pl:${r.p.id}" cx="22" cy="22" r="18" pathLength="100" stroke-dasharray="${Math.min(pc,100)} 100" transform="rotate(-90 22 22)"/><text x="22" y="26.2" text-anchor="middle" data-akn="pl:${r.p.id}:n">${pc}%</text></svg></div>`}
       </div>`+(addingP&&(r.p.lvl||"")==="Bonus"&&!rows.slice(ri+1).some(x=>(x.p.lvl||"")==="Bonus")?newPassCard():"")+(addingP&&!rows.some(x=>(x.p.lvl||"")==="Bonus")&&["Priority","Moderate"].includes(r.p.lvl||"")&&!(rows[ri+1]&&["Priority","Moderate"].includes(rows[ri+1].p.lvl||""))?newPassHdr()+newPassCard():"")}).join("")}${addingP&&!rows.some(x=>["Priority","Moderate","Bonus"].includes(x.p.lvl||""))?newPassHdr()+newPassCard():""}</div>`
   :addingP?`<div class="plist">${newPassHdr()}${newPassCard()}</div>`:`<div class="empty">${cats().length&&passCat!=="all"&&ALL.length?(passCat==="none"?"Every passion has a category":`Nothing in ${esc(catName(passCat))} yet<br>Add one below, or move a passion here from its header`):"No passions yet"}</div>`}
   ${addingP?"":`<button class="addrow" data-addp><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>Add a passion</button>`}</div>${fold?"</div>":""}`;
}
let addingProj=false,projFilter="all";
const STAT=[["todo","To do"],["doing","In progress"],["done","Done"]];
function projectsPanel(d){
  const P=d.passions,PR=d.projects||[],pn=id=>(P.find(p=>p.id===id)||{name:"Unassigned"}).name;
  const list=projFilter==="all"?PR:PR.filter(x=>x.pid===projFilter);
  const doneN=list.filter(x=>x.status==="done").length;
  const dueTxt=x=>{if(!x.due)return"";const days=Math.round((new Date(x.due+"T12:00")-new Date(today()+"T12:00"))/864e5);
    if(x.status==="done")return `<small class="due">Due ${fmtDate(x.due)}</small>`;
    return `<small class="due${days<0?" late":days<=3?" soon":""}">${days<0?`${-days}d overdue`:days===0?"Due today":days===1?"Due tomorrow":`Due ${fmtDate(x.due)}`}</small>`};
  const card=x=>{const i=STAT.findIndex(s=>s[0]===x.status);
    return `<div class="pcard${x.status==="done"?" isdone":""}"><div class="pc-top"><b>${esc(x.title)}</b>${demoOn()?"":`<button class="x" data-del="projects:${x.id}" aria-label="Delete project">×</button>`}</div>
     <div class="pc-meta"><span class="ptag">${esc(pn(x.pid))}</span>${dueTxt(x)}</div>
     <div class="pc-move">${i>0?`<button class="mv" data-mv="${x.id}:-1">← ${STAT[i-1][1]}</button>`:"<span></span>"}${i<2?`<button class="mv" data-mv="${x.id}:1">${STAT[i+1][1]} →</button>`:""}</div></div>`};
  return `<div class="panel" style="margin-top:18px;--c:var(--cyan)">
   <div class="ph"><span>Projects</span><span style="display:flex;align-items:center;gap:12px"><i>${list.length?`${doneN} of ${list.length} done`:"Nothing yet"}</i>${P.length?`<button class="addp" data-addproj aria-label="${addingProj?"Close":"Add a project"}">${addingProj?"×":"+"}</button>`:""}</span></div>
   ${!P.length?`<div class="empty">Add a passion first, then give it projects</div>`:`
   ${addingProj?`<form class="f addform" id="projForm"><label>Project<input id="prT" required placeholder="Learn a full routine for the showcase" autocomplete="off"></label>
     <div class="f2"><label>Passion<select id="prP">${P.map(p=>`<option value="${p.id}" ${projFilter===p.id?"selected":""}>${esc(p.name)}</option>`).join("")}</select></label>
     <label>Due date<input id="prD" type="date"></label></div><button class="btn">Add project</button></form>`:""}
   <div class="pfilter"><button class="fchip" data-pf="all" aria-pressed="${projFilter==="all"}">All</button>${P.map(p=>`<button class="fchip" data-pf="${p.id}" aria-pressed="${projFilter===p.id}">${esc(p.name)}</button>`).join("")}</div>
   <div class="board">${STAT.map(([k,lab])=>{const col=list.filter(x=>x.status===k).sort((a,b)=>(a.due||"9")<(b.due||"9")?-1:1);
     return `<div class="bcol"><div class="bhead"><span>${lab}</span><i>${col.length}</i></div>${col.map(card).join("")||`<div class="bempty">${k==="todo"?"Tap + to add a project":"—"}</div>`}</div>`}).join("")}</div>`}
  </div>`;
}
/* v1710: Escape, or leaving the new-passion box empty, closes it */
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&e.target&&e.target.id==="pName"&&addingP){addingP=false;render()}});
document.addEventListener("focusout",e=>{const t=e.target;if(!t||t.id!=="pName"||!addingP)return;setTimeout(()=>{if(!addingP||document.activeElement===t||!t.isConnected)return;if(!t.value.trim()){addingP=false;render();return}const f=t.form;if(f){if(f.requestSubmit)f.requestSubmit();else f.dispatchEvent(new Event("submit",{bubbles:true,cancelable:true}))}},150)});/* v1713: tapping away (or the keyboard's Done) adds the passion if it has a name */
