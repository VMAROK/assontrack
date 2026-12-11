
/* ===== Passions → Tasks / Projects (redesign) =====
   Tasks = the action list for the picked passion: standalone and project tasks together, grouped by urgency.
   Text-only tasks open inline (note, reminder, due, plan, timer, mark done). Tasks with media open in a wide theater.
   Projects = a project / sub-project tree on the left, progress and tasks on the right.
   Both tabs open the same task record. Old views (taskView / projView) are kept above. */
let tkSel=null,tkOrg="status",pjSel=null,pjRT="progress",pjTL="open";const pjFold=new Set(),tkGrpOpen=new Set();
const WK=()=>weekKey(today());
const tkMedia=t=>(t.att||[]).length>0;
const tkPlanned=t=>!!t.wk&&t.wk===WK();
function tkBucket(t){if(t.doneAt)return "done";if(t.remOnly)return "rem";const n=Date.now();if(t.due&&n>t.due)return "overdue";if(taskRunning(t)||(t.runs||[]).length)return "prog";
  if(t.due&&ymd(new Date(t.due))===today())return "today";if(t.due||(t.startOn&&t.startOn>today()))return "up";return "todo"}
const TKG=[["todo","To do"],["overdue","Overdue"],["prog","In progress"],["today","Today"],["up","Upcoming"],["rem","Reminders"],["done","Completed"]];   /* To do first (was after Upcoming) */
/* the three measures, kept apart:
   project bar  = done / all tasks in the project tree (backlog and sub-projects included)   → prjStats
   passion week = done / tasks planned for this passion this week                            → wkStats
   dashboard    = weighted average of passions that have a plan this week (Priority ×3, Moderate ×2, Bonus ×1) → commitWeekly
   reminder-only items count in none of them */
