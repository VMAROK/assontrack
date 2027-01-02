/* ---------- account sync (Supabase) ---------- */
const CFG=window.AOT_CONFIG||{};
const sb=DBX?dbxClient(CFG.dropboxKey,SESSK):(CFG.supabaseUrl&&CFG.supabaseAnonKey&&window.supabase&&supabase.createClient)?supabase.createClient(CFG.supabaseUrl,CFG.supabaseAnonKey,{auth:{persistSession:true,autoRefreshToken:true,storageKey:"aot-auth"}}):null;
let snapArm=null,sbUser=null,syncDirty=false,pulling=false,pwOpen=false,recovering=/type=recovery/.test(location.hash);
const skipAuth=()=>{try{return localStorage.getItem("aot-skip-auth")==="1"}catch(e){return false}};
function setUplink(){const u=$("#uplink");if(u){u.textContent=sbUser?"your account":"this device";u.className=sbUser?"ok":""}}
function snapshot(d,why){try{const L=JSON.parse(localStorage.getItem("aot-snaps")||"[]");L.unshift({at:Date.now(),why,data:d});while(L.length>8)L.pop();localStorage.setItem("aot-snaps",JSON.stringify(L))}catch(e){try{const L=JSON.parse(localStorage.getItem("aot-snaps")||"[]").slice(0,3);localStorage.setItem("aot-snaps",JSON.stringify(L))}catch(_){}}}
async function pull(){
  if(!sb||!sbUser||pulling)return;if(!navigator.onLine){storeNote="You're offline. Changes are kept on this device and will sync when you're back online.";aotShow();return}pulling=true;
  try{
    if(DBX)try{const o=localStorage.getItem("aot-owner");if(o&&!/^dbid:/.test(o))localStorage.setItem("aot-oldown",JSON.stringify({id:o,rev:syncBase?+syncBase._rev||0:0}))}catch(_){}
    /* v2147: ask for the version number first; the whole account is only downloaded when it changed since this device last had it */
    let row=null,error=null;const own=(()=>{try{return localStorage.getItem("aot-owner")===sbUser.id}catch(e){return false}})();
    if(own&&syncBase&&syncBase._rev){const v=await sb.from("trackers").select("rev:data->_rev").eq("user_id",sbUser.id).maybeSingle();if(!v.error&&v.data&&+v.data.rev===+syncBase._rev)row={data:syncBase}}
    if(!row)({data:row,error}=await sb.from("trackers").select("data").eq("user_id",sbUser.id).maybeSingle());
    if(error)throw error;
    if(storeNote){storeNote=""}
    const owner=(()=>{try{return localStorage.getItem("aot-owner")}catch(e){return null}})(),mine=owner===sbUser.id;
    if(row&&row.data){const inc=row.data;
      // a copy that was never synced with this account must never replace the account: the account wins, the device copy is kept aside
      /* v2194: first time in this Dropbox with data already on the device: both are put together, nothing is replaced. Same earlier account = no question */
      const was=(()=>{try{return JSON.parse(localStorage.getItem("aot-oldown")||"null")}catch(_){return null}})(),fo=DBX&&sb.old(),kin=!!(was&&fo&&was.id===fo.id);
      if(DBX&&!mine&&!isEmpty(data)&&SJ(data)!==SJ(inc)&&(kin||isEmpty(Object.assign(EMPTY(),inc))||!await aotConfirm({title:"Combine your data?",text:"This device and your Dropbox both have data. Combine both keeps everything. Only Dropbox's switches this device to what's in Dropbox, and its own copy is kept in Settings, under Earlier versions.",ok:"Only Dropbox's",no:"Combine both",danger:true}))){
        snapshot(data,"Before combining with your Dropbox");if(!(kin&&(+fo.rev||0)>=(+was.rev||0)))syncBase=null;mergeIn(inc);setBase(inc);syncDirty=true}
      else if(!mine){if(!isEmpty(data)&&JSON.stringify(data)!==JSON.stringify(inc))snapshot(data,"Before signing in on this device");data=Object.assign(EMPTY(),inc);stripCanceled(data);syncDirty=false;setBase(inc)}
      else if((!pulledOnce||(DBX&&!syncBase))&&aotBlank(data,inc)){adopt(inc);setBase(inc);syncDirty=false}
      else if(!writing&&!pending&&(inc._rev||0)!==(syncBase?syncBase._rev||0:-1)&&SJ(inc)!==SJ(data)){aotSeeVer(inc);const localWork=!syncBase||SJ(data)!==SJ(syncBase)||aotLegacy(inc);
        if(localWork){snapshot(data,"Before merging changes from another device");mergeIn(inc);setBase(inc);save()}else{adopt(inc);setBase(inc)}}
      else if(syncDirty||(syncBase&&SJ(data)!==SJ(syncBase)))save();else if(!syncBase)setBase(inc)}
    else if(!isEmpty(data))save();
    try{localStorage.setItem("aot-owner",sbUser.id)}catch(e){}
    applyPrefs();pulledOnce=true;if(syncDirty)setTimeout(()=>{if(syncDirty&&!writing)save()},0);/* v2147: changes from last time go up now, not a minute later */
    /* v1702: a pull can change your sound settings (e.g. Ambient sound turned off on another device or before this copy synced). Apply them right away, otherwise the sound that was already playing keeps going while Settings says Off. */
    try{soundApply()}catch(_){}
  }catch(e){storeNote=navigator.onLine?"Couldn't reach your "+(DBX?"Dropbox":"account")+". Changes are kept on this device and will sync later.":"You're offline. Changes are kept on this device and will sync when you're back online.";syncDirty=true}
  pulling=false;aotShow();softRender();
}
async function onSession(session){
  const u=session&&session.user||null;if((u&&u.id)===(sbUser&&sbUser.id))return;
  sbUser=u;pulledOnce=false;
  saveRef=sbUser?{set:async(v,exp)=>{const at=new Date().toISOString();
      if(exp==null){const {error}=await sb.from("trackers").upsert({user_id:sbUser.id,data:v,updated_at:at});if(error){if(error.conflict)return false;throw error}return true}
      const {data:rows,error}=await sb.from("trackers").update({data:v,updated_at:at}).eq("user_id",sbUser.id).eq("data->>_rev",String(exp)).select("user_id");if(error)throw error;return !!(rows&&rows.length)}}:null;
  setUplink();
  if(sbUser){if(recovering)showAuth("reset");else hideAuth();await pull()}else render();
}
const touchUI=()=>{try{return matchMedia("(pointer:coarse)").matches||navigator.maxTouchPoints>0}catch(e){return false}};
function showAuth(mode){aotShow();document.body.classList.add("authing");if(typeof pauseHeavy==="function")pauseHeavy(true);if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();const a=$("#auth");if(!a)return;a.hidden=false;a.dataset.mode=mode||"in";$("#authMsg").textContent="";paintAuth();if(!touchUI())setTimeout(()=>{const i=$("#authEmail");i&&i.focus()},50)}
function hideAuth(){const a=$("#auth");if(a)a.hidden=true;document.body.classList.remove("authing");if(typeof pauseHeavy==="function")pauseHeavy(false)}
/* v2194: with Dropbox there is no password here: one button, or a code when the phone doesn't come back by itself */
function paintDbx(){const a=$("#auth"),c=a.dataset.mode==="code";$("#authForm").classList.add("dbx");["authEmailL","authPwL","authPw2L","authForgot","pwMatch"].forEach(i=>{$("#"+i).hidden=true});
  let l=$("#authCodeL");if(!l){l=document.createElement("label");l.id="authCodeL";l.innerHTML='Code from Dropbox<input id="authCode" type="text" autocomplete="off" autocapitalize="off" spellcheck="false">';$("#authMsg").before(l)}l.hidden=!c;
  $("#authTitle").textContent=c?"Paste your code":"Connect your Dropbox";$("#authSub").textContent=c?"Dropbox opened in another window. Tap Allow there, copy the code and paste it here.":"Your data is kept in your own Dropbox, in a folder only this app uses. That keeps your phone, iPad and computer in sync.";
  const g=$("#authGo");g.disabled=false;g.textContent=c?"Use this code":"Connect Dropbox";const w=$("#authSwap");w.hidden=false;w.textContent=c?"Back":"Didn't come back here? Use a code";if(sb.note&&!$("#authMsg").textContent){$("#authMsg").className="auth-msg";$("#authMsg").textContent=sb.note;sb.note=""}}
