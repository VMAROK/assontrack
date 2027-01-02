/* ---------- full backup file (.aotbackup): everything on this device in one file ----------
   layout: "AOTBACKUP1\n" + header length + "\n" + header JSON + the raw bytes of each file, one after another */
const BK_DBS=[["aot-media","f"],["aot-audio","f"],["aot-models","m"],["aot-local","k"]];
const bkOpen=(name,st)=>new Promise((ok,no)=>{try{const r=indexedDB.open(name);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(st))r.result.createObjectStore(st)};r.onsuccess=()=>{const d=r.result;if(d.objectStoreNames.contains(st))return ok(d);const v=d.version+1;d.close();const r2=indexedDB.open(name,v);r2.onupgradeneeded=()=>r2.result.createObjectStore(st);r2.onsuccess=()=>ok(r2.result);r2.onerror=()=>no(r2.error)};r.onerror=()=>no(r.error)}catch(e){no(e)}});
const bkAll=(d,st)=>new Promise(ok=>{const out=[];try{const q=d.transaction(st).objectStore(st).openCursor();q.onsuccess=()=>{const c=q.result;if(!c)return ok(out);out.push([c.key,c.value]);c.continue()};q.onerror=()=>ok(out)}catch(e){ok(out)}});
/* v2192: these belong to the device and the account signed in on it, never to a backup. They used to travel along: restoring in another account signed you back in to the old one,
   and restoring in the same account was undone by the next sync */
const BKOWN=new Set(["aot-auth","aot-owner","aot-base","aot-skip-auth","aot-snaps","aot-dbx","aot-dbx-go","aot-dbx-rev","aot-dbx-mdl","aot-oldown"]);
async function bkExport(){toast("Making your backup…");
  try{const ls={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^aot/.test(k)&&!BKOWN.has(k))ls[k]=localStorage.getItem(k)}
    const files=[],parts=[];
    for(const [name,st] of BK_DBS){let d;try{d=await bkOpen(name,st)}catch(e){continue}
      for(const [k,v] of await bkAll(d,st)){
        if(v instanceof Blob){files.push({db:name,st,k,kind:"blob",t:v.type||"",n:v.size});parts.push(v)}
        else if(v&&v.b instanceof ArrayBuffer){files.push({db:name,st,k,kind:"tb",t:v.t||"",n:v.b.byteLength});parts.push(new Blob([v.b]))}
        else if(v instanceof ArrayBuffer){files.push({db:name,st,k,kind:"ab",n:v.byteLength});parts.push(new Blob([v]))}
        else{try{const j=JSON.parse(JSON.stringify(v));if(name==="aot-local"&&j)j.base="";files.push({db:name,st,k,kind:"json",v:j,n:0})}catch(e){}}}
      try{d.close()}catch(e){}}
    const head=new TextEncoder().encode(JSON.stringify({app:"AssOnTrack",type:"backup",version:1,exported:new Date().toISOString(),ls,files}));
    const blob=new Blob(["AOTBACKUP1\n"+head.length+"\n",head,...parts],{type:"application/octet-stream"}),name="assontrack-backup-"+today()+".aotbackup";
    const mb=(blob.size/1048576).toFixed(blob.size>1048576*10?0:1),file=new File([blob],name,{type:"application/octet-stream"});
    if(navigator.canShare&&navigator.share&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:"AssOnTrack backup"});toast(`Backup saved · ${mb} MB`);return}catch(e){if(e&&e.name==="AbortError")return}}
    const u=URL.createObjectURL(blob),l=document.createElement("a");l.href=u;l.download=name;document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);toast(`Backup downloaded · ${mb} MB`)}
  catch(e){toast("Couldn't make the backup. Try again.")}}
async function bkImport(f){const top=new TextDecoder().decode(await f.slice(0,40).arrayBuffer()),m=top.match(/^AOTBACKUP1\n(\d+)\n/);if(!m)throw 0;
  const start=m[0].length,hl=+m[1],h=JSON.parse(new TextDecoder().decode(await f.slice(start,start+hl).arrayBuffer()));if(!h||h.type!=="backup")throw 0;
  const nMedia=h.files.filter(x=>x.kind!=="json").length;
  if(!(await aotConfirm({title:"Restore this backup?",text:`From ${new Date(h.exported).toLocaleString()} · everything you logged${nMedia?` plus ${nMedia} photo/video file${nMedia===1?"":"s"}`:""}. This replaces what's in the app now.`,ok:"Restore",no:"Cancel"})))return;
  toast("Restoring…");
  /* the saved copy: the newest of the two places it can be in */let inn=null;[(h.ls||{}).aot,((h.files.find(x=>x.db==="aot-local"&&x.k==="copy")||{}).v||{}).data].forEach(s=>{try{const d=JSON.parse(s);if(d&&typeof d==="object"&&(!inn||(isEmpty(inn)&&!isEmpty(Object.assign(EMPTY(),d)))||(+d._rev||0)>=(+inn._rev||0)&&!isEmpty(Object.assign(EMPTY(),d))))inn=Object.assign(EMPTY(),d)}catch(_){}});
  if(!inn)throw 0;if(!isEmpty(data)&&!window.aotPreview)snapshot(data,"Before restoring a backup");
  let off=start+hl;const by={};
  for(const x of h.files){const key=x.db+"|"+x.st;(by[key]=by[key]||{db:x.db,st:x.st,L:[]}).L.push([x,off]);off+=x.n}
  for(const g of Object.values(by)){const d=await bkOpen(g.db,g.st);
    for(const [x,o] of g.L){if(x.db==="aot-local"&&x.k==="copy")continue;let v;if(x.kind==="json")v=x.v;else{const bl=f.slice(o,o+x.n);v=x.kind==="blob"?new Blob([await bl.arrayBuffer()],{type:x.t}):x.kind==="tb"?{t:x.t,b:await bl.arrayBuffer()}:await bl.arrayBuffer()}
      await new Promise(ok=>{const tx=d.transaction(g.st,"readwrite");tx.objectStore(g.st).put(v,x.k);tx.oncomplete=ok;tx.onerror=ok})}
    try{d.close()}catch(e){}}
  Object.entries(h.ls||{}).forEach(([k,v])=>{if(k==="aot"||BKOWN.has(k))return;try{localStorage.setItem(k,v)}catch(e){}});
  /* it goes in as a change made on this device, in the account signed in here: the next sync sends it up instead of undoing it */
  window.aotBooted=false;for(let i=0;i<100&&ldbBusy;i++)await new Promise(r=>setTimeout(r,50));
  inn._rev=Math.max(Date.now(),(+data._rev||0)+1,((syncBase&&+syncBase._rev)||0)+1);const D=SJ(inn),b0=syncBase?SJ(syncBase):"";let kept=false;try{await LDB.set("copy",{rev:inn._rev,data:D,base:b0});kept=true}catch(_){}
  try{localStorage.setItem("aot",D)}catch(_){try{localStorage.removeItem("aot");localStorage.removeItem("aot-base")}catch(e){}if(!kept){window.aotBooted=true;throw 0}}
  toast("Backup restored");setTimeout(()=>location.reload(),700)}
