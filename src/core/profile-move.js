/* v1815: Move your profile - export a profile file (all of it, or only some tabs) and import it into this or another profile.
   Unlike a backup restore, importing can ADD to what's here (nothing is wiped) and it saves + syncs straight away. */
const PMSECT=[
  ["passions","Passions & projects",["passions","sessions","projects","plans","passX","categories","events"]],
  ["habits","Habits",["habits","habitPrefs"]],
  ["routine","Routine",["routine","routineDone"]],
  ["nutrition","Nutrition",["meals","mealsGone","foods","usuals","water","kgroups"]],
  ["body","Body & workouts",["weights","meas","workouts","gym","machines","wsched","wsubs","wcats","health"]],
  ["budget","Budget & transactions",["budget","budgetMock","budgetMockV","budgetMockOld","txns","expenses","banks","bankIds","saveGoals","tax"]],
  ["reminders","Reminders",["reminders","remCats","remLog"]],
  ["look","Settings & look",["prefs","profile","goals","themeSets","customWalls"]]];
const PMSKIP=new Set(["_rev","_ver","aotH","type","size","lines"]);
let pmWin=null;/* {mode:"out"|"in", on:{sec:true}, file, inc:{sec:{choice,count}}, payload} */
const pmCount=(d,keys)=>keys.reduce((n,k)=>{const v=d&&d[k];if(Array.isArray(v))return n+v.length;if(v&&typeof v==="object"){if(Array.isArray(v.items))return n+v.items.length+(v.cats||[]).length;return n+Object.keys(v).length}return n+(v!=null?1:0)},0);
const pmOther=d=>Object.keys(d||{}).filter(k=>!PMSKIP.has(k)&&!PMSECT.some(s=>s[2].includes(k)));
function pmRender(){let w=document.getElementById("pmWin");if(!pmWin){if(w)w.remove();return}const W=pmWin;
  const secs=PMSECT.concat(pmOther(W.mode==="out"?data:W.payload&&W.payload.data).length?[["other","Everything else",pmOther(W.mode==="out"?data:W.payload.data)]]:[]);
  let body="";
  if(W.mode==="out"){body=`<p class="pm-note">Pick what goes in the file. Tick everything to move your whole profile.</p><div class="pm-list">${secs.map(([k,n,keys])=>{const c=pmCount(data,keys);return `<button type="button" class="pm-row" data-pmsec="${k}" aria-pressed="${!!W.on[k]}"><span class="pm-ck">${W.on[k]?"✓":""}</span><b>${n}</b><small>${c?c+" item"+(c===1?"":"s"):"empty"}</small></button>`}).join("")}</div>`}
  else if(!W.payload){body=`<p class="pm-note">Choose a profile file (.aotprofile) you exported from AssOnTrack - from this account or another one.</p><label class="btn pm-pick">Choose profile file<input type="file" id="pmIn" accept=".aotprofile,.json,application/json" hidden></label>${W.msg?`<p class="pm-note pm-err">${W.msg}</p>`:""}`}
  else{const D=W.payload.data;body=`<p class="pm-note">From <b>${esc(W.file||"profile file")}</b>${W.payload.exported?` · exported ${new Date(W.payload.exported).toLocaleString()}`:""}. For each part choose <b>Add</b> (keeps everything here and adds what's missing), <b>Replace</b> (uses the file's version) or <b>Skip</b>.</p><div class="pm-list">${secs.filter(([k,n,keys])=>keys.some(x=>D[x]!=null)).map(([k,n,keys])=>{const c=pmCount(D,keys),ch=W.inc[k]||"add";return `<div class="pm-row pm-in"><b>${n}</b><small>${c} item${c===1?"":"s"} in file · ${pmCount(data,keys)} here</small><span class="pm-seg">${[["add","Add"],["replace","Replace"],["skip","Skip"]].map(([v,l])=>`<button type="button" data-pmch="${k}" data-v="${v}" aria-pressed="${ch===v}">${l}</button>`).join("")}</span></div>`}).join("")}</div>`}
  const foot=W.mode==="out"?`<span>${Object.values(W.on).filter(Boolean).length} of ${secs.length} parts</span><button type="button" class="btn" data-pmgo${Object.values(W.on).some(Boolean)?"":" disabled"}>Export profile</button>`:W.payload?`<span>Photos & videos aren't in profile files - use Save a backup for those.</span><button type="button" class="btn" data-pmgo>Import</button>`:`<span></span>`;
  const h=`<div class="pm-bg" data-pmx></div><div class="pm" role="dialog" aria-label="${W.mode==="out"?"Export profile":"Import profile"}"><div class="pm-h"><b>${W.mode==="out"?"Export profile":"Import profile"}</b><button type="button" class="pm-x" data-pmx aria-label="Close">✕</button></div><div class="pm-body">${body}</div><div class="pm-f">${foot}</div></div>`;
  if(!w){w=document.createElement("div");w.id="pmWin";document.body.appendChild(w)}w.innerHTML=h}