async function dbxGo(){const a=$("#auth"),msg=$("#authMsg"),g=$("#authGo");msg.className="auth-msg";msg.textContent="";g.disabled=true;
  if(a.dataset.mode!=="code"){g.textContent="Opening Dropbox…";try{const u=await sb.link(false);location.href=u;setTimeout(paintDbx,6000)}catch(_){msg.textContent="Couldn't open Dropbox. Try again.";paintDbx()}return}
  const c=$("#authCode").value.trim();if(!c){msg.textContent="Paste the code first.";paintDbx();return}g.textContent="Connecting…";
  try{const s=await sb.enter(c,false);$("#authCode").value="";if(window.aotPreview)await exitPreview();await onSession(s);toast("Dropbox connected")}catch(e){msg.textContent=e.over?"That code didn't work. Go back and get a new one.":e instanceof TypeError?"Couldn't reach Dropbox. Check your connection.":e.message;paintDbx()}}
function paintAuth(){if(DBX)return paintDbx();const a=$("#auth"),m=a.dataset.mode,up=m==="up",fg=m==="forgot",rs=m==="reset";
  $("#authTitle").textContent=up?"Create your account":fg?"Reset your password":rs?"Choose a new password":"Welcome back";
  $("#authSub").textContent=up?"Your logs will sync between your phone and computer.":fg?"Enter your email and we'll send you a link to set a new password.":rs?"Type your new password twice, then you're back in.":"Sign in to sync your logs across your devices.";
  $("#authGo").textContent=up?"Create account":fg?"Send reset link":rs?"Save new password":"Sign in";
  $("#authSwap").textContent=up||fg?"Back to sign in":"Create an account";$("#authSwap").hidden=rs;
  $("#authEmailL").hidden=rs;$("#authPwL").hidden=fg;$("#authForgot").hidden=m!=="in";
  $("#authPwL").firstChild.textContent=rs?"New password":"Password";$("#authPw").autocomplete=up||rs?"new-password":"current-password";
  $("#authPw2L").hidden=!(up||rs);if(!(up||rs))$("#authPw2").value="";matchHint("authPw","authPw2","pwMatch")}
