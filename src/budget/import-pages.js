/* v2144: importing big statements made the iPad restart the page: every page of every file was drawn at once (6 statements = 1.4 GB).
   Now a PDF's "picture" is an empty strip of the right size, and a page is drawn when it comes on screen: one at a time, on one shared
   canvas, and only the last few are kept. Sizes (g.pgeo, g.pw, g.ph) are known at once, so the numbered markers sit right away */
const BPGK="pdf-pages",BPG={max:8,n:0,gen:0,G:new Map(),urls:new Map(),docs:new Map(),want:new Set(),first:[],q:[],run:0,cv:null,io:null};
/* one job at a time; a page you are looking at goes before measuring the next file */
const bPgJob=(fn,first)=>new Promise(ok=>{const j=async()=>{try{ok(await fn())}catch(e){console.warn("statement page",e);ok()}};first?BPG.first.push(j):BPG.q.push(j);bPgRun()});
async function bPgRun(){if(BPG.run)return;BPG.run=1;let j;while(j=BPG.first.shift()||BPG.q.shift())await j();BPG.run=0}
async function bPgDoc(g){let d=BPG.docs.get(g.pid);if(d){BPG.docs.delete(g.pid);BPG.docs.set(g.pid,d);return d}
  const lib=await bLgPdfLib();d=await lib.getDocument({data:await g.file.arrayBuffer()}).promise;BPG.docs.set(g.pid,d);
  while(BPG.docs.size>2){const [k,o]=BPG.docs.entries().next().value;BPG.docs.delete(k);try{o.destroy()}catch(_){}}return d}
function bPgGeo(g){if(g.pgP)return g.pgP;const gen=BPG.gen;g.pid=String(++BPG.n);BPG.G.set(g.pid,g);
  return g.pgP=bPgJob(async()=>{if(gen!==BPG.gen)return "";const d=await bPgDoc(g),n=Math.min(d.numPages,40),A=[];let W=0,H=0;
    for(let i=1;i<=n;i++){const vp=(await d.getPage(i)).getViewport({scale:1.6});A.push({off:H,H:vp.height,W:vp.width,vp});W=Math.max(W,vp.width);H+=vp.height+12}
    g.pgeo=A;g.pw=W;g.ph=H;return g.purl=BPGK}).then(u=>u||"")}
const bPgHTML=(g,at)=>`<div class="blim-pgs" ${at||""} style="aspect-ratio:${g.pw}/${g.ph}" role="img" aria-label="${esc(g.name)}">${g.pgeo.map((p,i)=>{const k=g.pid+":"+i,u=BPG.urls.get(k);return `<div class="blim-pg" data-pgk="${k}" style="top:${p.off/g.ph*100}%;height:${p.H/g.ph*100}%;width:${p.W/g.pw*100}%">${u?`<img src="${u}" alt="">`:""}</div>`}).join("")}</div>`;
const bPgPic=g=>g.purl===BPGK?bPgHTML(g):`<img src="${g.purl}" alt="${esc(g.name)}" loading="lazy" decoding="async">`;
const bPgEl=grp=>grp.querySelector(".blim-picw .blim-pgs,.blim-picw img"),bPgOK=e=>e.classList.contains("blim-pgs")||!!(e.complete&&e.naturalWidth);
const bPgEls=k=>[...document.querySelectorAll(`.blim-pg[data-pgk="${k}"]`)],bPgSeen=k=>bPgEls(k).some(e=>e.__vis);
function bPgFill(k){const u=BPG.urls.get(k);if(u)bPgEls(k).forEach(e=>{if(!e.firstChild)e.innerHTML=`<img src="${u}" alt="">`})}
function bPgTrim(){for(const [k,u] of [...BPG.urls]){if(BPG.urls.size<=BPG.max)return;if(bPgSeen(k))continue;BPG.urls.delete(k);bPgEls(k).forEach(e=>e.textContent="");URL.revokeObjectURL(u)}}
function bPgWant(k,ahead){if(BPG.urls.has(k)){const u=BPG.urls.get(k);BPG.urls.delete(k);BPG.urls.set(k,u);bPgFill(k);return}
  if(BPG.want.has(k))return;const [pid,i]=k.split(":"),g=BPG.G.get(pid);if(!g||!g.pgeo||!g.pgeo[+i])return;BPG.want.add(k);const gen=BPG.gen;
  bPgJob(async()=>{BPG.want.delete(k);if(gen!==BPG.gen||!ahead&&!bPgSeen(k))return;/* scrolled past already */
    const d=await bPgDoc(g),pg=await d.getPage(+i+1),vp=g.pgeo[+i].vp,cv=BPG.cv||(BPG.cv=document.createElement("canvas"));cv.width=vp.width;cv.height=vp.height;
    await pg.render({canvasContext:cv.getContext("2d"),viewport:vp}).promise;const b=await new Promise(r=>cv.toBlob(r,"image/jpeg",.88));try{pg.cleanup()}catch(_){}
    if(!BPG.want.size)cv.width=cv.height=0;if(!b||gen!==BPG.gen)return;BPG.urls.set(k,URL.createObjectURL(b));bPgFill(k);bPgTrim();
    if(!ahead&&BPG.max>4)bPgWant(pid+":"+(+i+1),true)},!ahead)}
