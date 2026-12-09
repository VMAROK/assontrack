/* v1608: YouTube playlists → media sections, like Flickr albums. Pick some or all of a channel's playlists (plus its uploads); each becomes a linked section of YouTube videos. Section ⋮ can import / sync / change / unlink. */
var YTL_IC=`<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="3.5"/><path d="M10 9.2v5.6l4.8-2.8z" fill="currentColor"/></svg>`;
function ytlMenu(t,x){const k=t.id+":"+x.id;return x.ytl?`<button type="button" role="menuitem" data-secytl="${k}" data-ytldo="divide">${YTL_IC}<span>Divide sections by attribute</span></button><button type="button" role="menuitem" data-secytl="${k}" data-ytldo="sync">${YTL_IC}<span>Sync from YouTube</span></button><button type="button" role="menuitem" data-secytl="${k}" data-ytldo="pick">${YTL_IC}<span>Change YouTube playlist</span></button><button type="button" role="menuitem" data-secytl="${k}" data-ytldo="off">${YTL_IC}<span>Unlink YouTube</span></button>`:`<button type="button" role="menuitem" data-secytl="${k}" data-ytldo="pick">${YTL_IC}<span>Import from YouTube</span></button>`}
async function ytlCall(path,q){const u="https://www.googleapis.com/youtube/v3/"+path+"?"+new URLSearchParams(Object.assign({key:(data.prefs||{}).ytKey||""},q));let j;
  try{const r=await fetch(u);j=await r.json()}catch(_){throw new Error("Couldn't reach YouTube")}
  if(j.error){const m=j.error.message||"";throw new Error(/key/i.test(m)||j.error.code===400||j.error.code===403?"That YouTube key isn't working (turn on “YouTube Data API v3” for it)":m||"YouTube didn't answer")}return j}
function ytlForm(err){return new Promise(done=>{const P=data.prefs||{},w=document.createElement("div");w.className="attv aconf flk";w.setAttribute("role","dialog");w.setAttribute("aria-modal","true");
  w.innerHTML=`<div class="aconf-box"><b>Connect YouTube</b><p>Your channel link or @handle, and a YouTube API key. Public and unlisted playlists.</p>${err?`<p class="flk-err">${esc(err)}</p>`:""}
  <label class="flk-f"><span>Channel link or @handle</span><input data-ytu value="${esc((P.ytCh||{}).in||"")}" placeholder="@yourchannel" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
  <label class="flk-f"><span>YouTube API key</span><input data-ytk value="${esc(P.ytKey||"")}" placeholder="AIza…" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
  <a class="flk-help" href="https://console.cloud.google.com/apis/library/youtube.googleapis.com" target="_blank" rel="noopener">Get a free key: turn on YouTube Data API v3, then Credentials → Create API key</a>
  <div class="aconf-b aconf-col"><button type="button" class="aconf-ok" data-v="go">Show my playlists</button><button type="button" class="aconf-no" data-v="">Cancel</button></div></div>`;
  document.body.appendChild(w);const fin=v=>{w.remove();done(v)};setTimeout(()=>{const i=w.querySelector(P.ytCh?"[data-ytk]":"[data-ytu]");i&&i.focus()},50);
  w.addEventListener("click",e=>{e.stopPropagation();const b=e.target.closest("[data-v]");if(b)fin(b.dataset.v?{user:w.querySelector("[data-ytu]").value.trim(),key:w.querySelector("[data-ytk]").value.trim()}:null);else if(e.target===w)fin(null)});
  w.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();w.querySelector(".aconf-ok").click()}})})}
async function ytlChannel(inp){const s=inp.trim();let m=s.match(/(UC[\w-]{22})/);const one=async q=>{const j=await ytlCall("channels",Object.assign({part:"id,contentDetails"},q));return j.items&&j.items[0]};let c;
  if(m)c=await one({id:m[1]});
  if(!c){m=s.match(/@([\w.\-]+)/);if(m)c=await one({forHandle:"@"+m[1]})}
  if(!c){m=s.match(/\/(?:user|c)\/([\w.\-]+)/);const n=m?m[1]:/^[\w.\-]+$/.test(s)?s:null;if(n){c=await one({forUsername:n});if(!c)c=await one({forHandle:"@"+n})}}
  if(!c)throw new Error("Couldn't find that YouTube channel.");return {id:c.id,up:c.contentDetails&&c.contentDetails.relatedPlaylists&&c.contentDetails.relatedPlaylists.uploads}}
