/* ---------- preview: no account? look around with a full set of sample data, exactly like a member would see it. Nothing is saved ---------- */
function makePreview(){const d=makeDemo(),now=Date.now(),ago=n=>dayStr(n),T=today(),dw=x=>(new Date(x+"T12:00").getDay()+6)%7,   /* slot days count from Monday = 0, like dayIdx */from=ago(35),cr=+new Date(from+"T08:00");
  d.profile=Object.assign({},d.profile,{name:"Alex"});
  const plan={p1:[[0,60],[2,60],[4,60]],p2:[[1,45],[3,45]],p3:[[5,40]]};d.goals=Object.assign({},d.goals,{height:165});
  d.passions.forEach(p=>{p.modes=["schedule"];p.slots=(plan[p.id]||[]).map(([day,dur],k)=>({id:p.id+"s"+k,day,dur,from,created:cr}));p.tasks=p.tasks||[]});
  d.sessions=d.sessions.filter(x=>false);let n=0;
  for(let o=34;o>=0;o--){const ds=ago(o),wd=dw(ds);d.passions.forEach(p=>p.slots.forEach(sl=>{if(sl.day!==wd)return;n++;if(o===0||n%5===0)return;d.sessions.push({id:"ps"+n,pid:p.id,slotId:sl.id,d:ds,mins:sl.dur})}))}
  const m1=T.slice(0,8),st=x=>{const y=new Date(m1+"01T12:00");y.setMonth(y.getMonth()-3);return ymd(y).slice(0,8)+String(x).padStart(2,"0")};
  const it=[["inc","Paycheck","Paycheck",2100,"wk2",1],["inc","Freelance design","Side work",650,"mo",15],["bill","Rent","Housing",1450,"mo",1],["bill","Electric","Utilities",84,"mo",9],["bill","Internet","Utilities",60,"mo",12],["bill","Phone","Utilities",45,"mo",18],["bill","Car payment","Transport",310,"mo",5],["bill","Car insurance","Transport",128,"mo",22],["sub","Netflix","Entertainment",15.49,"mo",7],["sub","Spotify","Entertainment",11.99,"mo",14],["sub","Gym","Health",40,"mo",3],["sub","iCloud","Other",2.99,"mo",20]];
  const b={items:[],spends:[],paid:{},home:"USD",cur:"$"};
  it.forEach(([kind,name,cat,amt,cyc,day],k)=>b.items.push({id:"pi"+k,kind,name,cat,amt,cyc:cyc==="wk2"?"mo":cyc,start:st(day),cur:"USD"}));
  b.items.forEach(i=>{for(let mo=0;mo<4;mo++){const y=new Date(i.start+"T12:00");y.setMonth(y.getMonth()+mo);const ds=ymd(y);if(ds<T&&!(i.name==="Car insurance"&&ds.slice(0,7)===T.slice(0,7)))b.paid[i.id+"|"+ds]=1}});
  b.sgs=["Food","Gas","Fun"];
  [["Groceries",86.4,"Food",2],["Coffee",5.5,"Food",3],["Gas",42,"Gas",4],["Lunch",14.2,"Food",6],["Movie",18,"Fun",8],["Groceries",72.1,"Food",9],["Gas",39.5,"Gas",12],["Dinner out",46,"Fun",13],["Coffee",6,"Food",15],["Groceries",91.3,"Food",17],["Gas",44,"Gas",20],["Lunch",12.8,"Food",22]].forEach(([note,amt,sg,day],k)=>{const ds=m1+String(day).padStart(2,"0");if(ds<=T)b.spends.push({id:"pp"+k,amt,note,sg,d:ds,cur:"USD"})});
  d.budget=b;d.events=(d.events||[]);return d}
(function(){try{const o=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(window.aotPreview&&this===window.localStorage&&(k==="aot"||k==="aot-snaps"))return;return o.call(this,k,v)}}catch(_){}})();   /* preview never touches the saved tracker, whichever code path tries */
function pvPlace(){try{const a=document.querySelector("html.phone aside");if(a){const r=a.getBoundingClientRect();if(r.height)document.documentElement.style.setProperty("--pvb",Math.max(0,innerHeight-r.top)+"px")}}catch(_){}}
addEventListener("resize",()=>{if(window.aotPreview)pvPlace()});
function enterPreview(){window.aotPreview=true;try{sessionStorage.setItem("aot-preview","1")}catch(_){}document.documentElement.classList.add("preview");
  data=Object.assign(EMPTY(),makePreview());if(typeof hideAuth==="function")hideAuth();render();requestAnimationFrame(pvPlace);setTimeout(pvPlace,600)}
function exitPreview(){window.aotPreview=false;try{sessionStorage.removeItem("aot-preview")}catch(_){}document.documentElement.classList.remove("preview","pv-hid");
  data=EMPTY();try{const s=localStorage.getItem("aot");if(s)data=Object.assign(EMPTY(),JSON.parse(s))}catch(_){}render();window.aotBooted=false;return aotBoot()}
document.addEventListener("click",e=>{if(!(e.target.closest&&e.target.closest("[data-pvhide]")))return;e.preventDefault();document.documentElement.classList.add("pv-hid")},true);   /* × hides the bar; still a preview, still nothing saved */
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-pvx]");if(!t)return;e.preventDefault();exitPreview();if(typeof showAuth==="function")showAuth("up")},true);
const D=()=>demoOn()?DEMO:data;