function bPgWatch(){if(BPG.io)BPG.io.disconnect();const L=document.querySelectorAll(".blim-pg");if(!L.length)return;
  BPG.io=new IntersectionObserver(E=>E.forEach(e=>{e.target.__vis=e.isIntersecting;if(e.isIntersecting)bPgWant(e.target.dataset.pgk)}));L.forEach(e=>BPG.io.observe(e))}
function bPgDrop(g){const p=g.pid;g.pid="";g.pgP=null;g.pgeo=null;g.pw=g.ph=0;if(!p)return;BPG.G.delete(p);[...BPG.urls].forEach(([k,u])=>{if(k.startsWith(p+":")){URL.revokeObjectURL(u);BPG.urls.delete(k)}})}
function bPgClose(){BPG.gen++;if(BPG.io)BPG.io.disconnect();BPG.urls.forEach(u=>URL.revokeObjectURL(u));BPG.urls.clear();BPG.G.clear();BPG.want.clear();const D=[...BPG.docs.values()];BPG.docs.clear();bPgJob(()=>{D.forEach(d=>{try{d.destroy()}catch(_){}});if(BPG.cv)BPG.cv.width=BPG.cv.height=0})}

/* the import survives a restart of the page: what's read (and your changes) is kept on this device until you import or close, and comes back by itself */
const BDR="imp:draft",bDrWho=()=>{try{return sbUser&&sbUser.id||(window.aotPreview?"preview":"")}catch(_){return ""}};let bDrT=0,bDrOn=false,bDrQ=Promise.resolve();
function bDrSave(){clearTimeout(bDrT);bDrT=setTimeout(()=>{bDrQ=bDrQ.then(async()=>{const I=bLgImp;if(!I)return;const S=!!I.__silent,rows=S?I.allRows:I.rows,G=S?I.allGroups:I.groups;if(!rows||!rows.length||!G||!G.length)return;
    bDrOn=true;const g2=G.slice(),R=JSON.stringify({t:Date.now(),who:bDrWho(),bank:I.bank,file:I.file,left:I.multi?Math.max(0,I.multi.n-g2.length):0,tries:I.__tries||0,rows:rows.slice(0,g2.reduce((n,g)=>n+g.n,0)),
      groups:g2.map(g=>({name:g.name,img:g.img,from:g.from,n:g.n,lh:g.lh,pdfGarbled:g.pdfGarbled,ocrPages:g.ocrPages,fk:g.fk||(g.file?(g.fk="imp:f"+uid()):"")}))});
    for(const g of g2)if(g.file&&g.fk&&!g.fkOK){g.fkOK=1;await MDB.put(g.fk,g.file)}
    if(bLgImp===I)await MDB.put(BDR,new Blob([R],{type:"application/json"}))}).catch(()=>{})},400)}
function bDrClear(){clearTimeout(bDrT);if(!bDrOn)return;bDrOn=false;bDrQ=bDrQ.then(async()=>{for(const k of await MDB.keys())if(typeof k==="string"&&k.startsWith("imp:"))await MDB.del(k)}).catch(()=>{})}
async function bDrBack(){const b=await MDB.get(BDR);if(!b)return;let D=null;try{D=JSON.parse(await b.text())}catch(_){}bDrOn=true;
  if(!D||!D.rows||!D.rows.length||Date.now()-D.t>36e5||D.tries>3){bDrClear();return}
  for(let i=0;i<90&&(bDrWho()!==D.who||!(typeof data!=="undefined"&&data&&data.budget)||document.getElementById("splash"));i++)await new Promise(r=>setTimeout(r,1000));
  if(bDrWho()!==D.who||bLgImp)return;/* if the page dies on it again, the next time it comes back without the pictures */
  D.tries=(D.tries||0)+1;await MDB.put(BDR,new Blob([JSON.stringify(D)],{type:"application/json"}));
  const G=[];for(const g of D.groups){if(D.tries<2&&g.fk){const f=await MDB.get(g.fk);if(f){try{g.file=new File([f],g.name,{type:f.type})}catch(_){g.file=f}g.fkOK=1}}G.push(g)}if(bLgImp)return;
  bLgImp={bank:D.bank||"auto",file:D.file||G.length+" files",rows:D.rows,groups:G,__tries:D.tries,msg:`The page restarted, but nothing was lost. Here's everything that was read${D.left?`. ${D.left} file${D.left===1?" wasn't":"s weren't"} read yet: add ${D.left===1?"it":"them"} with + Add more`:""}.`};
  bLgImp._sorted=bLgImp.rows;bLgGroupDups();try{if(tab!=="budget")go("budget")}catch(_){}bLgImpWin()}
{const _w=bLgImpWin;bLgImpWin=function(){const r=_w.apply(this,arguments);if(!bLgImp){bPgClose();bDrClear();const o=bLgOcrW;bLgOcrW=null;if(o)try{o.terminate()}catch(_){}}else{bPgWatch();bDrSave()}return r};
 const _c=bLgCmpRender;bLgCmpRender=function(){const r=_c.apply(this,arguments);bPgWatch();return r}}
document.addEventListener("input",e=>{if(bLgImp&&e.target&&e.target.closest&&e.target.closest("#bLgImpWin"))bDrSave()},true);
setTimeout(()=>{bDrBack().catch(()=>{})},1500);
