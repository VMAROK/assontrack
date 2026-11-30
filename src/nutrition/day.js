/* ---------- nutrition: day picker, meals as sections, quick re-log, water, donut, calculator ---------- */
const NMC={Breakfast:"#ffd166",Lunch:"#3ddc84",Dinner:"#7c8cff",Snack:"#ff6fb5"};
let nwOff=0,nDay=null,nWk=0,nDon="meal",nEdit=null,nDrag=null,nHeld=null,nCmT=null,nHoldT=null;
const nD=()=>nDay||today();
const nPro=()=>{data.profile=data.profile||{};return data.profile};
const nDayLbl=ds=>ds===today()?"Today":ds===dayStr(1)?"Yesterday":new Date(ds+"T12:00").toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"});
const nWater=ds=>+((data.water||{})[ds||nD()]||0),nWGoal=()=>+(data.goals.water||8);
const nMacK=m=>({p:(+m.protein||0)*4,c:(+m.carbs||0)*4,f:(+m.fat||0)*9});
/* foods you log most, newest first among ties, for one-tap re-logging */
function nUsual(){const seen={},out=[];[...D().meals].sort((a,b)=>a.d<b.d?1:-1).forEach(m=>{const k=(m.name||"").toLowerCase();if(!k||k==="daily total")return;if(!seen[k]){seen[k]={m,n:0};out.push(seen[k])}seen[k].n++});return out.sort((a,b)=>b.n-a.n).slice(0,10).map(x=>x.m)}
function nLogCopy(m,type,ds){const c={id:uid(),d:ds||nD(),img:m.img||"",name:m.name,type:type||m.type||mealNow(),kcal:+m.kcal||0,protein:+m.protein||0,carbs:+m.carbs||0,fat:+m.fat||0,fiber:+m.fiber||0};if(m.fid)c.fid=m.fid;data.meals.push(c);return c}
/* week strip + donut */
