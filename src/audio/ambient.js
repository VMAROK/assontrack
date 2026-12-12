/* ---------- ambient sound: a deep, slow, spacious drone made in the browser (no audio file) ---------- */
const soundSet=()=>(data.profile||{}).sound!==false,soundOn=()=>soundSet()&&((data.profile||{}).audioMix!=="music")&&!(window.__affOn&&(data.profile||{}).affAmb==="off"),soundVol=()=>{const v=(data.profile||{}).soundVol;return (v==null?35:Math.max(0,Math.min(100,+v)))/100};
function buildAmbient(ctx,out){const now=ctx.currentTime,mk=(type,f)=>{const o=ctx.createOscillator();o.type=type;o.frequency.value=f;o.start(now);return o},G=v=>{const g=ctx.createGain();g.gain.value=v;return g};
  const lfo=(rate,depth,param,phase)=>{const o=mk("sine",rate),g=G(depth);o.connect(g);g.connect(param);return o};
  // long, dark reverb tail
  const len=Math.floor(ctx.sampleRate*7),ir=ctx.createBuffer(2,len,ctx.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let lp=0;for(let i=0;i<len;i++){const t=i/len;lp+=(Math.random()*2-1-lp)*.18;d[i]=lp*Math.pow(1-t,2.6)*(i<300?i/300:1)}}
  const conv=ctx.createConvolver();conv.buffer=ir;const wet=G(.9),dry=G(.35),bus=G(1),tone=ctx.createBiquadFilter();tone.type="lowpass";tone.frequency.value=1500;tone.Q.value=.3;
  bus.connect(dry);bus.connect(conv);conv.connect(wet);dry.connect(tone);wet.connect(tone);tone.connect(out);
  // deep drone: stacked fifths with slow beating and breathing
  [[54,.34,.07],[81,.2,.05],[108.2,.13,.09],[162.4,.05,.04],[216.5,.025,.03]].forEach(([f,g,r],i)=>{const v=G(g*.7);[f-.11,f+.13].forEach(ff=>mk(i<2?"sine":"triangle",ff).connect(v));lfo(r,g*.3,v.gain);
    const pan=ctx.createStereoPanner?ctx.createStereoPanner():null;if(pan){pan.pan.value=(i%2?-1:1)*.25*i/4;lfo(.03+i*.011,.3,pan.pan);v.connect(pan);pan.connect(bus)}else v.connect(bus)});
  // air: slow-moving filtered noise
  const nb=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),nd=nb.getChannelData(0);let b0=0,b1=0;for(let i=0;i<nd.length;i++){const w=Math.random()*2-1;b0=.985*b0+w*.06;b1=.92*b1+w*.1;nd[i]=(b0+b1*.3)}
  const ns=ctx.createBufferSource();ns.buffer=nb;ns.loop=true;const bp=ctx.createBiquadFilter();bp.type="bandpass";bp.frequency.value=420;bp.Q.value=.7;const ng=G(.16);ns.connect(bp);bp.connect(ng);ng.connect(bus);lfo(.043,230,bp.frequency);lfo(.027,.07,ng.gain);ns.start(now);
  // far-off shimmer
  [[432,.012,.019],[648,.007,.013]].forEach(([f,g,r])=>{const v=G(0);mk("sine",f).connect(v);lfo(r,g,v.gain);v.connect(conv)})}
let AC=null,acOut=null,fxOut=null,ambBuilt=false,soundArmed=false,fxNoise=null,soundBusy=false;
const audioMix=()=>{const m=(data.profile||{}).audioMix;return m==="app"||m==="music"?m:"mix"};
const sfxOn=()=>(data.profile||{}).sfx!==false&&audioMix()!=="music";
function applyAudioSession(){try{const a=navigator.audioSession;if(a)a.type=audioMix()==="app"?"playback":"ambient"}catch(e){}}
function acGet(){if(AC)return AC;applyAudioSession()/* v1682: mixing mode set before the audio starts, so opening the app doesn't pause your music */;try{const K=window.AudioContext||window.webkitAudioContext;if(!K)return null;AC=new K();acOut=AC.createGain();acOut.gain.value=0;acOut.connect(AC.destination);fxOut=AC.createGain();fxOut.gain.value=.5;fxOut.connect(AC.destination)}catch(e){AC=null}return AC}
function soundApply(){applyAudioSession();const vis=document.visibilityState==="visible",here=vis&&(typeof document.hasFocus!=="function"||document.hasFocus()||("ontouchstart" in window)),on=soundOn()&&soundArmed&&here;
  if(soundArmed&&(soundOn()||sfxOn()))acGet();if(!AC)return;
  if(on&&!ambBuilt){try{buildAmbient(AC,acOut);ambBuilt=true}catch(e){}}
  const t=AC.currentTime;acOut.gain.cancelScheduledValues(t);acOut.gain.setValueAtTime(acOut.gain.value,t);acOut.gain.linearRampToValueAtTime(on?soundVol()*.9:0,t+(on?2.6:vis?1.4:.45));if(!AC.onstatechange)AC.onstatechange=()=>{if(AC&&AC.state==="running"&&!soundBusy){soundBusy=true;setTimeout(()=>{soundBusy=false;soundApply()},60)}};
  const need=vis&&soundArmed&&(soundOn()||sfxOn());if(need)AC.resume&&AC.resume();else setTimeout(()=>{if(AC&&!(document.visibilityState==="visible"&&(soundOn()||sfxOn())))AC.suspend&&AC.suspend()},900)}
