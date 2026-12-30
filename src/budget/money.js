/* ---------- money: currencies, live exchange rates and cash-register style amount fields ---------- */
const BCUR=["USD","EUR","GBP","INR","JPY","CAD","AUD","MXN","CNY","KRW","BRL","PHP","NGN","ZAR","CHF","SEK","AED","SGD"];
const FX0={USD:1,EUR:.92,GBP:.79,INR:84,JPY:152,CAD:1.38,AUD:1.53,MXN:18.5,CNY:7.2,KRW:1380,BRL:5.6,PHP:58,NGN:1600,ZAR:18,CHF:.88,SEK:10.7,AED:3.67,SGD:1.34};
let FX=Object.assign({},FX0),fxAt=0;try{const c=JSON.parse(localStorage.getItem("aot-fx")||"null");if(c&&c.r){FX=Object.assign({},FX0,c.r);fxAt=c.t||0}}catch(_){}
function fxLoad(){if(Date.now()-fxAt<12*36e5)return;fxAt=Date.now();fetch("https://open.er-api.com/v6/latest/USD").then(r=>r.ok?r.json():null).then(j=>{if(!j||!j.rates)return;const r={};BCUR.forEach(k=>{if(+j.rates[k]>0)r[k]=+j.rates[k]});FX=Object.assign({},FX0,r);try{localStorage.setItem("aot-fx",JSON.stringify({t:Date.now(),r}))}catch(_){}if(tab==="budget")softRender()}).catch(()=>{})}
const fxc=(v,from,to)=>!from||!to||from===to?v:v/(FX[from]||1)*(FX[to]||1);
const curDig=c=>{try{return new Intl.NumberFormat("en-US",{style:"currency",currency:c}).resolvedOptions().maximumFractionDigits}catch(_){return 2}};
const fmtC=(v,c,dp)=>{try{const d=dp===0?0:curDig(c);return new Intl.NumberFormat(undefined,{style:"currency",currency:c,currencyDisplay:"narrowSymbol",minimumFractionDigits:d,maximumFractionDigits:d}).format(v||0)}catch(_){return c+" "+(+v||0).toFixed(2)}};
const curSym=c=>{try{return new Intl.NumberFormat(undefined,{style:"currency",currency:c,currencyDisplay:"narrowSymbol"}).formatToParts(0).find(p=>p.type==="currency").value}catch(_){return c}};
const bHome=()=>B().home;
/* an amount field: digits fill in from the right like a register (2000 → 20.00), with an optional currency picker that converts what's typed */
function moneyIn(id,val,cur,sel,ph){const d=curDig(cur),cents=Math.round((+val||0)*Math.pow(10,d));
  return `<span class="mny${sel?" sel":""}"><input id="${id}" class="mny-in" type="text" inputmode="numeric" autocomplete="off" data-cur="${cur}" data-cents="${cents}" value="${cents?fmtC(cents/Math.pow(10,d),cur):""}" placeholder="${ph||fmtC(0,cur)}" aria-label="Amount">${sel?`<select class="mny-cur" data-mfor="${id}" aria-label="Currency">${BCUR.map(c=>`<option value="${c}"${c===cur?" selected":""}>${c} ${curSym(c)}</option>`).join("")}</select>`:""}</span>`}
const mnyEl=id=>document.getElementById(id);
const mnyVal=id=>{const e=mnyEl(id);if(!e)return 0;return (+e.dataset.cents||0)/Math.pow(10,curDig(e.dataset.cur))};
const mnyCur=id=>{const e=mnyEl(id);return e?e.dataset.cur:bHome()};
function mnySet(e,cents){cents=Math.max(0,Math.min(99999999999,Math.round(cents)));e.dataset.cents=cents;const d=curDig(e.dataset.cur);e.value=cents?fmtC(cents/Math.pow(10,d),e.dataset.cur):"";requestAnimationFrame(()=>{try{const n=e.value.length;e.setSelectionRange(n,n)}catch(_){}});e.dispatchEvent(new CustomEvent("mny",{bubbles:true}))/* says that its number changed, however it was changed */}
document.addEventListener("beforeinput",e=>{const t=e.target;if(!t.classList||!t.classList.contains("mny-in"))return;e.preventDefault();const c=+t.dataset.cents||0,ty=e.inputType||"";
  if(ty.startsWith("insert")){const dg=String(e.data||(e.dataTransfer&&e.dataTransfer.getData("text"))||"").replace(/\D/g,"");if(!dg)return;mnySet(t,Number(String(c)+dg))}
  else if(ty==="deleteContentBackward"||ty==="deleteContentForward")mnySet(t,Math.floor(c/10));else if(ty.startsWith("delete"))mnySet(t,0)},true);
document.addEventListener("input",e=>{const t=e.target;if(!t.classList||!t.classList.contains("mny-in"))return;const dg=t.value.replace(/\D/g,"");mnySet(t,dg?Number(dg):0)},true);
document.addEventListener("focusin",e=>{const t=e.target;if(t.classList&&t.classList.contains("mny-in"))setTimeout(()=>{try{const n=t.value.length;t.setSelectionRange(n,n)}catch(_){}},0)});
document.addEventListener("change",e=>{const s=e.target;if(!s.classList||!s.classList.contains("mny-cur"))return;const t=mnyEl(s.dataset.mfor);if(!t)return;const from=t.dataset.cur,to=s.value;[t,t.id==="beAmt"?mnyEl("beTotal"):null/* the item's total is in the same currency */].forEach(t=>{if(!t)return;const v=(+t.dataset.cents||0)/Math.pow(10,curDig(from));t.dataset.cur=to;t.placeholder=fmtC(0,to);mnySet(t,fxc(v,from,to)*Math.pow(10,curDig(to)))});e.stopPropagation()},true);

