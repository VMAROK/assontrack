
/* ---------- state + storage (same data shape as before, so saved logs carry over) ---------- */
const EMPTY=()=>({goals:{kcal:2000,protein:130,weight:null,unit:"lb",len:"in"},meals:[],weights:[],meas:[],workouts:[],passions:[],sessions:[],events:[],projects:[],profile:{figure:"woman"}});
const DBX=((window.AOT_CONFIG||{}).cloud)==="dropbox",SESSK=DBX?"aot-dbx":"aot-auth";/* where this device keeps who is connected */
let data=EMPTY(),tab="dash",saveRef=null,storeNote="",demoOff=false;
try{demoOff=localStorage.getItem("aot-demo-off")==="1"}catch(e){}
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const ymd=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const today=()=>ymd(new Date());
const dayStr=off=>{const d=new Date();d.setDate(d.getDate()-off);return ymd(d)};
const fmtDate=s=>new Date(s+"T12:00").toLocaleDateString(undefined,{month:"short",day:"numeric"});
const uid=()=>Math.random().toString(36).slice(2,10);
const n0=v=>Math.round(v).toLocaleString();
function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("show");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("show"),1800)}
const isEmpty=d=>!d.meals.length&&!d.weights.length&&!d.meas.length&&!d.workouts.length&&!d.passions.length&&!d.sessions.length&&!(d.events||[]).length
  /* v2192: an account with only budget, habits or reminders in it is not empty either: it was not sent up on sign-up and not kept aside on sign-in */&&!["txns","habits","reminders","banks","saveGoals","projects","foods"].some(k=>Array.isArray(d[k])&&d[k].length)&&!["items","spends"].some(k=>Array.isArray((d.budget||{})[k])&&d.budget[k].length);
const demoOn=()=>false;

let writing=false,pending=false,lastLocal=0,pulledOnce=false;const canceledRuns=new Set();
const stripCanceled=d=>{let n=0;(d.passions||[]).forEach(p=>(p.tasks||[]).forEach(t=>{const b=(t.runs||[]).length;t.runs=(t.runs||[]).filter(r=>!canceledRuns.has(t.id+":"+r.s));n+=b-t.runs.length}));return n};
/* v1253: two devices never wipe each other's work. Every save first looks at the account copy; if another device changed it since this device last synced,
   the two are merged (three-way, by id): new projects / folders / tasks / videos from both sides are kept, deletions are only applied when the other side didn't change that item.
   Before this, the last device to save replaced the whole account copy, so a device with an old copy (or one simply going to the background) erased new work */
const SJ=x=>JSON.stringify(x);let syncBase=null;try{const b=localStorage.getItem("aot-base");if(b)syncBase=JSON.parse(b)}catch(e){}
const setBase=d=>{syncBase=JSON.parse(SJ(d));keepLocal()};
const isIdArr=a=>Array.isArray(a)&&a.length>0&&a.every(x=>x&&typeof x==="object"&&!Array.isArray(x)&&x.id!=null);
function merge3(b,l,r,kd){if(SJ(l)===SJ(r))return l;
  /* v1276: kd = the other copy was written by an old app version that saves blindly. It can add and change things, but anything missing from it
     was simply never there in its stale copy, so a missing thing is NOT a deletion */
  /* v1751: a renamed group keeps its first name in .k, so sync sees a rename (not a delete + a new group) */
  /* v1749: lists without ids but with a unique name (budget groups: {n:"Pets",...}) merge item by item too, keyed by name.
     Before, two devices that both touched the groups list meant one whole list won - and a newly added group could vanish */
  const K=x=>x&&typeof x==="object"&&!Array.isArray(x)?(x.id!=null?x.id:(typeof x.n==="string"&&x.n?"\u0000n:"+(x.k||x.n):null)):null;
  const la=Array.isArray(l),ra=Array.isArray(r),idA=la&&ra&&(l.length+r.length>0)&&l.every(x=>K(x)!=null)&&r.every(x=>K(x)!=null)&&new Set(l.map(K)).size===l.length&&new Set(r.map(K)).size===r.length,ob=!la&&!ra&&l&&r&&typeof l==="object"&&typeof r==="object";
  if(kd&&r===undefined)return l;
  if(b!==undefined&&SJ(l)===SJ(b)&&!(kd&&(idA||ob)))return r;if(b!==undefined&&SJ(r)===SJ(b))return l;
  if(l===undefined)return r;if(r===undefined)return l;
  if(idA){const B=new Map((Array.isArray(b)?b:[]).filter(x=>K(x)!=null).map(x=>[K(x),x])),L=new Map(l.map(x=>[K(x),x])),R=new Map(r.map(x=>[K(x),x])),out=[];
    for(const x of l){const id=K(x),bb=B.get(id);if(R.has(id))out.push(merge3(bb,x,R.get(id),kd));else if(kd||!bb||SJ(bb)!==SJ(x))out.push(x)}
    r.forEach((x,i)=>{const id=K(x);if(L.has(id))return;const bb=B.get(id);if(bb&&SJ(bb)===SJ(x))return;let at=out.length;const prev=i>0?K(r[i-1]):null;if(prev!=null){const j=out.findIndex(q=>K(q)===prev);if(j>=0)at=j+1}out.splice(at,0,x)});return out}
  if(ob){const bo=(b&&typeof b==="object"&&!Array.isArray(b))?b:{},o={};new Set([...Object.keys(l),...Object.keys(r)]).forEach(k=>{const v=merge3(bo[k],l[k],r[k],kd);if(v!==undefined)o[k]=v});return o}
  if(b!==undefined&&SJ(l)===SJ(b))return r;
  return l}