async function ytlAccount(force,err){const P=data.prefs||{};if(!force&&P.ytKey&&P.ytCh&&P.ytCh.id)return P.ytCh;
  for(;;){const f=await ytlForm(err);if(!f)return null;if(!f.user||!f.key){err="Fill in both boxes.";continue}
    data.prefs=Object.assign({},data.prefs,{ytKey:f.key});try{const c=await ytlChannel(f.user);const ch={id:c.id,up:c.up,in:f.user};data.prefs=Object.assign({},data.prefs,{ytCh:ch});save();return ch}catch(e){err=e.message}}}
async function ytlLists(){let ch=await ytlAccount(false);if(!ch)return null;
  for(;;){try{const L=[];let pt="";do{const j=await ytlCall("playlists",{part:"snippet,contentDetails",channelId:ch.id,maxResults:50,pageToken:pt});(j.items||[]).forEach(p=>L.push({id:p.id,title:{_content:p.snippet&&p.snippet.title||"Playlist"},videos:p.contentDetails&&p.contentDetails.itemCount||0}));pt=j.nextPageToken||""}while(pt);
      if(ch.up)L.unshift({id:ch.up,title:{_content:"All uploads"},videos:"",n:"Every video",noall:1});return L}catch(e){ch=await ytlAccount(true,e.message);if(!ch)return null}}}
/* reuse the Flickr album picker (same look), but for playlists */
async function ytlChooseIn(L,t){const fake={secs:(t.secs||[]).map(x=>x&&x.ytl?{flk:{set:x.ytl.pl}}:{})};const pr=flkChoose(L,fake,"playlist");const w=[...document.querySelectorAll(".attv.aconf.flk")].pop();
  if(w){w.querySelector("b").textContent="Import YouTube playlists";w.querySelector("p").textContent="Each playlist becomes a section of its videos. New videos in it come in by themselves later.";w.querySelector(".flk-all span").textContent="All playlists";const a=w.querySelector('[data-v="acct"]');if(a)a.textContent="Use a different YouTube channel"}return pr}
async function ytlImport(t){const L=await ytlLists();if(!L)return;if(!L.length){toast("No public playlists on that channel");return}
  const v=await ytlChooseIn(L,t);if(!v)return;if(v==="acct"){if(await ytlAccount(true))ytlImport(t);return}
  t.secs=t.secs||[];const made=[];
  if(v.attr){const ML=t.mlinks=t.mlinks||[],made=[];for(const id of v){const a=L.find(q=>q.id===id);{const old=ML.find(l=>!l.secTo&&l.ytl&&l.ytl.pl===id&&l.attr.toLowerCase()===v.attr.toLowerCase());if(old){old.flkSeen=[];old.ytSeen=[];made.push(old);continue}}const nm=(a&&a.title._content||"YouTube playlist").slice(0,40);const l={id:uid8(),attr:v.attr,title:nm,ytl:{pl:id,title:nm},ytSeen:[]};ML.push(l);made.push(l)}
    save();render();if(!made.length)return;toast("Importing from YouTube\u2026");for(const x of made)await ytlSync(t,x,true);toast("Divided into sections by \u201c"+v.attr+"\u201d");return}
  for(const id of v){const a=L.find(q=>q.id===id);if(!a||t.secs.some(x=>x&&x.ytl&&x.ytl.pl===id))continue;const nm=(a.title._content||"YouTube playlist").slice(0,40);const x={id:uid8(),name:nm,ytl:{pl:id,title:nm},ytSeen:[]};t.secs.push(x);made.push(x)}
  save();render();if(!made.length)return;toast("Importing "+made.length+" playlist"+(made.length>1?"s":"")+" from YouTube…");for(const x of made)await ytlSync(t,x,true);toast("Imported "+made.length+" playlist"+(made.length>1?"s":"")+" from YouTube")}
