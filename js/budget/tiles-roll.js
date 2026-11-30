
/* Budget top tiles: when month ⇄ year switches, each number rolls from its old value to the new one (eased, staggered) instead of snapping */
window.bSavRoll=function(run){const old=[...document.querySelectorAll("#view .bsav-v")].map(b=>{const t=b.firstChild;return t&&t.nodeType===3?t.nodeValue:""});run();
  const num=x=>{const m=String(x).match(/-?[\d,]+(\.\d+)?/);return m?+m[0].replace(/,/g,""):null};
  document.querySelectorAll("#view .bsav-v").forEach((b,k)=>{b.style.setProperty("--bsd",k*70+"ms");const t=b.firstChild;if(!t||t.nodeType!==3)return;const to=t.nodeValue,a=num(old[k]),z=num(to);if(a==null||z==null||a===z)return;
    const D=950,t0=performance.now()+k*70,fmt=v=>to.replace(/-?[\d,]+(\.\d+)?/,Math.round(v).toLocaleString()),ease=x=>1-Math.pow(1-x,4);t.nodeValue=fmt(a);
    const step=n=>{if(!t.isConnected)return;const x=Math.min(1,Math.max(0,(n-t0)/D));t.nodeValue=x>=1?to:fmt(a+(z-a)*ease(x));if(x<1)requestAnimationFrame(step)};requestAnimationFrame(step)})};