/* v1264: updates from the account are written INTO the objects already on screen (matched by id) instead of swapping in new copies.
   Anything still working on a task — a video being trimmed or stored, an upload finishing, a picture being picked — keeps pointing at the live task, so its result is never lost */
const isObj=x=>x&&typeof x==="object"&&!Array.isArray(x);
function reconcile(cur,nxt){if(cur===nxt)return cur;
  if(isObj(cur)&&isObj(nxt)){Object.keys(cur).forEach(k=>{if(!(k in nxt))delete cur[k]});Object.keys(nxt).forEach(k=>{cur[k]=reconcile(cur[k],nxt[k])});return cur}
  if(Array.isArray(cur)&&Array.isArray(nxt)){const byId=new Map(cur.filter(x=>isObj(x)&&x.id!=null).map(x=>[x.id,x])),res=nxt.map(x=>isObj(x)&&x.id!=null&&byId.has(x.id)?reconcile(byId.get(x.id),x):x);cur.length=0;res.forEach(x=>cur.push(x));return cur}
  return nxt}
function adopt(inc){const nx=JSON.parse(SJ(Object.assign(EMPTY(),inc)));reconcile(data,nx);stripCanceled(data);keepLocal();try{soundApply()}catch(_){}/* v1702: settings that came in from your account (like Ambient sound off) take effect at once */}
const SYNCV=1276,aotLegacy=d=>!!d&&!((+d._ver||0)>=SYNCV);/* SYNCV = first version that saves safely; _ver = version that wrote it */
function mergeIn(inc){const before=SJ(data);const m=JSON.parse(SJ(merge3(syncBase===null?undefined:syncBase,data,inc,aotLegacy(inc))));m._rev=Math.max(Date.now(),(inc._rev||0)+1,(data._rev||0)+1);adopt(m);return SJ(data)!==before}

/* v1276: a copy of the app that sees a newer version has written to the account reloads itself, so it never keeps saving with old code */
function aotSeeVer(inc){try{const v=+(inc&&inc._ver)||0;if(v<=Math.max(SYNCV,+APPV||0))return;if(document.getElementById("aotNewVer"))return;
  /* v1307: no forced reload any more (that was the "website keeps refreshing"). Like other apps: a small "update available" bar, you reload when you choose. Saving stays safe — compare-and-swap + merge, never deletes. */
  const b=document.createElement("div");b.id="aotNewVer";b.setAttribute("role","status");b.style.cssText="position:fixed;left:50%;bottom:calc(16px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:2000;display:flex;align-items:center;gap:12px;padding:10px 12px 10px 16px;border-radius:99px;background:#0d1428;border:1px solid rgba(91,140,255,.6);color:#e9edf7;font:600 13.5px/1.2 Inter,-apple-system,system-ui,sans-serif;box-shadow:0 8px 28px rgba(0,0,0,.5)";
  b.innerHTML='<span>A newer version is available</span><button style="font:inherit;border:0;border-radius:99px;padding:7px 14px;background:#5b8cff;color:#fff;cursor:pointer">Update</button><button aria-label="Dismiss" style="font:inherit;border:0;background:none;color:#7f8aa6;cursor:pointer;padding:4px 6px">\u00d7</button>';
  const [u,x]=b.querySelectorAll("button");u.onclick=()=>location.reload();x.onclick=()=>b.remove();document.body.appendChild(b)}catch(_){}}
