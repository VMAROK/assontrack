/* v1607: a media section can pull in a Flickr album (section ⋮ → Import from Flickr). The section stays linked: new photos/videos in the album come in when you open it, and ones you delete here don't come back. */
var FLK_IC=`<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 19h16"/></svg>`;
function flkMenu(t,x){if((typeof attRO==="function"&&attRO()))return "";const k=t.id+":"+x.id;return (x.byAttr&&(t.mlinks||[]).some(l=>l.attr===x.byAttr)?`<button type="button" role="menuitem" data-secattr="${k}" data-attrdo="sync">${FLK_IC}<span>Sync “${esc(x.byAttr)}” sections</span></button><button type="button" role="menuitem" data-secattr="${k}" data-attrdo="off">${FLK_IC}<span>Stop syncing “${esc(x.byAttr)}”</span></button>`:"")+(typeof ytlMenu==="function"?ytlMenu(t,x):"")+(typeof musMenu==="function"?musMenu(t,x):"")+(x.flk?`<button type="button" role="menuitem" data-secflk="${k}" data-flkdo="sync">${FLK_IC}<span>Sync from Flickr</span></button><button type="button" role="menuitem" data-secflk="${k}" data-flkdo="pick">${FLK_IC}<span>Change Flickr album</span></button><button type="button" role="menuitem" data-secflk="${k}" data-flkdo="off">${FLK_IC}<span>Unlink Flickr</span></button>`:`<button type="button" role="menuitem" data-secflk="${k}" data-flkdo="pick">${FLK_IC}<span>Import from Flickr</span></button>`)}
function flkJsonp(u){return new Promise((ok,no)=>{const cb="__flk"+Date.now()+Math.floor(Math.random()*1e4),s=document.createElement("script");const T=setTimeout(()=>{fin();no(new Error("Flickr didn't answer"))},15000);
  const fin=()=>{clearTimeout(T);delete window[cb];s.remove()};window[cb]=j=>{fin();ok(j)};s.onerror=()=>{fin();no(new Error("Couldn't reach Flickr"))};s.src=u.replace("nojsoncallback=1","jsoncallback="+cb);document.head.appendChild(s)})}
async function flkCall(method,q){const P=data.prefs||{},u="https://api.flickr.com/services/rest/?"+new URLSearchParams(Object.assign({method,api_key:P.flkKey||"",format:"json",nojsoncallback:1},q));
  let j;try{const r=await fetch(u);j=await r.json()}catch(_){j=await flkJsonp(u)}
  if(!j||j.stat!=="ok")throw new Error(j&&j.code===100?"That Flickr key isn't valid":j&&j.message||"Flickr didn't answer");return j}
/* the account form: your Flickr profile (link or name) + a Flickr key */
function flkForm(err){return new Promise(done=>{const P=data.prefs||{},w=document.createElement("div");w.className="attv aconf flk";w.setAttribute("role","dialog");w.setAttribute("aria-modal","true");
  w.innerHTML=`<div class="aconf-box"><b>Connect Flickr</b><p>Your Flickr profile link or username, and your Flickr API key. Public albums only.</p>${err?`<p class="flk-err">${esc(err)}</p>`:""}
  <label class="flk-f"><span>Profile link or username</span><input data-flku value="${esc((P.flkUser||{}).in||"")}" placeholder="flickr.com/photos/yourname" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
  <label class="flk-f"><span>Flickr API key</span><input data-flkk value="${esc(P.flkKey||"")}" placeholder="32 letters and numbers" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
  <a class="flk-help" href="https://www.flickr.com/services/apps/create/apply/" target="_blank" rel="noopener">Get a free key from Flickr (Non-Commercial)</a>
  <div class="aconf-b aconf-col"><button type="button" class="aconf-ok" data-v="go">Show my albums</button><button type="button" class="aconf-no" data-v="">Cancel</button></div></div>`;
  document.body.appendChild(w);const fin=v=>{w.remove();done(v)};setTimeout(()=>{const i=w.querySelector(P.flkUser?"[data-flkk]":"[data-flku]");i&&i.focus()},50);
  w.addEventListener("click",e=>{e.stopPropagation();const b=e.target.closest("[data-v]");if(b)fin(b.dataset.v?{user:w.querySelector("[data-flku]").value.trim(),key:w.querySelector("[data-flkk]").value.trim()}:null);else if(e.target===w)fin(null)});
  w.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();w.querySelector(".aconf-ok").click()}})})}
