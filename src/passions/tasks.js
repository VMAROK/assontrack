/* ---------- tasks: time a skill until mastered; an optional deadline is locked once set ---------- */
const hmOf=ms=>{const x=new Date(ms);return String(x.getHours()).padStart(2,"0")+":"+String(x.getMinutes()).padStart(2,"0")};
const taskMs=t=>(t.runs||[]).reduce((a,r)=>a+((r.e||Date.now())-r.s),0);
const taskRunning=t=>(t.runs||[]).some(r=>!r.e);
function taskState(t){if(t.doneAt)return t.due&&t.doneAt>t.due?"late":"mastered";if(t.due&&Date.now()>t.due)return "overdue";if(t.startOn&&today()<t.startOn&&!(t.runs||[]).length)return "planned";return taskRunning(t)?"running":(t.runs||[]).length?"paused":"new"}
function taskStats(p){let done=0,missed=0,wd=0,wm=0;(p.tasks||[]).forEach(t=>{if(t.remOnly)return;/* reminder-only items count nowhere */const st=taskState(t),w=typeof recW==="function"?recW(t.doneAt||t.due||Date.now()):1;if(st==="mastered"){done++;wd+=w}else if(st==="late"||st==="overdue"){if(t.excused)return;if(t.countDone){done++;wd+=w}else{missed++;wm+=w}}});return {done,missed,wd,wm}}
