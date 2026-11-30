/* ---------- demo data (shown only until you log something) ---------- */
function makeDemo(){
  const d=EMPTY();d.goals.weight=150;
  const ws=[158.4,157.9,157.6,157.8,156.9,156.4,156.6,155.8,155.2,155.4,154.7,154.1];
  ws.forEach((v,i)=>d.weights.push({id:"w"+i,d:dayStr((ws.length-1-i)*3),v}));
  [[37.5,39.0],[37.9,39.6],[38.2,40.1],[38.6,40.7]].forEach(([h,g],i)=>d.meas.push({id:"m"+i,d:dayStr((3-i)*10),waist:28.8-i*.3,hips:h,glutes:g}));
  const kc=[1850,2120,1960,2240,1780,2050];
  kc.forEach((k,i)=>d.meals.push({id:"k"+i,d:dayStr(6-i),name:"Daily total",type:"Logged",kcal:k,protein:110+i*6}));
  [["Greek yogurt + berries","Breakfast",320,24],["Chicken rice bowl","Lunch",640,48],["Protein shake","Snack",210,30]].forEach(([n,t,k,p],i)=>d.meals.push({id:"t"+i,d:today(),name:n,type:t,kcal:k,protein:p}));
  [["Hip thrust",4,10,135,0],["Romanian deadlift",3,10,95,0],["Bulgarian split squat",3,12,30,2],["Cable kickback",3,15,25,2],["Hip thrust",4,8,145,4],["Step-up",3,12,25,6]].forEach(([n,s,r,k,o],i)=>d.workouts.push({id:"o"+i,d:dayStr(o),name:n,sets:s,reps:r,kg:k}));
  d.passions=[{id:"p1",name:"Dancing",goal:5},{id:"p2",name:"Guitar",goal:3},{id:"p3",name:"Drawing",goal:2}];
  [["p1",90,0],["p1",60,1],["p2",45,1],["p1",120,2],["p3",60,3],["p2",60,4],["p1",75,5],["p3",40,6],["p1",90,9],["p2",50,10],["p1",60,12]].forEach(([p,m,o],i)=>d.sessions.push({id:"s"+i,pid:p,d:dayStr(o),mins:m}));
  d.events=[{id:"e1",d:today(),time:"18:00",title:"Dance class"},{id:"e2",d:dayStr(-2),time:"07:30",title:"Leg day"},{id:"e3",d:dayStr(-5),time:"",title:"Meal prep Sunday"},{id:"e4",d:dayStr(3),time:"12:00",title:"Check-in weigh-in"}];
  return d;
}
const DEMO=makeDemo();
