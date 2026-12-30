/* ---------- budget: Taxes (v2124). Three parts, top to bottom:
   1 how you work (type + what applies) -> 2 the papers that person needs, with checks -> 3 what was bought: expenses and assets, each with an optional receipt.
   data.tax = {type, on:{tag:1}, docs:{year:{doc:1}}, items:[{id,k:"exp"|"ast",n,amt,d,cat,use,rc}]}   (plain data: syncs and merges like the rest; items by id)
   A receipt's file is kept like the videos: on this device (MDB) and in your account (attUpload). rc = {id,type,name,path}
   US federal rules, checked Dec 2026. Year-specific numbers are only shown for years they are known for. ---------- */
const TXT=[["solo","Just me","Freelancer, contractor, gig work or side business. No company set up"],["llc","LLC, only me","Taxed the same as “Just me”, unless you asked the IRS to tax it as a corporation"],["part","Partners","Partnership, or an LLC with 2 or more owners"],["scorp","S corporation","A corporation or LLC that filed Form 2553"],["ccorp","C corporation","The company pays its own tax"]];
const TXA=[["client","Clients pay me"],["apps","Paid by apps or cards"],["job","I also have a regular job"],["car","I drive for work"],["home","I work from home"],["stock","I sell products"],["trip","I travel for work"],["help","I pay helpers"],["staff","I have employees"],["health","I buy my own health insurance"],["ret","I save for retirement"]];
const TXC={exp:["Supplies","Software and apps","Phone and internet","Car and gas","Advertising","Rent","Insurance","Travel","Meals","Fees","Helpers","Training","Repairs","Other"],ast:["Computer or phone","Camera or audio","Tools or machines","Furniture","Vehicle","Building","Other"]};
const TXCOL={exp:"#ff8a95",ast:"#5a9cff"};
let txY=+today().slice(0,4),txEd=null,txSet=false,txEl=null,txBusy=false;/* txEd = the item being added or changed (a copy, saved with Save) */
function TX(){const t=data.tax&&typeof data.tax==="object"?data.tax:(data.tax={});t.on=t.on||{};t.docs=t.docs||{};if(!Array.isArray(t.items))t.items=[];return t}
const txPeek=()=>Object.assign({on:{},docs:{},items:[]},data.tax||{});/* reading never creates anything */
/* a tax due date: weekends, and the two holidays that can hit one (Martin Luther King Jr. Day, Emancipation Day in Washington DC), move it to the next work day */
function txDue(y,m,d){const D=new Date(y,m-1,d,12);const hol=()=>{const M=D.getMonth(),n=D.getDate(),w=D.getDay();if(M===0&&w===1&&n>=15&&n<=21)return true;if(M===3){const e=new Date(y,3,16,12).getDay(),o=e===6?15:e===0?17:16;if(n===o)return true}return false};while(D.getDay()===0||D.getDay()===6||hol())D.setDate(D.getDate()+1);return ymd(D)}
const txDay=s=>new Date(s+"T12:00").toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"});
function txDocs(T,y){const t=T.type,on=T.on,n=y+1,G=[],lim=y<=2025?"$600":y===2026?"$2,000":"about $2,000",feb=txDay(txDue(n,1,31)),mar=txDay(txDue(n,3,15)),apr=txDay(txDue(n,4,15)),own=t==="solo"||t==="llc",co=!own;
  const add=(g,L)=>{L=L.filter(Boolean);if(L.length)G.push([g,L])};
  add("Money that came in",[
    ["sales","Your own list of all money you got","Invoices, bank deposits, app payout reports. All of it counts, even with no form"],
    on.client&&["nec","Form 1099-NEC from clients",`From each client who paid you ${lim} or more. Comes by about ${feb}`],
    on.apps&&["k99","Form 1099-K from apps and card companies",`Sent when an app paid you over $20,000 in more than 200 sales. You may get one for less`],
    t==="scorp"&&["ownw2","W-2 from your own company","Owners who work in the business are paid a wage"],
    (t==="part"||t==="scorp")&&["k1","Schedule K-1",`Your share of the business. The business makes it, by ${mar}`],
    on.job&&["w2","W-2 from your job",`Comes by about ${feb}`]]);
  add("Proof of what you spent",[
    ["rcpt","Receipts for every expense","Should show who, how much, the date and what it was. Add them below"],
    ["asset","Papers for every asset","Date bought, price, and how much you use it for work. Add them below"],
    ["bank","Bank and card statements","All of "+y+", for the accounts you use for work"],
    on.car&&["miles","Mileage log","Date, where, why and miles for each trip."+(y===2025?" 70¢ a mile":y===2026?" 72.5¢ a mile Jan to Jun, 76¢ Jul to Dec":"")],
    on.home&&["home","Home workspace size and home costs","Square feet of the workspace and of the home, plus rent or mortgage, power and insurance"],
    on.stock&&["stock","Inventory count","What your unsold products cost you, on Jan 1 and on Dec 31"],
    on.stock&&["stax","Sales tax records","What you collected and paid. Rules are different in each state"],
    on.trip&&["trip","Travel records","Tickets, hotels, dates, and the work reason for each trip"],
    on.health&&["health","Health insurance papers","What you paid. Form 1095-A if you bought it on the Marketplace"],
    on.ret&&["ret","Retirement account statement","How much you put in for "+y]]);
  add("People you paid",[
    on.help&&["w9","Form W-9 from each helper","Get it before you pay them"],
    on.help&&["send","1099-NEC you send to helpers",`For each one you paid ${lim} or more. Due ${feb}`],
    on.staff&&["pay","Payroll records and W-2s","Forms 941 or 944, 940 and W-2. Keep for at least 4 years"]]);
  add("Papers to have ready",[
    ["last","Last year's tax return","Your "+(y-1)+" return"],
    ["ids",own?"Social Security number or EIN":"The company's EIN",own?"EIN = tax number for a business, if you have one":"The tax number for the business"],
    t==="part"&&["agree","Partnership agreement","Who owns what share, and what each partner put in or took out"],
    t==="scorp"&&["2553","IRS letter that accepted Form 2553","Shows the company is an S corporation"],
    co&&["books","Profit and loss report and balance sheet","From your books or bookkeeper"],
    ["est","Proof of tax you already paid","Dates and amounts of any tax payments made during the year"]]);
  add("Forms to send to the IRS",[
    own&&["f1040","Form 1040 with Schedule C and Schedule SE",`Schedule SE is for when you made $400 or more after expenses. Due ${apr}`],
    own&&on.home&&["f8829","Form 8829 for home workspace","Not needed if you use the simple way: $5 a square foot, up to 300"],
    t==="part"&&["f1065","Form 1065 for the business",`Due ${mar}`],
    t==="scorp"&&["f1120s","Form 1120-S for the business",`Due ${mar}`],
    t==="ccorp"&&["f1120","Form 1120 for the business",`Due ${apr}, if its year ends in December`],
    co&&["me1040","Form 1040 for yourself",`Due ${apr}`],
    ["f4562","Form 4562 for assets","Used when you write off things you bought to keep, like a computer or a car"]]);
  return G}