async function flkUserId(inp){const s=inp.replace(/^\s+|\s+$/g,"");let m=s.match(/(\d+@N\d+)/);if(m)return m[1];
  if(/flickr\.com\//i.test(s)){const j=await flkCall("flickr.urls.lookupUser",{url:/^https?:/i.test(s)?s:"https://"+s});return j.user.id}
  try{const j=await flkCall("flickr.people.findByUsername",{username:s});return j.user.nsid||j.user.id}catch(e){if(/key/.test(e.message))throw e}
  const j=await flkCall("flickr.urls.lookupUser",{url:"https://www.flickr.com/photos/"+encodeURIComponent(s)+"/"});return j.user.id}
/* sign in to the account (only asks when it doesn't have one yet, or the saved one stopped working) */
async function flkAccount(force,err){let P=data.prefs||{};if(!force&&P.flkKey&&P.flkUser&&P.flkUser.id)return P.flkUser.id;
  for(;;){const f=await flkForm(err);if(!f)return null;if(!f.user||!f.key){err="Fill in both boxes.";continue}
    data.prefs=Object.assign({},data.prefs,{flkKey:f.key});try{const id=await flkUserId(f.user);data.prefs=Object.assign({},data.prefs,{flkUser:{id,in:f.user}});save();return id}catch(e){err=e.message||"Couldn't find that Flickr account."}}}
async function flkPick(t,x){let uid=await flkAccount(false);if(!uid)return;let L;
  for(;;){try{const j=await flkCall("flickr.photosets.getList",{user_id:uid,per_page:500});L=(j.photosets&&j.photosets.photoset)||[];break}catch(e){uid=await flkAccount(true,e.message);if(!uid)return}}
  if(!L.length){toast("No public albums on that Flickr account");return}
  const pr=aotChoose({title:"Import into “"+x.name+"”",text:"Pick a Flickr album. New photos and videos in it come in by themselves later.",opts:L.map(a=>[a.id,(a.title&&a.title._content||"Untitled")+" · "+((+a.photos||0)+(+a.videos||0))]).concat([["__acct","Use a different Flickr account"]])});
  const dl=[...document.querySelectorAll(".attv.aconf")].pop();if(dl)dl.classList.add("flk","flk-list");const v=await pr;if(!v)return;
  if(v==="__acct"){if(await flkAccount(true))flkPick(t,x);return}
  const a=L.find(q=>q.id===v);x.flk={set:v,user:uid,title:a&&a.title&&a.title._content||"Flickr album"};x.flkSeen=[];save();flkSync(t,x,false)}
const flkBusy=new Set();
async function flkSync(t,x,quiet){if(!x.flk||flkBusy.has(x.id))return;flkBusy.add(x.id);if(!quiet)toast("Importing from Flickr…");
  try{const seen=new Set(x.flkSeen||[]),have=new Set((t.att||[]).filter(a=>a.flk).map(a=>a.flk)),add=[];let pg=1,pages=1;
    do{const j=await flkCall("flickr.photosets.getPhotos",{photoset_id:x.flk.set,user_id:x.flk.user,extras:"url_l,url_z,url_m,url_o,media,date_taken,description",per_page:500,page:pg});const ps=j.photoset||{};pages=+ps.pages||1;
      for(const p of ps.photo||[]){if(seen.has(p.id)||have.has(p.id))continue;const pic=p.url_l||p.url_z||p.url_m||p.url_o;const made=Date.parse((p.datetaken||"").replace(" ","T"))||Date.now();
        const it={id:uid(),kind:"img",name:p.title||"Flickr photo",url:pic,flk:p.id,sec:secPlace(t,x,p.description&&p.description._content),at:Date.now(),made};
        if(p.media==="video"){try{const s=await flkCall("flickr.photos.getSizes",{photo_id:p.id}),S=(s.sizes&&s.sizes.size)||[],pref=["1080p","720p","HD MP4","Site MP4","Mobile MP4","360p","Video Original"],v=pref.map(l=>S.find(z=>z.label===l)).find(Boolean);
          if(v){it.kind="vid";it.url=v.source;it.type="video/mp4";it.poster=pic}}catch(_){}}
        if(it.url)add.push(it);seen.add(p.id)}pg++}while(pg<=pages);
    x.flkSeen=[...seen];t.att=(t.att||[]).concat(add);save();render();if(!quiet||add.length)toast(add.length?"Added "+add.length+" from “"+x.flk.title+"”":"“"+x.flk.title+"” is up to date")}
  catch(e){if(!quiet)toast(e.message||"Couldn't reach Flickr")}finally{flkBusy.delete(x.id)}}
document.addEventListener("click",async e=>{const b=e.target.closest&&e.target.closest("[data-secflk]");if(!b)return;e.preventDefault();e.stopPropagation();try{fmClose()}catch(_){}
  const [tid,sid]=b.dataset.secflk.split(":"),t=findTaskAny(tid),x=t&&(t.secs||[]).find(q=>q.id===sid);if(!x)return;const d=b.dataset.flkdo;
  if(d==="sync")flkSync(t,x,false);else if(d==="off"){delete x.flk;delete x.flkSeen;save();render();toast("Unlinked from Flickr · the photos stay")}else flkPick(t,x)},true);
/* linked sections check their album once each time the app opens the task */
const flkDone=new Set();
function flkAuto(){if(!navigator.onLine||!(data.prefs||{}).flkKey)return;document.querySelectorAll(".att-strip [data-secadd]").forEach(el=>{const t=findTaskAny(el.dataset.secadd);if(!t)return;(t.secs||[]).concat(t.mlinks||[]).forEach(x=>{if(x&&x.flk&&!flkDone.has(x.id)){flkDone.add(x.id);flkSync(t,x,true)}})})}
setInterval(flkAuto,4000);

/* v1607: Media header ⤓ → pick some or all of your Flickr albums; each album becomes its own section (named after the album) and stays linked */
function flkChoose(L,t,noun){noun=noun||"album";return new Promise(done=>{const w=document.createElement("div");w.className="attv aconf flk flk-list";w.setAttribute("role","dialog");w.setAttribute("aria-modal","true");
  const linked=new Set((t.secs||[]).filter(x=>x&&x.flk).map(x=>x.flk.set).concat((t.mlinks||[]).filter(x=>x.flk).map(x=>x.flk.set)));
  w.innerHTML=`<div class="aconf-box"><b>Import Flickr albums</b><p>Each album becomes a section. New photos and videos in it come in by themselves later.</p>
  <label class="flk-row flk-all"><input type="checkbox" data-flkall><span>All albums</span><i>${L.filter(a=>!a.noall).length}</i></label>
  <div class="flk-rows">${L.map(a=>{const on=linked.has(a.id);return `<label class="flk-row${on?" on":""}"><input type="checkbox" data-flkset="${a.id}"${a.noall?" data-noall":""}${on?" checked disabled":""}><span>${esc(a.title&&a.title._content||"Untitled")}</span><i>${on?"Already a section":a.n!=null?a.n:((+a.photos||0)+(+a.videos||0))}</i></label>`}).join("")}</div>
  <label class="flk-f flk-attr"><span>Divide into sections by (optional)</span><input data-flkattr placeholder="e.g. Setting" autocomplete="off" autocapitalize="off" spellcheck="false"><small>Reads a line like “Setting: Dungeon” in each ${noun==="album"?"photo's":"video's"} description. Leave empty for one section per ${noun}.</small></label>
  <div class="aconf-b aconf-col"><button type="button" class="aconf-ok" data-v="go" disabled>Import</button><button type="button" data-v="acct">Use a different Flickr account</button><button type="button" class="aconf-no" data-v="">Cancel</button></div></div>`;
  document.body.appendChild(w);const fin=v=>{w.remove();done(v)},box=()=>[...w.querySelectorAll("[data-flkset]:not(:disabled)")],ok=w.querySelector(".aconf-ok");
  const sync=()=>{const B=box(),A=B.filter(c=>!c.hasAttribute("data-noall")),n=B.filter(c=>c.checked).length,na=A.filter(c=>c.checked).length;ok.disabled=!n;ok.textContent=n?"Import "+n+" "+noun+(n>1?"s":""):"Import";const all=w.querySelector("[data-flkall]");all.checked=!!A.length&&na===A.length;all.indeterminate=na>0&&na<A.length};
  w.addEventListener("change",e=>{if(e.target.matches("[data-flkall]"))box().filter(c=>!c.hasAttribute("data-noall")).forEach(c=>c.checked=e.target.checked);sync()});sync();
  w.addEventListener("click",e=>{e.stopPropagation();const b=e.target.closest("button[data-v]");if(b){if(b.disabled)return;fin(b.dataset.v==="go"?Object.assign(box().filter(c=>c.checked).map(c=>c.dataset.flkset),{attr:w.querySelector("[data-flkattr]").value.trim()}):b.dataset.v||null)}else if(e.target===w)fin(null)})})}
async function flkImport(t){let uid=await flkAccount(false);if(!uid)return;let L;
  for(;;){try{const j=await flkCall("flickr.photosets.getList",{user_id:uid,per_page:500});L=(j.photosets&&j.photosets.photoset)||[];break}catch(e){uid=await flkAccount(true,e.message);if(!uid)return}}
  if(!L.length){toast("No public albums on that Flickr account");return}
  const v=await flkChoose(L,t);if(!v)return;if(v==="acct"){if(await flkAccount(true))flkImport(t);return}
  t.secs=t.secs||[];const made=[];
  if(v.attr){const ML=t.mlinks=t.mlinks||[];for(const id of v){const a=L.find(q=>q.id===id);if(!a||ML.some(x=>x.flk&&x.flk.set===id))continue;const nm=(a.title&&a.title._content||"Flickr album").slice(0,40);const x={id:uid8(),attr:v.attr,title:nm,flk:{set:id,user:uid,title:nm},flkSeen:[]};ML.push(x);made.push(x)}
    save();if(!made.length)return;toast("Importing from Flickr by “"+v.attr+"”…");for(const x of made)await flkSync(t,x,true);toast("Imported "+made.length+" album"+(made.length>1?"s":"")+" into sections by “"+v.attr+"”");return}
  for(const id of v){const a=L.find(q=>q.id===id);if(!a||t.secs.some(x=>x&&x.flk&&x.flk.set===id))continue;const nm=(a.title&&a.title._content||"Flickr album").slice(0,40);
    const x={id:uid8(),name:nm,flk:{set:id,user:uid,title:nm},flkSeen:[]};t.secs.push(x);made.push(x)}
  save();render();toast("Importing "+made.length+" album"+(made.length>1?"s":"")+" from Flickr…");for(const x of made)await flkSync(t,x,true);toast("Imported "+made.length+" album"+(made.length>1?"s":"")+" from Flickr")}
function uid8(){return Math.random().toString(36).slice(2,10)}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-flkimp]");if(!b)return;e.preventDefault();e.stopPropagation();const t=findTaskAny(b.dataset.flkimp);if(!t)return;aotChoose({title:"Import into Media",text:"Each album or playlist becomes its own section.",opts:[["flk","Flickr albums"],["yt","YouTube playlists"],["mus","Spotify or SoundCloud links"]]}).then(v=>{if(v==="flk")flkImport(t);else if(v==="yt")ytlImport(t);else if(v==="mus")musImport(t,null)})},true);

