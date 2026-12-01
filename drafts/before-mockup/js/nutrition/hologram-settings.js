
/* body hologram's own settings: open/close, and man/woman */
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-fitedit],[data-fitsex]");if(!t)return;e.preventDefault();e.stopPropagation();
  if(t.dataset.fitsex){const pr=data.profile=Object.assign({},data.profile,{fitBody:t.dataset.fitsex});pr.body=Object.assign({unit:"us",act:"mod",goal:"keep"},pr.body||{},{sex:t.dataset.fitsex==="man"?"m":"f"});/* one source: the same man/woman the calorie calculator uses */save()}else fitEdit=!fitEdit;render()},true);