function pmSecs(D){return PMSECT.concat(pmOther(D).length?[["other","Everything else",pmOther(D)]]:[])}
async function pmExport(){const W=pmWin,out={};pmSecs(data).forEach(([k,n,keys])=>{if(W.on[k])keys.forEach(x=>{if(data[x]!=null)out[x]=JSON.parse(JSON.stringify(data[x]))})});
  const payload={app:"AssOnTrack",type:"profile",version:1,exported:new Date().toISOString(),parts:Object.keys(W.on).filter(k=>W.on[k]),data:out};
  const name="assontrack-profile-"+today()+".aotprofile",blob=new Blob([JSON.stringify(payload)],{type:"application/json"}),file=new File([blob],name,{type:"application/json"});
  pmWin=null;pmRender();
  if(navigator.canShare&&navigator.share&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:"AssOnTrack profile"});toast("Profile exported");return}catch(e){if(e&&e.name==="AbortError")return}}
  const u=URL.createObjectURL(blob),l=document.createElement("a");l.href=u;l.download=name;document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);toast("Profile exported")}
/* merge: lists add what's missing (matched by id, or by name for named lists); objects keep what's here and fill in what's missing */
function pmMergeList(mine,theirs){const out=mine.slice(),key=x=>x&&typeof x==="object"?(x.id!=null?"i:"+x.id:x.n!=null?"n:"+x.n:x.name!=null&&x.id==null?"m:"+x.name:"j:"+JSON.stringify(x)):"v:"+JSON.stringify(x);const have=new Set(mine.map(key));theirs.forEach(x=>{const k=key(x);if(!have.has(k)){out.push(x);have.add(k)}});return out}
function pmMerge(mine,theirs){if(mine==null)return theirs;if(Array.isArray(mine)&&Array.isArray(theirs))return pmMergeList(mine,theirs);
  if(mine&&theirs&&typeof mine==="object"&&typeof theirs==="object"&&!Array.isArray(mine)){const o=Object.assign({},mine);Object.keys(theirs).forEach(k=>{o[k]=k in mine?pmMerge(mine[k],theirs[k]):theirs[k]});return o}return mine}
function pmImport(){const W=pmWin,D=W.payload.data;try{snapshot(data,"Before importing a profile")}catch(_){}let n=0;
  pmSecs(D).forEach(([k,nm,keys])=>{const ch=W.inc[k]||"add";if(ch==="skip")return;keys.forEach(x=>{if(D[x]==null)return;data[x]=ch==="replace"?JSON.parse(JSON.stringify(D[x])):pmMerge(data[x],JSON.parse(JSON.stringify(D[x])));n++})});
  pmWin=null;pmRender();try{save()}catch(_){}try{render()}catch(_){}toast(n?"Profile imported"+(typeof sbUser!=="undefined"&&sbUser?" · syncing":""):"Nothing was imported")}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-pmopen],[data-pmx],[data-pmsec],[data-pmch],[data-pmgo]");if(!t)return;e.preventDefault();e.stopImmediatePropagation();const d=t.dataset;
  if(d.pmopen){pmWin=d.pmopen==="out"?{mode:"out",on:Object.fromEntries(pmSecs(data).map(s=>[s[0],true]))}:{mode:"in",inc:{}};pmRender();return}
  if(d.pmx!=null){pmWin=null;pmRender();return}
  if(!pmWin)return;
  if(d.pmsec){pmWin.on[d.pmsec]=!pmWin.on[d.pmsec];pmRender();return}
  if(d.pmch){pmWin.inc[d.pmch]=d.v;pmRender();return}
  if(d.pmgo!=null){if(pmWin.mode==="out")pmExport();else pmImport()}},true);
document.addEventListener("change",async e=>{if(!e.target||e.target.id!=="pmIn"||!pmWin)return;const f=e.target.files&&e.target.files[0];if(!f)return;
  try{const j=JSON.parse(await f.text());if(j&&j.type==="profile"&&j.data){pmWin.payload=j}else if(j&&Array.isArray(j.passions)){pmWin.payload={data:j}}else if(j&&j.data&&Array.isArray(j.data.passions)){pmWin.payload={data:j.data}}else throw 0;pmWin.file=f.name;pmWin.msg=""}
  catch(_){pmWin.msg="That file isn't an AssOnTrack profile."}pmRender()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&pmWin){pmWin=null;pmRender()}});