/* tax you pay during the year: four dates; a C corporation's are different */
function txPays(T,y){const c=T.type==="ccorp";return (c?[[y,4,15],[y,6,15],[y,9,15],[y,12,15]]:[[y,4,15],[y,6,15],[y,9,15],[y+1,1,15]]).map(a=>txDue(...a))}
const txIn=(i,y)=>i.k==="ast"?String(i.d||"").slice(0,4)<=String(y):String(i.d||"").slice(0,4)===String(y);/* expenses: that year's. Assets: everything you had by the end of that year */
const TXI={ck:'<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.6 4.6L19 7.5"/></svg>',ar:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',rc:'<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9.5 8h5M9.5 12h5"/></svg>'};
const txFold=()=>{try{return localStorage.getItem("aot-taxdocs")==="0"}catch(_){return false}};
function txForm(){const e=txEd,a=e.k==="ast",col=TXCOL[e.k];const hint=e.cat==="Meals"?"Usually only half of a work meal counts.":e.cat==="Car and gas"||e.cat==="Vehicle"?"For a car you use the per-mile rate or the real costs, not both.":a?"Up to $2,500 can often be written off in the same year. Above that it is usually spread over years, or special rules apply.":"";
  return `<div class="tx-f" style="--tc:${col}"><label class="tx-w"><span>What is it?</span><input type="text" data-txf="n" maxlength="80" autocomplete="off" placeholder="${a?"e.g. Laptop":"e.g. Printer paper"}" value="${esc(e.n||"")}"></label>
  <label><span>Cost</span>${moneyIn("txAmt-"+e.id,txNum(e.amt)||"",bHome()).replace("<input ",'<input data-txf="amt" ')}</label>
  <label><span>Date bought</span><input type="date" data-txf="d" value="${esc(e.d||"")}"></label>
  <label><span>Kind</span><select data-txf="cat">${TXC[e.k].concat(e.cat&&!TXC[e.k].includes(e.cat)?[e.cat]:[]).map(c=>`<option${c===e.cat?" selected":""}>${esc(c)}</option>`).join("")}</select></label>
  <label><span>Used for work</span><span class="tx-pc"><input type="text" inputmode="numeric" data-txf="use" autocomplete="off" value="${esc(e.use??100)}"><i>%</i></span></label>
  ${hint?`<p class="tx-hint">${hint}</p>`:""}
  <div class="tx-rc">${e.rc||e.file?`<button type="button" class="tx-b" ${e.file?"disabled":`data-txsee="${esc(e.id)}"`}>${TXI.rc}${e.file?"Receipt ready":"See receipt"}</button><button type="button" class="tx-b ghost" data-txrm>Remove receipt</button>`:`<label class="tx-b tx-pick">${TXI.rc}Add receipt<input type="file" accept="image/*,application/pdf" data-txfile></label><small>Photo or PDF. Optional</small>`}</div>
  <div class="tx-act">${e.old?`<button type="button" class="tx-b ghost red" data-txdel>Delete</button>`:""}<span></span><button type="button" class="tx-b ghost" data-txno>Cancel</button><button type="button" class="tx-b go" data-txsave${txBusy?" disabled":""}>${txBusy?"Saving…":"Save"}</button></div></div>`}
function txList(T,k){const a=k==="ast",L=T.items.filter(i=>i.k===k&&txIn(i,txY)).sort((x,z)=>String(z.d||"").localeCompare(String(x.d||""))),Y=a?[]:txsYes(T,txY)/* v2149: transactions marked deductible */,sum=L.reduce((s,i)=>s+(+i.amt||0),0)+Y.reduce((s,g)=>s+g.sum,0),wk=L.reduce((s,i)=>s+(+i.amt||0)*Math.min(100,Math.max(0,+(i.use??100)))/100,0)+Y.reduce((s,g)=>s+g.sum*g.use/100,0),no=L.filter(i=>!i.rc).length;
  const adding=txEd&&!txEd.old&&txEd.k===k;
  return `<section class="tx-l" style="--tc:${TXCOL[k]}"><div class="tx-lh"><b>${a?"Assets":"Expenses"}</b><b class="tx-sum">${bMoney(sum)}</b></div><p class="tx-sub">${a?"Things you keep and use for more than a year: laptop, tools, car":"Everyday costs of your work in "+txY+": supplies, apps, gas"}</p>
  ${L.map(i=>txEd&&txEd.old&&txEd.id===i.id?txForm():`<div class="tx-r"><button type="button" class="tx-rb" data-txed="${esc(i.id)}"><b>${esc(i.n)}</b><small>${esc([i.d?txDay(i.d):"",i.cat,+(i.use??100)<100?(+i.use||0)+"% work":""].filter(Boolean).join(" · "))}</small></button>${i.rc?`<button type="button" class="tx-ri" data-txsee="${esc(i.id)}" aria-label="See receipt for ${esc(i.n)}" title="See receipt">${TXI.rc}</button>`:""}<b class="tx-am">${bMoney(+i.amt||0)}</b></div>`).join("")+txsExpRows(Y)||(adding?"":`<p class="tx-none">${a?"No assets yet.":"No expenses for "+txY+" yet."}</p>`)}
  ${adding?txForm():`<button type="button" class="tx-add" data-txadd="${k}">+ Add ${a?"asset":"expense"}</button>`}
  ${L.length||Y.length?`<p class="tx-ft">${Math.abs(wk-sum)>.004?`<span>Work part <b>${bMoney(wk)}</b></span>`:""}${L.length?`<span>${no?no+" without a receipt":Y.length?"":"All have a receipt"}</span>`:""}${Y.length?`<span>${Y.reduce((s,g)=>s+g.L.length,0)} from your transactions</span>`:""}</p>`:""}</section>`}
function txHTML(){const T=txPeek(),ty=TXT.find(x=>x[0]===T.type),setup=!ty||txSet;
  let h=`<div class="tx-h"><b>Taxes</b><span class="tx-y"><button type="button" data-txy="-1" aria-label="Year before">‹</button><b>${txY}</b><button type="button" data-txy="1" aria-label="Year after"${txY>=+today().slice(0,4)+1?" disabled":""}>›</button></span></div>`;
  if(setup)h+=`<section class="tx-s"><h4>How do you work?</h4><div class="tx-ty">${TXT.map(([k,n,s])=>`<button type="button" data-txtype="${k}" aria-pressed="${T.type===k}"><i></i><span><b>${n}</b><small>${s}</small></span></button>`).join("")}</div>${ty?`<h4>What is true for you? <small>Pick all that fit</small></h4><div class="tx-ch">${TXA.map(([k,n])=>`<button type="button" data-txon="${k}" aria-pressed="${!!T.on[k]}">${T.on[k]?TXI.ck:""}${n}</button>`).join("")}</div><div class="tx-act"><span></span><button type="button" class="tx-b go" data-txdone>Done</button></div>`:""}</section>`;
  else h+=`<button type="button" class="tx-me" data-txset><span><b>${ty[1]}</b><small>${TXA.filter(x=>T.on[x[0]]).map(x=>x[1]).join(" · ")||"Nothing else picked"}</small></span><em>Change</em></button>`;
  if(ty){const G=txDocs(T,txY),D=T.docs[txY]||{},all=G.flatMap(g=>g[1]),ok=all.filter(d=>D[d[0]]).length,f=txFold(),P=txPays(T,txY),nx=P.find(d=>d>=today());
    h+=`<section class="tx-s"><button type="button" class="tx-dh${f?"":" open"}" data-txfold aria-expanded="${!f}">${TXI.ar}<b>Documents you need</b><span class="${ok===all.length?"ok":""}">${ok} of ${all.length} ready</span></button><div class="tx-pb"><i style="width:${(ok/all.length*100).toFixed(1)}%"></i></div>
    ${f?"":`<div class="tx-gs">${G.map(([g,L])=>`<div class="tx-g"><h5>${g}</h5>${L.map(([k,n,s])=>`<button type="button" class="tx-d" data-txdoc="${k}" aria-pressed="${!!D[k]}"><i>${D[k]?TXI.ck:""}</i><span><b>${n}</b><small>${s}</small></span></button>`).join("")}</div>`).join("")}
    <div class="tx-g"><h5>Tax to pay during the year</h5><p class="tx-sub">${T.type==="ccorp"?"The company pays in 4 parts if it will owe $500 or more.":"Usually needed if you will owe $1,000 or more. Paid in 4 parts with Form 1040-ES."}</p><div class="tx-q">${P.map(d=>`<span class="${d===nx?"nx":d<today()?"pa":""}">${txDay(d)}${d===nx?"<small>next</small>":""}</span>`).join("")}</div></div></div>`}</section>`}
  h+=txsHTML(T)+txzHTML(T)+`<div class="tx-ls">${txList(T,"exp")}${txList(T,"ast")}</div><p class="tx-note">For US federal taxes. Your state may ask for more. This is a checklist, not tax advice: check with the IRS or a tax person before you file. Keep receipts at least 3 years, and an asset's papers until 3 years after you file for the year you sell it.</p>`;
  return h}
let txF=null;/* the box being typed in, and where it is on screen: a redraw of the page must not take it away or move it */
function txFocus(){const A=document.activeElement;if(!A||!txEl||!txEl.contains(A)||!A.dataset.txf)return null;let s=null;try{s=[A.selectionStart,A.selectionEnd]}catch(_){}return {f:A.dataset.txf,s,y:A.getBoundingClientRect().top}}
const txAmt=()=>{const i=txEd&&document.getElementById("txAmt-"+txEd.id);if(i)txEd.amt=mnyVal(i.id)||""};/* what is in the money box right now */
function txPaint(){txAmt();const v=document.getElementById("view");if(tab!=="budget"||!v)return;if(!txEl){txEl=document.createElement("div");txEl.id="bTax";txEl.className="panel bpan"}
  const F=txF||txFocus();
  const h=txHTML();if(txEl.__h!==h){txEl.__h=h;txEl.innerHTML=h}
  const foot=v.querySelector(":scope>.foot");if(txEl.parentNode!==v||(foot?txEl.nextElementSibling!==foot:v.lastElementChild!==txEl)){foot?foot.before(txEl):v.append(txEl)}
  if(F){const n=txEl.querySelector(`[data-txf="${F.f}"]`);if(n){if(document.activeElement!==n){n.focus({preventScroll:true});if(F.s&&F.s[0]!=null)try{n.setSelectionRange(F.s[0],F.s[1])}catch(_){}}const m=n.getBoundingClientRect().top-F.y;if(Math.abs(m)>1&&v)v.scrollTop+=m}}}
if(typeof render==="function"&&!render.__tax){const r0=render;render=function(){txF=txFocus();const r=r0.apply(this,arguments);try{txPaint()}catch(e){console.error(e)}txF=null;return r};render.__tax=1}
const txNum=s=>{const n=parseFloat(String(s??"").replace(/[^0-9.]/g,""));return isFinite(n)?Math.round(n*100)/100:NaN};
/* receipt file: kept on this device first, then sent to your account; anything that didn't get there is sent again later */
async function txUp(id){const find=()=>(txPeek().items.find(i=>i.rc&&i.rc.id===id)||(data.txns||[]).find(t=>t.rc&&t.rc.id===id)||{}).rc,r=find();if(!r||r.path||window.aotPreview||!sbOn()||!navigator.onLine)return;const bl=await MDB.get(id);if(!bl)return;const ext=r.type==="application/pdf"?"pdf":r.type==="image/png"?"png":"jpg";
  try{const pth=await attUpload(id,bl,ext,r.type),q=find();if(q){q.path=pth;const n=Math.ceil(bl.size/ATT_PART);if(n>1)q.parts=n;save()}}catch(_){}}
let txUpRun=false;async function txUpAll(){if(txUpRun)return;txUpRun=true;try{for(const i of txPeek().items.concat((data.txns||[]).filter(t=>t.rc)))if(i.rc&&!i.rc.path)await txUp(i.rc.id)}finally{txUpRun=false}}
setTimeout(txUpAll,9000);setInterval(txUpAll,600000);
async function txSee(i){if(!i||!i.rc)return;const w=document.createElement("div");w.className="tx-v";w.setAttribute("role","dialog");w.setAttribute("aria-label","Receipt");w.innerHTML=`<div class="tx-vh"><b>${esc(i.n)}</b><button type="button" aria-label="Close">×</button></div><div class="tx-vb"><p>Loading…</p></div>`;
  const bye=()=>{w.remove();removeEventListener("keydown",key,true)},key=e=>{if(e.key==="Escape"){e.stopPropagation();bye()}};addEventListener("keydown",key,true);w.addEventListener("click",e=>{if(e.target===w||e.target.closest(".tx-vh button")||e.target.classList.contains("tx-vb"))bye()});document.body.append(w);
  const u=await attURL({id:i.rc.id,type:i.rc.type,path:i.rc.path,parts:i.rc.parts,kind:"img"}),b=w.querySelector(".tx-vb");
  if(!u)b.innerHTML="<p>This receipt isn't on this device and isn't in your account yet. Open the app on the device you added it with.</p>";
  else if(i.rc.type==="application/pdf")b.innerHTML=`<a class="tx-b go" target="_blank" rel="noopener" href="${esc(u)}">Open the PDF</a>`;
  else{const im=new Image();im.alt="Receipt for "+i.n;im.onerror=()=>{b.innerHTML="<p>This picture can't be shown.</p>"};im.src=u;b.replaceChildren(im)}}
async function txSave(){if(txBusy||!txEd)return;txAmt();const e=txEd,amt=txNum(e.amt),use=Math.min(100,Math.max(0,Math.round(txNum(e.use??100))));if(!String(e.n||"").trim())return toast("Type what it is");if(!(amt>=0))return toast("Type how much it cost");if(!/^\d{4}-\d\d-\d\d$/.test(e.d||""))return toast("Pick the date you bought it");
  let rc=e.rc||null;const oldRc=e.old?(txPeek().items.find(i=>i.id===e.id)||{}).rc:null;
  if(e.file){txBusy=true;txPaint();try{const f=await attShrink(e.file),id="rc-"+uid()+uid(),good=await MDB.put(id,f);if(!good)throw 0;rc={id,type:f.type||e.file.type||"image/jpeg",name:String(e.file.name||"receipt").slice(0,80)}}catch(_){txBusy=false;txPaint();toast("Couldn't keep that receipt. Try again");return}txBusy=false;if(txEd!==e)return}
  const T=TX(),it=T.items.find(i=>i.id===e.id)||(()=>{const n={id:e.id,k:e.k};T.items.push(n);return n})();it.n=String(e.n).trim();it.amt=amt;it.d=e.d;it.cat=e.cat;it.use=isNaN(use)?100:use;if(rc)it.rc=rc;else delete it.rc;
  txEd=null;txPaint();save();if(oldRc&&(!rc||oldRc.id!==rc.id))attDrop(oldRc);if(rc&&!rc.path)txUp(rc.id);
  const y=+it.d.slice(0,4);toast(txIn(it,txY)?"Saved":"Saved in "+y)}
document.addEventListener("click",async ev=>{const t=ev.target.closest&&ev.target.closest("#bTax button");if(!t||t.disabled||t.closest(".txs"))return;const d=t.dataset;
  if(d.txy){txY+=+d.txy;txEd=null}else if("txset" in d)txSet=true;else if("txdone" in d)txSet=false;
  else if(d.txtype){const T=TX();if(!T.type)txSet=true;T.type=d.txtype;save()}
  else if(d.txon){const T=TX();if(T.on[d.txon])delete T.on[d.txon];else T.on[d.txon]=1;save()}
  else if(d.txdoc){const T=TX(),D=T.docs[txY]||(T.docs[txY]={});if(D[d.txdoc])delete D[d.txdoc];else D[d.txdoc]=1;save()}
  else if("txfold" in d){try{localStorage.setItem("aot-taxdocs",txFold()?"1":"0")}catch(_){}}
  else if(d.txadd){const ty=today();txEd={id:uid()+uid(),k:d.txadd,n:"",amt:"",d:ty.slice(0,4)===String(txY)?ty:txY+"-01-01",cat:TXC[d.txadd][0],use:100}}
  else if(d.txed){const i=txPeek().items.find(x=>x.id===d.txed);if(i)txEd=Object.assign({},i,{old:1})}
  else if("txno" in d)txEd=null;else if("txrm" in d){delete txEd.rc;delete txEd.file}
  else if("txsave" in d)return txSave();
  else if(d.txsee)return txSee(txPeek().items.find(x=>x.id===d.txsee));
  else if("txdel" in d){const id=txEd.id,n=txEd.n;if(!(await aotConfirm({title:"Delete this?",text:n+" and its receipt will be gone for good.",ok:"Delete",no:"Cancel"})))return;const T=TX(),i=T.items.find(x=>x.id===id);T.items=T.items.filter(x=>x.id!==id);txEd=null;save();if(i&&i.rc)attDrop(i.rc);toast("Deleted")}
  txPaint();if(d.txadd){const n=txEl.querySelector('[data-txf="n"]');n&&n.focus({preventScroll:true})}});
document.addEventListener("input",ev=>{const f=ev.target.dataset&&ev.target.dataset.txf;if(!f||!txEd)return;txEd[f]=ev.target.value});
document.addEventListener("change",ev=>{const t=ev.target;if(!t.dataset||!txEd)return;if(t.dataset.txf==="cat"){txEd.cat=t.value;txPaint()}else if("txfile" in t.dataset){const f=t.files&&t.files[0];if(!f)return;if(!/^image\/|pdf$/i.test(f.type)){toast("Pick a photo or a PDF");return}txEd.file=f;txPaint()}});