/* v1611: divide imported albums/playlists into sections by an attribute written in each item's description (e.g. "Setting: Dungeon"), instead of one section per album. Such imports are kept as links on the task (t.mlinks) and keep syncing. */
function attrVal(desc,attr){const s=String(desc||"").replace(/<br\s*\/?>/gi,"\n").replace(/<\/(p|div|li)>/gi,"\n").replace(/<[^>]+>/g," ").replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#0?39;/g,"'").replace(/&nbsp;/g," ");
  const re=new RegExp("(?:^|[^A-Za-z0-9])"+attr.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\\s*[:=\u2013\u2014-]\\s*([^\\n|;\u2022]+)","i"),m=s.match(re);return m?m[1].trim().replace(/[.,]+$/,"").slice(0,40):""}
function secPlace(t,x,desc){if(!x.attr)return x.id;const v=attrVal(desc,x.attr)||x.title||"Other";t.secs=t.secs||[];let s=t.secs.find(q=>q&&!q.flk&&!q.ytl&&String(q.name||"").toLowerCase()===v.toLowerCase());if(!s){s={id:uid8(),name:v,byAttr:x.attr};t.secs.push(s)}return s.id}
document.addEventListener("click",async e=>{const b=e.target.closest&&e.target.closest("[data-secattr]");if(!b)return;e.preventDefault();e.stopPropagation();try{fmClose()}catch(_){}
  const [tid,sid]=b.dataset.secattr.split(":"),t=findTaskAny(tid),x=t&&(t.secs||[]).find(q=>q.id===sid);if(!x)return;const L=(t.mlinks||[]).filter(l=>l.attr===x.byAttr);
  if(b.dataset.attrdo==="off"){t.mlinks=(t.mlinks||[]).filter(l=>l.attr!==x.byAttr);save();render();toast("Stopped syncing \u00b7 the sections and media stay");return}
  toast("Syncing\u2026");for(const l of L){if(l.flk)await flkSync(t,l,true);else if(l.ytl&&typeof ytlSync==="function")await ytlSync(t,l,true)}toast("Up to date")},true);
