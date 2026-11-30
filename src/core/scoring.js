/* ---------- scoring ---------- */
const PTS_PER_HOUR=10,WEEK_BONUS=50,PTS_PER_LEVEL=500;
function weekKey(d){const x=new Date(d+"T12:00");x.setDate(x.getDate()-x.getDay());return ymd(x)}   /* weeks start Sunday (was Monday) */
const fmtH=m=>{const h=Math.floor(m/60),mm=Math.round(m%60);return h&&mm?`${h}h ${mm}m`:h?`${h}h`:`${mm}m`};
function scoreAll(d){
  const mins=d.sessions.reduce((s,x)=>s+(+x.mins||0),0);let bonus=0;
  for(const p of d.passions){if(!p.goal)continue;const w={};
    d.sessions.filter(s=>s.pid===p.id).forEach(s=>{const k=weekKey(s.d);w[k]=(w[k]||0)+(+s.mins||0)});
    for(const k in w)if(w[k]>=p.goal*60)bonus+=WEEK_BONUS}
  const total=Math.round(mins/60*PTS_PER_HOUR)+bonus,wk=weekKey(today());
  const wkMins=d.sessions.filter(s=>weekKey(s.d)===wk).reduce((s,x)=>s+(+x.mins||0),0);
  return {total,mins,level:Math.floor(total/PTS_PER_LEVEL)+1,into:total%PTS_PER_LEVEL,wkMins,wkPts:Math.round(wkMins/60*PTS_PER_HOUR)};
}
function streak(d){const days=new Set(d.sessions.map(s=>s.d));let n=0,x=new Date();if(!days.has(today()))x.setDate(x.getDate()-1);while(days.has(ymd(x))){n++;x.setDate(x.getDate()-1)}return n}
const byDate=a=>[...a].sort((p,q)=>p.d<q.d?-1:p.d>q.d?1:(p.at||0)-(q.at||0));
const PAL=["var(--cyan)","var(--magenta)","var(--violet)","var(--amber)","var(--lime)"];