async function ytlPick(t,x){const L=await ytlLists();if(!L)return;if(!L.length){toast("No public playlists on that channel");return}
  const pr=aotChoose({title:"Import into “"+x.name+"”",text:"Pick a YouTube playlist. New videos in it come in by themselves later.",opts:L.map(a=>[a.id,a.title._content+(a.videos!==""?" · "+a.videos:"")]).concat([["__acct","Use a different YouTube channel"]])});
  const dl=[...document.querySelectorAll(".attv.aconf")].pop();if(dl)dl.classList.add("flk","flk-list");const v=await pr;if(!v)return;
  if(v==="__acct"){if(await ytlAccount(true))ytlPick(t,x);return}
  const a=L.find(q=>q.id===v);x.ytl={pl:v,title:a?a.title._content:"YouTube playlist"};x.ytSeen=[];save();ytlSync(t,x,false)}
const ytlBusy=new Set();
async function ytlSync(t,x,quiet){if(!x.ytl||ytlBusy.has(x.id))return;ytlBusy.add(x.id);if(!quiet)toast("Importing from YouTube…");
  try{const seen=new Set(x.ytSeen||[]),have=new Set((t.att||[]).filter(a=>a.kind==="yt"&&(x.attr?a.ytl:a.sec===x.id)).map(a=>ytId(a.url))),add=[];let pt="",moved=0;const byY=new Map((t.att||[]).filter(a=>a.kind==="yt"&&a.ytl).map(a=>[ytId(a.url),a]));
    do{const j=await ytlCall("playlistItems",{part:"snippet,contentDetails",playlistId:x.ytl.pl,maxResults:50,pageToken:pt});pt=j.nextPageToken||"";
      for(const it of j.items||[]){const v=it.contentDetails&&it.contentDetails.videoId||(it.snippet&&it.snippet.resourceId&&it.snippet.resourceId.videoId),ti=it.snippet&&it.snippet.title||"";if(!v||seen.has(v))continue;if(have.has(v)){if(x.attr){seen.add(v);const a=byY.get(v),s2=secPlace(t,x,it.snippet&&it.snippet.description);if(a&&s2&&a.sec!==s2){a.sec=s2;moved++}}continue}const sc=secPlace(t,x,it.snippet&&it.snippet.description);if(!sc)continue;seen.add(v);
        if(/^(Private|Deleted) video$/.test(ti))continue;
        add.push({id:uid(),kind:"yt",url:"https://youtu.be/"+v,name:ti,sec:sc,at:Date.now(),made:Date.parse(it.contentDetails&&it.contentDetails.videoPublishedAt||it.snippet&&it.snippet.publishedAt||"")||Date.now(),ytl:1})}}while(pt);
    x.ytSeen=[...seen];t.att=(t.att||[]).concat(add);if(x.attr)divTidy(t,q=>q.ytl&&q.ytl.pl===x.ytl.pl);save();if(add.length||moved||!quiet)render();/* background checks that find nothing new don't redraw */if(x.attr&&(add.length||moved))toast("Divided by “"+x.attr+"” · "+(add.length+moved)+" sorted");else if(!quiet||add.length)toast(add.length?"Added "+add.length+" from “"+x.ytl.title+"”":"“"+x.ytl.title+"” is up to date")}
  catch(e){if(!quiet)toast(e.message||"Couldn't reach YouTube")}finally{ytlBusy.delete(x.id)}}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-ytimp],[data-secytl]");if(!b)return;e.preventDefault();e.stopPropagation();try{fmClose()}catch(_){}
  if(b.dataset.ytimp){const t=findTaskAny(b.dataset.ytimp);if(t)ytlImport(t);return}
  const [tid,sid]=b.dataset.secytl.split(":"),t=findTaskAny(tid),x=t&&(t.secs||[]).find(q=>q.id===sid);if(!x)return;const d=b.dataset.ytldo;
  if(d==="divide")divSection(t,x,"ytl");else if(d==="sync")ytlSync(t,x,false);else if(d==="off"){delete x.ytl;delete x.ytSeen;save();render();toast("Unlinked from YouTube · the videos stay")}else ytlPick(t,x)},true);
const ytlDone=new Set();
setInterval(()=>{if(!navigator.onLine||!(data.prefs||{}).ytKey)return;document.querySelectorAll(".att-strip [data-secadd]").forEach(el=>{const t=findTaskAny(el.dataset.secadd);if(!t)return;(t.secs||[]).concat(t.mlinks||[]).forEach(x=>{if(x&&x.ytl&&!ytlDone.has(x.id)){ytlDone.add(x.id);ytlSync(t,x,true)}})})},4000);