let upAt=0,upT=null;if(DBX)document.addEventListener("visibilitychange",()=>{if(document.visibilityState!=="visible"&&upT){clearTimeout(upT);upT=null;upAt=0;save()}});
async function save(){
  if(window.aotPreview)return;   /* preview: sample data lives in memory only, nothing is written anywhere */
  if(!window.aotBooted)return;/* v2147: this device's copy isn't read yet: nothing to save, and never an empty copy over the real one */
  lastLocal=Date.now();data._rev=Math.max(Date.now(),(data._rev||0)+1);keepLocal();
  if(!saveRef)return;
  if(!pulledOnce){syncDirty=true;return}
  /* v2194: a burst of changes goes up as one: at most one upload every 4 seconds (the copy on this device is always written at once) */
  if(DBX&&Date.now()-upAt<4000){syncDirty=true;if(!upT)upT=setTimeout(()=>{upT=null;save()},4050-(Date.now()-upAt));return}
  if(!navigator.onLine){syncDirty=true;if(!storeNote){storeNote="You're offline. Changes are kept on this device and will sync when you're back online.";render()}return}
  if(writing){pending=true;return}
  writing=true;
  try{let changed=false,out=null;
    /* v1276: a save only lands if the account still holds the copy we just read and merged. If another device saved in between,
       read again, merge again, try again. (It used to read, then blindly write — the other device's changes in between were wiped.) */
    for(let tries=0;;tries++){let exp=null;
      if(sb&&sbUser){const {data:row,error}=await sb.from("trackers").select("data").eq("user_id",sbUser.id).maybeSingle();if(error)throw error;const inc=row&&row.data;exp=inc?(inc._rev||0):null;
        if(inc&&(!syncBase||(inc._rev||0)!==(syncBase._rev||0)||aotLegacy(inc))&&SJ(inc)!==SJ(data)){snapshot(data,"Before merging changes from another device");if(mergeIn(inc))changed=true}aotSeeVer(inc)}
      data._ver=Math.max(SYNCV,+APPV||0);out=JSON.parse(SJ(data));
      const ok=await saveRef.set(out,exp);if(ok!==false)break;if(tries>=6)throw new Error("busy")}
    upAt=Date.now();setBase(out);syncDirty=false;if(storeNote){storeNote="";render()}else if(changed&&typeof softRender==="function")softRender()}catch(e){syncDirty=true;toast(e&&e.full?"Your Dropbox is full · saved on this device only":"Couldn't sync right now · saved on this device")}
  writing=false;lastLocal=Date.now();if(pending){pending=false;save()}
}
try{const s=localStorage.getItem("aot");if(s)data=Object.assign(EMPTY(),JSON.parse(s))}catch(e){}
/* v2147: the copy on this device. localStorage only holds a few MB (the backups in it alone can fill it), so a big account was never kept: every start was empty until the whole
   account had downloaded. The copy now lives in IndexedDB (no such limit) as ONE record {data, base}, so the two always belong together; localStorage still gets it when it fits. */
