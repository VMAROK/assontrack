/* v1292: "My passions" in the side panel (from the mockup): dot · name · time logged. Shows up to 10, then scrolls (fixed height). Tap one to open it on Passions. */
(function(){
  const LV={Priority:"#ff6b7a",Moderate:"#f2c14e",Bonus:"#5b8cff"};
  function fill(){const el=document.getElementById("sidePass");if(!el)return;let P=[];try{P=sortPass((D().passions||[]).slice())}catch(_){P=[]}
    if(!P.length){el.innerHTML="";el.hidden=true;return}el.hidden=false;
    const S=(D().sessions||[]).filter(s=>!s.planned),sel=typeof selP!=="undefined"?selP:null,on=typeof tab!=="undefined"&&tab==="pass";
    const rows=P.map(p=>{const m=S.filter(s=>s.pid===p.id).reduce((a,s)=>a+(+s.mins||0),0),c=(typeof passCatColor==="function"&&passCatColor(p))||LV[p.lvl]||"#8a93ab";
      /* v1683: a small progress donut instead of the dot, and the passion's progress % instead of the time. Same number as the passion's ring on Passions. */
      let dp=null;try{dp=typeof passDonut==="function"?passDonut(p):null}catch(_){dp=null}const pc=dp==null?0:Math.max(0,Math.min(100,Math.round(dp))),col=dp==null?"var(--accent,#5b8cff)":(typeof pcCol==="function"?pcCol(pc):"#3ddc84");
      const R=6,C=2*Math.PI*R,ring=`<svg class="sp-dn" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><circle cx="8" cy="8" r="${R}" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="2.6"/>${pc>0?`<circle cx="8" cy="8" r="${R}" fill="none" stroke="${col}" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="${(C*pc/100).toFixed(2)} ${C.toFixed(2)}" transform="rotate(-90 8 8)"/>`:""}</svg>`;
      return `<button type="button" class="sp-r${on&&sel===p.id?" on":""}" data-sidepass="${p.id}" title="${esc(p.name)} · ${pc}%">${ring}<span>${esc(p.name)}</span><small style="color:${col};font-weight:700">${pc}%</small></button>`}).join("");
    /* v1294: THIS WEEK — the Nutrition, Passions and Budget progress bars (same numbers as the Dashboard breakdown) */
    let DS=[];try{DS=dashStats(D(),today())}catch(_){DS=[]}
    const bar=x=>{const f=Math.max(0,Math.min(1,+x.f||0)),val=Array.isArray(x.v)?x.v.join(" / "):String(x.v||"");return `<div class="sp-b"><div class="sp-bt"><span>${esc(x.k)}</span><small${x.over?' style="color:#ff6b7a"':""}>${esc(val)}</small></div><div class="sp-bb"><i style="width:${(f*100).toFixed(1)}%;background:${x.over?"#ff6b7a":x.c}"></i></div></div>`};
    const wk=DS.length?`<div class="sp-h sp-h2">THIS WEEK</div><div class="sp-w">${DS.map(bar).join("")}</div>`:"";
    const html=`<div class="sp-h">MY PASSIONS</div><div class="sp-l">${rows}</div>${wk}`;if(el.innerHTML!==html)el.innerHTML=html;
    /* brand at the top of the side panel (mockup) */
    const as=el.closest("aside");if(as&&!as.querySelector(".sp-brand")){const b=document.createElement("div");b.className="sp-brand";b.innerHTML='<span class="sp-dot"></span><b>AssOnTrack</b>';as.insertBefore(b,as.firstChild)}}
  document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-sidepass]");if(!b)return;e.preventDefault();e.stopPropagation();const id=b.dataset.sidepass;
    try{selP=id}catch(_){}if(typeof tab==="undefined"||tab!=="pass"){go("pass")}else{render()}},true);
  const r0=window.render;if(typeof r0==="function"){window.render=function(){const o=r0.apply(this,arguments);try{fill()}catch(_){}return o}}
  if(document.readyState!=="loading")setTimeout(fill,0);else addEventListener("DOMContentLoaded",()=>setTimeout(fill,0));setTimeout(fill,1500)})();
