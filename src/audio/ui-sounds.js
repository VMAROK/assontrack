/* ---------- interface sounds: a console blip for buttons, a whoosh for sliding panels, a wobbly sine for sliders ---------- */
function sfx(kind){if(!soundArmed||!sfxOn()||document.visibilityState!=="visible")return;const c=acGet();if(!c||c.state!=="running"){c&&c.resume&&c.resume();if(!c||c.state==="closed")return}
  const t=c.currentTime,g=c.createGain();g.connect(fxOut);
  if(kind==="blip"||kind==="back"){const up=kind==="blip",o=c.createOscillator(),o2=c.createOscillator();o.type="sine";o2.type="triangle";
    o.frequency.setValueAtTime(up?1180:1500,t);o.frequency.exponentialRampToValueAtTime(up?1760:880,t+.07);o2.frequency.setValueAtTime(up?2360:1760,t+.035);o2.frequency.exponentialRampToValueAtTime(up?2640:1180,t+.1);
    const g2=c.createGain();g2.gain.value=.35;o2.connect(g2);g2.connect(g);o.connect(g);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+.13);o.start(t);o2.start(t+.03);o.stop(t+.15);o2.stop(t+.15)}
  else if(kind==="whoosh"){if(!fxNoise){fxNoise=c.createBuffer(1,c.sampleRate*.6,c.sampleRate);const d=fxNoise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
    const n=c.createBufferSource();n.buffer=fxNoise;const f=c.createBiquadFilter();f.type="bandpass";f.Q.value=1.1;f.frequency.setValueAtTime(260,t);f.frequency.exponentialRampToValueAtTime(2600,t+.26);f.frequency.exponentialRampToValueAtTime(700,t+.45);
    n.connect(f);f.connect(g);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.2,t+.14);g.gain.exponentialRampToValueAtTime(.001,t+.46);n.start(t);n.stop(t+.5)}}
let sliderVoice=null;
function sliderSound(el){if(!soundArmed||!sfxOn())return;const c=acGet();if(!c)return;c.resume&&c.resume();const t=c.currentTime,mn=+el.min||0,mx=+el.max||100,u=mx>mn?(+el.value-mn)/(mx-mn):0,f=180*Math.pow(5.2,u);
  if(!sliderVoice){const o=c.createOscillator(),g=c.createGain(),l=c.createOscillator(),lg=c.createGain();o.type="sine";l.frequency.value=6.5;lg.gain.value=14;l.connect(lg);lg.connect(o.frequency);o.frequency.value=f;g.gain.value=0;o.connect(g);g.connect(fxOut);o.start(t);l.start(t);sliderVoice={o,g,l,timer:0}}
  const v=sliderVoice;v.o.frequency.setTargetAtTime(f,t,.03);v.g.gain.cancelScheduledValues(t);v.g.gain.setTargetAtTime(.13,t,.02);clearTimeout(v.timer);
  v.timer=setTimeout(()=>{const t2=c.currentTime;v.g.gain.setTargetAtTime(0,t2,.06);v.o.frequency.setTargetAtTime(f*.82,t2,.09);setTimeout(()=>{if(sliderVoice===v){try{v.o.stop();v.l.stop()}catch(_){}sliderVoice=null}},400)},170)}
document.addEventListener("input",e=>{if(e.target.matches&&e.target.matches("input[type=range]"))sliderSound(e.target)},true);
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("button,[role=button],[role=tab],[role=radio],a[href],.plrow,label.tcard,label.btn,summary");if(!b||b.disabled)return;
  sfx(b.matches(".x,.dback,[data-avcancel],[data-catcancelx],[data-closep],[data-addday].mv")||/^(cancel|back|close|done)$/i.test((b.textContent||"").trim())?"back":"blip")},true);
