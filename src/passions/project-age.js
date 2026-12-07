/* v1573: how long a project has been going.
   Indefinite projects (no end date) earn a tiered ring around their donut and a small plant badge that grows with the tiers:
     Bronze   — one notch a week, up to 4 months (17)      → plant: seed
     Silver   — one piece every 4 months, up to 1 year (3) → sprout
     Gold     — one piece every year, up to 4 years (4)    → sapling
     Platinum — one piece every 4 years, up to 12 (3)      → tree
     Lavender — 12 years and beyond, shimmers              → blooming tree
   Short-term projects get a small badge with the days left.
   A project's age runs from the earliest of: when it was made, when anything inside it was made, or the first timer run inside it. */
const pjTerm=x=>x&&(x.term||(x.due?"short":"long"));
function pjStart(x,T){let t=x.created||Date.now();const ids=new Set(typeof treeIds==="function"?treeIds(x):[x.id]);
  (data.projects||[]).forEach(q=>{if(ids.has(q.id)&&q.created&&q.created<t)t=q.created});
  (T||[]).forEach(k=>{if(!ids.has(k.proj))return;if(k.created&&k.created<t)t=k.created;(k.runs||[]).forEach(r=>{if(r&&r.s&&r.s<t)t=r.s});if(k.streak&&k.streak.start){const s=+new Date(k.streak.start+"T00:00");if(s<t)t=s}});return t}
const PJ_STAGES=[["Seed",0],["Sprout",120],["Sapling",365],["Tree",1460],["Blooming",4380]];
/* tier for an age in days: [name, colour, filled pieces, pieces] */
function pjTier(d){if(d>=4380)return ["Lavender","url(#pjLav)",1,1];if(d>=1460)return ["Platinum","#e3ebf5",Math.floor(d/1460),3];if(d>=365)return ["Gold","#f5c451",Math.floor(d/365),4];if(d>=120)return ["Silver","#c7ced9",Math.floor(d/120),3];return ["Bronze","#d08a4f",Math.floor(d/7),17]}
const pjDays=(x,T)=>Math.max(0,Math.floor((Date.now()-pjStart(x,T))/864e5));
/* the ring around the donut (drawn inside the donut's own 40×40 svg, just outside it) */
function pjTierRing(x,T){if(pjTerm(x)==="short")return "";const [n,c,k,seg]=pjTier(pjDays(x,T)),r=21.4,C=2*Math.PI*r;
  if(n==="Lavender")return `<defs><linearGradient id="pjLav" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6c8ff"/><stop offset=".35" stop-color="#b48cff"/><stop offset=".65" stop-color="#8fd3ff"/><stop offset="1" stop-color="#ff9ee6"/></linearGradient></defs><g class="pj-tier lav"><circle cx="20" cy="20" r="${r}" fill="none" stroke="url(#pjLav)" stroke-width="1.8"/><circle class="pj-spark" cx="20" cy="20" r="${r}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width=".9" stroke-dasharray="1.4 9"/></g>`;
  const gap=seg>4?1.1:2,L=C/seg-gap;let o="";for(let i=0;i<seg;i++)o+=`<circle cx="20" cy="20" r="${r}" fill="none" stroke="${i<k?c:"rgba(255,255,255,.1)"}" stroke-width="1.7" stroke-dasharray="${L.toFixed(2)} ${(C-L).toFixed(2)}" stroke-dashoffset="${(-(i*C/seg)).toFixed(2)}" transform="rotate(-90 20 20)"/>`;
  return `<g class="pj-tier ${n.toLowerCase()}">${o}</g>`}
const PJ_PLANTS=['<circle cx="12" cy="17" r="2.4" fill="#c9a27a"/><path d="M5 20h14" stroke="#6b5a48" stroke-width="2" stroke-linecap="round"/>',
  '<path d="M12 19v-6" stroke="#5fd18a" stroke-width="2" stroke-linecap="round"/><path d="M12 14c-3 0-4-2-4-4 3 0 4 2 4 4zM12 13c3 0 4-2 4-4-3 0-4 2-4 4z" fill="#5fd18a"/><path d="M5 20h14" stroke="#6b5a48" stroke-width="2" stroke-linecap="round"/>',
  '<path d="M12 20V9" stroke="#3fbf73" stroke-width="2" stroke-linecap="round"/><path d="M12 12c-4 0-6-3-6-6 4 0 6 3 6 6zM12 10c4 0 6-3 6-6-4 0-6 3-6 6zM12 16c-3 0-4.5-2-4.5-4 3 0 4.5 2 4.5 4z" fill="#3ddc84"/><path d="M5 20h14" stroke="#6b5a48" stroke-width="2" stroke-linecap="round"/>',
  '<path d="M12 21v-7" stroke="#8a6a4a" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="9" r="6.5" fill="#2fb868"/><circle cx="9" cy="10.5" r="3.5" fill="#3ddc84"/><circle cx="15" cy="8" r="3" fill="#56e39a"/>',
  '<path d="M12 21v-7" stroke="#8a6a4a" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="9" r="7" fill="#2fb868"/><circle cx="8.5" cy="10" r="3.5" fill="#3ddc84"/><circle cx="15" cy="7.5" r="3" fill="#56e39a"/><circle cx="10" cy="6" r="1.1" fill="#ff8fa3"/><circle cx="15.5" cy="11" r="1.1" fill="#ff8fa3"/><circle cx="13" cy="5" r="1" fill="#ffd166"/>'];
const pjAgeLbl=d=>d<1?"new":d<30?d+(d===1?" day":" days"):d<365?Math.floor(d/30)+" mo":Math.floor(d/365)+" yr";
function pjAgeHtml(x,T){if(pjTerm(x)==="short"){if(!x.due)return "";const left=Math.round((+new Date(x.due+"T00:00")-+new Date(today()+"T00:00"))/864e5);
    return `<span class="pj-age short${left<0?" late":""}" title="Short term · ends ${x.due} · ${left<0?Math.abs(left)+" days over":left+" days left"}">${left<0?"!":left>99?"99+":left}</span>`}
  const d=pjDays(x,T),[tn,,k,seg]=pjTier(d);let st=0;PJ_STAGES.forEach((s,i)=>{if(d>=s[1])st=i});
  return `<span class="pj-age st${st} t-${tn.toLowerCase()}" title="Indefinite · ${tn}${seg>1?" "+k+" of "+seg:""} · going for ${pjAgeLbl(d)}"><img alt="" src="data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">'+PJ_PLANTS[st]+'</svg>')}"></span>`}/* an image, so the panel's svg styles can't strip its colours */
