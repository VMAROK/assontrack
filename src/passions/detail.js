/* ---------- passion detail: weekly schedule + time log ---------- */
let selP=null,pTab="schedule",wkOff=0;
const DAYS=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
const dow=ds=>(new Date(ds+"T12:00").getDay()+6)%7;
const modesOf=p=>(p.modes?p.modes.filter(m=>m==="schedule"):["schedule"]);
const toMin=t=>{const [h,m]=String(t||"0:0").split(":").map(Number);return (h||0)*60+(m||0)};
/* v1564: a task's daily challenge shows as a time slot on each of its days (calendar + weekly schedule) — made on the fly from the challenge, never stored, so it can't drift out of step.
   It has no time of day (any time that day); it is done / missed exactly when the challenge's day ring is. */
function chalSlots(p){if(typeof tkStreak!=="function")return [];const out=[];(p&&p.tasks||[]).forEach(t=>{if(!t||!t.streak||t.remOnly)return;let S=null;try{S=tkStreak(t)}catch(_){}if(!S||!S.dates||!S.dates.length)return;
  const a=S.dates[0],z=S.last||S.dates[S.dates.length-1];for(let dd=0;dd<7;dd++)out.push({id:"chal_"+t.id+"_"+dd,chal:t.id,grp:"chal_"+t.id,day:dd,from:a,until:z,name:t.title||"Challenge",created:+new Date(a+"T00:00")})});return out}
const slotsOf=p=>(p&&p.slots||[]).concat(chalSlots(p));
function chalState(sl,ds){const t=typeof findTaskAny==="function"?findTaskAny(sl.chal):null;let S=null;try{S=t&&tkStreak(t)}catch(_){}if(!S||!S.dates)return "none";const i=S.dates.indexOf(ds);if(i<0)return "none";
  const c=S.cells&&S.cells[i],td=today();if(c&&c.st==="got")return ds===td?"done":"donelocked";if(ds>td)return "upcoming";if(ds===td)return "open";return c?"missed":"none"}
const slotMins=sl=>{if(sl.chal)return 0;if(sl.dur)return sl.dur;const d=toMin(sl.end)-toMin(sl.start);return d>0?d:60};
const parseHM=v=>{const m=String(v||"").trim().match(/^(\d{1,2}):([0-5]\d)$/);return m?(+m[1])*60+(+m[2]):null};
function monday(off){const x=new Date(today()+"T12:00");x.setDate(x.getDate()-x.getDay()+off*7);return x}   /* name kept; now the Sunday a week starts on */
const WKO=[6,0,1,2,3,4,5],wkD=i=>(i+1)%7;   /* show weeks Sun→Sat; wkD = days from Sunday for a Mon=0 day index */
/* logging window: opens 10 min before start, closes 1 hour after end; after that an unlogged slot is missed */
const OPEN_BEFORE=10,GRACE=60;
/* a weekly amount: one goal for the whole week, filled by adding time on any day */
const isMo=sl=>!!sl&&sl.per==="month";
const isWk=sl=>!!sl&&(sl.per==="week"||sl.per==="month");   /* any whole-period goal */
const moOf=ds=>ds.slice(0,8)+"01",moEnd=ds=>ymd(new Date(+ds.slice(0,4),+ds.slice(5,7),0,12));
const pk=(sl,ds)=>isMo(sl)?moOf(ds===wkOf(today())?today():ds):wkOf(ds);   /* the period a date falls in; this week's Monday means the month we are in */
const pe=(sl,key)=>isMo(sl)?moEnd(key):wkEnd(key);
const pw=sl=>isMo(sl)?"month":"week";
const wkOf=ds=>{const x=new Date(ds+"T12:00");x.setDate(x.getDate()-x.getDay());return ymd(x)};
const wkEnd=wk=>{const x=new Date(wk+"T12:00");x.setDate(x.getDate()+6);return ymd(x)};
const wkLogged=(d,p,sl,wk0)=>{const wk=pk(sl,wk0),e=pe(sl,wk);return d.sessions.reduce((a,x)=>a+(x.pid===p.id&&x.slotId===sl.id&&!x.planned&&x.d>=wk&&x.d<=e?(+x.mins||0):0),0)};
const dayLogged=(d,p,sl,ds)=>d.sessions.reduce((a,x)=>a+(x.pid===p.id&&x.slotId===sl.id&&!x.planned&&x.d===ds?(+x.mins||0):0),0);
const slotLogged=(d,p,sl,key)=>isWk(sl)?wkLogged(d,p,sl,key):dayLogged(d,p,sl,key);
function slotTimes(sl,ds){if(sl.chal){const b=+new Date(ds+"T00:00");return {start:b,end:b+864e5,open:b,close:b+864e5}}if(isWk(sl)){const k=pk(sl,ds),b=+new Date(k+"T00:00"),end=+new Date(pe(sl,k)+"T00:00")+864e5;return {start:b,end,open:b,close:end+GRACE*6e4}}const base=+new Date(ds+"T00:00");if(sl.dur){const end=base+864e5;return {start:base,end,open:base,close:end+GRACE*6e4}}const st=toMin(sl.start),en=toMin(sl.end)>st?toMin(sl.end):st+60;
  return {start:base+st*6e4,end:base+en*6e4,open:base+(st-OPEN_BEFORE)*6e4,close:base+(en+GRACE)*6e4}}