function matchHint(a,b,o){const A=$("#"+a),B_=$("#"+b),O=$("#"+o);if(!A||!B_||!O)return true;const x=A.value,y=B_.value;if(!y||B_.closest("[hidden]")){O.textContent="";O.className="pw-match";return x===y}const ok=x===y;O.textContent=ok?"✓ Passwords match":"Passwords don't match yet";O.className="pw-match "+(ok?"ok":"no");return ok}
document.addEventListener("input",e=>{const id=e.target.id;if(id==="authPw"||id==="authPw2")matchHint("authPw","authPw2","pwMatch");if(id==="pwNew"||id==="pwNew2")matchHint("pwNew","pwNew2","pwMatch2")});
document.addEventListener("submit",async e=>{if(e.target.id!=="pwForm")return;e.preventDefault();e.stopImmediatePropagation();if(!sb||!sbUser)return;
  const cur=$("#pwCur").value,n1=$("#pwNew").value,n2=$("#pwNew2").value,msg=$("#pwMsg"),go=$("#pwGo");msg.className="auth-msg";
  if(n1.length<6){msg.textContent="Use a new password with at least 6 characters.";return}
  if(n1!==n2){msg.textContent="The new passwords don't match.";matchHint("pwNew","pwNew2","pwMatch2");return}
  if(n1===cur){msg.textContent="That's the same as your current password.";return}
  go.disabled=true;go.textContent="Saving…";
  try{const {error:e1}=await sb.auth.signInWithPassword({email:sbUser.email,password:cur});if(e1){msg.textContent=/invalid login/i.test(e1.message)?"Your current password isn't right.":e1.message;go.disabled=false;go.textContent="Save new password";return}
    const {error:e2}=await sb.auth.updateUser({password:n1});if(e2)throw e2;
    pwOpen=false;render();toast("Password changed")}
  catch(err){msg.textContent=err.message||"Couldn't change the password. Try again.";go.disabled=false;go.textContent="Save new password"}
},true);
document.addEventListener("submit",async e=>{if(e.target.id!=="authForm")return;e.preventDefault();e.stopImmediatePropagation();if(!sb)return;if(DBX)return dbxGo();
  const a=$("#auth"),up=a.dataset.mode==="up",email=$("#authEmail").value.trim(),pw=$("#authPw").value,msg=$("#authMsg"),go=$("#authGo");
  if(a.dataset.mode==="forgot"){if(!/\S+@\S+\.\S+/.test(email)){msg.className="auth-msg";msg.textContent="Enter the email you signed up with.";return}go.disabled=true;go.textContent="Sending…";
    const {error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});go.disabled=false;
    if(error){msg.className="auth-msg";msg.textContent=error.message;paintAuth();return}
    msg.className="auth-msg ok";msg.textContent="Check your email for a reset link. Tap it, choose a new password, then come back and sign in.";a.dataset.mode="in";paintAuth();return}
  if(a.dataset.mode==="reset"){if(pw.length<6){msg.className="auth-msg";msg.textContent="Use a password with at least 6 characters.";return}if(pw!==$("#authPw2").value){msg.className="auth-msg";msg.textContent="The two passwords don't match.";return}
    go.disabled=true;go.textContent="Saving…";const {error}=await sb.auth.updateUser({password:pw});go.disabled=false;
    if(error){msg.className="auth-msg";msg.textContent=error.message;paintAuth();return}
    recovering=false;try{history.replaceState(null,"",location.pathname)}catch(_){}const {data:r}=await sb.auth.getSession();hideAuth();await onSession(r&&r.session);toast("Password updated · you're signed in");return}
  if(pw.length<6){msg.className="auth-msg";msg.textContent="Use a password with at least 6 characters.";return}
  if(up&&pw!==$("#authPw2").value){msg.className="auth-msg";msg.textContent="The two passwords don't match.";matchHint("authPw","authPw2","pwMatch");$("#authPw2").focus();return}
  go.disabled=true;go.textContent=up?"Creating…":"Signing in…";msg.textContent="";
  try{
    if(up){const {data:r,error}=await sb.auth.signUp({email,password:pw});if(error)throw error;
      if(!r.session){msg.className="auth-msg ok";msg.textContent="Check your email and tap the confirmation link, then come back and sign in.";a.dataset.mode="in";paintAuth();go.disabled=false;return}
      await onSession(r.session)}
    else{const {data:r,error}=await sb.auth.signInWithPassword({email,password:pw});if(error)throw error;await onSession(r.session)}
    try{localStorage.removeItem("aot-skip-auth")}catch(_){}
    toast(up?"Account created · syncing":"Signed in · syncing");
  }catch(err){msg.className="auth-msg";msg.textContent=/invalid login/i.test(err.message)?"That email and password don't match.":/already registered/i.test(err.message)?"That email already has an account. Sign in instead.":err.message||"Something went wrong. Try again."}
  go.disabled=false;paintAuth();
},true);
document.addEventListener("click",async e=>{const t=e.target.closest&&e.target.closest("[data-auth],#signInBtn,#signOutBtn,#exportBtn,#pwBtn,#pwCancel,[data-snap]");if(!t)return;
  if(t.id==="pwBtn"){pwOpen=true;render();if(!touchUI())setTimeout(()=>{const i=$("#pwCur");i&&i.focus()},50);return}
  if(t.id==="pwCancel"){pwOpen=false;render();return}
  if(DBX&&t.dataset.auth==="swap"){const a=$("#auth"),c=a.dataset.mode==="code";$("#authMsg").textContent="";if(c){a.dataset.mode="in";paintAuth();return}const w=window.open("","_blank");a.dataset.mode="code";paintAuth();sb.link(true).then(u=>{if(w){try{w.opener=null}catch(_){}w.location.href=u}else location.href=u});return}
  if(t.dataset.auth==="swap"){const a=$("#auth"),m=a.dataset.mode;a.dataset.mode=m==="up"||m==="forgot"?"in":"up";$("#authMsg").textContent="";paintAuth()}
  else if(t.dataset.auth==="forgot"){const a=$("#auth");a.dataset.mode="forgot";$("#authMsg").textContent="";paintAuth();$("#authEmail").focus()}
  else if(t.dataset.auth==="preview"){enterPreview()}
  else if(t.dataset.auth==="skip"){try{localStorage.setItem("aot-skip-auth","1")}catch(_){}hideAuth();toast("Saving on this device only")}
  else if(t.id==="signInBtn")showAuth("in");
  else if(t.id==="signOutBtn"){if(t.dataset.armed!=="1"){t.dataset.armed="1";t.textContent=syncDirty?"Unsynced changes will be lost. Tap again":DBX?"Tap again to disconnect":"Tap again to sign out";return}
    await sb.auth.signOut();try{localStorage.removeItem(SESSK);localStorage.removeItem("aot-oldown")}catch(_){}/* also when there is no connection */if(!isEmpty(data))snapshot(data,"Before signing out");data=EMPTY();try{localStorage.removeItem("aot");localStorage.removeItem("aot-base");localStorage.removeItem("aot-owner")}catch(_){}syncBase=null;LDB.del("copy").catch(()=>{});sbUser=null;saveRef=null;setUplink();render();showAuth("in")}
  else if(t.dataset&&t.dataset.snap!==undefined){const i=+t.dataset.snap;if(snapArm!==i){snapArm=i;render();return}snapArm=null;let L=[];try{L=JSON.parse(localStorage.getItem("aot-snaps")||"[]")}catch(e){}const x=L[i];if(!x)return;snapshot(data,"Before restoring an earlier version");data=Object.assign(EMPTY(),x.data);stripCanceled(data);render();save();toast("Earlier version restored")}
  else if(t.id==="exportBtn"){bkExport();return}
  else if(t.id==="exportBtnOld"){const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"}),u=URL.createObjectURL(blob),l=document.createElement("a");l.href=u;l.download="assontrack-backup-"+today()+".json";document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast("Backup downloaded")}
});