document.addEventListener("change",async e=>{if(e.target.id!=="importIn")return;const f=e.target.files&&e.target.files[0];e.target.value="";if(!f)return;
  /* new full backup file */ {const top=new TextDecoder().decode(await f.slice(0,12).arrayBuffer());if(top.startsWith("AOTBACKUP1")){try{await bkImport(f)}catch(err){toast("That backup file couldn't be read.")}return}}
  try{let j=JSON.parse(await f.text());if(j&&j.data&&j.data.passions)j=j.data;
    if(!j||typeof j!=="object"||!Array.isArray(j.passions))throw 0;
    const n=j.passions.length;if(!confirm(`Import ${n} passion${n===1?"":"s"} and all logs from this file? This replaces what's in the app now.`))return;
    data=Object.assign(EMPTY(),j);data._rev=0;save();render();toast("Data imported"+(sbUser?" · syncing":""))
  }catch(_){toast("That file isn't an AssOnTrack backup")}
});
const aotStart=aotBoot().catch(e=>{console.error(e);window.aotBooted=true;aotShow()});setTimeout(aotShow,12000);
/* v2148: who is signed in is known on this device: the app opens as you right away, connected or not. The check with the server happens behind it;
   only when the server really says the sign-in is over does the sign-in screen come. (Offline for over an hour it used to ask you to sign in.) */
const aotMe=()=>{try{const s=JSON.parse(localStorage.getItem(SESSK)||"null");return s&&s.user&&s.user.id&&s.refresh_token?s.user:null}catch(_){return null}};
const aotPv=()=>{try{return sessionStorage.getItem("aot-preview")==="1"}catch(_){return false}};
if(sb)aotStart.then(()=>{
  if(aotMe()&&!recovering&&!aotPv())onSession({user:aotMe()});
  sb.auth.getSession().then(({data:r,error})=>{if(!(r&&r.session)&&aotMe()&&!aotPv())return;/* no answer from the server: stay signed in, it is asked again when there is a connection */if(r&&r.session){Promise.resolve(window.aotPreview&&exitPreview()).then(()=>onSession(r.session))}else if((()=>{try{return sessionStorage.getItem("aot-preview")==="1"}catch(_){return false}})())enterPreview();else if(!skipAuth()||(DBX&&sb.note))showAuth(isEmpty(data)?"up":"in")}).catch(()=>{});
  sb.auth.onAuthStateChange((ev,session)=>{if(ev==="PASSWORD_RECOVERY"){recovering=true;onSession(session);showAuth("reset");return}if(ev==="SIGNED_OUT"){if(aotMe())return;const was=!!sbUser;onSession(null);if(was&&!skipAuth()&&!window.aotPreview)showAuth("in");return}else if(session)onSession(session)});
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")pull();else if(sbUser&&!writing&&!pending)setTimeout(()=>{if(document.visibilityState!=="visible")pulledOnce=false},60000)});
  addEventListener("online",()=>{storeNote="";pull();/* the first try can still be waiting from when there was no connection */[2500,8000,20000].forEach(t=>setTimeout(()=>{if(syncDirty||!pulledOnce)pull()},t))});
  setInterval(()=>{if(document.visibilityState==="visible")pull()},60000);
  /* v1225: changes made on another device show up within a few seconds — a tiny check of the saved version number every 4s, and a full pull only when it changed */
  setInterval(async()=>{try{if(document.visibilityState!=="visible"||!sb||!sbUser||pulling||writing||pending)return;const {data:r,error}=await sb.from("trackers").select("rev:data->_rev").eq("user_id",sbUser.id).maybeSingle();if(error||!r)return;const rv=+r.rev||0;if(rv!==((syncBase&&syncBase._rev)||0))pull()}catch(_){}},4000);
});