function slotState(d,p,sl,ds){if(sl&&sl.chal)return chalState(sl,ds);
  const t=slotTimes(sl,ds),now=Date.now(),created=sl.created||+new Date(today()+"T00:00");
  if(isWk(sl)){const wk=pk(sl,ds),tw=slotTimes(sl,wk),nw=Date.now(),cr=sl.created||nw;if((sl.skip||[]).includes(wk))return "none";if((sl.from&&pe(sl,wk)<sl.from)||(sl.until&&wk>sl.until))return "none";
    if(wkLogged(d,p,sl,wk)>=sl.dur)return nw<=tw.close?"done":"donelocked";if(tw.end<cr)return "none";if(nw<tw.open)return "upcoming";if(nw<=tw.close)return "open";return wk===pk(sl,ymd(new Date(cr)))?"none":"missed"}   // the week you set it up in never counts against you
  if((sl.skip||[]).includes(ds))return "none";
  if(sl.once?ds!==sl.once:((sl.from&&ds<sl.from)||(sl.until&&ds>sl.until)))return "none";
  if(sl.dur?dayLogged(d,p,sl,ds)>=sl.dur:d.sessions.some(s=>s.pid===p.id&&s.slotId===sl.id&&s.d===ds))return now<=t.close?"done":"donelocked";
  if(t.end<created)return "none";
  if(now<t.open)return "upcoming";
  if(now<=t.close)return "open";
  return "missed";
}
/* v1655: recent effort weighs more. Every day still counts; a day weighs half as much after REC_HL days, a quarter after twice that, and never reaches zero */
const REC_HL=60;
function recW(x){const t=typeof x==="number"?x:+new Date(String(x).slice(0,10)+"T12:00");if(!isFinite(t))return 1;const a=(+new Date(today()+"T12:00")-t)/864e5;return a<=0?1:Math.pow(.5,a/REC_HL)}
function schedStats(d,p){
  const out={done:0,missed:0,occ:[]};if(!modesOf(p).includes("schedule"))return out;
  const t0=today();
  let wkDone=0;const wkIds=new Set((p.slots||[]).filter(isWk).map(x=>x.id));
  (p.slots||[]).forEach(sl=>{if(isMo(sl)){const c=new Date(sl.created||Date.now()),x=new Date(c.getFullYear(),c.getMonth(),1,12);for(let n=0;n<36&&ymd(x)<=t0;n++,x.setMonth(x.getMonth()+1)){const wk=ymd(x),st=slotState(d,p,sl,wk);if(st==="done"||st==="donelocked"){wkDone++;out.occ.push({ds:wk,sl,st:"done"})}else if(st==="missed"){out.missed++;out.occ.push({ds:wk,sl,st:"missed"})}}return}
    if(isWk(sl)){const x=new Date(wkOf(ymd(new Date(sl.created||Date.now())))+"T12:00");for(let n=0;n<60&&ymd(x)<=t0;n++,x.setDate(x.getDate()+7)){const wk=ymd(x),st=slotState(d,p,sl,wk);if(st==="done"||st==="donelocked"){wkDone++;out.occ.push({ds:wk,sl,st:"done"})}else if(st==="missed"){out.missed++;out.occ.push({ds:wk,sl,st:"missed"})}}return}
    const c=new Date(sl.created||+new Date(t0+"T00:00"));const from=new Date(Math.max(+new Date(ymd(c)+"T12:00"),+new Date(t0+"T12:00")-365*864e5));
    for(const x=new Date(from);ymd(x)<=t0;x.setDate(x.getDate()+1)){const ds=ymd(x);if(dow(ds)!==sl.day)continue;const st=slotState(d,p,sl,ds);
      if(st==="done"||st==="donelocked"){out.occ.push({ds,sl,st:"done"})}else if(st==="missed"){out.missed++;out.occ.push({ds,sl,st:"missed"})}}});
  // every scheduled session you checked off counts, from the very first one: also ones from before a slot had a start date, and ones whose slot was later changed or removed
  const seen={},byId={};(p.slots||[]).forEach(x=>byId[x.id]=x);d.sessions.forEach(x=>{if(x.pid===p.id&&x.slotId&&!x.planned&&!wkIds.has(x.slotId)){const k=x.slotId+"|"+x.d;seen[k]=(seen[k]||0)+(+x.mins||0)}});
  const dk=Object.keys(seen).filter(k=>{const g=byId[k.split("|")[0]];return !(g&&g.dur)||seen[k]>=g.dur});out.done=dk.length+wkDone;   // a part-filled hours goal isn't done yet
  /* weighted by how recent (recW): wd / wm are what the scores use; done / missed stay plain counts for display */
  out.wd=dk.reduce((a,k)=>a+recW(k.split("|")[1]),0)+out.occ.filter(o=>o.st==="done"&&(isWk(o.sl)||isMo(o.sl))).reduce((a,o)=>a+recW(o.ds),0);out.wm=out.occ.filter(o=>o.st==="missed").reduce((a,o)=>a+recW(o.ds),0);
  return out;
}
const clock=ms=>new Date(ms).toLocaleTimeString(undefined,{hour:"numeric",minute:"2-digit"});
function tasksDue(d,ds){const out=[];d.passions.forEach(p=>(p.tasks||[]).forEach(t=>{if(t.due&&ymd(new Date(t.due))===ds)out.push({p,t,st:taskState(t)});else if(t.startOn===ds&&!t.doneAt)out.push({p,t,st:"starts"})}));return out}
/* weekly hours goals belong to the whole week: show them on each of its days */
function wkOn(d,ds){const out=[],wk=wkOf(ds);d.passions.forEach(p=>{if(!modesOf(p).includes("schedule"))return;(p.slots||[]).filter(isWk).forEach(sl=>{const k=isMo(sl)?moOf(ds):wk,st=slotState(d,p,sl,k);if(st!=="none")out.push({p,slot:sl,state:st,lg:wkLogged(d,p,sl,k)})})});return out}
const wkCol=x=>x.state==="missed"?"var(--red)":/^done/.test(x.state)?"#3ddc84":"var(--amber)";
function slotsOn(d,ds){
  const out=[];
  d.passions.forEach(p=>{const on=modesOf(p).includes("schedule");(on?slotsOf(p):chalSlots(p)).forEach(sl=>{
    if(isWk(sl)||sl.day!==dow(ds))return;const st=slotState(d,p,sl,ds);
    if(st==="upcoming"||st==="open"||st==="missed")out.push({p,slot:sl,state:st})})});
  return out.sort((a,b)=>(a.slot.start||"99")<(b.slot.start||"99")?-1:1);
}
