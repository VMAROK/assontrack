/* opening sounds: made live in code (no audio files). iPhone/iPad only allow sound after a touch, so it plays on the first touch */
/* v1682: set how this app's sound mixes with your own music BEFORE any audio starts. iPhone/iPad otherwise give a web page
   the "playback" audio session as soon as it makes a sound, which pauses whatever you're listening to (like opening YouTube).
   "ambient" mixes in under your music instead. Only "App first" in Settings asks for the old pausing behaviour; "My music first"
   also skips the opening sound. Needs iOS/iPadOS 16.4 or newer (older versions have no way for a web page to ask this). */
let __aotMix="mix";try{const P=(JSON.parse(localStorage.getItem("aot")||"{}").profile)||{};if(P.audioMix==="app"||P.audioMix==="music")__aotMix=P.audioMix}catch(_){}
try{if(navigator.audioSession)navigator.audioSession.type=__aotMix==="app"?"playback":"ambient"}catch(_){}
window.__aotMix=__aotMix;
(()=>{let ac=null;const ctx=()=>{if(window.__aotMix==="music")return null;if(!ac){try{if(navigator.audioSession)navigator.audioSession.type=window.__aotMix==="app"?"playback":"ambient"}catch(_){}const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ac=new C()}if(ac.state==="suspended")ac.resume();return ac};
  const env=(g,t,a,h,r,v)=>{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.setValueAtTime(v,t+a+h);g.gain.exponentialRampToValueAtTime(.0001,t+a+h+r)};
  const verb=(c)=>{const len=c.sampleRate*3.2,b=c.createBuffer(2,len,c.sampleRate);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6)}const v=c.createConvolver();v.buffer=b;return v};
  const SND={
    pad(c,o,t){[220,277.18,329.63,440,554.37].forEach((f,i)=>{const g=c.createGain(),lp=c.createBiquadFilter();lp.type="lowpass";lp.frequency.setValueAtTime(400,t);lp.frequency.linearRampToValueAtTime(1800,t+1.6);for(const det of [-6,6]){const s=c.createOscillator();s.type="sawtooth";s.frequency.value=f;s.detune.value=det;s.connect(lp);s.start(t+i*.05);s.stop(t+4.6)}lp.connect(g);g.connect(o);env(g,t+i*.05,1.4,.8,2.2,.022)})},
    hum(c,o,t){[55,110,165.5].forEach((f,i)=>{const s=c.createOscillator(),g=c.createGain();s.type="sine";s.frequency.value=f;s.connect(g);g.connect(o);env(g,t,1.2,1,2.4,[.16,.08,.03][i]);s.start(t);s.stop(t+4.8)});[1318.5,1975.5].forEach((f,i)=>{const s=c.createOscillator(),g=c.createGain();s.type="sine";s.frequency.value=f;s.connect(g);g.connect(o);env(g,t+.9+i*.35,.5,.2,2,.012);s.start(t+.9);s.stop(t+4.8)})},
    chime(c,o,t){[[659.25,0],[987.77,.28],[1318.5,.56],[1174.66,.9]].forEach(([f,d])=>{[1,2.76,5.4].forEach((m,j)=>{const s=c.createOscillator(),g=c.createGain();s.type="sine";s.frequency.value=f*m;s.connect(g);g.connect(o);env(g,t+d,.005,0,j?1.1:2.6,[.09,.025,.01][j]);s.start(t+d);s.stop(t+d+3)})})},
    breath(c,o,t){const len=c.sampleRate*4,b=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;const n=c.createBufferSource();n.buffer=b;const bp=c.createBiquadFilter();bp.type="bandpass";bp.Q.value=1.2;bp.frequency.setValueAtTime(300,t);bp.frequency.exponentialRampToValueAtTime(1400,t+1.6);bp.frequency.exponentialRampToValueAtTime(500,t+3.6);const g=c.createGain();n.connect(bp);bp.connect(g);g.connect(o);env(g,t,1.5,.2,2.1,.22);n.start(t);n.stop(t+4);const s=c.createOscillator(),g2=c.createGain();s.type="sine";s.frequency.value=392;s.connect(g2);g2.connect(o);env(g2,t+.6,1,.4,1.8,.03);s.start(t+.6);s.stop(t+4)},
    glass(c,o,t){[1567.98,2093,2349.32,3135.96,2637.02,3520].forEach((f,i)=>{const d=i*.17+Math.random()*.05,s=c.createOscillator(),g=c.createGain(),p=c.createStereoPanner?c.createStereoPanner():null;s.type="sine";s.frequency.value=f;s.connect(g);if(p){p.pan.value=(i%2?1:-1)*.5;g.connect(p);p.connect(o)}else g.connect(o);env(g,t+d,.004,0,1.6,.035);s.start(t+d);s.stop(t+d+2)})}};
  const play=id=>{if(!SND[id])return;const c=ctx();if(!c)return;try{if(window.applyAudioSession)applyAudioSession()}catch(_){}const t=c.currentTime+.03,o=c.createGain(),dry=c.createGain(),wet=c.createGain(),v=verb(c);o.gain.value=.9;dry.gain.value=.75;wet.gain.value=.45;o.connect(dry);o.connect(v);v.connect(wet);dry.connect(c.destination);wet.connect(c.destination);SND[id](c,o,t)};
  const pick=()=>{try{return localStorage.getItem("aot-sound")||"off"}catch(_){return "off"}};
  window.aotSound={play,pick,list:Object.keys(SND)};
  /* once per opening: the first touch anywhere plays the chosen sound */
  /* was: played on the first pointerdown — iPhone/iPad don't count a touch-down as permission to start sound, so it stayed silent.
     Now: try on every kind of tap (finger lifted, click, key) until the sound actually starts, then stop listening */
  let done=false;const EV=["touchend","pointerup","click","keydown"];
  const first=e=>{if(done)return;if(e&&e.type!=="manual"){const sp=document.getElementById("aotSplash");if(sp&&!sp.classList.contains("out"))return}/* while the opening screen is up, only the tap that enters the app plays it */const k=pick();if(k==="off"){stop();return}const c=ctx();if(!c)return;
    try{const b=c.createBuffer(1,1,22050),src=c.createBufferSource();src.buffer=b;src.connect(c.destination);src.start(0)}catch(_){}
    const go=()=>{if(done||c.state!=="running")return;done=true;stop();play(k)};
    if(c.state==="running")go();else c.resume().then(go).catch(()=>{})};
  const stop=()=>{EV.forEach(e=>removeEventListener(e,first,true))};
  EV.forEach(e=>addEventListener(e,first,true));window.aotSound.now=()=>first({type:"manual"})})();