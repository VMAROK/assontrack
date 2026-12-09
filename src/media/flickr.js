/* v1607: a media section can pull in a Flickr album (section ⋮ → Import from Flickr). The section stays linked: new photos/videos in the album come in when you open it, and ones you delete here don't come back. */
var FLK_IC=`<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 19h16"/></svg>`;
function flkMenu(t,x){if((typeof attRO==="function"&&attRO()))return "";const k=t.id+":"+x.id;const AL=(t.mlinks||[]).filter(l=>!l.secTo&&x.byAttr&&l.attr.toLowerCase()===x.byAttr.toLowerCase()),AN=x.byAttr||"";return (AL.length?`<button type="button" role="menuitem" data-secattr="${k}" data-attrdo="sync">${FLK_IC}<span>Sync \u201c${esc(AN)}\u201d sections</span></button><button type="button" role="menuitem" data-secattr="${k}" data-attrdo="off">${FLK_IC}<span>Stop syncing \u201c${esc(AN)}\u201d</span></button>`:"")+(typeof ytlMenu==="function"?ytlMenu(t,x):"")+(typeof musMenu==="function"?musMenu(t,x):"")+(x.flk?`<button type="button" role="menuitem" data-secflk="${k}" data-flkdo="divide">${FLK_IC}<span>Divide sections by attribute</span></button><button type="button" role="menuitem" data-secflk="${k}" data-flkdo="sync">${FLK_IC}<span>Sync from Flickr</span></button><button type="button" role="menuitem" data-secflk="${k}" data-flkdo="pick">${FLK_IC}<span>Change Flickr album</span></button><button type="button" role="menuitem" data-secflk="${k}" data-flkdo="off">${FLK_IC}<span>Unlink Flickr</span></button>`:`<button type="button" role="menuitem" data-secflk="${k}" data-flkdo="pick">${FLK_IC}<span>Import from Flickr</span></button>`)}
function flkJsonp(u){return new Promise((ok,no)=>{const cb="__flk"+Date.now()+Math.floor(Math.random()*1e4),s=document.createElement("script");const T=setTimeout(()=>{fin();no(new Error("Flickr didn't answer"))},15000);
  const fin=()=>{clearTimeout(T);delete window[cb];s.remove()};window[cb]=j=>{fin();ok(j)};s.onerror=()=>{fin();no(new Error("Couldn't reach Flickr"))};s.src=u.replace("nojsoncallback=1","jsoncallback="+cb);document.head.appendChild(s)})}
async function flkCall(method,q){const P=data.prefs||{},u="https://api.flickr.com/services/rest/?"+new URLSearchParams(Object.assign({method,api_key:P.flkKey||"",format:"json",nojsoncallback:1},q));
  let j;try{const r=await fetch(u);j=await r.json()}catch(_){j=await flkJsonp(u)}
  if(!j||j.stat!=="ok")throw new Error(j&&j.code===100?"That Flickr key isn't valid":j&&j.message||"Flickr didn't answer");return j}
/* the account form: your Flickr profile (link or name) + a Flickr key */
function flkForm(err){return new Promise(done=>{const P=data.prefs||{},w=document.createElement("div");w.className="attv aconf flk";w.setAttribute("role","dialog");w.setAttribute("aria-modal","true");
  w.innerHTML=`<div class="aconf-box"><b>Connect Flickr</b><p>Your Flickr profile and, if you have Flickr Pro, an API key. Public albums only.</p>${err?`<p class="flk-err">${esc(err)}</p>`:""}
  <label class="flk-f"><span>Profile link, username, or Flickr ID</span><input data-flku value="${esc((P.flkUser||{}).in||"")}" placeholder="flickr.com/photos/yourname" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
  <label class="flk-f"><span>Flickr API key · Pro only, leave empty on a free account</span><input data-flkk value="${esc(P.flkKey||"")}" placeholder="optional" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
  <small class="flk-note">Free account: type your Flickr ID (like 12345678@N00), found in the RSS feed link at the bottom of your photostream. You'll paste album links instead of picking from a list, and the newest 20 photos of each album come in first.</small>
  <div class="aconf-b aconf-col"><button type="button" class="aconf-ok" data-v="go">Continue</button><button type="button" class="aconf-no" data-v="">Cancel</button></div></div>`;
  document.body.appendChild(w);const fin=v=>{w.remove();done(v)};setTimeout(()=>{const i=w.querySelector(P.flkUser?"[data-flkk]":"[data-flku]");i&&i.focus()},50);
  w.addEventListener("click",e=>{e.stopPropagation();const b=e.target.closest("[data-v]");if(b)fin(b.dataset.v?{user:w.querySelector("[data-flku]").value.trim(),key:w.querySelector("[data-flkk]").value.trim()}:null);else if(e.target===w)fin(null)});
  w.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();w.querySelector(".aconf-ok").click()}})})}
