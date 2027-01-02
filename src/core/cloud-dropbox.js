/* ---------- your data in your own Dropbox (v2194), instead of a server of ours ----------
   The rest of the app keeps talking to "sb" exactly as it did: sb.auth (who is connected), sb.from("trackers") (the one row with your data) and sb.storage (photos, videos, 3D model).
   Here those are files in the app's own folder in the user's Dropbox:  /assontrack-data.json  and  /files/...
   No secret and no server: sign-in is PKCE, the login renews itself. A save names the revision it was based on, so Dropbox refuses it when another device saved first; the app then reads, merges and tries again. */
const DBX_FILE="/assontrack-data.json",DBX_POLL=12000,DBX_ROOM=100*1048576;
function dbxClient(key,sessKey){
  const S=localStorage,HOME=new URL("./",location.href).href.split(/[?#]/)[0],cbs=[];let at=null,atEnd=0,renewing=null,entering=null;
  const J=(k,v)=>{try{if(v===undefined)return JSON.parse(S.getItem(k)||"null");if(v===null)S.removeItem(k);else S.setItem(k,JSON.stringify(v))}catch(_){return null}};
  const b64=u=>btoa(String.fromCharCode(...u)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,""),rnd=n=>b64(crypto.getRandomValues(new Uint8Array(n)));
  const emit=(e,s)=>cbs.forEach(f=>{try{f(e,s)}catch(x){console.error(x)}}),wait=ms=>new Promise(r=>setTimeout(r,ms)),arg=o=>JSON.stringify(o).replace(/[\u007f-\uffff]/g,c=>"\\u"+("000"+c.charCodeAt(0).toString(16)).slice(-4));
  const err=(m,x)=>Object.assign(new Error(m),x||{});
  /* ---- sign in ---- */
  async function link(byCode){const v=rnd(48),st="aot-"+rnd(12);J("aot-dbx-go",{v,st,at:Date.now()});const ch=b64(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(v))));
    const q=new URLSearchParams({client_id:key,response_type:"code",code_challenge:ch,code_challenge_method:"S256",token_access_type:"offline"});if(!byCode){q.set("redirect_uri",HOME);q.set("state",st)}return "https://www.dropbox.com/oauth2/authorize?"+q}
  async function token(o){const r=await fetch("https://api.dropboxapi.com/oauth2/token",{method:"POST",body:new URLSearchParams(Object.assign({client_id:key},o))}),j=await r.json().catch(()=>({}));if(!r.ok)throw err(j.error_description||"Dropbox answered "+r.status,{over:j.error==="invalid_grant",st:r.status});at=j.access_token;atEnd=Date.now()+(j.expires_in||14400)*1000-120000;return j}
  async function enter(code,byPage){const g=J("aot-dbx-go")||{},o={grant_type:"authorization_code",code,code_verifier:g.v||""};if(byPage)o.redirect_uri=HOME;const j=await token(o);if(!j.refresh_token)throw err("Dropbox didn't finish connecting. Try again.");J("aot-dbx-go",null);
    let email="";try{const r=await call("https://api.dropboxapi.com/2/users/get_current_account",{},null,j.access_token);email=(await r.json()).email||""}catch(_){}
    const old=J(sessKey);if(!old||old.user.id!==j.account_id)keep(null);const s={refresh_token:j.refresh_token,user:{id:j.account_id,email}};J(sessKey,s);try{S.removeItem("aot-skip-auth")}catch(_){}return s}
  /* coming back from Dropbox: the code is taken out of the address at once */
  {const q=new URLSearchParams(location.search),st=q.get("state")||"";if(/^aot-/.test(st)){const g=J("aot-dbx-go");try{history.replaceState(null,"",location.pathname)}catch(_){}
    if(q.get("code")&&g&&g.st===st)entering=enter(q.get("code"),true).catch(e=>{api.note=e.over?"That login ran out. Tap Connect Dropbox again.":e instanceof TypeError?"Couldn't reach Dropbox. Check your connection and try again.":e.message;return null});
    if(!entering)entering=Promise.resolve().then(()=>{api.note=q.get("error")?"Dropbox wasn't connected. Tap Connect Dropbox to try again.":"That login started somewhere else. Tap Connect Dropbox here.";return null})}}
  function gone(){at=null;J(sessKey,null);keep(null);emit("SIGNED_OUT",null)}
  async function access(fresh){if(at&&!fresh&&Date.now()<atEnd)return at;const s=J(sessKey);if(!s||!s.refresh_token)throw err("not connected");
    if(!renewing)renewing=token({grant_type:"refresh_token",refresh_token:s.refresh_token}).then(()=>at).catch(e=>{if(e.over)gone();throw e}).finally(()=>{renewing=null});return renewing}
  /* ---- one request: renews the login when needed, waits when Dropbox asks for it ---- */
  async function call(url,body,a,tok){const content=/^https:\/\/content/.test(url);for(let n=0;;n++){const t=tok||await access(n>0&&call.re),H={Authorization:"Bearer "+t};call.re=false;if(content){H["Dropbox-API-Arg"]=arg(a);if(body!=null)H["Content-Type"]="application/octet-stream"}else if(body&&Object.keys(body).length)H["Content-Type"]="application/json";
      const r=await fetch(url,{method:"POST",headers:H,body:content?(body==null?undefined:body):(body&&Object.keys(body).length?JSON.stringify(body):undefined)});if(r.ok)return r;
      const txt=await r.text().catch(()=>"");if(r.status===401&&!tok&&n<2&&!/missing_scope/.test(txt)){call.re=true;continue}
      if((r.status===429||r.status>=500)&&n<3){let s=+r.headers.get("retry-after")||0;try{s=s||(JSON.parse(txt).error||{}).retry_after||0}catch(_){}await wait(Math.min(20,s||1+n*2)*1000);continue}
      throw err(/missing_scope/.test(txt)?"A Dropbox permission is missing":/insufficient_space/.test(txt)?"Your Dropbox is full":"Dropbox answered "+r.status,{st:r.status,miss:/not_found/.test(txt),clash:r.status===409&&/conflict/.test(txt),full:/insufficient_space/.test(txt)})}}
  const rpc=async(p,b)=>(await call("https://api.dropboxapi.com/2/"+p,b)).json(),put=async(path,body,mode)=>(await call("https://content.dropboxapi.com/2/files/upload",body,{path,mode,autorename:false,mute:true})).json(),get=(path)=>call("https://content.dropboxapi.com/2/files/download",null,{path});
  /* ---- the data file ---- K = what this device knows of it: rev (Dropbox's), dr (the app's own number in it), old (the account it came from), text (the data itself, only while the app is open) */
  let K=J("aot-dbx-rev"),looked=0,newer=false;/* newer: another device saved, and it isn't read yet */const keep=k=>{K=k;newer=false;J("aot-dbx-rev",k?{rev:k.rev,dr:k.dr,old:k.old||null}:null)};
  const meta=async()=>{const t=Date.now();try{const m=await rpc("files/get_metadata",{path:DBX_FILE});looked=t;return m}catch(e){if(e.miss){looked=t;return null}throw e}};
  async function read(){const m=await meta();if(!m){keep(null);return null}if(K&&K.rev===m.rev&&K.text)return JSON.parse(K.text);
    const env=JSON.parse(await (await get("rev:"+m.rev)).text());if(!env||env.app!=="AssOnTrack"||!env.data)throw err("The data file in Dropbox can't be read");keep({rev:m.rev,dr:+env.data._rev||0,old:env.old||null,text:JSON.stringify(env.data)});return env.data}
  async function peek(){if(newer)return {rev:"new"};if(K&&Date.now()-looked<DBX_POLL)return {rev:K.dr};const m=await meta();if(!m)return null;if(K&&K.rev===m.rev)return {rev:K.dr};newer=true;return {rev:"new"}}
  async function write(d,exp){if(exp!=null&&(!K||String(K.dr)!==String(exp)))return false;const old=exp!=null?K.old:J("aot-oldown");
    const text=JSON.stringify(d),body='{"app":"AssOnTrack","v":1,"saved":'+JSON.stringify(new Date().toISOString())+',"old":'+JSON.stringify(old||null)+',"data":'+text+"}";
    try{const m=await put(DBX_FILE,new Blob([body]),exp==null?"add":{".tag":"update",update:K.rev});keep({rev:m.rev,dr:+d._rev||0,old:old||null,text});looked=Date.now();return true}catch(e){if(e.clash){keep(null);return false}throw e}}
  const from=()=>{let op="get",sel="",one=false,body=null,exp=null;const q={select(s){sel=s;return q},eq(k,v){if(/_rev/.test(k))exp=v;return q},maybeSingle(){one=true;return q},update(b){op="up";body=b;return q},upsert(b){op="add";body=b;return q},
    async run(){try{if(op==="get"){if(/^rev/.test(sel))return {data:await peek(),error:null};const d=await read();return {data:d?{data:d}:null,error:null}}
      const ok=await write(body.data,op==="add"?null:exp);return op==="add"&&!ok?{data:null,error:err("another device saved first",{conflict:true})}:{data:ok?[{}]:[],error:null}}catch(e){return {data:null,error:e}}},
    then(a,b){return q.run().then(a,b)}};return q};
  /* ---- photos, videos, 3D model ---- the first part of a path is the account's id (also of the account it had before): here everything is in /files */
  const P=p=>"/files/"+String(p).split("/").slice(1).join("/");let room=null,roomAt=0,fullSaid=0;
  const left=async()=>{if(room==null||Date.now()-roomAt>300000){const u=await rpc("users/get_space_usage"),a=u.allocation||{};room=a.allocated?a.allocated-u.used:1e15;roomAt=Date.now()}return room};
  const box={async upload(p,b){try{/* always leave room for the data itself */if(await left().catch(()=>1e15)<b.size+DBX_ROOM){if(Date.now()-fullSaid>600000){fullSaid=Date.now();try{toast("Your Dropbox is almost full · new photos and videos stay on this device")}catch(_){}}return {error:err("Your Dropbox is almost full")}}
      const m=await put(P(p),b,"overwrite");if(room!=null)room-=b.size;return {data:m,error:null}}catch(e){return {error:e}}},
    async download(p){try{return {data:await (await get(P(p))).blob(),error:null}}catch(e){return {data:null,error:e}}},
    async remove(L){for(const p of L){try{await rpc("files/delete_v2",{path:P(p)})}catch(e){if(!e.miss)return {error:e}}}room=null;return {error:null}},
    async createSignedUrl(p){try{return {data:{signedUrl:(await rpc("files/get_temporary_link",{path:P(p)})).link,ms:3.5*3600000},error:null}}catch(e){return {data:null,error:e}}},
    async list(p,o){if(o&&o.offset)return {data:[],error:null};try{const out=[];let r=await rpc("files/list_folder",{path:P(p+"/").replace(/\/$/,""),limit:2000});for(;;){r.entries.forEach(x=>{if(x[".tag"]==="file")out.push({name:x.name,size:x.size})});if(!r.has_more)break;r=await rpc("files/list_folder/continue",{cursor:r.cursor})}return {data:out,error:null}}catch(e){return e.miss?{data:[],error:null}:{data:null,error:e}}}};
  const api={kind:"dropbox",note:"",link,enter,old:()=>K&&K.old||null,look(){looked=0},from,storage:{from:()=>box},
    auth:{async getSession(){if(entering){const s=await entering;entering=null;if(s)return {data:{session:s}}}return {data:{session:J(sessKey)}}},onAuthStateChange(f){cbs.push(f);return {data:{subscription:{unsubscribe(){}}}}},
      async signOut(){try{await call("https://api.dropboxapi.com/2/auth/token/revoke",{})}catch(_){}at=null;J(sessKey,null);keep(null);emit("SIGNED_OUT",null);return {error:null}}}};
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")looked=0},true);addEventListener("online",()=>{looked=0},true);
  return api}
