/* ---------- saved themes: wallpaper + colors for main, every category and every passion ---------- */
const TS_P=["wallpaper","look","wallBlur","animWall"],TS_C=["wall","look","wallBlur"],TS_S=["wall","look"];
const tsPick=(o,ks)=>{const r={};ks.forEach(k=>{if(o&&o[k]!==undefined)r[k]=JSON.parse(JSON.stringify(o[k]))});return r};
function themeSnap(){return {profile:tsPick(data.profile||{},TS_P),cats:Object.fromEntries((data.categories||[]).map(c=>[c.id,tsPick(c,TS_C)])),pass:Object.fromEntries(data.passions.map(p=>[p.id,tsPick(p,TS_S)]))}}
const tsNorm=v=>v&&typeof v==="object"&&!Array.isArray(v)?Object.keys(v).sort().map(k=>[k,tsNorm(v[k])]):v;
const tsKey=s=>{const live=(o,ids)=>Object.entries(o||{}).filter(([id,v])=>ids.has(id)&&Object.keys(v).length).sort((a,b)=>a[0]<b[0]?-1:1).map(([id,v])=>[id,tsNorm(v)]);return JSON.stringify([tsNorm(s.profile||{}),live(s.cats,new Set((data.categories||[]).map(c=>c.id))),live(s.pass,new Set(data.passions.map(p=>p.id)))])};
function themeApply(s){const set=(o,v,ks)=>ks.forEach(k=>{if(v[k]===undefined)delete o[k];else o[k]=JSON.parse(JSON.stringify(v[k]))});data.profile=Object.assign({},data.profile);set(data.profile,s.profile||{},TS_P);
  (data.categories||[]).forEach(c=>{const v=(s.cats||{})[c.id];if(v)set(c,v,TS_C)});data.passions.forEach(p=>{const v=(s.pass||{})[p.id];if(v)set(p,v,TS_S)})}
const themeSets=()=>(demoOn()?[]:data.themeSets)||[];
let tsDelArm=null;
/* saved themes as tabs: your themes / save current / import-export (was: all stacked) */
let tsTab="mine";try{tsTab=localStorage.getItem("aot-tstab")||"mine"}catch(_){}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-tstab]");if(!b)return;e.preventDefault();tsTab=b.dataset.tstab;try{localStorage.setItem("aot-tstab",tsTab)}catch(_){}const v=document.getElementById("view"),st=v&&v.scrollTop;render();if(v)v.scrollTop=st},true);
function themePanel(){const sets=themeSets(),cur=tsKey(themeSnap());
  const card=t=>{const w=allWalls().find(x=>x.id===(t.snap.profile||{}).wallpaper)||WALLS[0],lk=LOOKS.find(l=>l.id===((t.snap.profile||{}).look||{}).color),on=tsKey(t.snap)===cur,n=Object.values(t.snap.cats||{}).filter(v=>Object.keys(v).length).length+Object.values(t.snap.pass||{}).filter(v=>Object.keys(v).length).length;
    return `<div class="wcell"><button class="wcard" role="radio" aria-checked="${on}" data-tsload="${t.id}" title="Load this theme"><span class="wimg" style="background-image:url('${thumbOf(w)}')">${lk?`<i class="ts-dot" style="background:hsl(${lk.h} ${Math.round(Math.max(.3,lk.s)*100)}% ${lk.l?22:52}%)"></i>`:""}${n?`<i class="ts-n">+${n}</i>`:""}</span><span class="wname">${esc(t.name)}</span></button><button class="wdel${tsDelArm===t.id?" arm":""}" data-tsdel="${t.id}" aria-label="Delete ${esc(t.name)}" title="Delete">${tsDelArm===t.id?"Sure?":"×"}</button></div>`};
  return `<div class="panel tsp" style="margin-top:18px"><div class="ph"><span>Saved themes</span><i>Main, categories and passions together</i></div>
    <div class="wtabs" role="tablist" aria-label="Saved themes">${[["mine","Your themes"],["save","Save current"],["io","Import / export"]].map(([k,l])=>`<button type="button" role="tab" class="wtab" data-tstab="${k}" aria-selected="${tsTab===k}">${l}</button>`).join("")}</div>
    ${tsTab==="save"?`<div class="ts-save"><input id="tsName" maxlength="28" autocomplete="off" enterkeyhint="done" placeholder="Name this look" aria-label="Theme name"><button class="btn" data-tssave>Save current theme</button></div>`:""}
    ${tsTab!=="mine"?"":sets.length?`<div class="wgrid" role="radiogroup" aria-label="Saved themes">${sets.map(card).join("")}</div>`:`<p class="note" style="margin:0">Nothing saved yet. Set up your wallpapers and colors the way you like them, then save. You can try something new and tap a saved theme to bring the old one back.</p>`}
    ${tsTab!=="io"?"":`<div class="ts-io"><button class="btn ghost" data-tsexport ${sets.length?"":"disabled"}>Export as a file</button><label class="btn ghost ts-imp">Import a file<input type="file" accept=".json,application/json" data-tsimport></label></div>`}</div>`}