async function flkUserId(inp){const s=inp.replace(/^\s+|\s+$/g,"");let m=s.match(/(\d+@N\d+)/);if(m)return m[1];if(flkFree())throw new Error("Without a key, use your Flickr ID (looks like 12345678@N00). It's in the RSS feed link at the bottom of your photostream page.");
  if(/flickr\.com\//i.test(s)){const j=await flkCall("flickr.urls.lookupUser",{url:/^https?:/i.test(s)?s:"https://"+s});return j.user.id}
  try{const j=await flkCall("flickr.people.findByUsername",{username:s});return j.user.nsid||j.user.id}catch(e){if(/key/.test(e.message))throw e}
  const j=await flkCall("flickr.urls.lookupUser",{url:"https://www.flickr.com/photos/"+encodeURIComponent(s)+"/"});return j.user.id}
/* sign in to the account (only asks when it doesn't have one yet, or the saved one stopped working) */
async function flkAccount(force,err){let P=data.prefs||{};if(!force&&P.flkUser&&P.flkUser.id)return P.flkUser.id;
  for(;;){const f=await flkForm(err);if(!f)return null;if(!f.user){err="Fill in your Flickr profile or ID.";continue}
    data.prefs=Object.assign({},data.prefs,{flkKey:f.key});try{const id=await flkUserId(f.user);data.prefs=Object.assign({},data.prefs,{flkUser:{id,in:f.user}});save();return id}catch(e){err=e.message||"Couldn't find that Flickr account."}}}
async function flkPick(t,x){let uid=flkFree()?((data.prefs||{}).flkUser||{}).id||"":await flkAccount(false);if(uid==null)return;let L;
  if(flkFree()){const r=await flkLinksForm(t,x,uid);if(!r)return;if(r==="acct"){if(await flkAccount(true))flkPick(t,x);return}const a=r.L[0];
    if(r.attr){const made=attrLinks(t,r,x,id=>({title:a.title._content,flk:{set:id,user:a.nsid||uid,title:a.title._content,free:1},flkSeen:[]}),l=>l.flk&&l.flk.set,[a.id]);save();render();for(const l of made)await flkSync(t,l,true);toast((t.att||[]).filter(q=>q.sec===x.id).length+" in \u201c"+x.name+"\u201d");return}x.flk={set:a.id,user:a.nsid||uid,title:a.title._content,free:1};x.flkSeen=[];save();flkSync(t,x,false);return}
  for(;;){try{const j=await flkCall("flickr.photosets.getList",{user_id:uid,per_page:500});L=(j.photosets&&j.photosets.photoset)||[];break}catch(e){uid=await flkAccount(true,e.message);if(!uid)return}}
  if(!L.length){toast("No public albums on that Flickr account");return}
  const pr=aotChoose({title:"Import into “"+x.name+"”",text:"Pick a Flickr album. New photos and videos in it come in by themselves later.",opts:L.map(a=>[a.id,(a.title&&a.title._content||"Untitled")+" · "+((+a.photos||0)+(+a.videos||0))]).concat([["__acct","Use a different Flickr account"]])});
  const dl=[...document.querySelectorAll(".attv.aconf")].pop();if(dl)dl.classList.add("flk","flk-list");const v=await pr;if(!v)return;
  if(v==="__acct"){if(await flkAccount(true))flkPick(t,x);return}
  const a=L.find(q=>q.id===v);x.flk={set:v,user:uid,title:a&&a.title&&a.title._content||"Flickr album"};x.flkSeen=[];save();flkSync(t,x,false)}
const flkBusy=new Set();
async function flkSync(t,x,quiet){if(!x.flk||flkBusy.has(x.id))return;flkBusy.add(x.id);if(!quiet)toast("Importing from Flickr…");
  try{const seen=new Set(x.flkSeen||[]),have=new Set((t.att||[]).filter(a=>a.flk).map(a=>a.flk)),add=[];let pg=1,pages=1,moved=0;const byF=new Map((t.att||[]).filter(a=>a.flk).map(a=>[a.flk,a]));
    /* dividing: photos already here (e.g. imported earlier as one album section) get moved into their value's section */const mv=(id,desc)=>{seen.add(id);const a=byF.get(id),sc=secPlace(t,x,desc);if(a&&sc&&a.sec!==sc){a.sec=sc;moved++}};
    if(x.flk.free){const j=await flkFeed(x.flk.set,x.flk.user);for(const f of j.items||[]){const m=String(f.link||"").match(/\/(\d{5,})\//),pid=m?m[1]:f.link;if(!pid||seen.has(pid))continue;if(have.has(pid)){if(x.attr)mv(pid,flkDesc(f.description));continue}const sc=secPlace(t,x,flkDesc(f.description));if(!sc)continue;seen.add(pid);const pic=String(f.media&&f.media.m||"").replace(/_m\.(jpg|png)$/,"_b.$1");if(!pic)continue;
      add.push({id:uid(),kind:"img",name:f.title||"Flickr photo",url:pic,flk:pid,sec:sc,at:Date.now(),made:Date.parse(f.date_taken||"")||Date.now()})}}
    else do{const j=await flkCall("flickr.photosets.getPhotos",{photoset_id:x.flk.set,user_id:x.flk.user,extras:"url_l,url_z,url_m,url_o,media,date_taken,description",per_page:500,page:pg});const ps=j.photoset||{};pages=+ps.pages||1;
      for(const p of ps.photo||[]){if(seen.has(p.id))continue;if(have.has(p.id)){if(x.attr)mv(p.id,p.description&&p.description._content);continue}const sc=secPlace(t,x,p.description&&p.description._content);if(!sc)continue;const pic=p.url_l||p.url_z||p.url_m||p.url_o;const made=Date.parse((p.datetaken||"").replace(" ","T"))||Date.now();
        const it={id:uid(),kind:"img",name:p.title||"Flickr photo",url:pic,flk:p.id,sec:sc,at:Date.now(),made};
        if(p.media==="video"){try{const s=await flkCall("flickr.photos.getSizes",{photo_id:p.id}),S=(s.sizes&&s.sizes.size)||[],pref=["1080p","720p","HD MP4","Site MP4","Mobile MP4","360p","Video Original"],v=pref.map(l=>S.find(z=>z.label===l)).find(Boolean);
          if(v){it.kind="vid";it.url=v.source;it.type="video/mp4";it.poster=pic}}catch(_){}}
        if(it.url)add.push(it);seen.add(p.id)}pg++}while(pg<=pages);
    x.flkSeen=[...seen];t.att=(t.att||[]).concat(add);if(x.attr)divTidy(t,q=>q.flk&&q.flk.set===x.flk.set);save();if(add.length||moved||!quiet)render();/* background checks that find nothing new don't redraw */if(x.attr&&(add.length||moved))toast("Divided by “"+x.attr+"” · "+(add.length+moved)+" sorted");else if(!quiet||add.length)toast(add.length?"Added "+add.length+" from “"+x.flk.title+"”":"“"+x.flk.title+"” is up to date")}
  catch(e){if(!quiet)toast(e.message||"Couldn't reach Flickr")}finally{flkBusy.delete(x.id)}}
document.addEventListener("click",async e=>{const b=e.target.closest&&e.target.closest("[data-secflk]");if(!b)return;e.preventDefault();e.stopPropagation();try{fmClose()}catch(_){}
  const [tid,sid]=b.dataset.secflk.split(":"),t=findTaskAny(tid),x=t&&(t.secs||[]).find(q=>q.id===sid);if(!x)return;const d=b.dataset.flkdo;
  if(d==="divide")divSection(t,x,"flk");else if(d==="sync")flkSync(t,x,false);else if(d==="off"){delete x.flk;delete x.flkSeen;save();render();toast("Unlinked from Flickr · the photos stay")}else flkPick(t,x)},true);
/* linked sections check their album once each time the app opens the task */
const flkDone=new Set();
function flkAuto(){const P=data.prefs||{};if(!navigator.onLine||!(P.flkKey||(P.flkUser&&P.flkUser.id)))return;document.querySelectorAll(".att-strip [data-secadd]").forEach(el=>{const t=findTaskAny(el.dataset.secadd);if(!t)return;(t.secs||[]).concat(t.mlinks||[]).forEach(x=>{if(x&&x.flk&&!flkDone.has(x.id)){flkDone.add(x.id);flkSync(t,x,true)}})})}
setInterval(flkAuto,4000);

/* v1607: Media header ⤓ → pick some or all of your Flickr albums; each album becomes its own section (named after the album) and stays linked */
function flkChoose(L,t,noun){noun=noun||"album";return new Promise(done=>{const w=document.createElement("div");w.className="attv aconf flk flk-list";w.setAttribute("role","dialog");w.setAttribute("aria-modal","true");
  const linked=new Set((t.secs||[]).filter(x=>x&&x.flk).map(x=>x.flk.set));
  w.innerHTML=`<div class="aconf-box"><b>Import Flickr albums</b><p>Each album becomes a section. New photos and videos in it come in by themselves later.</p>
  <label class="flk-row flk-all"><input type="checkbox" data-flkall><span>All albums</span><i>${L.filter(a=>!a.noall).length}</i></label>
  <div class="flk-rows">${L.map(a=>{const on=linked.has(a.id);return `<label class="flk-row${on?" on":""}"><input type="checkbox" data-flkset="${a.id}"${a.noall?" data-noall":""}${on?" checked disabled":""}><span>${esc(a.title&&a.title._content||"Untitled")}</span><i>${on?"Already a section":a.n!=null?a.n:((+a.photos||0)+(+a.videos||0))}</i></label>`}).join("")}</div>
  <p class="flk-err" hidden></p>${attrBox()}
  <div class="aconf-b aconf-col"><button type="button" class="aconf-ok" data-v="go" disabled>Import</button><button type="button" data-v="acct">Use a different Flickr account</button><button type="button" class="aconf-no" data-v="">Cancel</button></div></div>`;
  document.body.appendChild(w);const fin=v=>{w.remove();done(v)},box=()=>[...w.querySelectorAll("[data-flkset]:not(:disabled)")],ok=w.querySelector(".aconf-ok");
  const sync=()=>{const B=box(),A=B.filter(c=>!c.hasAttribute("data-noall")),n=B.filter(c=>c.checked).length,na=A.filter(c=>c.checked).length;ok.disabled=!n;ok.textContent=n?"Import "+n+" "+noun+(n>1?"s":""):"Import";const all=w.querySelector("[data-flkall]");all.checked=!!A.length&&na===A.length;all.indeterminate=na>0&&na<A.length};
  w.addEventListener("change",e=>{if(e.target.matches("[data-flkall]"))box().filter(c=>!c.hasAttribute("data-noall")).forEach(c=>c.checked=e.target.checked);sync()});sync();
  w.addEventListener("click",e=>{e.stopPropagation();const b=e.target.closest("button[data-v]");if(b){if(b.disabled)return;if(b.dataset.v==="go"){const r=attrRead(w);if(r.err){const er=w.querySelector(".flk-err");er.hidden=false;er.textContent=r.err;return}fin(Object.assign(box().filter(c=>c.checked).map(c=>c.dataset.flkset),r))}else fin(b.dataset.v||null)}else if(e.target===w)fin(null)})})}
async function flkImport(t){let uid=flkFree()?((data.prefs||{}).flkUser||{}).id||"":await flkAccount(false);if(uid==null)return;let L,v;
  if(flkFree()){const r=await flkLinksForm(t,null,uid);if(!r)return;if(r==="acct"){if(await flkAccount(true))flkImport(t);return}L=r.L;v=Object.assign(r.L.map(a=>a.id),{attr:r.attr})}
  else{for(;;){try{const j=await flkCall("flickr.photosets.getList",{user_id:uid,per_page:500});L=(j.photosets&&j.photosets.photoset)||[];break}catch(e){uid=await flkAccount(true,e.message);if(!uid)return}}
  if(!L.length){toast("No public albums on that Flickr account");return}
  v=await flkChoose(L,t);if(!v)return;if(v==="acct"){if(await flkAccount(true))flkImport(t);return}}
  t.secs=t.secs||[];const made=[];
  if(v.attr){const ML=t.mlinks=t.mlinks||[],made=[];for(const id of v){const a=L.find(q=>q.id===id);{const old=ML.find(l=>!l.secTo&&l.flk&&l.flk.set===id&&l.attr.toLowerCase()===v.attr.toLowerCase());if(old){old.flkSeen=[];old.ytSeen=[];made.push(old);continue}}const nm=(a&&a.title&&a.title._content||"Flickr album").slice(0,40);const l={id:uid8(),attr:v.attr,title:nm,flk:{set:id,user:a&&a.nsid||uid,title:nm,free:flkFree()?1:undefined},flkSeen:[]};ML.push(l);made.push(l)}
    save();render();if(!made.length)return;toast("Importing from Flickr\u2026");for(const x of made)await flkSync(t,x,true);toast("Divided into sections by \u201c"+v.attr+"\u201d");return}
  for(const id of v){const a=L.find(q=>q.id===id);if(!a||t.secs.some(x=>x&&x.flk&&x.flk.set===id))continue;const nm=(a.title&&a.title._content||"Flickr album").slice(0,40);
    const x={id:uid8(),name:nm,flk:{set:id,user:a.nsid||uid,title:nm,free:flkFree()?1:undefined},flkSeen:[]};t.secs.push(x);made.push(x)}
  save();render();toast("Importing "+made.length+" album"+(made.length>1?"s":"")+" from Flickr…");for(const x of made)await flkSync(t,x,true);toast("Imported "+made.length+" album"+(made.length>1?"s":"")+" from Flickr")}
function uid8(){return Math.random().toString(36).slice(2,10)}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-flkimp]");if(!b)return;e.preventDefault();e.stopPropagation();const t=findTaskAny(b.dataset.flkimp);if(!t)return;aotChoose({title:"Import into Media",text:"Each album or playlist becomes its own section.",opts:[["flk","Flickr albums"],["yt","YouTube playlists"],["mus","Spotify or SoundCloud links"]]}).then(v=>{if(v==="flk")flkImport(t);else if(v==="yt")ytlImport(t);else if(v==="mus")musImport(t,null)})},true);

/* v1611: divide imported albums/playlists into sections by an attribute written in each item's description (e.g. "Setting: Dungeon"), instead of one section per album. Such imports are kept as links on the task (t.mlinks) and keep syncing. */
function attrVal(desc,attr){const s=String(desc||"").replace(/<br\s*\/?>/gi,"\n").replace(/<\/(p|div|li)>/gi,"\n").replace(/<[^>]+>/g," ").replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#0?39;/g,"'").replace(/&nbsp;/g," ");
  const re=new RegExp("(?:^|[^A-Za-z0-9])"+attr.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?![A-Za-z0-9])[ \\t]*[:=\u2013\u2014-]?[ \\t]*([^\\n|;\u2022]+)","i"),m=s.match(re);return m?m[1].trim().replace(/[.,]+$/,"").slice(0,40):""}
function secPlace(t,x,desc){if(!x.attr)return x.id;if(x.secTo){const v=attrVal(desc,x.attr);return v&&v.toLowerCase()===String(x.val||"").toLowerCase()&&(t.secs||[]).some(q=>q.id===x.secTo)?x.secTo:null}const v=attrVal(desc,x.attr)||x.title||"Other";t.secs=t.secs||[];let s=t.secs.find(q=>q&&!q.flk&&!q.ytl&&String(q.name||"").toLowerCase()===v.toLowerCase());if(!s){s={id:uid8(),name:v,byAttr:x.attr};t.secs.push(s)}return s.id}
document.addEventListener("click",async e=>{const b=e.target.closest&&e.target.closest("[data-secattr]");if(!b)return;e.preventDefault();e.stopPropagation();try{fmClose()}catch(_){}
  const [tid,sid]=b.dataset.secattr.split(":"),t=findTaskAny(tid),x=t&&(t.secs||[]).find(q=>q.id===sid);if(!x)return;const L=(t.mlinks||[]).filter(l=>!l.secTo&&x.byAttr&&l.attr.toLowerCase()===x.byAttr.toLowerCase());
  if(b.dataset.attrdo==="off"){t.mlinks=(t.mlinks||[]).filter(l=>!(!l.secTo&&x.byAttr&&l.attr.toLowerCase()===x.byAttr.toLowerCase()));save();render();toast("Stopped syncing \u00b7 the sections and media stay");return}
  toast("Syncing\u2026");for(const l of L){if(l.flk)await flkSync(t,l,true);else if(l.ytl&&typeof ytlSync==="function")await ytlSync(t,l,true)}toast("Up to date")},true);

/* v1612: free Flickr accounts (no API key — Flickr gives keys to Pro only): albums come from Flickr's public album feed (newest 20 photos; new ones keep coming) */
function flkFree(){return !(data.prefs||{}).flkKey}
function flkFeed(set,nsid){return flkJsonp("https://www.flickr.com/services/feeds/photoset.gne?"+new URLSearchParams({set,nsid,lang:"en-us",format:"json",nojsoncallback:1}))}
function flkDesc(h){/* the feed's description starts with "<p>name posted a photo:</p><p><a><img></a></p>"; keep only what the owner wrote */return String(h||"").replace(/^\s*<p>.*?posted a (photo|video):<\/p>\s*<p>.*?<\/p>/is,"")}
function flkLinksForm(t,x,nsid){return new Promise(done=>{const w=document.createElement("div");w.className="attv aconf flk";w.setAttribute("role","dialog");w.setAttribute("aria-modal","true");
  w.innerHTML=`<div class="aconf-box"><b>${x?"Import into “"+esc(x.name)+"”":"Import Flickr albums"}</b><p>Paste ${x?"a Flickr album link":"Flickr album links, one per line"} (open the album and copy the address). New photos in it come in by themselves later.</p><p class="flk-err" hidden></p>
  <label class="flk-f"><span>Album link${x?"":"s"}</span><textarea data-flkl rows="${x?2:4}" placeholder="https://www.flickr.com/photos/you/albums/72177…" autocapitalize="off" spellcheck="false"></textarea></label>
  ${x?"":attrBox()}
  <div class="aconf-b aconf-col"><button type="button" class="aconf-ok" data-v="go">Import</button><button type="button" data-v="acct">Use a Flickr API key (Pro)</button><button type="button" class="aconf-no" data-v="">Cancel</button></div></div>`;
  document.body.appendChild(w);const ta=w.querySelector("textarea"),er=w.querySelector(".flk-err");setTimeout(()=>ta.focus(),50);w.addEventListener("input",()=>{er.hidden=true});const bad=m=>{er.hidden=false;er.textContent=m};
  w.addEventListener("click",async e=>{e.stopPropagation();const b=e.target.closest("button[data-v]");if(!b){if(e.target===w){w.remove();done(null)}return}if(b.dataset.v!=="go"){w.remove();done(b.dataset.v||null);return}
    const ar=attrRead(w);if(ar.err){bad(ar.err);return}const raw=ta.value,seenI=new Set(),ids=[];(raw.match(/\S+/g)||[]).forEach(u=>{const m=u.match(/(?:albums|sets)\/(\d{6,})/);if(!m||seenI.has(m[1]))return;seenI.add(m[1]);const o=u.match(/(\d+@N\d+)/);ids.push({id:m[1],nsid:o?o[1]:""})});
    const own=(raw.match(/(\d+@N\d+)/)||[])[1]||"";
    if(!ids.length){bad(/\/gp\//.test(raw)?"That's a share link. Open it, then copy the address from the address bar (it has /albums/ in it) and paste that.":"Paste a link to a Flickr album (it has /albums/ in it).");return}if(x)ids.length=1;
    ids.forEach(q=>{q.nsid=q.nsid||own||nsid});if(ids.some(q=>!q.nsid)){bad("Paste the album's full link, the one that looks like flickr.com/photos/12345678@N00/albums/\u2026");return}
    b.disabled=true;b.textContent="Opening…";const L=[];for(const q of ids){try{const j=await flkFeed(q.id,q.nsid);if(!j||!j.items)throw 0;L.push({id:q.id,nsid:q.nsid,title:{_content:String(j.title||"Flickr album").replace(/^Content from\s*/i,"")}})}catch(_){}}
    if(!L.length){b.disabled=false;b.textContent="Import";bad("Couldn't open "+(ids.length>1?"those albums":"that album")+". Check it's public.");return}
    {const P=data.prefs||{};if(!(P.flkUser&&P.flkUser.id)){data.prefs=Object.assign({},P,{flkUser:{id:L[0].nsid,in:L[0].nsid}});save()}}
    w.remove();done(Object.assign({L},ar))})})}

/* v1613: Attribute + Value. Only items whose description says "<Attribute>: <Value>" come in, into one section (the section you imported from, or one named after the Value). */
function attrBox(){return `<label class="flk-f flk-attr"><span>Divide sections by attribute</span><input data-flkattr placeholder="e.g. Location" autocomplete="off" autocapitalize="off" spellcheck="false"></label>`}
function attrRead(w){const A=String((w.querySelector("[data-flkattr]")||{}).value||"").trim();return A?{attr:A}:{}}
function attrSec(t,x,val){if(x)return x;t.secs=t.secs||[];let s=t.secs.find(q=>q&&!q.flk&&!q.ytl&&String(q.name||"").toLowerCase()===val.toLowerCase());if(!s){s={id:uid8(),name:val.slice(0,40)};t.secs.push(s)}return s}
function attrLinks(t,v,sec,mk,key,ids){const ML=t.mlinks=t.mlinks||[],made=[];for(const id of ids||v){if(ML.some(l=>key(l)===id&&l.secTo===sec.id&&l.attr.toLowerCase()===v.attr.toLowerCase()&&String(l.val).toLowerCase()===v.val.toLowerCase()))continue;const l=Object.assign({id:uid8(),attr:v.attr,val:v.val,secTo:sec.id},mk(id));ML.push(l);made.push(l)}return made}

/* v1616: after dividing, the old one-album section stops syncing that album, and goes away if it's now empty */
function divTidy(t,isAlbumSec){const gone=new Set();(t.secs||[]).forEach(q=>{if(q&&isAlbumSec(q)){delete q.flk;delete q.flkSeen;delete q.ytl;delete q.ytSeen;if(!(t.att||[]).some(a=>a.sec===q.id))gone.add(q.id)}});if(gone.size)t.secs=t.secs.filter(q=>!q||!gone.has(q.id))}
function divAsk(name){return new Promise(done=>{const w=document.createElement("div");w.className="attv aconf flk";w.setAttribute("role","dialog");w.setAttribute("aria-modal","true");
  w.innerHTML=`<div class="aconf-box"><b>${esc(name)}</b>${attrBox()}<div class="aconf-b aconf-col"><button type="button" class="aconf-ok" data-v="go">Divide</button><button type="button" class="aconf-no" data-v="">Cancel</button></div></div>`;
  document.body.appendChild(w);const i=w.querySelector("input");setTimeout(()=>i.focus(),50);const fin=v=>{w.remove();done(v)};
  w.addEventListener("click",e=>{e.stopPropagation();const b=e.target.closest("button[data-v]");if(b)fin(b.dataset.v?i.value.trim()||null:null);else if(e.target===w)fin(null)});
  w.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();fin(i.value.trim()||null)}})})}
async function divSection(t,x,kind){const attr=await divAsk(x.name);if(!attr)return;const ML=t.mlinks=t.mlinks||[];let l;
  if(kind==="flk"){l={id:uid8(),attr,title:x.flk.title,flk:Object.assign({},x.flk),flkSeen:[]};ML.push(l);toast("Dividing by “"+attr+"”…");await flkSync(t,l,true)}
  else{l={id:uid8(),attr,title:x.ytl.title,ytl:Object.assign({},x.ytl),ytSeen:[]};ML.push(l);toast("Dividing by “"+attr+"”…");await ytlSync(t,l,true)}
  save();render()}
