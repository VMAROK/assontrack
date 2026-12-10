/* v1655: Settings gets tabs. "General" is everything that was here; "How scores work" explains the passion scoring with the live demo (scoring.html) */
let setTab="gen";
{const o=vSet;vSet=function(){const T=[["gen","General"],["score","How scores work"]];
  const bar=`<div class="cat-bar set-tabs" role="tablist" aria-label="Settings">${T.map(([k,l])=>`<button type="button" class="cat-tab" role="tab" aria-selected="${setTab===k}" data-settab="${k}">${l}</button>`).join("")}</div>`;
  if(setTab!=="score")return bar+o();
  return bar+`<div class="panel set-score"><iframe class="set-score-f" src="scoring.html?theme=dark" title="How scores work" loading="lazy"></iframe></div>`}}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-settab]");if(!b)return;e.preventDefault();setTab=b.dataset.settab;render()});
addEventListener("message",e=>{const h=e.data&&e.data.aotH;if(!h)return;document.querySelectorAll(".set-score-f").forEach(f=>{if(f.contentWindow===e.source)f.style.height=Math.ceil(h)+"px"})});
