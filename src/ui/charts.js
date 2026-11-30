/* ---------- charts ---------- */
const AX=`font-family="Inter,sans-serif" font-size="10.5" fill="#7b89bb"`;
function lineChart(points,color="#4cc9ff"){
  if(points.length<2)return `<div class="empty">Not enough data yet<br>Log two entries to see a trend</div>`;
  const W=380,H=200,L=40,R=10,T=12,B=26;
  const ys=points.map(p=>p.v),mn=Math.min(...ys),mx=Math.max(...ys),pad=Math.max((mx-mn)*.18,.5),lo=mn-pad,hi=mx+pad;
  const t0=+new Date(points[0].d),t1=+new Date(points[points.length-1].d),sp=Math.max(t1-t0,1);
  const x=d=>L+(+new Date(d)-t0)/sp*(W-L-R),y=v=>T+(hi-v)/(hi-lo)*(H-T-B);
  const tk=[0,1,2,3].map(i=>lo+(hi-lo)*(i+.5)/4);
  const path=points.map((p,i)=>(i?"L":"M")+x(p.d).toFixed(1)+" "+y(p.v).toFixed(1)).join(" ");
  const last=points[points.length-1];
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Trend chart">
   ${tk.map(v=>`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="#1b2a63" stroke-dasharray="2 4"/><text x="${L-7}" y="${y(v)+3.5}" text-anchor="end" ${AX}>${v.toFixed(1)}</text>`).join("")}
   <line x1="${L}" x2="${L}" y1="${T}" y2="${H-B}" stroke="#2c4396"/><line x1="${L}" x2="${W-R}" y1="${H-B}" y2="${H-B}" stroke="#2c4396"/>
   <path d="${path} L${x(last.d)} ${H-B} L${L} ${H-B} Z" fill="url(#gCyan)"/>
   <path d="${path}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linejoin="round" filter="url(#glow)"/>
   ${points.map(p=>`<circle cx="${x(p.d)}" cy="${y(p.v)}" r="2.6" fill="#060a22" stroke="${color}" stroke-width="1.6"/>`).join("")}
   <circle cx="${x(last.d)}" cy="${y(last.v)}" r="5" fill="${color}" filter="url(#glow)"/>
   <text x="${L}" y="${H-7}" ${AX}>${fmtDate(points[0].d)}</text><text x="${W-R}" y="${H-7}" text-anchor="end" ${AX}>${fmtDate(last.d)}</text>
  </svg>`;
}
function kcalBars(d){
  const days=[6,5,4,3,2,1,0].map(o=>{const ds=dayStr(o);return {ds,v:d.meals.filter(m=>m.d===ds).reduce((s,m)=>s+(+m.kcal||0),0)}});
  if(!days.some(x=>x.v))return `<div class="empty">No meals logged this week</div>`;
  const W=380,H=200,L=40,R=10,T=12,B=26,g=d.goals.kcal||0;
  const top=Math.ceil(Math.max(g,...days.map(x=>x.v))*1.1/500)*500||500;
  const y=v=>T+(1-v/top)*(H-T-B),bw=(W-L-R)/7;
  const tk=[0,1,2,3,4].map(i=>top*i/4);
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Calories, last 7 days">
   ${tk.map(v=>`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="#1b2a63" stroke-dasharray="2 4"/><text x="${L-7}" y="${y(v)+3.5}" text-anchor="end" ${AX}>${v>=1000?(v/1000).toFixed(v%1000?1:0)+"k":v}</text>`).join("")}
   ${days.map((x,i)=>`<rect x="${L+i*bw+bw*.2}" y="${y(x.v)}" width="${bw*.6}" height="${Math.max(H-B-y(x.v),0)}" fill="url(#gMag)" opacity="${x.ds===today()?1:.78}"/>
     <text x="${L+i*bw+bw/2}" y="${H-7}" text-anchor="middle" ${AX}>${new Date(x.ds+"T12:00").toLocaleDateString(undefined,{weekday:"short"}).slice(0,3)}</text>`).join("")}
   ${g?`<line x1="${L}" x2="${W-R}" y1="${y(g)}" y2="${y(g)}" stroke="#4cc9ff" stroke-width="1.5" stroke-dasharray="6 4" filter="url(#glow)"/><text x="${W-R}" y="${y(g)-6}" text-anchor="end" font-family="Inter,sans-serif" font-size="10.5" fill="#4cc9ff">Goal ${n0(g)}</text>`:""}
  </svg>`;
}
function donut(d){
  const parts=d.passions.map((p,i)=>({n:p.name,c:PAL[i%PAL.length],v:d.sessions.filter(s=>s.pid===p.id).reduce((a,s)=>a+(+s.mins||0),0)})).filter(p=>p.v>0);
  const tot=parts.reduce((a,p)=>a+p.v,0);
  if(!tot)return `<div class="empty">No passion hours yet</div>`;
  const r=62,C=2*Math.PI*r;let acc=0;
  const arcs=parts.map(p=>{const len=p.v/tot*C,s=`<circle cx="100" cy="100" r="${r}" fill="none" stroke="${p.c}" stroke-width="20" stroke-dasharray="${Math.max(len-3,0)} ${C}" stroke-dashoffset="${-acc}" transform="rotate(-90 100 100)" filter="url(#glow)"/>`;acc+=len;return s}).join("");
  return `<div style="display:flex;align-items:center;gap:18px;flex-wrap:wrap;justify-content:center">
   <svg viewBox="0 0 200 200" style="width:170px;flex:none" role="img" aria-label="Passion hours split"><circle cx="100" cy="100" r="${r}" fill="none" stroke="#1b2a63" stroke-width="20"/>${arcs}
   <text x="100" y="98" text-anchor="middle" font-family="Inter,sans-serif" font-size="24" fill="#dbe6ff">${Math.round(tot/60)}h</text><text x="100" y="118" text-anchor="middle" ${AX}>all time</text></svg>
   <div class="rows" style="min-width:130px">${parts.map(p=>`<div class="r" style="--c:${p.c};padding:7px 0"><span class="dot"></span><div class="m"><div>${esc(p.n)}</div></div><div class="v">${Math.round(p.v/tot*100)}%</div></div>`).join("")}</div></div>`;
}
function gauge(pct,color="#4cc9ff"){
  const a=Math.PI*(1-pct),r=48,cx=60,cy=60,x=cx+r*Math.cos(a),y=cy-r*Math.sin(a);
  return `<svg class="g" viewBox="0 0 120 74" aria-hidden="true"><path d="M12 60 A48 48 0 0 1 108 60" fill="none" stroke="#1b2a63" stroke-width="11" stroke-linecap="round"/>
  ${pct>0?`<path d="M12 60 A48 48 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}" fill="none" stroke="${color}" stroke-width="11" stroke-linecap="round" filter="url(#glow)"/>`:""}
  <text x="60" y="57" text-anchor="middle" font-family="Inter,sans-serif" font-size="13" fill="#dbe6ff">${Math.round(pct*100)}%</text>
  <text x="12" y="73" text-anchor="middle" ${AX}>0</text><text x="108" y="73" text-anchor="middle" ${AX}>${PTS_PER_LEVEL}</text></svg>`;
}
const ICON={
  fire:`<path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z"/>`,
  bolt:`<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>`,
  scale:`<path d="M4 7h16l-2 13H6zM9 7a3 3 0 0 1 6 0"/><path d="M12 11l2 3"/>`,
  dumb:`<path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12"/>`,
  star:`<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>`
};
const ic=k=>`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICON[k]}</svg>`;
const del=(k,id)=>demoOn()?"":`<button class="x" data-del="${k}:${id}" aria-label="Delete">×</button>`;

