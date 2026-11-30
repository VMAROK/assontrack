
/* calorie limit calculator: Mifflin-St Jeor × activity, ± goal. Opens from the Calorie limit tile, no extra panel */
(function(){
const ACT=[["sed",1.2,"Not active","desk job, little exercise"],["light",1.375,"Lightly active","exercise 1–3 days a week"],["mod",1.55,"Moderately active","exercise 3–5 days a week"],["act",1.725,"Very active","hard exercise 6–7 days a week"],["xtra",1.9,"Extremely active","physical job or training twice a day"]];
const GOAL=[["lose2",-500,"Lose 1 lb/wk"],["lose1",-250,"Lose ½ lb/wk"],["keep",0,"Maintain"],["gain1",250,"Gain ½ lb/wk"]];
const B=()=>{const p=data.profile||(data.profile={});return p.body||(p.body={sex:"m",unit:"us",act:"mod",goal:"keep"})};
function calc(b){const kg=+b.kg,cm=+b.cm,age=+b.age;if(!(kg>0&&cm>0&&age>0))return null;
  const bmr=10*kg+6.25*cm-5*age+(b.sex==="f"?-161:5),a=(ACT.find(x=>x[0]===b.act)||ACT[2])[1],tdee=bmr*a,g=(GOAL.find(x=>x[0]===b.goal)||GOAL[2])[1],floor=b.sex==="f"?1200:1500;
  let v=Math.round((tdee+g)/10)*10,low=false;if(v<floor){v=floor;low=true}return {v,tdee:Math.round(tdee/10)*10,low}}
function read(){const b=B(),q=id=>{const el=document.getElementById(id);return el?parseFloat(String(el.value).replace(",","."))||0:0};
  b.age=q("kcAge")||b.age;
  if(b.unit==="us"){const ft=q("kcFt"),inch=q("kcIn"),lb=q("kcLb");if(ft||inch)b.cm=+((ft*12+inch)*2.54).toFixed(1);if(lb)b.kg=+(lb*.45359237).toFixed(2)}
  else{const cm=q("kcCm"),kg=q("kcKg");if(cm)b.cm=cm;if(kg)b.kg=kg}}
function resHTML(){const r=calc(B());return r?`<b>${r.v.toLocaleString()}</b><small>calories a day${r.low?" · kept at a safe minimum":""}</small><small>maintenance ≈ ${r.tdee.toLocaleString()} cal</small>`:`<b>–</b><small>fill in age, height and weight</small>`}
function seg(k,list,cls){const b=B();return `<div class="kc-seg ${cls||""}">${list.map(x=>`<button type="button" data-kc${k}="${x[0]}" aria-pressed="${b[k]===x[0]}">${x[2]}${x[3]?`<small>${x[3]}</small>`:""}</button>`).join("")}</div>`}
function draw(){let o=document.getElementById("kcSheet");if(!o){o=document.createElement("div");o.id="kcSheet";o.className="wp-sheet";document.body.appendChild(o)}
  const b=B(),us=b.unit==="us",inT=b.cm?b.cm/2.54:0,ft=inT?Math.floor(Math.round(inT)/12):"",inch=inT?Math.round(inT)%12:"",lb=b.kg?Math.round(b.kg/.45359237):"";
  o.innerHTML=`<div class="wp-box panel bsh kc-box" role="dialog" aria-label="Calorie calculator"><div class="wp-h"><b>Suggested calorie limit</b><button type="button" class="x wp-x" data-kcx aria-label="Close">×</button></div><div class="bsh-g">
    <div class="tp-lab">Units${seg("unit",[["us",0,"lb · ft/in"],["met",0,"kg · cm"]])}</div>
    <div class="tp-lab">Sex${seg("sex",[["m",0,"Male"],["f",0,"Female"]])}</div>
    <div class="kc-row"><label class="tp-lab">Age<input id="kcAge" inputmode="numeric" value="${b.age||""}" placeholder="years"></label>
    ${us?`<label class="tp-lab">Height ft<input id="kcFt" inputmode="numeric" value="${ft}"></label><label class="tp-lab">in<input id="kcIn" inputmode="numeric" value="${inch}"></label><label class="tp-lab">Weight lb<input id="kcLb" inputmode="decimal" value="${lb}"></label>`
        :`<label class="tp-lab">Height cm<input id="kcCm" inputmode="decimal" value="${b.cm?Math.round(b.cm):""}"></label><label class="tp-lab">Weight kg<input id="kcKg" inputmode="decimal" value="${b.kg?Math.round(b.kg*10)/10:""}"></label>`}</div>
    <div class="tp-lab">How active are you?${seg("act",ACT,"kc-act")}</div>
    <div class="tp-lab">Goal${seg("goal",GOAL)}</div>
    <div class="kc-res" id="kcRes">${resHTML()}</div></div>
    <div class="bsh-acts"><span style="flex:1"></span><button type="button" class="btn ghost" data-kcx>Cancel</button><button type="button" class="btn" data-kcuse>Use this</button></div></div>`}
function close(){const o=document.getElementById("kcSheet");if(o){o.classList.add("out");setTimeout(()=>o.remove(),180)}}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-kcalc],#kcSheet");if(!t)return;
  if(t.dataset.kcalc!==undefined){e.preventDefault();e.stopPropagation();draw();return}
  e.stopPropagation();if(e.target===t){read();save();close();return}
  const btn=e.target.closest("button");if(!btn)return;const ds=btn.dataset,b=B();
  if(ds.kcx!==undefined){read();save();close();return}
  if(ds.kcuse!==undefined){read();const r=calc(b);if(!r){toast("Fill in age, height and weight");return}kLimSet(nD(),r.v);save();close();render();toast("Calorie limit set to "+r.v.toLocaleString());return}
  for(const k of ["unit","sex","act","goal"])if(ds["kc"+k]){read();b[k]=ds["kc"+k];draw();return}},true);
document.addEventListener("input",e=>{if(!e.target.closest||!e.target.closest("#kcSheet"))return;read();const r=document.getElementById("kcRes");if(r)r.innerHTML=resHTML()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&document.getElementById("kcSheet")){read();save();close()}});
})();