/* files that were kept with the account this data came from: each device sends up the ones it still has, under the same name, so every device finds them again */
let dbxMvRun=false;
async function dbxMoveFiles(){if(dbxMvRun||!sb||sb.kind!=="dropbox"||!sbUser||!pulledOnce||!navigator.onLine||document.visibilityState!=="visible")return;dbxMvRun=true;let up=0;
  try{const todo=new Map(),seen=new Set(),walk=o=>{if(!o||typeof o!=="object"||seen.has(o))return;seen.add(o);if(typeof o.path==="string"&&o.id!=null&&/^[^/]+\/att\/[^/]+$/.test(o.path)&&o.path.split("/")[0]!==sbUser.id)todo.set(o.path,o);Object.values(o).forEach(walk)};walk(data);
    const m=((data.profile||{}).avatar||{}).model,md=m&&/^[^/]+\/model\./.test(m.path||"")&&m.path.split("/")[0]!==sbUser.id?m:null;if(!todo.size&&!md)return;const B=sb.storage.from("models");
    if(todo.size){const {data:L}=await B.list(sbUser.id+"/att",{});if(!L)return;const have=new Set(L.map(f=>f.name));
      for(const [p,a] of todo){const n=p.split("/")[2];if(have.has(a.parts?n+".p"+(a.parts-1):n))continue;const bl=await MDB.get(a.id)||(a.src?await MDB.get(a.src):null);if(!bl)continue;let bad=null;
        if(a.parts){for(let i=0;i<a.parts&&!bad;i++)bad=(await B.upload(p+".p"+i,bl.slice(i*ATT_PART,Math.min(bl.size,(i+1)*ATT_PART)))).error}else bad=(await B.upload(p,bl)).error;if(bad)break;up++}attCloudL=null}
    if(md){const k="aot-dbx-mdl",mk=mKey(md);let done=null;try{done=localStorage.getItem(k)}catch(_){}if(done!==mk){const bf=await IDB.get(mk);if(bf&&!(await B.upload(md.path,new Blob([bf]))).error)try{localStorage.setItem(k,mk)}catch(_){}}}
    if(up)toast(up+" photo"+(up===1?" or video":"s and videos")+" moved to your Dropbox")}catch(e){console.warn("files",e)}finally{dbxMvRun=false}}
setTimeout(dbxMoveFiles,12000);setInterval(dbxMoveFiles,300000);