const LDB={db:null,open(){return this.db||(this.db=new Promise((ok,no)=>{const r=indexedDB.open("aot-local",1);r.onupgradeneeded=()=>r.result.createObjectStore("k");r.onsuccess=()=>{const d=r.result;d.onclose=()=>{LDB.db=null};d.onversionchange=()=>{try{d.close()}catch(_){}LDB.db=null};ok(d)};r.onerror=()=>no(r.error);r.onblocked=()=>no(new Error("blocked"))}).catch(e=>{LDB.db=null;throw e}))},
  async run(mode,fn){for(let i=0;;i++){try{const d=await this.open();return await new Promise((ok,no)=>{const t=d.transaction("k",mode),q=fn(t.objectStore("k"));t.oncomplete=()=>ok(q&&q.result);t.onerror=t.onabort=()=>no(t.error)})}catch(e){this.db=null;if(i)throw e}}},
  get(k){return this.run("readonly",s=>s.get(k))},set(k,v){return this.run("readwrite",s=>s.put(v,k))},del(k){return this.run("readwrite",s=>s.delete(k))}};
const aotLs=(k,v)=>{try{if(localStorage.getItem(k)!==v)localStorage.setItem(k,v);return true}catch(e){return false}};
let ldbBusy=false,ldbAgain=false;
function keepLocal(){if(window.aotPreview||!window.aotBooted)return;if(ldbBusy){ldbAgain=true;return}ldbBusy=true;
  Promise.resolve().then(async()=>{do{ldbAgain=false;if(window.aotPreview)break;const D=SJ(data),B=syncBase?SJ(syncBase):"",fit=D.length+B.length<3e6&&aotLs("aot",D)&&(!B||aotLs("aot-base",B));
    let ok=false;try{await LDB.set("copy",{rev:+data._rev||0,data:D,base:B});ok=true}catch(e){console.warn("local copy",e)}
    /* no room there: take out what's left of the older copy, it must never be mixed with newer data */if(ok&&!fit)try{localStorage.removeItem("aot");localStorage.removeItem("aot-base")}catch(_){}}while(ldbAgain)}).catch(()=>{}).then(()=>{ldbBusy=false})}
/* an empty app next to a full account is a copy that got lost, never "I deleted everything" */
const aotBlank=(d,full)=>!!full&&isEmpty(d)&&!(d.txns||[]).length&&!(d.habits||[]).length&&!(((d.budget||{}).items)||[]).length&&SJ(full).length>SJ(d).length*2+400;
window.aotBooted=false;
const aotShow=()=>document.documentElement.classList.remove("aot-wait");
/* signed in but nothing here yet (first time on this device): wait for the account instead of showing an empty app */
try{if(isEmpty(data)&&(localStorage.getItem(SESSK)||/[?&]state=aot-/.test(location.search)))document.documentElement.classList.add("aot-wait")}catch(_){}
async function aotBoot(){let r=null;try{r=await Promise.race([LDB.get("copy"),new Promise(k=>setTimeout(()=>k(null),4000))])}catch(e){}
  let sw=false;try{if(r&&r.data){const d=JSON.parse(r.data);if((+r.rev||0)>=(+data._rev||0)||aotBlank(data,d)){sw=(+r.rev||0)!==(+data._rev||0)||aotBlank(data,d);if(sw)data=Object.assign(EMPTY(),d);syncBase=r.base?JSON.parse(r.base):null}}}catch(e){console.warn("local copy",e)}
  if(syncBase&&aotBlank(data,syncBase))data=Object.assign(EMPTY(),JSON.parse(SJ(syncBase)));/* the copy was lost but what the account last had is still here */
  window.aotBooted=true;if(!isEmpty(data)||(data.txns||[]).length)aotShow();if(sw||!(r&&r.data)){try{applyPrefs()}catch(_){}if(!window.aotPreview)render();keepLocal()}else aotShow()}
/* opening screen + sound: the choice lives with the account (data.prefs), and each device keeps a copy that the opening screen reads before anything else loads.
   It used to live only on the device, so a choice made on the computer (or in Safari) never reached the phone's home-screen app */
function applyPrefs(){try{const P=data.prefs||{},L=localStorage;
  if(P.splash){if(L.getItem("aot-splash")!==P.splash)L.setItem("aot-splash",P.splash)}else{const v=L.getItem("aot-splash");if(v)data.prefs=Object.assign({},data.prefs,{splash:v})}
  if(P.sound){if(L.getItem("aot-sound")!==P.sound)L.setItem("aot-sound",P.sound)}else{const v=L.getItem("aot-sound");if(v)data.prefs=Object.assign({},data.prefs,{sound:v})}}catch(e){}}
applyPrefs();
