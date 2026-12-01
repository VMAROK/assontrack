/* v1292: "My passions" in the side panel (from the mockup): dot · name · time logged. Shows up to 10, then scrolls (fixed height). Tap one to open it on Passions. */
(function(){
  const LV={Priority:"#ff6b7a",Moderate:"#f2c14e",Bonus:"#5b8cff"};
  function fill(){const el=document.getElementById("sidePass");if(!el)return;let P=[];try{P=sortPass((D().passions||[]).slice())}catch(_){P=[]}
    if(!P.length){el.innerHTML="";el.hidden=true;return}el.hidden=false;
    const S=(D().sessions||[]).filter(s=>!s.planned),sel=typeof selP!=="undefined"?selP:null,on=typeof tab!=="undefined"&&tab==="pass";
    const rows=P.map(p=>{const m=S.filter(s=>s.pid===p.id).reduce((a,s)=>a+(+s.mins||0),0),c=(typeof passCatColor==="function"&&passCatColor(p))||LV[p.lvl]||"#8a93ab";
      return `<button type="button" class="sp-r${on&&sel===p.id?" on":""}" data-sidepass="${p.id}" title="${esc(p.name)}"><em style="background:${c}"></em><span>${esc(p.name)}</span><small>${m?fmtH(m):"—"}</small></button>`}).join("");
    const html=`<div class="sp-h">MY PASSIONS</div><div class="sp-l">${rows}</div>`;if(el.innerHTML!==html)el.innerHTML=html}
  document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-sidepass]");if(!b)return;e.preventDefault();e.stopPropagation();const id=b.dataset.sidepass;
    try{selP=id}catch(_){}if(typeof tab==="undefined"||tab!=="pass"){go("pass")}else{render()}},true);
  const r0=window.render;if(typeof r0==="function"){window.render=function(){const o=r0.apply(this,arguments);try{fill()}catch(_){}return o}}
  if(document.readyState!=="loading")setTimeout(fill,0);else addEventListener("DOMContentLoaded",()=>setTimeout(fill,0));setTimeout(fill,1500)})();