// any touch, click or key wakes the sound: phones only allow audio to start from inside a real tap, so keep trying on each one until it is running
["pointerdown","pointerup","touchend","click","keydown"].forEach(ev=>document.addEventListener(ev,()=>{const first=!soundArmed;soundArmed=true;if(first||!AC||AC.state!=="running"||(soundOn()&&!ambBuilt))soundApply()},{capture:true,passive:true}));
document.addEventListener("visibilitychange",soundApply);["blur","focus","pageshow","pagehide"].forEach(ev=>addEventListener(ev,()=>soundApply()));
// try to start on its own as soon as the app opens; browsers that allow it will play straight away, the rest start on the first touch
addEventListener("load",()=>setTimeout(()=>{if(soundArmed||!(soundOn()||sfxOn()))return;const c=acGet();if(!c)return;const ok=()=>{if(c.state==="running"&&!soundArmed){soundArmed=true;soundApply()}};try{const pr=c.resume&&c.resume();pr&&pr.then(ok,()=>{})}catch(e){}setTimeout(ok,700)},700));
document.addEventListener("input",e=>{if(e.target.id!=="sndVol")return;const v=+e.target.value;data.profile=Object.assign({},data.profile,{soundVol:v});const o=$("#sndVolVal");if(o)o.textContent=v+"%";if(AC&&acOut){const t=AC.currentTime;acOut.gain.cancelScheduledValues(t);acOut.gain.setTargetAtTime(soundOn()?v/100*.9:0,t,.08)}});
document.addEventListener("change",e=>{if(e.target.id==="sndVol")save()});
const wallBlurOf=()=>{if(mainOnly())return mainBlur();const c=ctxCat();return c&&c.wallBlur!=null?Math.max(0,Math.min(3,+c.wallBlur||0)):mainBlur()};
function applyWallBlur(){const k=wallBlurOf(),r=document.documentElement.style;r.setProperty("--wblur",[0,6,14,28][k]+"px");r.setProperty("--wbs",[1,1.03,1.06,1.12][k])}
function applyWall(){const w=passWall()||wallOf(),spin=animOn()&&KALEI.has(w.id),key=w.id+(spin?"*":"");if(wallShown===key)return;wallShown=key;
  const L=[$("#bgimg"),$("#bgimg2")];if(!L[0]||!L[1])return;const tok=++wallTok,sh=document.querySelector(".bgshade"),src=bestSrc(w,spin);
  if(w.live&&liveOn(w.live)){spinner(false);L[0].classList.remove("on");L[1].classList.remove("on");if(sh)sh.style.setProperty("--wshade",w.shade);return}
  liveOff();
  const put=(el,url,low)=>{el.style.backgroundImage=`url("${url}")`;el.style.backgroundPosition=spin?"50% 50%":w.pos;el.classList.toggle("spin",spin);el.classList.toggle("low",!!low)};
  const show=(url,low)=>{const back=L[1-bgFront],front=L[bgFront];put(back,url,low);back.classList.add("on");front.classList.remove("on");bgFront=1-bgFront;if(sh)sh.style.setProperty("--wshade",w.shade)};
  if(loaded.has(src)){spinner(false);show(src);return}
  const quick=new Promise(r=>setTimeout(r,140));
  Promise.race([loadImg(src).catch(()=>null),quick]).then(()=>{if(tok!==wallTok)return;
    if(loaded.has(src)){spinner(false);show(src);return}
    show(thumbOf(w),true);const t=setTimeout(()=>{if(tok===wallTok)spinner(true)},200);
    loadImg(src).then(()=>{clearTimeout(t);if(tok!==wallTok)return;spinner(false);put(L[bgFront],src,false)}).catch(()=>{clearTimeout(t);if(tok===wallTok)spinner(false)})})}
let preloaded=false;
function preloadWalls(){if(preloaded)return;preloaded=true;const d=D(),ids=new Set([wallOf().id,...d.passions.map(p=>p.wall),...((d.categories)||[]).map(c=>c.wall)].filter(Boolean));
  const list=[...ids].map(id=>allWalls().find(w=>w.id===id)).filter(w=>w&&!w.live).map(w=>bestSrc(w,animOn()&&KALEI.has(w.id)));
  let i=0;const next=()=>{if(i<list.length)loadImg(list[i++]).catch(()=>{}).then(()=>setTimeout(next,150))};setTimeout(next,1500)}
