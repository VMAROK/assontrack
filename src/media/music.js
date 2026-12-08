/* v1609: music albums/playlists from Spotify or SoundCloud. Paste a link (no account needed): the album becomes an item with its cover, and plays in Spotify's/SoundCloud's own player (tracklist inside). Pasted from Media's Import button each album becomes its own section; from a section's ⋮ it goes into that section. */
var MUS_IC=`<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>`;
function musEmbed(a){if(a.embed)return a.embed;const u=a.url||"";if(a.src==="spotify"){const m=u.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(album|playlist|track|artist|episode|show)\/([A-Za-z0-9]+)/);return m?"https://open.spotify.com/embed/"+m[1]+"/"+m[2]:""}
  return "https://w.soundcloud.com/player/?url="+encodeURIComponent(u)+"&visual=true&show_comments=false&hide_related=true"}
function musFrame(a,auto){let s=musEmbed(a);if(auto&&a.src==="soundcloud")s+=(s.includes("?")?"&":"?")+"auto_play=true";
  return `<div class="mus-frame mus-${a.src}"><iframe src="${esc(s)}" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" title="${esc(a.name||"Album")}" loading="lazy"></iframe></div>`}
function musThumb(a){return `${a.cover?`<img src="${esc(a.cover)}" alt="${esc(a.name||"Album")}" loading="lazy">`:`<span class="mus-nocov">${MUS_IC}</span>`}<i class="att-vk mus-vk" aria-hidden="true">${MUS_IC.replace(/15/g,"12")}</i>`}
function musMenu(t,x){return `<button type="button" role="menuitem" data-secmus="${t.id}:${x.id}">${MUS_IC}<span>Add Spotify / SoundCloud link</span></button>`}
const musSrc=u=>/spotify\.(com|link)|spoti\.fi/i.test(u)?"spotify":/soundcloud\.com|snd\.sc/i.test(u)?"soundcloud":null;
async function musLookup(u){const src=musSrc(u);if(!src)return null;const it={src,url:u};
  try{const o=src==="spotify"?"https://open.spotify.com/oembed?url="+encodeURIComponent(u):"https://soundcloud.com/oembed?format=json&url="+encodeURIComponent(u);const r=await fetch(o);if(r.ok){const j=await r.json();
    if(j.title)it.name=String(j.title).replace(/\s+by\s+.*$/i,m=>src==="soundcloud"?"":m).slice(0,80)||j.title;if(j.thumbnail_url)it.cover=j.thumbnail_url;const m=String(j.html||j.iframe_url||"").match(/src="([^"]+)"/);if(m)it.embed=m[1].replace(/&amp;/g,"&");else if(j.iframe_url)it.embed=j.iframe_url}}catch(_){}
  if(!it.embed&&!musEmbed(it))return null;if(!it.name)it.name=src==="spotify"?"Spotify album":"SoundCloud";return it}
function musForm(x){return new Promise(done=>{const w=document.createElement("div");w.className="attv aconf flk";w.setAttribute("role","dialog");w.setAttribute("aria-modal","true");
  w.innerHTML=`<div class="aconf-box"><b>${x?"Add to “"+esc(x.name)+"”":"Add music"}</b><p>Paste Spotify or SoundCloud album / playlist links, one per line.${x?"":" Each album becomes its own section."}</p><p class="flk-err" hidden></p>
  <label class="flk-f"><span>Links</span><textarea data-musin rows="4" placeholder="https://open.spotify.com/album/…\nhttps://soundcloud.com/artist/sets/…" autocapitalize="off" spellcheck="false"></textarea></label>
  <div class="aconf-b aconf-col"><button type="button" class="aconf-ok" data-v="go">Add</button><button type="button" class="aconf-no" data-v="">Cancel</button></div></div>`;
  document.body.appendChild(w);const ta=w.querySelector("textarea"),er=w.querySelector(".flk-err");setTimeout(()=>ta.focus(),50);
  w.addEventListener("click",async e=>{e.stopPropagation();const b=e.target.closest("[data-v]");if(!b){if(e.target===w){w.remove();done(null)}return}if(!b.dataset.v){w.remove();done(null);return}
    const L=(ta.value.match(/https?:\/\/\S+/g)||[]).map(s=>s.replace(/[)\],.]+$/,""));if(!L.length){er.hidden=false;er.textContent="Paste at least one link.";return}
    const bad=L.filter(u=>!musSrc(u));if(bad.length===L.length){er.hidden=false;er.textContent="Those aren't Spotify or SoundCloud links.";return}
    b.disabled=true;b.textContent="Adding…";const out=[];for(const u of L){const it=await musLookup(u);if(it)out.push(it)}
    if(!out.length){b.disabled=false;b.textContent="Add";er.hidden=false;er.textContent="Couldn't open those links.";return}w.remove();done(out)})})}
async function musImport(t,x){const L=await musForm(x);if(!L)return;t.secs=t.secs||[];const att=t.att=t.att||[];let n=0;
  for(const it of L){let sec=x;if(!sec){sec={id:uid8(),name:it.name.slice(0,40)};t.secs.push(sec)}
    if(att.some(a=>a.kind==="aud"&&a.url===it.url&&a.sec===sec.id))continue;att.push(Object.assign({id:uid(),kind:"aud",sec:sec.id,at:Date.now(),made:Date.now()},it));n++}
  save();render();toast(n?"Added "+n+" album"+(n>1?"s":""):"Already here")}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-secmus]");if(!b)return;e.preventDefault();e.stopPropagation();try{fmClose()}catch(_){}
  const [tid,sid]=b.dataset.secmus.split(":"),t=findTaskAny(tid),x=t&&(t.secs||[]).find(q=>q.id===sid);if(x)musImport(t,x)},true);