function tsDownload(name,text){const f=new File([text],name,{type:"application/json"});
  if(typeof touchUI==="function"&&touchUI()&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:name}).catch(()=>{});return}
  const u=URL.createObjectURL(f),a=document.createElement("a");a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-tssave],[data-tsload],[data-tsdel],[data-tsexport]");if(!b)return;const ds=b.dataset;if(ds.tsdel==null&&tsDelArm){tsDelArm=null}
  if(ds.tssave!=null){const i=$("#tsName"),sets=data.themeSets=(data.themeSets||[]).filter(t=>!t.auto||true),nm=((i&&i.value)||"").trim()||"Theme "+(sets.filter(t=>!t.auto).length+1);const ex=sets.find(t=>t.name.toLowerCase()===nm.toLowerCase());
    if(ex){ex.snap=themeSnap();ex.at=Date.now();delete ex.auto;toast(nm+" updated")}else{if(sets.length>=24){toast("You can keep up to 24. Delete one first");return}sets.push({id:"t"+uid(),name:nm,at:Date.now(),snap:themeSnap()});toast(nm+" saved")}render();save();return}
  if(ds.tsload){const t=(data.themeSets||[]).find(x=>x.id===ds.tsload);if(!t)return;const now=themeSnap(),k=tsKey(now);if(tsKey(t.snap)===k){toast(t.name+" is already on");return}
    if(!(data.themeSets||[]).some(x=>tsKey(x.snap)===k)){data.themeSets=data.themeSets.filter(x=>!x.auto);data.themeSets.push({id:"t"+uid(),name:"Before "+t.name.slice(0,18),at:Date.now(),snap:now,auto:true})}
    themeApply(t.snap);wallShown=null;render();save();toast(t.name+" loaded");return}
  if(ds.tsdel){if(tsDelArm!==ds.tsdel){tsDelArm=ds.tsdel;render();return}tsDelArm=null;data.themeSets=(data.themeSets||[]).filter(x=>x.id!==ds.tsdel);render();save();toast("Theme deleted");return}
  if(ds.tsexport!=null){const sets=data.themeSets||[];if(!sets.length)return;const used=new Set();sets.forEach(t=>{[(t.snap.profile||{}).wallpaper,...Object.values(t.snap.cats||{}).map(v=>v.wall),...Object.values(t.snap.pass||{}).map(v=>v.wall)].forEach(id=>id&&used.add(id))});
    const names={};(data.categories||[]).forEach(c=>names[c.id]=c.name);data.passions.forEach(p=>names[p.id]=p.name);
    tsDownload("assontrack-themes-"+today()+".json",JSON.stringify({app:"AssOnTrack",type:"themes",version:1,exported:new Date().toISOString(),names,themes:sets,walls:(data.customWalls||[]).filter(w=>used.has(w.id))},null,1));toast("Themes exported")}});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.id==="tsName"){e.preventDefault();const b=$("[data-tssave]");b&&b.click()}});
document.addEventListener("change",async e=>{const inp=e.target;if(!inp.dataset||inp.dataset.tsimport===undefined)return;const f=inp.files&&inp.files[0];inp.value="";if(!f)return;
  try{if(f.size>30*1024*1024)throw 0;const j=JSON.parse(await f.text());if(!j||j.type!=="themes"||!Array.isArray(j.themes))throw 0;data.themeSets=data.themeSets||[];const have=new Set(data.themeSets.map(t=>tsKey(t.snap)+"|"+t.name));let n=0,skipW=0;
    (j.walls||[]).forEach(w=>{if(!w||!w.id||typeof w.src!=="string"||!/^data:image\//.test(w.src))return;data.customWalls=data.customWalls||[];if(data.customWalls.some(x=>x.id===w.id))return;if(data.customWalls.length>=6){skipW++;return}data.customWalls.push({id:String(w.id),name:String(w.name||"My wallpaper").slice(0,40),src:w.src,thumb:typeof w.thumb==="string"&&/^data:image\//.test(w.thumb)?w.thumb:w.src})});
    j.themes.forEach(t=>{if(!t||!t.snap||typeof t.snap!=="object"||data.themeSets.length>=24)return;const snap={profile:tsPick(t.snap.profile||{},TS_P),cats:{},pass:{}};Object.entries(t.snap.cats||{}).forEach(([id,v])=>snap.cats[id]=tsPick(v,TS_C));Object.entries(t.snap.pass||{}).forEach(([id,v])=>snap.pass[id]=tsPick(v,TS_S));
      const nm=String(t.name||"Imported theme").slice(0,28);if(have.has(tsKey(snap)+"|"+nm))return;data.themeSets.push({id:"t"+uid(),name:nm,at:Date.now(),snap});n++});
    render();save();toast(n?`${n} theme${n===1?"":"s"} imported${skipW?" · some wallpapers skipped, you already have 6":""}`:"Those themes are already here")}catch(_){toast("That file isn't an AssOnTrack themes file")}});