function wkStats(p){const P=(p.tasks||[]).filter(t=>!t.remOnly&&tkPlanned(t)),done=P.filter(t=>t.doneAt).length;return {done,total:P.length,pct:P.length?done/P.length:null}}
function commitWeekly(){const W={Priority:3,Moderate:2,Bonus:1};let sw=0,ss=0;(data.passions||[]).forEach(p=>{const s=wkStats(p);if(s.pct==null)return;const w=W[p.lvl]||1;sw+=w;ss+=w*s.pct});return sw?ss/sw:null}
const prjParts=t=>{const pj=t.proj&&prjById(t.proj);if(!pj)return [];return prjChain(pj).map(q=>q.title)};
const dtLocal=ms=>{const x=new Date(ms);return new Date(ms-x.getTimezoneOffset()*6e4).toISOString().slice(0,16)};
const remTxt=ms=>{const ds=ymd(new Date(ms)),tm=new Date(Date.now()+864e5);return (ds===today()?"Today":ds===ymd(tm)?"Tomorrow":fmtDate(ds))+" · "+clock(ms)};
const I2={
  circ:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8.5"/></svg>',
  prog:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="8.5" stroke="rgba(255,255,255,.18)"/><path d="M12 3.5a8.5 8.5 0 1 1-8.1 5.9" stroke="var(--pacc)"/></svg>',
  done:'<svg viewBox="0 0 24 24" width="20" height="20"><rect x="3" y="3" width="18" height="18" rx="4.5" fill="#3ddc84"/><path d="M7.5 12.3l3 3 6-6.4" fill="none" stroke="#06140b" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  over:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#ff6b78" stroke-width="1.8"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5M12 15.8v.4" stroke-width="2.2" stroke-linecap="round"/></svg>',
  bell:'<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/></svg>',
  cal:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  clk:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M10 2.5h4"/></svg>',
  fold:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h4.6l2 2.2h8.4A1.5 1.5 0 0 1 21 8.7v9.8a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z"/></svg>',
  chev:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
  down:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
  cmp:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><rect x="3" y="4.5" width="8" height="15" rx="1.5"/><rect x="13" y="4.5" width="8" height="15" rx="1.5"/></svg>',
  play:'<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M8 5.5v13l10.5-6.5z"/></svg>',
  pause:'<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><rect x="6.5" y="5.5" width="4" height="13" rx="1"/><rect x="13.5" y="5.5" width="4" height="13" rx="1"/></svg>',
  check:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  undo:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14l-5-5 5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',
  pen:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',
  dup:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/></svg>',
  del:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/></svg>',
  plus:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  sub:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h4.6l2 2.2h8.4A1.5 1.5 0 0 1 21 8.7v9.8a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z"/><path d="M12 11v6M9 14h6"/></svg>',
  x:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'};

/* timer + start/pause, the same buttons the old cards used */
function tk2Timer(p,t){if(t.remOnly)return "";const st=taskState(t),run=st==="running",ms=taskMs(t);
  const btn=t.doneAt?"":st==="planned"?`<span class="tk2-wait">Starts ${fmtDate(t.startOn)}</span>`:run?`<button type="button" class="tk2-btn" data-tkpause="${t.id}">${I2.pause}<span>Pause</span></button>`:`<button type="button" class="tk2-btn acc" data-tkstart="${t.id}">${I2.play}<span>${(t.runs||[]).length?"Resume timer":"Start timer"}</span></button>`;
  /* the task's own progress (average of its challenge and checklist), beside the stopwatch — only for tasks that count */
  let tp=tkHadProg(t)?Math.round(tkProg(t)*100):null,tpc=tp==null?"":pcCol(tp)/* same bands as the passions (was: green only at 100%, yellow from 50%) */,
    tpH=tp==null?"":`<span class="tk2-pc" title="This task's progress: the average of its challenge and checklist" style="display:inline-flex;align-items:center;gap:8px;margin-left:auto;padding:0 4px"><svg viewBox="0 0 36 36" width="34" height="34" aria-hidden="true"><circle cx="18" cy="18" r="14" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="4"/><circle cx="18" cy="18" r="14" fill="none" stroke="${tpc}" stroke-width="4" data-ak="pw:sw:${t.id}" stroke-dasharray="${(87.96*Math.min(tp,100)/100).toFixed(2)} 87.96" transform="rotate(-90 18 18)"/>${[0,90,180,270].map(a=>`<circle cx="${(18+17.3*Math.sin(a*Math.PI/180)).toFixed(2)}" cy="${(18-17.3*Math.cos(a*Math.PI/180)).toFixed(2)}" r=".55" fill="#8d97b5" opacity=".75"/>`).join("")}</svg><span style="display:grid;line-height:1.1"><b style="font-size:20px;color:${tpc}" data-akn="pw:sw:${t.id}:n">${tp}%</b><small style="font-size:11px;color:var(--muted)">task progress</small></span></span>`;
  /* v1560: no "Start timer" button — the stopwatch icon itself (purple) starts the timer; tap it again to pause */
  const sw=t.doneAt||st==="planned"?I2.clk:`<button type="button" class="tk2-swb${run?" run":""}" ${run?`data-tkpause="${t.id}" aria-label="Pause timer" title="Pause"`:`data-tkstart="${t.id}" aria-label="${(t.runs||[]).length?"Resume timer":"Start timer"}" title="${(t.runs||[]).length?"Resume":"Start"}"`}>${I2.clk}</button>`;
  /* v1561: a task that isn't in progress (nothing counted, or 0% and the timer not running) shows a grey "Inactive" where its % would be, not a misleading 0 */
  if((tp==null||tp===0)&&!run&&!t.doneAt)tpH=`<span class="tk2-pc tk2-inact" style="margin-left:auto;padding:0 4px">Inactive</span>`;
  /* v1580: the duration ring wraps the progress ring (only when the task has progress); tier + how long under "task progress" */
  if(tp&&typeof pjTaskDur==="function"){const D=pjTaskDur(t);if(D)tpH=tpH.replace(/<svg viewBox="0 0 36 36"[\s\S]*?<\/svg>/,m=>`<span class="tk2-pcr">${D.ring}${m.replace(/<circle cx="[\d.]+" cy="[\d.]+" r="\.55"[^>]*\/>/g,"")}</span>`).replace('task progress</small>',`task progress</small><small class="tk2-durl" style="font-size:11px;font-weight:700;color:${D.col}" title="${D.tip}">${D.lbl}</small>`)}
  return `<span class="tk2-clk">${sw}<b ${run?`data-timer="${p.id}:${t.id}"`:""}>${t.untimed&&!ms&&!run?"Not timed":fmtClock(ms)}</b></span>${st==="planned"&&!t.doneAt?btn:""}${tpH}`}
function tk2Menu(t){return `<span class="tk2-more"><button type="button" class="tk2-ic tk2-dots" data-tk2more aria-haspopup="menu" aria-expanded="false" aria-label="More" title="More"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg></button><div class="tk2-menu" role="menu">${t.doneAt?"":`<button type="button" role="menuitem" data-rn="task:${t.id}">${I2.pen}<span>Edit</span></button>`}<button type="button" role="menuitem" data-tkexp="${t.id}"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg><span>Export as zip</span></button><button type="button" role="menuitem" data-tkpic="${t.id}"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 17l-5-5-9 8"/></svg><span>${t.img?"Change picture":"Choose picture"}</span></button>${t.img?`<button type="button" role="menuitem" data-tknopic="${t.id}"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg><span>Remove picture</span></button>`:""}<button type="button" role="menuitem" data-tkdup="${t.id}">${I2.dup}<span>Duplicate</span></button><button type="button" role="menuitem" class="del" data-tkdel="${t.id}">${I2.del}<span>Delete</span></button></div></span>`}/* v1246: task header ⋯ menu */
/* v1251: task notes are a comment feed — post notes like YouTube comments, *bold* with asterisks or the B button, edit or delete each one */
const tnDraft={},tnEdit={v:null};
function tnList(t){if(!Array.isArray(t.notes)){t.notes=[];if((t.note||"").trim())t.notes.push({id:"n0"+t.id,text:t.note,at:t.created||Date.now()})}return t.notes}
function tnFmt(x){return esc(x).replace(/\*\*([^*\n]+)\*\*/g,"<b>$1</b>").replace(/(^|[^*\w])\*([^*\n]+)\*(?![*\w])/g,"$1<b>$2</b>").replace(/\n/g,"<br>")}
function tnPlain(h){const d=document.createElement("div");d.innerHTML=h;return d.innerText||d.textContent||""}
/* v1256: notes keep real formatting — bold / italic / underline from the B button, ⌘B or the iPad's own text menu — and nothing else */
function tnClean(h){const src=new DOMParser().parseFromString("<div>"+h+"</div>","text/html").body.firstChild,ok={B:"b",STRONG:"b",I:"i",EM:"i",U:"u",S:"s",STRIKE:"s",DEL:"s",UL:"ul",OL:"ol",LI:"li"};
  const walk=n=>{let o="";n.childNodes.forEach(c=>{if(c.nodeType===3)o+=esc(c.nodeValue);else if(c.nodeType===1){const t=c.tagName,st=c.getAttribute("style")||"";let inner=walk(c);
      if(/font-weight:\s*(bold|[6-9]00)/.test(st))inner="<b>"+inner+"</b>";if(/font-style:\s*italic/.test(st))inner="<i>"+inner+"</i>";if(/text-decoration[^;]*underline/.test(st))inner="<u>"+inner+"</u>";if(/text-decoration[^;]*line-through/.test(st))inner="<s>"+inner+"</s>";
      if(t==="BR")o+="<br>";else if(ok[t])o+=`<${ok[t]}>${inner}</${ok[t]}>`;else if(t==="DIV"||t==="P")o+=(o&&!o.endsWith("<br>")?"<br>":"")+inner;else o+=inner}});return o};
  return walk(src).replace(/(<br>)+$/,"")}
function tnAgo(ms){const d=(Date.now()-ms)/1000;if(d<60)return "just now";if(d<3600)return Math.floor(d/60)+"m ago";if(d<86400)return Math.floor(d/3600)+"h ago";if(d<86400*7)return Math.floor(d/86400)+"d ago";return new Date(ms).toLocaleDateString(undefined,{month:"short",day:"numeric",year:new Date(ms).getFullYear()===new Date().getFullYear()?undefined:"numeric"})}
function tnAv(){const n=((typeof sbUser!=="undefined"&&sbUser&&sbUser.email)||"You").trim();return `<span class="tn-av">${esc(n[0].toUpperCase())}</span>`}
function tkNotes(t){const N=tnList(t),ro=!!t.doneAt,bb=`<button type="button" class="tn-fmtt${window.tnFmtOpen?" on":""}" data-tnfmtt aria-expanded="${!!window.tnFmtOpen}" aria-label="Formatting options" title="Formatting"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg></button><span class="tn-fmt${window.tnFmtOpen?" open":""}" role="toolbar" aria-label="Formatting"><button type="button" class="tn-b" data-tnfmt="bold" title="Bold (⌘B)" aria-label="Bold"><b>B</b></button><button type="button" class="tn-b" data-tnfmt="italic" title="Italic (⌘I)" aria-label="Italic"><i style=\"font-family:Georgia,serif\">I</i></button><button type="button" class="tn-b" data-tnfmt="underline" title="Underline (⌘U)" aria-label="Underline"><u>U</u></button><button type="button" class="tn-b" data-tnfmt="strikeThrough" title="Strikethrough" aria-label="Strikethrough"><s>S</s></button><i class="tn-sep"></i><button type="button" class="tn-b" data-tnfmt="insertUnorderedList" title="Bullet list" aria-label="Bullet list"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4" cy="6" r="1.2" fill="currentColor"/><circle cx="4" cy="12" r="1.2" fill="currentColor"/><circle cx="4" cy="18" r="1.2" fill="currentColor"/></svg></button><button type="button" class="tn-b" data-tnfmt="insertOrderedList" title="Numbered list" aria-label="Numbered list"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M10 6h10M10 12h10M10 18h10"/><path d="M4 5h1v3M3.5 8h2.5M3.5 12.5c.6-.8 2.5-.8 2.5.4 0 .9-2.5 1.6-2.5 2.6h2.6M3.6 17.2h2.2l-1.2 1.4c.9 0 1.4.4 1.4 1s-.6 1-1.4 1c-.6 0-1-.3-1.2-.6" stroke-width="1.3"/></svg></button><button type="button" class="tn-b" data-tnfmt="removeFormat" title="Clear formatting" aria-label="Clear formatting"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 5h12M12 5l-3 14M4 20l16-16"/></svg></button></span>`;
  const comp=ro?"":`<div class="tn-comp${tnPlain(tnDraft[t.id]||"").trim()?" on":""}">${tnAv()}<div class="tn-cw"><div class="tn-in" contenteditable="true" role="textbox" aria-multiline="true" data-ph="Add a note…" data-tnin="${t.id}">${tnDraft[t.id]||""}</div><div class="tn-bar">${bb}<span class="tn-sp"></span><button type="button" class="tn-cancel" data-tncancel="${t.id}">Cancel</button><button type="button" class="tn-post" data-tnpost="${t.id}"${tnPlain(tnDraft[t.id]||"").trim()?"":" disabled"}>Post</button></div></div></div>`;
  const items=N.slice().sort((a,b)=>b.at-a.at).map(n=>{const ed=tnEdit.v===t.id+":"+n.id;return `<div class="tn-it" data-tnid="${n.id}">${tnAv()}<div class="tn-body"><div class="tn-meta"><b>You</b><span>${tnAgo(n.at)}${n.ed?" (edited)":""}</span></div>${ed?`<div class="tn-cw"><div class="tn-in" contenteditable="true" role="textbox" aria-multiline="true" data-tnedin="${t.id}:${n.id}">${n.html||tnFmt(n.text)}</div><div class="tn-bar">${bb}<span class="tn-sp"></span><button type="button" class="tn-cancel" data-tnedx="1">Cancel</button><button type="button" class="tn-post" data-tnsave="${t.id}:${n.id}">Save</button></div></div>`:`<div class="tn-txt">${n.html||tnFmt(n.text)}</div>`}</div>${ro||ed?"":`<span class="tk2-more tn-more"><button type="button" class="tn-dots" data-tk2more aria-haspopup="menu" aria-expanded="false" aria-label="Note options"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg></button><div class="tk2-menu" role="menu"><button type="button" role="menuitem" data-tned="${t.id}:${n.id}">${I2.pen}<span>Edit</span></button><button type="button" role="menuitem" class="del" data-tndel="${t.id}:${n.id}">${I2.del}<span>Delete</span></button></div></span>`}</div>`}).join("");
  return `<div class="tn"><div class="tn-h">Notes${N.length?` <i>${N.length}</i>`:""}</div>${comp}${items}</div>`}
function tk2Tools(t){return `<span class="tk2-tools">${t.doneAt?"":`<button type="button" class="tk2-ic" data-rn="task:${t.id}" aria-label="Rename" title="Rename or move">${I2.pen}</button>`}<button type="button" class="tk2-ic" data-tkdup="${t.id}" aria-label="Duplicate" title="Duplicate">${I2.dup}</button><button type="button" class="tk2-ic del" data-tkdel="${t.id}" aria-label="Delete" title="Delete">${I2.del}</button></span>`}
function tk2Plan(t){return t.remOnly||t.doneAt?"":`<button type="button" class="tk2-chip${tkPlanned(t)?" on":""}" data-tkwk="${t.id}" aria-pressed="${tkPlanned(t)}">${I2.cal}<span>${tkPlanned(t)?"Planned this week":"Plan this week"}</span></button>`}
function tk2Done(t){if(t.streak&&!t.streak.settled&&!t.doneAt)return "";/* v1316: a running challenge closes the task itself */return t.doneAt?`<button type="button" class="tk2-btn" data-tkundo="${t.id}">${I2.undo}<span>Undo</span></button>`:`<button type="button" class="tk2-btn done" data-tkdone="${t.id}">${I2.check}Mark done</button>`}
function tk2Title(p,t,tag){if(isRn("task",t.id)){const PR=prjOrdered(data,p);return rnForm("task",t.id,t.title,PR.length?`<select id="rnP" class="rn-proj" aria-label="Project or sub-project">${["",...PR.map(x=>x.id)].map(id=>`<option value="${id}" ${(t.proj||"")===id?"selected":""}>${id?esc(prjLabel(PR.find(x=>x.id===id))):"No project"}</option>`).join("")}</select>`:"")}return tag==="h3"?`<h3 class="tk-hs">${starBtn("t",t.id)}<span>${esc(t.title)}</span></h3>`:`<${tag}>${esc(t.title)}</${tag}>`}

/* text-only task: everything opens inline, right under its row */
function tk2Inline(p,t){return `<div class="tk2-in">
    ${tkChecks(t)}${tkNotes(t)}
    <div class="tk2-facts"><label class="tk2-f">${I2.bell}<span>Reminder</span><input type="datetime-local" data-tkrem="${t.id}" value="${t.remAt?dtLocal(t.remAt):""}" aria-label="Reminder"></label>
      ${t.due?`<span class="tk2-f${!t.doneAt&&Date.now()>t.due?" red":""}">${LOCK}<span>Due ${fmtDate(ymd(new Date(t.due)))}, ${clock(t.due)}</span></span>`:""}${tk2Plan(t)}</div>
    <div class="tk2-acts">${tk2Timer(p,t)}<span class="tk2-sp"></span>${tk2Tools(t)}${tk2Done(t)}</div></div>`}

/* task with media: the wide theater (attachment switching, compare, timer, mark done) */
function tk2Theater(p,t){const parts=prjParts(t),MV=((data.prefs||{}).mview===2)?2:1;/* v1230: the add-photo/video and YouTube buttons sit in the header, right of the title (view 1) */const MT=(()=>{/* v1284: finished tasks use the same layout as every other task (was: a separate view-only screen without the player / playlist) */const h=attHtml(t),i=h.lastIndexOf('<div class="att-tools">');if(i<0||!h.endsWith("</div></div>"))return {tools:"",body:h};const emp=(t.att||[]).length?"":`<div class="att-none"><div class="att-none-st"><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9.5l5 2.5-5 2.5z"/></svg><b>No videos or photos yet</b><span><button type="button" class="att-none-b" data-attpick="${t.id}" data-attacc="image/*,video/*">Add photo or video</button><button type="button" class="att-none-b" data-attlink="${t.id}">Add YouTube link</button><button type="button" class="att-none-b" data-flkimp="${t.id}">Import</button></span></div><div class="att-none-pl pc-empty"><div class="pc-eh"><b>Media</b><small>0</small><button type="button" class="att-plx att-flkimp0" data-flkimp="${t.id}" aria-label="Import from Flickr, YouTube, Spotify or SoundCloud" title="Import">${typeof FLK_IC!=="undefined"?FLK_IC:"\u2913"}</button><button type="button" class="att-plx" data-attpick="${t.id}" data-attacc="image/*,video/*" aria-label="Add photo or video" title="Add photo or video">+</button></div><p>Photos, videos and YouTube links you add show up here.</p></div></div>`;return {tools:h.slice(i,-6),body:h.slice(0,i)+emp+"</div>"}})();
  return `<div class="tk2-thr mv${MV}${attVis(t).length?" hasvid":""}" data-tkthr="${t.id}">
    <div class="tk2-thr-h"><div class="tk2-thr-t"><small>${esc([p.name,...parts].join("  /  "))}</small>${tk2Title(p,t,"h3")}</div><div class="tk2-thr-hb"><span class="mv-sw" role="group" aria-label="Media layout"><button type="button" data-mview="1" aria-pressed="${MV===1}" title="View 1: playlist">1</button><button type="button" data-mview="2" aria-pressed="${MV===2}" title="View 2: classic">2</button></span>${MT.tools}${tk2Menu(t)}<button type="button" class="tk2-ic" data-tk2close aria-label="Close theater" title="Close">${I2.x}</button></div></div>
    <div class="tk2-media">${MT.body}</div>
    ${!t.doneAt&&(t.att||[]).length>=2?`<button type="button" class="tk2-cmp" data-cmpopen="${t.id}">${I2.cmp}<span>Compare side by side</span></button>`:""}
    <div class="tk2-acts">${tk2Timer(p,t)}<span class="tk2-sp"></span>${MV===2?tk2Done(t):""}</div>
    ${MV===1?`<div class="tk-lc row g-0">${tkChecks(t,1)}<div class="col-12 tk-dn"><div class="tk2-donerow">${tk2Done(t)}</div></div><div class="col-12 tk-ntc">${tkNotes(t)}</div></div>`:tkChecks(t)+tkNotes(t)}</div>`}/* v1488: view 1 puts Mark done under the checklist */

/* one row, used by both tabs */
/* v1663: a task's picture = its own, else its project's (the nearest project up the tree with one), else its passion's */
function tkPic(p,t){if(t&&t.img)return t.img;let x=t&&t.proj&&typeof prjById==="function"?prjById(t.proj):null;for(let i=0;x&&i<20;i++){if(x.img)return x.img;x=x.parent?prjById(x.parent):null}return p&&p.img||""}
function tk2Row(p,t){const b=tkBucket(t),m=tkMedia(t),sd=m||!document.documentElement.classList.contains("phone")/* v1227: on iPad / computer every task opens on the right */,open=!sd&&tkOpen.has(t.id),sel=sd&&tkSel===t.id,parts=prjParts(t);
  const ic=b==="done"?I2.done:b==="prog"?I2.prog:b==="overdue"?I2.over:b==="rem"?`<span class="tk2-bell">${I2.bell}</span>`:I2.circ;
  const due=t.doneAt?"":t.due?`<span class="tk2-due${b==="overdue"?" red":b==="today"?" acc":""}">${b==="today"?"Due today":"Due "+fmtDate(ymd(new Date(t.due)))}</span>`:t.remOnly&&t.remAt?`<span class="tk2-due">${remTxt(t.remAt)}</span>`:"";
  const ck=tkCk(t),tags=(ck.n?`<span class="tk2-ckn${ck.d===ck.n?" all":""}">${ck.d}/${ck.n}</span>`:"")+(b==="overdue"?`<span class="tk2-tag red">Overdue</span>`:"")+(tkPlanned(t)&&!t.doneAt?`<span class="tk2-tag wk">This week</span>`:"")+(m?`<span class="tk2-att">${CLIP}${t.att.length}</span>`:"");
  /* v1555: the selected task is marked "pick" (blue name), not "sel" (the old blue box that also made the row taller) */return `<div class="tk2-row b-${b}${open?" open":""}${sel?" pick":""}"${sel?' aria-current="true"':""}>
    <button type="button" class="tk2-main" data-tk2="${t.id}" aria-expanded="${m?sel:open}" aria-label="${esc(t.title)}">
      <span class="tk2-ic">${b==="rem"?ic:`<span class="tk-in">${(im=>im?`<img src="${im}" alt="">`:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6h.01M4 12h.01M4 18h.01"/></svg>')(tkPic(p,t))}</span>`+tkRing(t,b)}</span><span class="tk2-tx">${isRn("task",t.id)?"":`<b>${b==="rem"?"":tkPcl(t)}${esc(t.title)}</b>`}${parts.length||t.remOnly?`<small>${t.remOnly?"Reminder only":""}${parts.length&&t.remOnly?" · ":""}${esc(parts.join(" › "))}</small>`:""}</span>
      <span class="tk2-meta">${tags}${due}</span><span class="tk2-go">${m?I2.chev:open?I2.down:I2.chev}</span></button>${(typeof secEyeT==="function"?secEyeT(t):"")+starBtn("t",t.id)}
    ${isRn("task",t.id)?`<div class="tk2-rn">${tk2Title(p,t,"b")}</div>`:""}${open?tk2Inline(p,t):""}</div>`}

function tk2Week(p){const w=wkStats(p);
  return `<div class="tk2-week"><span class="tk2-wl">This week</span>${w.total?`<b>${w.done} of ${w.total} planned task${w.total>1?"s":""} done</b><span class="tk2-bar"><i style="width:${Math.round(w.pct*100)}%"></i></span><em>${Math.round(w.pct*100)}%</em>`:`<b class="mut">No tasks planned this week</b><small>Open a task and tap Plan this week</small>`}</div>`}

function taskView2(d,p){
  const T=(p.tasks||[]),by={};T.forEach(t=>{const k=tkBucket(t);(by[k]=by[k]||[]).push(t)});
  const srt={overdue:(a,b)=>a.due-b.due,today:(a,b)=>a.due-b.due,up:(a,b)=>(a.due||+new Date(a.startOn||0))-(b.due||+new Date(b.startOn||0)),done:(a,b)=>b.doneAt-a.doneAt};
  Object.keys(by).forEach(k=>by[k].sort(srt[k]||((a,b)=>(a.created||0)-(b.created||0))));
  const show={status:TKG.map(g=>g[0]),today:["overdue","prog","today"],upcoming:["up"],completed:["done"]}[tkOrg]||TKG.map(g=>g[0]);
  const media=T.filter(t=>tkMedia(t)&&!t.doneAt);
  if(tkSel&&!T.some(t=>t.id===tkSel&&(tkMedia(t)||!document.documentElement.classList.contains("phone"))))tkSel=null;   /* tkSel false = theater closed by hand */
  const cur=tkSel===false?null:tkSel?T.find(t=>t.id===tkSel):(by.prog||[]).concat(by.overdue||[],by.today||[],by.up||[],by.todo||[]).find(tkMedia)||null;
  const two=!!cur;
  const groups=TKG.filter(([k])=>show.includes(k)&&(by[k]||[]).length).map(([k,l])=>{const L=by[k],fold=k==="done"&&tkOrg==="status"&&!tkGrpOpen.has("done")||k!=="done"&&tkGrpOpen.has("x"+k);
    return `<div class="tk2-grp g-${k}"><button type="button" class="tk2-gh" data-tkgrp="${k==="done"?"done":"x"+k}" aria-expanded="${!fold}">${fold?I2.chev:I2.down}<span>${l}</span><i>${L.length}</i></button>${fold?"":L.map(t=>tk2Row(p,t)).join("")}</div>`}).join("");
  return `<div class="tk2${two?" two":""}">
    <div class="tk2-top">${tk2Week(p)}<div class="tk2-org"><span>Organize by</span>${[["status","Status"],["today","Today"],["upcoming","Upcoming"],["completed","Completed"]].map(([k,l])=>`<button type="button" data-tkorg="${k}" aria-pressed="${tkOrg===k}">${l}</button>`).join("")}</div></div>
    <div class="tk2-body"><div class="tk2-list"><button type="button" class="tk2-new tk2-new-l" data-tknew="${p.id}" aria-label="New task" title="New task">${I2.plus}</button>${groups||`<div class="tk2-empty">${T.length?"Nothing here":"No tasks yet. Tap New task to add one."}</div>`}</div>
    ${two?`<div class="tk2-side">${tk2Theater(p,cur)}</div>`:""}</div></div>`}

/* ---------- Projects ---------- */
function pj2Cnt(p,x){const s=prjStats(p,x);return s.total?`<i>${s.done}/${s.total}</i>`:""}
function projView2(d,p){
  const TOPS=topsOf(d,p);if(pjSel&&(!prjById(pjSel)||prjById(pjSel).pid!==p.id))pjSel=null;if(!pjSel&&TOPS[0])pjSel=TOPS[0].id;const x=pjSel&&prjById(pjSel);
  const node=(tp,dp)=>{const K=dp>12?[]:kidsOf(tp),open=!pjFold.has(tp.id);
    return `<div class="pj2-r ${dp?"kid":"top"}${pjSel===tp.id?" on":""}" style="--dep:${dp}">${K.length?`<button type="button" class="pj2-fold" data-pjfold="${tp.id}" aria-expanded="${open}" aria-label="${open?"Collapse":"Expand"}">${open?I2.down:I2.chev}</button>`:`<span class="pj2-fold"></span>`}<button type="button" class="pj2-sel" data-pjsel="${tp.id}">${I2.fold}<span>${esc(tp.title)}</span>${pj2Cnt(p,tp)}</button></div>
      ${open?K.map(k=>node(k,dp+1)).join(""):""}`};
  const tree=TOPS.map(tp=>`<div class="pj2-node">${node(tp,0)}</div>`).join("");
  const left=`<div class="pj2-l"><div class="pj2-lh">Projects</div>${TOPS.length?`<div class="pj2-tree">${tree}</div>`:`<p class="pj2-empty">No projects yet</p>`}
    ${addingPrj?`<form class="prjform pj2-form" id="prjForm"><label>Project name<input id="pjT" required placeholder="e.g. Showcase routine" autocomplete="off"></label><label>Due date (optional)<input id="pjD" type="date" min="${today()}"></label><button class="btn">Create project</button></form>`:""}
    <button type="button" class="pj2-new" data-addprj>${addingPrj?"Close":`${I2.plus}New project`}</button></div>`;
  if(!x)return `<div class="pj2">${left}<div class="pj2-rt"><div class="tk2-empty">Create a project to group related tasks under one goal.</div></div></div>`;
  const st=prjStats(p,x),par=null,K=kidsOf(x),pc=st.total?st.done/st.total:0,ids=treeIds(x);
  const own=(p.tasks||[]).filter(t=>ids.includes(t.proj)),rem=own.filter(t=>t.remOnly&&!t.doneAt),open=st.T.filter(t=>!t.doneAt).sort((a,b)=>(a.due||9e15)-(b.due||9e15)||(a.created||0)-(b.created||0)),fin=st.T.filter(t=>t.doneAt).sort((a,b)=>b.doneAt-a.doneAt);
  const selT=tkSel&&own.find(t=>t.id===tkSel&&tkMedia(t));
  const cont=open.filter(tkMedia).sort((a,b)=>(b.runs||[]).length-(a.runs||[]).length)[0];
  const subs=K.length?`<div class="pj2-sec"><h4>Sub-projects</h4><div class="pj2-tbl"><div class="pj2-th"><span>Name</span><span>Tasks done</span><span>Progress</span><span></span></div>${K.map(k=>{const s=prjStats(p,k),q=s.total?s.done/s.total:0;
      return `<button type="button" class="pj2-tr" data-pjsel="${k.id}"><span class="pj2-tn">${I2.fold}${esc(k.title)}</span><span>${s.total?`${s.done} / ${s.total}`:"No tasks"}</span><span>${s.total?`<span class="tk2-bar${q>=1?" ok":""}"><i style="width:${q*100}%"></i></span>`:"—"}</span><span class="tk2-go">${I2.chev}</span></button>`}).join("")}</div></div>`:"";
  const list=L=>L.length?`<div class="pj2-list">${L.map(t=>tk2Row(p,t)).join("")}</div>`:`<div class="tk2-empty">Nothing here</div>`;
  const body=pjRT==="progress"
    ?`${subs}${open.length?`<div class="pj2-sec"><h4>Next tasks</h4>${list(open.slice(0,4))}</div>`:""}${rem.length?`<div class="pj2-sec"><h4>Reminders</h4>${list(rem)}</div>`:""}
      ${cont&&!selT?`<div class="pj2-sec"><h4>Continue practicing</h4><div class="pj2-cont"><span class="pj2-cth">${attThumb(cont.att[0])}</span><span class="pj2-ctx"><b>${esc(cont.title)}</b><small>${esc(prjParts(cont).slice(-1)[0]||"")} · ${({running:"In progress",paused:"Paused",new:"Not started"})[taskState(cont)]||"Open"}</small></span><button type="button" class="tk2-btn" data-tk2="${cont.id}">${I2.cmp}<span>Open theater</span></button></div></div>`:""}`
    :`<div class="pj2-sec"><div class="pj2-tl"><h4>Tasks</h4><span class="tk2-seg">${[["open",`Open (${open.length})`],["done",`Completed (${fin.length})`]].map(([k,l])=>`<button type="button" data-pjtl="${k}" aria-pressed="${pjTL===k}">${l}</button>`).join("")}</span></div>${list(pjTL==="open"?open.concat(rem):fin)}</div>`;
  return `<div class="pj2">${left}<div class="pj2-rt">
    <div class="pj2-h"><div><small class="pj2-crumb">${esc(p.name)}  /  Projects${prjChain(x).slice(0,-1).map(q=>"  /  "+esc(q.title)).join("")}</small>${isRn("prj",x.id)?rnForm("prj",x.id,x.title):`<h2>${esc(x.title)}</h2>`}</div>
      <div class="pj2-hb"><button type="button" class="tk2-ic" data-rn="prj:${x.id}" aria-label="Rename project" title="Rename">${I2.pen}</button><button type="button" class="tk2-ic del" data-delprj="${x.id}" aria-label="Delete project" title="Delete">${I2.del}</button>${`<button type="button" class="tk2-btn" data-addsub="${x.id}">${I2.sub}<span>${addingSub===x.id?"Cancel":"Sub-project"}</span></button>`}<button type="button" class="tk2-btn acc" data-prjadd="${x.id}">${I2.plus}<span>Task</span></button></div></div>
    ${addingSub===x.id?`<form class="pj-subform pj2-subf" id="subForm" data-parent="${x.id}"><input id="sbT" required placeholder="Sub-project name" autocomplete="off" aria-label="Sub-project name"><input id="sbD" type="date" min="${today()}" aria-label="Due date (optional)"><button class="btn">Add</button></form>`:""}
    <div class="pj2-prog"><div class="pj2-pm"><b>${st.total?`${st.done} of ${st.total} task${st.total>1?"s":""} complete`:"No tasks yet"}</b><span class="pj2-pb"><span class="tk2-bar big${pc>=1?" ok":""}"><i style="width:${pc*100}%"></i></span><em>${Math.round(pc*100)}%</em></span></div><div class="pj2-pt"><small>All time</small><b>${fmtH(Math.round(st.ms/6e4))} logged to this project</b></div></div>
    ${selT?`<div class="pj2-thr">${tk2Theater(p,selT)}</div>`:""}
    <div class="pj2-rtt"><span class="tk2-seg">${[["progress","Progress"],["tasks","Tasks"]].map(([k,l])=>`<button type="button" data-pjrt="${k}" aria-pressed="${pjRT===k}">${l}</button>`).join("")}</span></div>
    ${body}</div></div>`}

/* clicks for the new views (the old handlers still run timer, done, undo, delete, duplicate, rename, project forms) */
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-tk2],[data-tk2close],[data-tkorg],[data-tkgrp],[data-tkwk],[data-pjsel],[data-pjfold],[data-pjrt],[data-pjtl]");if(!b)return;e.preventDefault();e.stopPropagation();const ds=b.dataset;
  if(ds.tk2){const t=findTaskAny(ds.tk2);if(!t)return;if(typeof pjView!=="undefined")pjView=null;/* v1602: opening a task closes a project overview */if(tkMedia(t)||!document.documentElement.classList.contains("phone")){tkSel=tkSel===t.id&&!b.classList.contains("tk2-btn")?false:t.id;(typeof paneRender==="function"?paneRender:render)();requestAnimationFrame(()=>{const w=document.querySelector(`[data-tkthr="${t.id}"]`);void w})}else{tkOpen.has(t.id)?tkOpen.delete(t.id):tkOpen.add(t.id);render()}return}
  if(ds.tk2close!==undefined){document.querySelectorAll(".tk2-thr video").forEach(v=>v.pause());tkSel=false;render();return}
  if(ds.tkorg){tkOrg=ds.tkorg;render();return}
  if(ds.tkgrp){tkGrpOpen.has(ds.tkgrp)?tkGrpOpen.delete(ds.tkgrp):tkGrpOpen.add(ds.tkgrp);render();return}
  if(ds.tkwk){const t=findTaskAny(ds.tkwk);if(!t)return;if(tkPlanned(t)){delete t.wk;toast("Moved to backlog")}else{t.wk=WK();toast("Planned for this week")}save();render();return}
  if(ds.pjsel){pjSel=ds.pjsel;const x=prjById(pjSel);if(x&&x.parent)pjFold.delete(x.parent);addingSub=null;render();return}
  if(ds.pjfold){pjFold.has(ds.pjfold)?pjFold.delete(ds.pjfold):pjFold.add(ds.pjfold);render();return}
  if(ds.pjrt){pjRT=ds.pjrt;render();return}
  if(ds.pjtl){pjTL=ds.pjtl;render();return}},true);
document.addEventListener("change",e=>{const i=e.target.closest&&e.target.closest("[data-tkrem]");if(!i)return;const t=findTaskAny(i.dataset.tkrem);if(!t)return;if(i.value)t.remAt=+new Date(i.value);else delete t.remAt;save();toast(i.value?"Reminder set · "+remTxt(t.remAt):"Reminder cleared")});

/* v1290: task checklists. t.checks=[{id,text,done}]. The task's donut fills with how much of its checklist is checked off (media doesn't count). */
function tkCk(t){const C=(t.checks||[]).filter(x=>x&&x.id);return {n:C.length,d:C.filter(x=>x.done).length}}
/* v1456: a running 7-day (or n-day) challenge draws a purple dashed OUTER ring: one dash per day, a dash lights for each finished day. The folders above the task get the same ring as a plain marker. */
/* v1475: a folder's state = everything inside it (all levels). act: a daily challenge is running; o: open checklist items of unfinished tasks; tot: all checklist items */
function pjState(T,x){const ids=new Set(treeIds(x));let act=false,o=0,tot=0;(T||[]).forEach(t=>{if(!ids.has(t.proj))return;if(tkChal(t))act=true;const C=(t.checks||[]).filter(c=>c&&c.id);tot+=C.length;if(!t.doneAt)o+=C.filter(c=>!c.done).length});return {act,o,tot}}
/* v1475: passion state from its TOP projects only (their labels already cover what is inside). "on" = any top project is ACTIVE or has items LEFT; "done" = otherwise, any is ALL CAUGHT UP; "off" = nothing to measure */
function passState(d,p){const S=topsOf(d,p).map(x=>pjState(p.tasks,x));return S.some(s=>s.act||s.o>0)?"on":S.some(s=>s.tot>0)?"done":"off"}
function tkChal(t){if(!t||t.doneAt)return null;const S=tkStreak(t);return S&&!S.over&&!(t.streak&&t.streak.settled)?S:null}
function tkChalF(S){return Math.max(0,Math.min(1,(S.endOnly?S.idx:S.got)/Math.max(1,S.days)))}
/* folders above a running challenge: a plain solid purple ring filled to the AVERAGE challenge progress inside (only the task itself is dashed) */
/* v1481: a plain PATH arc from angle a0 (degrees, 0 = 3 o'clock, -90 = 12 o'clock) sweeping clockwise; no dasharray, no rotate, so every browser draws the same clock */
function tkSweep(cx,cy,r,a0,sw,col,w){const P=Math.PI/180,pt=a=>[(cx+r*Math.cos(a*P)).toFixed(2),(cy+r*Math.sin(a*P)).toFixed(2)];sw=Math.max(0,Math.min(sw,360));if(sw<=0)return "";const A=pt(a0);if(sw>=359.9){const B=pt(a0+180);return `<path d="M${A[0]} ${A[1]}A${r} ${r} 0 1 1 ${B[0]} ${B[1]}A${r} ${r} 0 1 1 ${A[0]} ${A[1]}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="butt"/>`}const B=pt(a0+sw);return `<path d="M${A[0]} ${A[1]}A${r} ${r} 0 ${sw>180?1:0} 1 ${B[0]} ${B[1]}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="butt"/>`}
function tkArc(cx,cy,r,f,col,w){/* a PATH, not a circle: the folder ring's CSS forces every <circle> to the green ring's radius */const P=Math.PI/180;if(f>=.999){return `<path d="M${cx} ${cy-r}A${r} ${r} 0 1 1 ${cx} ${cy+r}A${r} ${r} 0 1 1 ${cx} ${cy-r}" fill="none" stroke="${col}" stroke-width="${w}"/>`}const a=-90+f*360,x=(cx+r*Math.cos(a*P)).toFixed(2),y=(cy+r*Math.sin(a*P)).toFixed(2);return `<path d="M${cx} ${cy-r}A${r} ${r} 0 ${f>.5?1:0} 1 ${x} ${y}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`}
function tkChalAvgRing(f,cx,cy,r,w){return `<g class="chal-ring chal-avg">${tkArc(cx,cy,r,1,"rgba(167,139,250,.28)",w)}${f>0?tkArc(cx,cy,r,f,"#a78bfa",w):""}</g>`}
/* v1483: tag a donut arc for js/ui/ring-animate.js (key + value 0..1) — on the first <path>, or the last one when "last" */
function akAt(s,k,v,last){if(!s)return s;const i=last?s.lastIndexOf("<path "):s.indexOf("<path ");return i<0?s:s.slice(0,i)+`<path data-ak="${k}" data-akv="${Math.max(0,Math.min(1,+v||0)).toFixed(4)}" `+s.slice(i+6)}
function tkChalRing(S,cx,cy,r,w,k){const col="#a78bfa",dim="rgba(167,139,250,.3)";
  const n=S?Math.max(1,S.days):7,lit=S?Math.max(0,Math.min(n,S.endOnly?S.idx:S.got)):0,mk=!S,P=Math.PI/180,pt=(a)=>[(cx+r*Math.cos(a*P)).toFixed(2),(cy+r*Math.sin(a*P)).toFixed(2)];
  if(n>14){return `<g class="chal-ring">${tkArc(cx,cy,r,1,dim,w)}${lit>0?(k?akAt(tkArc(cx,cy,r,lit/n,col,w),k,lit/n):tkArc(cx,cy,r,lit/n,col,w)):""}</g>`}
  const per=360/n,gap=Math.min(26,per*.34);let o="";
  for(let i=0;i<n;i++){const a0=-90+i*per+gap/2,a1=-90+(i+1)*per-gap/2,A=pt(a0),B=pt(a1);o+=`<path${k&&!mk&&i<lit?` data-ak="${k}:${i}" data-akv="1"`:""} d="M${A[0]} ${A[1]}A${r} ${r} 0 0 1 ${B[0]} ${B[1]}" fill="none" stroke="${mk?"rgba(167,139,250,.75)":i<lit?col:dim}" stroke-width="${w}" stroke-linecap="round"/>`}
  return `<g class="chal-ring">${o}</g>`}
/* v1659: "nothing left to do": marked done, at 100%, or its challenge is over and its checklist is all ticked */
/* v1661: "has had progress": a checklist or challenge (now or before), or time on the stopwatch. Only these count in averages, get colours and can show the done check */
function tkHadProg(t){if(!t||t.remOnly)return false;if(tkCounts(t))return true;if(t.streak&&(t.streak.days||t.streak.ckd))return true;if((t.runs||[]).length)return true;try{if(typeof taskMs==="function"&&taskMs(t)>0)return true}catch(_){}return false}
function tkDoneish(t){if(!t)return false;if(t.doneAt)return true;if(tkCounts(t)&&Math.round(tkProg(t)*100)>=100)return true;const S=tkStreak(t),c=tkCk(t);return !!(S&&(S.over||(t.streak&&t.streak.settled))&&(!c.n||c.d>=c.n))}
function tkPcl(t){const tr=tkHadProg(t),v=tr?Math.round(tkProg(t)*100):0;return `<span class="tk-pcl" style="color:${tr?pcCol(v):"var(--accent,#5b8cff)"}"><span data-akn="pw:tk:${t.id}:n">${v}</span>%</span>`}
function tkRing(t,b){const {n,d}=tkCk(t),SK=tkStreak(t),R=9,C=2*Math.PI*R,done=!!t.doneAt,
    /* v1412: the donut shows what the task has: a checklist and/or a challenge. One of them = the whole ring; both = two halves, each filled by its own progress; neither = an empty ring (done = full + check) */
    P=[];if(SK)P.push(Math.max(0,Math.min(1,SK.frac||0)));if(n&&!(SK&&SK.endOnly))P.push(d/n);
  const TR=tkHadProg(t),pr=TR?Math.round(tkProg(t)*100):0,chk=TR&&pr>=100/* v1656: the check only at 100%; a done task below that (e.g. a 4-of-7 challenge) shows its real ring, colour and number */,all=done||(P.length&&P.every(x=>x>=1)),col=TR?pcCol(pr):"var(--accent,#5b8cff)"/* v1660: nothing tracked (no checklist or challenge) = theme colour, never red or green *//* v1480: ring colour by its percentage, same bands as the passions */,od=b==="overdue"&&!done,track=od?"rgba(255,94,108,.35)":"rgba(255,255,255,.16)",ok=done?P.map(()=>1):P;
  let arcs="";
  /* v1482: ONE ring, clockwise from 12, equal to the number in the middle (was two halves: checklist + challenge) */
  if(!chk)arcs=`<circle cx="12" cy="12" r="${R}" fill="none" stroke="${track}" stroke-width="1.8"/>${TR?akAt(tkSweep(12,12,R,-90,Math.max(0,Math.min(1,tkProg(t)))*360,col,1.8),"pw:tk:"+t.id,tkProg(t)):""}`;
  const lab=done?"Done":P.length?[SK?"challenge "+Math.round((SK.frac||0)*100)+"%":"",n?d+" of "+n+" checked":""].filter(Boolean).join(", "):"No checklist or challenge";
  const CH=!done&&SK&&!SK.over&&!(t.streak&&t.streak.settled)?SK:null;
  return `<svg class="tk2-ring" viewBox="1.41 1.41 21.18 21.18" width="40" height="40" aria-label="${lab}${CH?", day "+Math.min(CH.days,CH.idx+1)+" of "+CH.days+" of the daily challenge":""}">${CH?tkChalRing(CH,12,12,12.845,1.165,"pw:ch:"+t.id)/* v1578: outside the duration ring */:""}${arcs}${""/* v1659: the number now sits left of the name (tkPcl); the centre only shows the check when nothing is left to do */}${(chk||(TR&&!done&&tkDoneish(t)))?`<circle cx="12" cy="12" r="9" fill="none" stroke="#3ddc84" stroke-width="1.8"/><path d="M9.1 12.3l1.9 1.9 3.8-4.2" fill="none" stroke="#3ddc84" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>`:done&&TR?`<path d="M9.1 12.3l1.9 1.9 3.8-4.2" fill="none" stroke="${col}" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>`/* v1657: done below 100%: its real ring and colour, with the check inside in that colour *//* v1557: done task = green ring + green check, same look as a caught-up project (was a filled green disc) */:""}</svg>`}
function tkChecks(t,bs){const C=(t.checks||[]).filter(x=>x&&x.id),{n,d}=tkCk(t),DOTS='<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>';
  const CK=`<div class="tc" data-tctid="${t.id}"><div class="tc-h"><span class="tc-t">Checklist</span>${n?`<span class="tc-n">${d} of ${n} done</span><span class="tc-bar"><i style="width:${Math.round(d/n*100)}%"></i></span>`:""}</div>
    <div class="tc-list">${C.map(x=>{const k=t.id+":"+x.id,ren=window.tcRen===k;return `<div class="tc-i${x.done?" on":""}"><button type="button" class="tc-box" data-tcchk="${k}" role="checkbox" aria-checked="${!!x.done}" aria-label="${x.done?"Uncheck":"Check"} ${esc(x.text)}">${x.done?'<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>':""}</button>${ren?`<input class="tc-ren" data-tcren="${k}" value="${esc(x.text)}" maxlength="200" enterkeyhint="done" aria-label="Edit item">`:`<span class="tc-x">${esc(x.text)}</span>`}<span class="tk2-more tc-more"><button type="button" class="att-idots" data-tk2more aria-haspopup="menu" aria-expanded="false" aria-label="Options for this item">${DOTS}</button><div class="tk2-menu" role="menu"><button type="button" role="menuitem" data-tcedit="${k}">${I2.pen}<span>Edit</span></button><button type="button" role="menuitem" class="del" data-tcdel="${k}">${I2.del}<span>Delete</span></button></div></span></div>`}).join("")}</div>
    <div class="tc-add"><span class="tc-plus">+</span><input class="tc-in" data-tcadd="${t.id}" placeholder="Add a checklist item" maxlength="200" enterkeyhint="done" aria-label="Add a checklist item"></div></div>`,DT=tkStreakHtml(t,"dots"),RS=tkStreakHtml(t,"rest");
  /* v1546: bs = Bootstrap columns for the task area (Passions view 1): challenge, the day's rows, checklist each in its own col-12 */
  if(bs)return DT?`<div class="col-12 tk-chal"><div class="tk-top">${tkStreakHtml(t,"head")}</div></div><div class="col-12 tk-day tk-2l">${tkStreakHtml(t,"body")}</div><div class="col-12 tk-ck tk-2r">${CK}</div>`:`<div class="col-12 tk-ck tk-2r">${CK}${RS}</div>`;
  return DT?`<div class="tk-top">${tkStreakHtml(t,"head")}</div><div class="tk-2c"><div class="tk-2l">${tkStreakHtml(t,"body")}</div><div class="tk-2r">${CK}</div></div>`:CK+RS}
(()=>{const T=id=>findTaskAny(id),K=k=>{const [tid,cid]=k.split(":"),t=T(tid);return {t,x:t&&(t.checks||[]).find(q=>q.id===cid)}};
  const refocus=tid=>setTimeout(()=>{const i=document.querySelector(`[data-tcadd="${tid}"]`);if(i){i.focus()}},30);
  document.addEventListener("keydown",e=>{const a=e.target.closest&&e.target.closest("[data-tcadd]");if(a&&e.key==="Enter"){e.preventDefault();const v=a.value.trim();if(!v)return;const t=T(a.dataset.tcadd);if(!t)return;
      t.checks=(t.checks||[]).concat([{id:"c"+Date.now().toString(36)+Math.random().toString(36).slice(2,5),text:v,done:false}]);a.value="";save();render();refocus(t.id);return}
    const r=e.target.closest&&e.target.closest("[data-tcren]");if(r){if(e.key==="Enter"){e.preventDefault();r.blur()}else if(e.key==="Escape"){e.preventDefault();window.tcRen=null;render()}}},true);
  document.addEventListener("focusout",e=>{const r=e.target.closest&&e.target.closest("[data-tcren]");if(!r)return;const {x}=K(r.dataset.tcren);if(x){const v=r.value.trim();if(v&&v!==x.text){x.text=v;save()}}if(window.tcRen===r.dataset.tcren){window.tcRen=null;setTimeout(render,0)}});
  document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-tcchk],[data-tcedit],[data-tcdel]");if(!b)return;e.preventDefault();e.stopPropagation();try{fmClose()}catch(_){}
    const k=b.dataset.tcchk||b.dataset.tcedit||b.dataset.tcdel,{t,x}=K(k);if(!x)return;
    if(b.dataset.tcchk){x.done=!x.done;x.at=x.done?Date.now():null/* when it was ticked (for deadlines) */;save();render();return}
    if(b.dataset.tcedit){window.tcRen=k;render();setTimeout(()=>{const i=document.querySelector(`[data-tcren="${k}"]`);if(i){i.focus();i.select()}},40);return}
    if(b.dataset.tcdel){t.checks=(t.checks||[]).filter(q=>q.id!==x.id);save();render()}},true)})();

/* v1316: daily challenge. t.streak={days,start:"YYYY-MM-DD",vid:bool,secs:[section ids],ck:"day"|"end",ckDate,ckd:{date:[done,total]},tm:{mode:"day"|"run"|"total",mins},have:[],settled,result}.
   The user picks any mix of requirements when starting:
   - Video: one per picked section per day, counted for the day it was FILMED (metadata a.made), not uploaded; no metadata = upload time. Filmed before the start = old (never counts).
   - Checklist: "day" = every item checked off each day (the boxes reset at midnight, each day is remembered); "end" = every item checked by the last day.
   - Timer: "day" = the day's timer minutes add up to the goal; "run" = one unbroken timer run reaches the goal; "total" = all days together reach the goal.
   A day is green when every daily requirement is met. End-of-challenge goals (checklist "end", timer "total") are judged when the days are over.
   When the last day has passed the task closes itself (no Mark done meanwhile) and the result keeps updating if late videos / time arrive. */
function tkMm(m){m=Math.max(0,Math.round(m));return Math.floor(m/60)+":"+String(m%60).padStart(2,"0")}
function tkD(y){return new Date(y+"T12:00:00").toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"})}
function tkEndOf(start,n){const d=new Date(start+"T12:00:00");d.setDate(d.getDate()+n-1);return ymd(d)}
function tkSs(x){x=Math.max(0,Math.round(x));const h=Math.floor(x/3600),m=Math.floor(x%3600/60),sc=x%60,z=n=>String(n).padStart(2,"0");return h?h+":"+z(m)+":"+z(sc):m+":"+z(sc)}
function tkDurSec(g){const v=n=>Math.max(0,parseInt((g.querySelector(`[data-tsd="${n}"]`)||{}).value,10)||0);return v("h")*3600+v("m")*60+v("s")}
function tkEff(a){if(!a||!(a.dur>0))return null;const t0=a.t0||0,t1=a.t1!=null?Math.min(a.t1,a.dur):a.dur;return Math.max(0,t1-t0)}
function tkSwMax(t,k,d){const A=new Date(d+"T00:00:00"),B=new Date(A);B.setDate(B.getDate()+1);let m=0;(t.runs||[]).forEach(r=>{if(r&&r.sec===k&&r.s>=+A&&r.s<+B)m=Math.max(m,((r.e||Date.now())-r.s)/1000)});return m}
function tkRunsDay(t,d){const a=new Date(d+"T00:00:00"),b=new Date(a);b.setDate(b.getDate()+1);const A=+a,B=+b,now=Date.now();let tot=0,run=0;
  (t.runs||[]).forEach(r=>{if(!r||!r.s)return;const e=r.e||now,o=Math.min(e,B)-Math.max(r.s,A);if(o>0)tot+=o;if(r.s>=A&&r.s<B)run=Math.max(run,e-r.s)});return {tot:tot/6e4,run:run/6e4}}
/* v1392: a day counts only while its video really sits in the required section (day found from the video's filmed date counted from the challenge start), so moving or removing the video un-ticks that day's ring by itself */
function tkStreak(t){const s=t&&t.streak;if(!s||!s.days||!s.start)return null;
  const dates=[];for(let i=0;i<s.days;i++){const d=new Date(s.start+"T12:00:00");d.setDate(d.getDate()+i);dates.push(ymd(d))}
  const vid=s.vid!==false,SX=t.secs||[],nm=id=>{const x=SX.find(q=>q&&q.id===id);return x?x.name||"Section":"Section"},
    need=vid?(s.secs||[]).filter(id=>SX.some(x=>x&&x.id===id)):[],keys=new Set(),mins=s.mins||{},best={},unk={},tk=new Set(s.tdone||[]);let old=0,after=0;
  if(vid)(t.att||[]).forEach(a=>{if(!a||a.inCombo||!(a.kind==="vid"||a.kind==="yt"))return;const w=a.made||a.at;if(!w)return;const d=ymd(new Date(w)),sec=need.length?(need.includes(a.sec)?a.sec:null):"*";if(!sec)return;
    if(d<dates[0])old++;else if(d>dates[dates.length-1])after++;else{const kk=d+"|"+sec;keys.add(kk);const L=tkEff(a);if(a.kind==="yt")unk[kk]=1;else if(L==null)unk[kk]=2;else best[kk]=Math.max(best[kk]||0,L)}});
  const tod=today(),ckn=tkCk(t),tm=s.tm&&s.tm.mins>0?s.tm:null,U=[];
  if(vid)(need.length?need:["*"]).forEach(k=>{const m=+mins[k]||0,lab=k==="*"?"Video":nm(k);
    U.push({k,m,lab,ok:d=>{const kk=d+"|"+k;if(!keys.has(kk))return false;if(!m)return true;if(tk.has(kk)||(best[kk]||0)>=m-.05||tkSwMax(t,k,d)>=m-.1){tk.add(kk);return true}return false},
      why:d=>m&&keys.has(d+"|"+k)?lab+" ("+tkSs(m)+" needed)":lab})});
  if(s.ck==="day")U.push({lab:"Checklist",ok:d=>{const q=d===tod?[ckn.d,ckn.n]:(s.ckd||{})[d];return !!q&&q[1]>0&&q[0]===q[1]}});
  if(tm&&tm.mode!=="total")U.push({lab:"Timer",ok:d=>{const m=tkRunsDay(t,d);return (tm.mode==="run"?m.run:m.tot)>=tm.mins}});
  const endOnly=!U.length,idx=Math.max(0,dates.indexOf(tod)),
    cells=dates.map(d=>{const ok=U.map(u=>u.ok(d)),n=ok.filter(Boolean).length,full=!!U.length&&n===U.length;
      return {d,n,of:U.length,miss:U.filter((u,i)=>!ok[i]).map(u=>u.why?u.why(d):u.lab),pips:ok,st:endOnly?(d<tod?"past":d===tod?"now":"future"):full?"got":d<tod?(n?"part":"miss"):d===tod?(n?"nowp":"now"):"future"}}),
    got=endOnly?s.days:cells.filter(c=>c.st==="got").length,over=tod>dates[dates.length-1],
    tmTot=tm?dates.reduce((a,d)=>a+tkRunsDay(t,d).tot,0):0,
    endBad=[];if(s.ck==="end"&&!(ckn.n>0&&ckn.d===ckn.n))endBad.push("Checklist");if(tm&&tm.mode==="total"&&tmTot<tm.mins)endBad.push("Timer");
  const td=tm&&tm.mode!=="total"?tkRunsDay(t,tod):null,
    rows=vid?U.filter(u=>u.m>0).map(u=>{const kk=tod+"|"+u.k;return {k:u.k,lab:u.lab,m:u.m,v:keys.has(kk),bestV:best[kk]||0,unk:unk[kk]||0,sw:tkSwMax(t,u.k,tod),run:(t.runs||[]).find(r=>r&&!r.e&&r.sec===u.k),ok:u.ok(tod)}}):[];
  return {best,unk,rows,mins,tk,cells,got,days:s.days,missed:endOnly?0:s.days-got,over,last:dates[dates.length-1],keys,dates,need,old,after,vid,U,endOnly,idx,tm,tmTot,td,ck:s.ck||"",ckn,endBad,
    frac:endOnly?(s.ck==="end"&&ckn.n?ckn.d/ckn.n:tm&&tm.mins?Math.min(1,tmTot/tm.mins):0):got/s.days}}
/* v1432: how far along a task is, 0..1. Done = 1. Not done: its checklist (items checked ÷ items) and its challenge (challenge progress)
   are equal parts of the task, the same halves its donut shows. A task with neither counts 0 until it's marked done. Reminder-only items don't count. */
/* v1464 (agreed with the user): how far along a challenge is = the parts done on each day so far ÷ the days so far.
   Each day earns its share of its parts (3 of 4 sections = 0.75 of a day). Days still ahead don't count; today counts once anything is done on it.
   Example: 15-day challenge, 5 days at 5/5 and 1 at 3/5 → 5.6 ÷ 6 = 93%. Works for any length.
   (was a test switch ?test=chal: misses cost half a day, late checklist items counted half, On pace badge) */
const CHAL2=false;try{localStorage.removeItem("aot-chal2")}catch(_){}
function tkChalDays(S,t){if(!S||S.endOnly)return null;const tod=today(),s=(t&&t.streak)||{},ci=S.U.findIndex(u=>u.lab==="Checklist"),ckn=t?tkCk(t):{d:0,n:0};
  /* a day's daily checklist counts part-way too (3 of 5 items = 0.6 of that part), like sections */
  const part=c=>{if(ci<0||c.pips[ci])return 0;const q=c.d===tod?[ckn.d,ckn.n]:(s.ckd||{})[c.d];return q&&q[1]>0?q[0]/q[1]:0};
  const el=S.cells.filter(c=>c.d<tod||(c.d===tod&&(c.n>0||part(c)>0)));
  const W=c=>typeof recW==="function"?recW(c.d):1,f=c=>c.of?(c.n+part(c))/c.of:0;
  return {el,earned:el.reduce((a,c)=>a+f(c),0),we:el.reduce((a,c)=>a+W(c)*f(c),0),ws:el.reduce((a,c)=>a+W(c),0),parts:el.reduce((a,c)=>a+c.n,0),of:el.reduce((a,c)=>a+c.of,0)}}
function tkChalScore(S,t){if(!S)return 0;if(S.endOnly)return Math.max(0,Math.min(1,S.frac||0));const D=tkChalDays(S,t);return D.el.length?(D.ws?D.we/D.ws:D.earned/D.el.length):0}/* v1655: days weighted by how recent they are */
/* a checklist: items ticked ÷ items */
function tkCkScore(t){const c=tkCk(t);return c.n?c.d/c.n:null}
/* a task: the average of its parts (challenge, checklist). Done = 100%. A task with neither = 0 until it's done.
   A daily checklist is already part of each challenge day, so it isn't counted again. */
function tkProg(t){if(!t)return 0;const SK=tkStreak(t);/* v1653: a task with a challenge scores by its challenge even once finished or marked done (4 of 7 days = 57%, not 100%); without one, done = 100% */if(t.doneAt&&!SK)return 1;const P=[],c0=tkCkScore(t),c=t.doneAt&&c0!=null?1:c0;if(SK)P.push(tkChalScore(SK,t));if(c!=null&&!(SK&&(SK.endOnly||SK.ck==="day")))P.push(c);return P.length?P.reduce((a,x)=>a+x,0)/P.length:0}
/* (was the live rule before v1464:) */
function tkProg0(t){if(!t)return 0;if(t.doneAt)return 1;const P=[],SK=tkStreak(t),c=tkCk(t);if(SK)P.push(Math.max(0,Math.min(1,SK.frac||0)));if(c.n&&!(SK&&SK.endOnly))P.push(c.d/c.n);return P.length?P.reduce((a,x)=>a+x,0)/P.length:0}
/* a folder (with its sub-folders) or a whole passion: the average of every task inside, so tasks roll up into projects and projects into the passion */
/* v1465: only tasks with a challenge or a checklist count toward progress — plain tasks don't count at all (done or not) */
/* v1470: a project (or sub-project) shows the AVERAGE of what sits directly inside it: its own counted tasks (tkProg, already calculated) + each sub-project's own average. A sub-project with nothing countable inside is ignored. null = nothing to average. */
function pjAvg(x,T,dp){const v=[];(T||[]).forEach(t=>{if(t.proj===x.id&&tkHadProg(t))v.push(tkProg(t))});if((dp||0)<20)kidsOf(x).forEach(k=>{const a=pjAvg(k,T,(dp||0)+1);if(a!=null)v.push(a)});return v.length?v.reduce((a,b)=>a+b,0)/v.length:null}
function tkCounts(t){return !!t&&!t.remOnly&&(!!(t.streak&&t.streak.days&&t.streak.start)||tkCk(t).n>0)}
function tkProgOf(ts){const L=(ts||[]).filter(tkHadProg)/* was: .filter(t=>t&&!t.remOnly) */;/* v1655: tasks finished long ago weigh less than current ones */const W=t=>typeof recW==="function"&&t.doneAt?recW(t.doneAt):1;let a=0,b=0;L.forEach(t=>{const w=W(t);a+=w*tkProg(t);b+=w});return {n:L.length,dn:L.reduce((q,t)=>q+tkProg(t),0),pc:L.length&&b?a/b:null}}
function passProg(p){return tkProgOf(p&&p.tasks)}
/* the donut by a passion (list) and on the passion: % of its tasks done, or null when it has no tasks */
/* v1467 progress colours (passion bar + donuts): ≤25% red, ≤50% orange, ≤75% yellow, above 75% green */
function pcCol(pc){return pc<=25?"#ff6b7a":pc<=50?"#ff7a1a"/* amber orange (was #ff9f43) */:pc<=75?"#ffe135"/* bright yellow (was #f2c14e) */:"#3ddc84"}
function passDonut(p){const g=passProg(p);if(g.n)return Math.round(g.pc*100);/* v1651: no projects or tasks: planned sessions (reminders to do it) are its progress, done vs missed */try{const S=schedStats(data,p),a=S.wd??S.done,n=a+(S.wm??S.missed);if(n>0)return Math.round(a/n*100)}catch(_){}return null}
/* video lengths: new uploads store a.dur; older ones are measured here once (the file is read on this device) */
const tkMeasuring=new Map();
function tkMeasure(t){if(typeof attURL!=="function")return;(t.att||[]).forEach(c=>{if(c&&c.combo){const ps=c.combo.map(id=>(t.att||[]).find(x=>x.id===id));if(ps.every(q=>q&&tkEff(q)!=null)){const sm=Math.round(ps.reduce((q,x)=>q+tkEff(x),0)*10)/10;if(Math.abs((c.dur||0)-sm)>.05)c.dur=sm}}});(t.att||[]).forEach(a=>{if(!a||a.kind!=="vid"||a.combo||a.dur>0||Date.now()-(tkMeasuring.get(a.id)||0)<20000)return;tkMeasuring.set(a.id,Date.now());
  attURL(a).then(u=>{if(!u)return;const v=document.createElement("video");let done=false;const fin=d=>{if(done)return;done=true;v.removeAttribute("src");v.remove();if(d>0){a.dur=Math.round(d*10)/10;save();try{render()}catch(_){}}};
    v.preload="metadata";v.muted=true;v.setAttribute("playsinline","");v.style.cssText="position:fixed;left:-9999px;width:2px;height:2px;opacity:0;pointer-events:none";
    const rd=()=>{if(isFinite(v.duration)&&v.duration>0)fin(v.duration)};v.addEventListener("loadedmetadata",rd);v.addEventListener("durationchange",rd);v.onerror=()=>fin(0);setTimeout(()=>fin(0),8000);document.body.appendChild(v);v.src=u}).catch(()=>{})})}
function tkStreakCk(t){const s=t&&t.streak;if(!s||s.ck!=="day"||s.settled)return;const q=tkCk(t);(s.ckd=s.ckd||{})[today()]=[q.d,q.n];s.ckDate=today()}
function tkStreakSettle(){try{let ch=false;((data&&data.passions)||[]).forEach(p=>(p.tasks||[]).forEach(t=>{let S=tkStreak(t);if(!S)return;const s=t.streak;
    if(s.ck==="day"&&!S.over&&!s.settled&&s.ckDate!==today()){if(s.ckDate){const q=tkCk(t);s.ckd=s.ckd||{};if(!s.ckd[s.ckDate])s.ckd[s.ckDate]=[q.d,q.n]}(t.checks||[]).forEach(x=>{if(x&&x.done)x.done=false});s.ckDate=today();ch=true;S=tkStreak(t)}
    const have=[...S.keys].filter(k=>S.dates.includes(k.split("|")[0])).sort();if(have.join()!==(s.have||[]).join()){s.have=have;ch=true}
    if(S.mins&&Object.keys(S.mins).length){const td=[...S.tk].filter(k=>S.dates.includes(k.split("|")[0])).sort();if(td.join()!==(s.tdone||[]).join()){s.tdone=td;ch=true}tkMeasure(t)}
    if(S.over){const r=s.result,nr={got:S.got,missed:S.missed,bad:S.endBad};if(!r||JSON.stringify(r)!==JSON.stringify(nr)){s.result=nr;ch=true}
      if(!s.settled){s.settled=true;if(!t.doneAt)t.doneAt=new Date(S.last+"T23:59:59").getTime();ch=true}}}));
    if(ch)save()}catch(_){}}
function tkStreakReq(t,S){const s=t.streak,nm=id=>{const x=(t.secs||[]).find(q=>q&&q.id===id);return x?x.name||"Section":"Section"},o=[];
  if(S.vid)o.push("Video"+(S.need.length?" · "+S.need.map(id=>esc(nm(id))+(S.mins[id]?" ≥ "+tkSs(S.mins[id]):"")).join(", "):(S.mins["*"]?" · at least "+tkSs(S.mins["*"]):"")));
  if(S.ck)o.push("Checklist · "+(S.ck==="day"?"every day":"all done by day "+S.days));
  if(S.tm)o.push("Timer · "+(S.tm.mode==="total"?tkSs(S.tm.mins*60)+" in total":S.tm.mode==="run"?tkSs(S.tm.mins*60)+" in one unbroken run, daily":tkSs(S.tm.mins*60)+" a day"));
  return o}
function tkTmText(t,S){if(!S.tm)return "";if(S.tm.mode==="total")return "Time "+tkSs(S.tmTot*60)+" / "+tkSs(S.tm.mins*60);const run=S.tm.mode==="run";return (run?"Longest run today ":"Time today ")+tkSs((run?S.td.run:S.td.tot)*60)+" / "+tkSs(S.tm.mins*60)}
/* section stopwatch rows: one per section that has a minimum length */
function tkRowText(r,live){const el=r.run?(Date.now()-r.run.s)/1000:0,sw=Math.max(r.sw,el);
  if(r.ok)return "✓ done today";
  if(r.run)return tkSs(el)+" / "+tkSs(r.m);
  if(sw>=r.m-.1&&!r.v)return "time done · now post the video";
  if(r.v&&r.unk===1)return "video link: length unknown · stopwatch "+tkSs(sw)+" / "+tkSs(r.m);
  if(r.v)return "video "+(r.unk===2?"measuring…":tkSs(r.bestV))+" · needs "+tkSs(r.m)+(sw?" · stopwatch "+tkSs(sw):"");
  return "0:00 / "+tkSs(r.m)}
/* v1332: pick any day of the challenge to see what was done that day. green = done, yellow = something done but short, red = nothing (days not reached yet stay plain) */
window.tsDay=window.tsDay||{};
function tkSelDay(t,S){let i=window.tsDay[t.id];if(i==null||i<0||i>=S.days)i=S.over?S.days-1:S.idx;return i}
/* ring around a day circle: one arc per section, coloured like the rows (green done · yellow short · red none · grey still to come) */
/* v1391: what sits inside a day ring: a check when every section is done, x/y when some are, an x when a past day was missed, otherwise the day number */
function tkDayLbl(t,S,i){let R;try{R=tkDayR(t,S,i)}catch(_){R=[]}const n=R.length;if(!n)return i+1;const g=R.filter(r=>r[2]==="g").length;
  if(g===n)return "✓";if(g>0||R.some(r=>r[2]==="y"))return g+"/"+n;if(R.every(r=>r[2]==="r"))return "✗";return i+1}
function tkDayRing(t,S,i){let R;try{R=tkDayR(t,S,i)}catch(_){R=[]}const n=R.length;if(!n)return"";const col={g:"#3ddc84",y:"#f2c14e",r:"#ff6b7a",b:"#5b8cff",f:"rgba(255,255,255,.2)"},k=R.map(r=>r[2]),all=k.every(x=>x==="g"),some=k.some(x=>x==="g"||x==="y"),c=all?"g":some?"y":k.includes("b")?"b":k.every(x=>x==="f")?"f":"r";
  /* v1389: one plain ring per day, no glow, no gaps between sections */
  return `<svg class="dv-ring" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="18" fill="none" stroke="${col[c]}" stroke-width="3.2"/></svg>`}
function tkDayR(t,S,i){const d=S.dates[i],tod=today(),fut=d>tod,sc=(ok,part)=>fut?"f":ok?"g":part?"y":d===tod?"b":"r",R=[];
  S.U.forEach(u=>{if(u.k!==undefined){const kk=d+"|"+u.k,v=S.keys.has(kk),bv=S.best[kk]||0,un=S.unk[kk]||0,sw=tkSwMax(t,u.k,d),sh=Math.max(bv,sw),ok=u.ok(d);
      let tx;if(fut)tx=u.m?"needs "+tkSs(u.m):"needs a video";else if(u.m){tx=un&&!sh?(un===2?"video measuring…":"video link · length unknown"):tkSs(sh)+" / "+tkSs(u.m)+(ok&&bv<u.m-.05&&sw>=u.m-.1?" · stopwatch":"")}else tx=v?"video posted":"no video";
      R.push([u.lab,tx,sc(ok,v||sh>0)])}
    else if(u.lab==="Checklist"){const q=d===tod?[S.ckn.d,S.ckn.n]:((t.streak.ckd||{})[d]||null),a=q?q[0]:0,n=q&&q[1]?q[1]:S.ckn.n;R.push(["Checklist",fut?"every day":a+" / "+n+" done",sc(u.ok(d),a>0)])}
    else if(u.lab==="Timer"){const m=tkRunsDay(t,d),val=S.tm.mode==="run"?m.run:m.tot;R.push(["Timer",fut?"needs "+tkSs(S.tm.mins*60):tkSs(val*60)+" / "+tkSs(S.tm.mins*60)+(S.tm.mode==="run"?" in one run":""),sc(u.ok(d),val>0)])}});
  return R}
function tkDayRows(t,S,i){const d=S.dates[i],tod=today(),R=tkDayR(t,S,i);
  return `<div class="dv-day"><div class="dv-dayh"><b>Day ${i+1}</b><span>${tkD(d)}${d===tod?" · today":""}</span>${/* v1550: no "Last day" button once the challenge is over */!S.over&&i!==S.idx?`<button type="button" class="dv-today" data-tsday="${t.id}|${S.over?S.days-1:S.idx}">${S.over?"Last day":"Back to today"}</button>`:""}</div><div class="dv-sws">${R.map(r=>`<div class="dv-sw st-${r[2]}"><span class="dv-swn">${esc(r[0])}</span><span class="dv-swt">${r[1]}</span></div>`).join("")}</div></div>`}
/* colour for a video in the media list: only green or yellow (never red) */
window.tkVidMark=(t,a)=>{try{const S=t&&t.streak&&!S0(t)?tkStreak(t):null;if(!S||S.endOnly||!S.vid||a.inCombo||a.kind!=="vid")return"";const i=tkSelDay(t,S),d=S.dates[i],w=a.made||a.at;if(!w||ymd(new Date(w))!==d)return"";
    const need=S.need.length?S.need:["*"],k=S.need.length?(S.need.includes(a.sec)?a.sec:null):"*";if(!k)return"";const u=S.U.find(q=>q.k===k),L=tkEff(a),m=u?u.m:0;if(L==null)return"";return L>=m-.05?" dv-vg":" dv-vy"}catch(_){return""}};
function S0(t){return !t.streak||!t.streak.days}
function tkSwRows(t,S){const busy=(t.runs||[]).some(r=>r&&!r.e);
  return `<div class="dv-sws">${S.rows.map(r=>`<div class="dv-sw${r.ok?" ok":""} st-${r.ok?"g":(r.v||r.sw>0||r.bestV>0)?"y":"b"}"><span class="dv-swn">${esc(r.lab)}</span><span class="dv-swt" data-dvsw="${t.id}|${r.k}">${tkRowText(r)}</span>${r.ok?"":r.run?`<button type="button" class="dv-swb stop" data-tswx="${t.id}|${r.k}">■ Stop</button>`:`<button type="button" class="dv-swb${busy?" off":""}" data-tsw="${t.id}|${r.k}">▶ Start</button>`}</div>`).join("")}</div>`}
function tkBeep(){try{const A=window.__dvAC;if(A){[0,.28,.56].forEach(o=>{const x=A.createOscillator(),g=A.createGain();x.frequency.value=880;g.gain.value=.2;x.connect(g);g.connect(A.destination);x.start(A.currentTime+o);x.stop(A.currentTime+o+.18)})}if(navigator.vibrate)navigator.vibrate([200,100,200,100,200])}catch(_){}}
function tkBeepInit(){try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;window.__dvAC=window.__dvAC||new C();if(window.__dvAC.state==="suspended")window.__dvAC.resume()}catch(_){}}
function tkOwner(id){let r=null;((data&&data.passions)||[]).forEach(p=>(p.tasks||[]).forEach(t=>{if(t.id===id)r={p,t}}));return r}
function tkSwStart(t,k){const S=tkStreak(t);if(t.doneAt||(S&&S.over))return;if((t.runs||[]).some(r=>r&&!r.e)){toast("Stop the running timer first");return}
  const m=k&&k!=="-"?+((t.streak&&t.streak.mins)||{})[k]||0:0,r={s:Date.now()};if(k&&k!=="-"){r.sec=k;if(m)r.goal=m*1000}
  (t.runs=t.runs||[]).push(r);tkBeepInit();save();render();toast(m?"Stopwatch started · it stops at "+tkSs(m):"Timer started")}
function tkAutoStop(){const now=Date.now();let hit=null;((data&&data.passions)||[]).forEach(p=>(p.tasks||[]).forEach(t=>(t.runs||[]).forEach(r=>{if(r&&!r.e&&r.goal&&now-r.s>=r.goal){r.e=r.s+r.goal;const mins=Math.round(r.goal/6e4);if(mins>=1)data.sessions.push({id:uid(),pid:p.id,d:ymd(new Date(r.s)),time:hmOf(r.s),mins,note:"Task: "+t.title,taskId:t.id});hit=t}})));
  if(hit){tkBeep();save();try{render()}catch(_){}toast("Time's up · section done")}}
function tkStreakHtml(t,part){const S=tkStreak(t),open=window.tsOpen===t.id;
  if(!S){if(t.doneAt||part==="dots")return "";window.tsF=window.tsF||{};const SC=(t.secs||[]).filter(x=>x&&x.id),F=window.tsF[t.id]=window.tsF[t.id]||{days:7,vid:true,secs:SC.map(x=>x.id),ck:"",tm:"",tms:7200,mins:{},cust:{}};F.cust=F.cust||{};F.mins=F.mins||{};
    const ckn=tkCk(t).n,cur=k=>F.mins[k]||0,
      DG=(k,tot)=>`<span class="dv-dur" data-tsdur="${k}"><input type="number" class="dv-in dv-d1" data-tsd="h" min="0" max="99" inputmode="numeric" placeholder="0" value="${tot>=3600?Math.floor(tot/3600):""}" aria-label="Hours"><i>h</i><input type="number" class="dv-in dv-d1" data-tsd="m" min="0" max="59" inputmode="numeric" placeholder="0" value="${Math.floor(tot%3600/60)||""}" aria-label="Minutes"><i>m</i><input type="number" class="dv-in dv-d1" data-tsd="s" min="0" max="59" inputmode="numeric" placeholder="0" value="${tot%60||""}" aria-label="Seconds"><i>s</i></span>`,
      PV=[[0,"Any"],[15,"15 s"],[30,"30 s"],[60,"1 min"],[120,"2 min"]],PT=[[1800,"30 min"],[3600,"1 h"],[7200,"2 h"],[10800,"3 h"]],
      CH=(k,pre,v,cu0)=>{const cu=!!cu0||!pre.some(q=>q[0]===v);return `<div class="dv-len"><div class="dv-chips">${pre.map(q=>`<button type="button" class="dv-chip${!cu&&q[0]===v?" on":""}" data-tschip="${k}|${q[0]}">${q[1]}</button>`).join("")}<button type="button" class="dv-chip${cu?" on":""}" data-tschip="${k}|c">Custom</button></div>${cu?DG(k,v):""}</div>`},
      tg=(a,on)=>`<input type="checkbox" class="dv-tg" ${a} ${on?"checked":""}>`,
      seg=(nm,o,c)=>`<div class="dv-seg">${o.map(q=>`<label class="${c===q[0]?"on":""}"><input type="radio" name="${nm}${t.id}" data-tsf="${nm}" value="${q[0]}" ${c===q[0]?"checked":""}><span>${q[1]}</span></label>`).join("")}</div>`;
    return `<div class="dv" data-tstid="${t.id}">${open?`<div class="dv-top"><div class="dv-form"><span class="dv-q">Challenge for</span><input type="number" class="dv-in" data-tsdays="${t.id}" min="2" max="365" value="${F.days}" inputmode="numeric" aria-label="Number of days"><span class="dv-q">days, starting</span><input type="date" class="dv-in dv-date" data-tsstart="${t.id}" value="${F.start||today()}" max="${today()}" aria-label="Start date"></div><div class="dv-when dv-when2" data-tsend="${t.id}"><span><b>Starts</b> ${tkD(F.start||today())}</span><span class="dv-ar">→</span><span><b>Ends</b> ${tkD(tkEndOf(F.start||today(),F.days))}</span></div></div>
      <div class="dv-cards">
      <div class="dv-card${F.vid?" on":""}"><label class="dv-ch"><span class="dv-ct"><b>Video</b><small>one a day${SC.length?" per section":""}, with a minimum length if you want</small></span>${tg('data-tsf="vid"',F.vid)}</label>
        ${F.vid?(SC.length?SC.map(x=>{const on=F.secs.includes(x.id);return `<div class="dv-srow${on?"":" off"}"><label class="dv-pick"><input type="checkbox" data-tssec="${t.id}:${x.id}" ${on?"checked":""}><span>${esc(x.name||"Section")}</span></label>${on?CH(x.id,PV,cur(x.id),F.cust[x.id]):""}</div>`}).join(""):`<div class="dv-srow">${CH("*",PV,cur("*"),F.cust["*"])}</div>`)+`<div class="dv-hint dv-hint2" data-tshint ${Object.values(F.mins).some(v=>v>60)?"":"hidden"}>Videos in the app are limited to 1 minute. For a longer goal, use the stopwatch (and still post a video).</div>`:""}
      </div>
      <div class="dv-card${F.ck?" on":""}"><label class="dv-ch"><span class="dv-ct"><b>Checklist</b><small>${ckn?ckn+" item"+(ckn>1?"s":""):"add items above first"}</small></span>${tg('data-tsf="ckon"',!!F.ck)}</label>
        ${F.ck?seg("ck",[["day","Every day"],["end","By the last day"]],F.ck):""}</div>
      <div class="dv-card${F.tm?" on":""}"><label class="dv-ch"><span class="dv-ct"><b>Timer</b><small>time spent on the task</small></span>${tg('data-tsf="tmon"',!!F.tm)}</label>
        ${F.tm?seg("tm",[["day","Each day, added up"],["run","Each day, one run"],["total","All days together"]],F.tm)+`<div class="dv-srow">${CH("tm",PT,F.tms==null?7200:F.tms,F.cust.tm)}</div>`:""}</div>
      </div>
      <div class="dv-act"><button type="button" class="dv-go" data-tsgo="${t.id}">Start challenge</button><button type="button" class="dv-cn" data-tsno="${t.id}">Cancel</button></div>`:`<button type="button" class="dv-open" data-tsopen="${t.id}">＋ Daily challenge</button>`}</div>`}
  const r=t.streak.result,bad=r?[r.missed?`${r.missed} ${r.missed===1?"day":"days"} missed`:"",...(r.bad||[]).map(x=>x+(x==="Timer"?" short":" unfinished"))].filter(Boolean):[],
    res=r?(bad.length?`<span class="dv-res bad">${bad.join(" · ")}</span>`:`<span class="dv-res ok">${S.endOnly?"Goal reached":"All "+S.days+" days done"}</span>`):"";
  const note=[S.old?`${S.old} older ${S.old===1?"video was":"videos were"} filmed before the start and ${S.old===1?"doesn't":"don't"} count`:"",S.after?`${S.after} filmed after the last day`:""].filter(Boolean).join(" · "),
    lines=[];if(S.tm)lines.push(`<span data-dvt="${t.id}">${tkTmText(t,S)}</span>`);if(S.ck==="end")lines.push(`Checklist ${S.ckn.d}/${S.ckn.n} · by day ${S.days}`);
  const DOTS=(S.endOnly?"":`<div class="dv-dots" role="list">${S.cells.map((c,i)=>`<span class="dv-c${i===tkSelDay(t,S)?" sel"+(window.tsDay[t.id]!=null?" picked":""):""}" role="listitem" tabindex="0" data-tsday="${t.id}|${i}" title="${c.d}${c.st==="got"?" · done":c.miss.length?" · missing: "+c.miss.join(", "):""}">${tkDayRing(t,S,i)}<span class="dv-d ${c.st}"><i>${tkDayLbl(t,S,i)}</i></span></span>`).join("")}</div>`);
  if(part==="dots")return DOTS?`<div class="dv dv-top" data-tstid="${t.id}">${DOTS}</div>`:"";
  const HEAD=`<div class="dv-h"><span class="dv-t">Daily challenge</span><span class="dv-n">${S.endOnly?(S.over?"Finished":"Day "+Math.min(S.idx+1,S.days)+" of "+S.days):(()=>{const D=tkChalDays(S,t),pc=Math.round(tkChalScore(S,t)*100),dn=Math.min(S.days,Math.max(1,S.idx+1));/* v1464: progress so far (was: "N of 7 days" + On pace badge) */return `<b class="dv-pc" style="color:${pc>=80?"#3ddc84":pc>=50?"#ffb547":"#ff5d6c"}">${D.el.length?pc+"%":"–"}</b> · Day ${S.over?S.days:dn} of ${S.days}${""/* no "N of M done": whole sections can't show part-way days */}`})()}</span>${res}</div>
    <div class="dv-when"><span><b>Starts</b> ${tkD(S.dates[0])}</span><span class="dv-ar">→</span><span><b>Ends</b> ${tkD(S.last)}</span><span class="dv-left">${S.over?"finished":S.idx>=S.days-1?"last day today":(S.days-1-S.idx)+" more "+((S.days-1-S.idx)===1?"day":"days")+" after today"}</span></div>
    <div class="dv-need">${tkStreakReq(t,S).map(x=>`<span class="dv-rq">${x}</span>`).join("")}</div>
${DOTS}`,BODY=`    ${S.endOnly?(S.rows.length&&!S.over&&!t.doneAt?tkSwRows(t,S):""):(tkSelDay(t,S)===S.idx&&!S.over&&!t.doneAt?(S.rows.length?tkSwRows(t,S):""):tkDayRows(t,S,tkSelDay(t,S)))}${lines.length?`<div class="dv-line">${lines.join('<span class="dv-sp">·</span>')}</div>`:""}
    ${S.vid?`<div class="dv-hint">${S.need.length?"One video per section per day. ":"One video a day is enough. "}${S.rows.length?"A section counts when its video is long enough, or the stopwatch ran the full time and the video is posted. ":""}A video counts for the day it was filmed (its metadata), not the day you upload it.${note?" · "+note:""}</div>`:""}`;
  /* v1539: challenge completed (every day done, or its days are up) — the whole block gets a dark overlay with a ring and a check mark on top */
  /* v1546: it also shows once the challenge period is over, missed days or not */const DONE=!!(S.over||r||(!S.endOnly&&S.cells.length&&S.cells.every(c=>c.st==="got"))),dc=DONE?" dv-done":"",
    BADGE=DONE?`<div class="dv-donebadge" role="img" aria-label="Challenge complete"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50" fill="none" stroke="#3ddc84" stroke-width="9"/><path d="M38 62l15 15 30-33" fill="none" stroke="#3ddc84" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg><b>Challenge complete</b></div>`:"";
  if(part==="head")return `<div class="dv${dc}" data-tstid="${t.id}">${HEAD}${BADGE}</div>`;
  if(part==="body")return `<div class="dv${dc}" data-tstid="${t.id}">${BODY}</div>`;
  return `<div class="dv${dc}" data-tstid="${t.id}">${HEAD}${BODY}${BADGE}</div>`}
(()=>{const FS=(tid)=>{window.tsF=window.tsF||{};return window.tsF[tid]};
  document.addEventListener("input",e=>{const i=e.target.closest&&e.target.closest("[data-tsdays],[data-tsstart]");if(!i)return;const box=i.closest("[data-tstid]"),w=box&&box.querySelector("[data-tsend]"),di=box&&box.querySelector("[data-tsdays]"),si=box&&box.querySelector("[data-tsstart]"),n=Math.max(2,Math.min(365,parseInt(di&&di.value,10)||0)),sd=si&&si.value&&si.value<=today()?si.value:today();if(w&&n>=2)w.innerHTML=`<span><b>Starts</b> ${tkD(sd)}</span><span class="dv-ar">→</span><span><b>Ends</b> ${tkD(tkEndOf(sd,n))}</span>`},true);
  const FSYNC=(box,F)=>{const days=box.querySelector("[data-tsdays]"),sdi=box.querySelector("[data-tsstart]");if(sdi&&sdi.value&&sdi.value<=today())F.start=sdi.value;if(days)F.days=Math.max(2,Math.min(365,parseInt(days.value,10)||7));F.mins=F.mins||{};box.querySelectorAll("[data-tsdur]").forEach(g=>{const k=g.dataset.tsdur,v=tkDurSec(g);if(k==="tm")F.tms=v;else if(v>0)F.mins[k]=v;else delete F.mins[k]})};
  document.addEventListener("click",e=>{const c=e.target.closest&&e.target.closest("[data-tschip]");if(!c)return;e.preventDefault();e.stopPropagation();const box=c.closest("[data-tstid]"),F=box&&FS(box.dataset.tstid);if(!F)return;FSYNC(box,F);const [k,v]=c.dataset.tschip.split("|");F.cust=F.cust||{};
    if(v==="c")F.cust[k]=true;else{F.cust[k]=false;const n=+v;if(k==="tm")F.tms=n;else if(n>0)F.mins[k]=n;else delete F.mins[k]}render()},true);
  document.addEventListener("change",e=>{const c=e.target.closest&&e.target.closest("[data-tssec],[data-tsf],[data-tsdays],[data-tsd],[data-tsstart]");if(!c)return;const box=c.closest("[data-tstid]"),tid=box&&box.dataset.tstid,F=tid&&FS(tid);if(!F)return;
    const days=box.querySelector("[data-tsdays]"),sdi=box.querySelector("[data-tsstart]");if(sdi&&sdi.value&&sdi.value<=today())F.start=sdi.value;if(days)F.days=Math.max(2,Math.min(365,parseInt(days.value,10)||7));
    F.mins=F.mins||{};box.querySelectorAll("[data-tsdur]").forEach(g=>{const k=g.dataset.tsdur,v=tkDurSec(g);if(k==="tm")F.tms=v;else if(v>0)F.mins[k]=v;else delete F.mins[k]});const hn=box.querySelector("[data-tshint]");if(hn)hn.hidden=!Object.values(F.mins).some(v=>v>60);
    if(c.dataset.tsd)return;
    if(c.dataset.tssec){F.secs=[...box.querySelectorAll("[data-tssec]")].filter(x=>x.checked).map(x=>x.dataset.tssec.split(":")[1]);render();return}
    const k=c.dataset.tsf;if(!k)return;
    if(k==="vid")F.vid=c.checked;else if(k==="ckon")F.ck=c.checked?"day":"";else if(k==="tmon")F.tm=c.checked?"day":"";else if(k==="ck")F.ck=c.value;else if(k==="tm")F.tm=c.value;render()},true);
  /* v1549: picking a day only redraws the challenge and the day's rows (Passions view 1), not the whole page, so nothing else flashes */
  window.tsPatch=id=>{const th=document.querySelector(`.tk2-thr[data-tkthr="${id}"]`),t=findTaskAny(id),h=th&&th.querySelector(".tk-lc>.tk-chal>.tk-top"),d=th&&th.querySelector(".tk-lc>.tk-day");
    if(!t||!h||!d)return false;const was=[...h.querySelectorAll(".dv-c")].findIndex(c=>c.classList.contains("picked"));h.innerHTML=tkStreakHtml(t,"head");d.innerHTML=tkStreakHtml(t,"body");
    /* v1553: the day that was bright fades back down at the same speed it came up */
    const cs=h.querySelectorAll(".dv-c"),o=was>=0&&cs[was];if(o&&!o.classList.contains("picked")){o.classList.add("unpick");setTimeout(()=>o.classList.remove("unpick"),380)}return true};
  /* v1548: a day the user picked shows bright above the "Challenge complete" underlay; a tap anywhere else in the challenge area un-picks it */
  document.addEventListener("click",e=>{const k=e.target.closest&&e.target.closest(".tk-chal");if(!k||e.target.closest("[data-tsday]"))return;const b=k.querySelector("[data-tstid]"),id=b&&b.dataset.tstid;if(id&&window.tsDay[id]!=null){delete window.tsDay[id];tsPatch(id)||render()}});
  document.addEventListener("click",e=>{const dd=e.target.closest&&e.target.closest("[data-tsday]");if(dd){e.preventDefault();e.stopPropagation();const [id,i]=dd.dataset.tsday.split("|");window.tsDay[id]=+i;tsPatch(id)||render();return}const b=e.target.closest&&e.target.closest("[data-tsopen],[data-tsno],[data-tsgo],[data-tsdel]");if(!b)return;e.preventDefault();e.stopPropagation();
    const id=b.dataset.tsopen||b.dataset.tsno||b.dataset.tsgo||b.dataset.tsdel,t=findTaskAny(id);if(!t)return;
    if(b.dataset.tsopen){window.tsOpen=id;render();setTimeout(()=>{const i=document.querySelector(`[data-tsdays="${id}"]`);i&&i.focus()},40);return}
    if(b.dataset.tsno){window.tsOpen=null;if(window.tsF)delete window.tsF[id];render();return}
    if(b.dataset.tsgo){const F=FS(id),box=b.closest("[data-tstid]"),di=box&&box.querySelector("[data-tsdays]");if(!F)return;
      const n=Math.max(2,Math.min(365,parseInt(di&&di.value,10)||F.days||7)),SCn=(t.secs||[]).filter(x=>x&&x.id).length;
      if(!F.vid&&!F.ck&&!F.tm){toast("Pick at least one thing the challenge needs each day");return}
      const tg=box&&box.querySelector('[data-tsdur="tm"]'),tsec=tg?tkDurSec(tg):(F.tms||7200);if(F.tm&&tsec<1){toast("Set how long the timer needs");return}
      if(F.ck&&!tkCk(t).n){toast("Add checklist items first");return}
      const sdi=box&&box.querySelector("[data-tsstart]"),sd0=sdi&&sdi.value&&sdi.value<=today()?sdi.value:today(),s={days:n,start:sd0,vid:!!F.vid,secs:F.vid&&SCn?F.secs.slice():[],have:[]};
      if(F.ck){s.ck=F.ck;if(F.ck==="day"){const q=tkCk(t);s.ckDate=today();s.ckd={};s.ckd[today()]=[q.d,q.n]}}
      if(F.tm)s.tm={mode:F.tm,mins:tsec/60};
      if(s.vid){const mm={},M=F.mins||{};(s.secs.length?s.secs:["*"]).forEach(k=>{const g=box.querySelector(`[data-tsdur="${k}"]`),v=g?tkDurSec(g):(M[k]||0);if(v>0)mm[k]=v});if(Object.keys(mm).length)s.mins=mm}
      t.streak=s;window.tsOpen=null;delete window.tsF[id];save();render();return}
    if(b.dataset.tsdel){return}/* v1320: a challenge cannot be changed or removed once it is set */},true);
  /* checklist edits keep today's count for the daily-checklist challenge */
  const hook=()=>{try{((data&&data.passions)||[]).forEach(p=>(p.tasks||[]).forEach(t=>{if(t.streak&&t.streak.ck==="day")tkStreakCk(t)}))}catch(_){}};
  document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("[data-tcchk],[data-tcdel]"))setTimeout(()=>{hook();save()},0)},true);
  document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.closest&&e.target.closest("[data-tcadd]"))setTimeout(()=>{hook();save()},0)},true);
  document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-tsw],[data-tswx]");if(!b)return;e.preventDefault();e.stopPropagation();
    const [id,k]=(b.dataset.tsw||b.dataset.tswx).split("|"),o=tkOwner(id);if(!o)return;
    if(b.dataset.tsw){if(b.classList.contains("off")){toast("Stop the running timer first");return}tkSwStart(o.t,k)}else{stopRun(o.p,o.t);save();render()}},true);
  /* the main timer's Start asks which section it is for, when the challenge has section minimums */
  document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-tkstart]"),pop=document.querySelector(".dv-pop");
    if(pop&&!(e.target.closest&&e.target.closest(".dv-pop")))pop.remove();
    const c=e.target.closest&&e.target.closest("[data-tspick]");if(c){e.preventDefault();e.stopPropagation();const [id,k]=c.dataset.tspick.split("|"),t=findTaskAny(id);if(pop)pop.remove();if(t)tkSwStart(t,k);return}
    if(!b)return;const t=findTaskAny(b.dataset.tkstart),S=t&&tkStreak(t);if(!S||S.over||t.doneAt||!S.rows.length)return;
    e.preventDefault();e.stopPropagation();const R=b.getBoundingClientRect(),el=document.createElement("div");el.className="dv-pop";el.setAttribute("role","menu");
    el.innerHTML=`<div class="dv-pop-h">Which section is this for?</div>`+S.rows.filter(r=>!r.ok).map(r=>`<button type="button" role="menuitem" data-tspick="${t.id}|${r.k}"><b>${esc(r.lab)}</b><small>stops at ${tkSs(r.m)}</small></button>`).join("")+`<button type="button" role="menuitem" data-tspick="${t.id}|-"><b>Just time it</b><small>no section</small></button>`;
    document.body.appendChild(el);const W=el.offsetWidth,H=el.offsetHeight;el.style.left=Math.max(8,Math.min(innerWidth-W-8,R.left))+"px";el.style.top=(R.top-H-8>8?R.top-H-8:R.bottom+8)+"px";tkBeepInit()},true);
  const r0=window.render;if(typeof r0==="function"){window.render=function(){tkStreakSettle();return r0.apply(this,arguments)}}
  setInterval(()=>{tkAutoStop();document.querySelectorAll("[data-dvsw]").forEach(el=>{const [id,k]=el.dataset.dvsw.split("|"),t=findTaskAny(id),S=t&&tkStreak(t),r=S&&S.rows.find(x=>x.k===k);if(r)el.textContent=tkRowText(r)})},1000);
  setInterval(()=>{document.querySelectorAll("[data-dvt]").forEach(el=>{const t=findTaskAny(el.dataset.dvt),S=t&&tkStreak(t);if(S)el.textContent=tkTmText(t,S)})},15000);
  setTimeout(()=>{tkStreakSettle()},1500)})();


/* v1662: a task can have its own picture (⋮ menu → Choose picture); it shows inside the task's ring, like a project's */
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-tkpic],[data-tknopic]");if(!b)return;e.preventDefault();e.stopPropagation();const t=findTaskAny(b.dataset.tkpic||b.dataset.tknopic);if(!t)return;
  if(b.dataset.tknopic){delete t.img;delete t.imgBg;try{save()}catch(_){}render();return}
  const f=document.createElement("input");f.type="file";f.accept="image/*";f.style.display="none";document.body.appendChild(f);
  f.onchange=()=>{const file=f.files&&f.files[0];f.remove();if(!file)return;const rd=new FileReader();rd.onload=()=>{const im=new Image();im.onload=()=>{const S=96,c=document.createElement("canvas");c.width=c.height=S;const g=c.getContext("2d"),k=Math.max(S/im.width,S/im.height),w=im.width*k,h=im.height*k;g.drawImage(im,(S-w)/2,(S-h)/2,w,h);t.img=c.toDataURL("image/jpeg",.82);try{save()}catch(_){}render()};im.src=rd.result};rd.readAsDataURL(file)};f.click()},true);
