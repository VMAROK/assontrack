/* Liquid Chrome backdrop: glossy black satin folds (one fold family bent across the screen so the highlights run in long lines, like the mockup); drawn at half resolution — satin is soft, so it upscales cleanly — and only while the template is on */
(()=>{const cv=document.getElementById("chromebg");if(!cv)return;let g=null,draw=null,raf=0,last=0,on=false,mo=0;const t0=performance.now()/1000-40;
  const FS=`precision highp float;uniform vec2 R;uniform float T;uniform float MO;
vec3 C;float SH;
/* one glossy ribbon: centre line in its own frame, bent by two waves; it twists along its length (projected width pinches), cross-section curved so a sharp white highlight runs along it */
void rib(vec2 p,vec2 o,float an,float k,float A,float ph,float w0,float tk,float t){
  float ca=cos(an),sa=sin(an);vec2 q=vec2(ca*(p.x-o.x)+sa*(p.y-o.y),-sa*(p.x-o.x)+ca*(p.y-o.y));
  float u=q.x,c=A*sin(u*k+ph+t*.07)+A*.4*sin(u*k*2.3-ph+t*.05);
  float tw=u*tk+ph*1.7+t*.11,ct=cos(tw),w=w0*(.12+.88*abs(ct));
  float d=(q.y-c)/w,ad=abs(d);
  float fw=1.6/R.y/w;float al=1.-smoothstep(1.-fw,1.+fw,ad);
  /* soft shadow this ribbon casts on what is behind it */
  float sh=(1.-al)*exp(-max(ad-1.,0.)*2.2)*.75;C*=1.-sh;
  float s=sign(ct),a=d*.55*s+tw*.9;/* flat band: its shade comes mostly from how far it has turned, a little from the bend across */
  float diff=.5+.5*cos(a-.6),spec=pow(max(cos(a-.1),0.),18.),sp2=pow(max(cos(a+1.),0.),8.);
  float v=.035+.30*diff*diff+1.0*spec+.2*sp2;
  v*=ct>0.?1.:.6;
  v+=(.35+.6*spec)*smoothstep(.9,1.,ad)*(.4+.6*diff); /* crisp light along the edges, like the mockup */
  v*=.75+.25*smoothstep(1.,.0,ad);
  C=mix(C,vec3(v,v,v*1.02),al);}
float SAT(vec2 p,float t){float w=1.3*sin(p.y*1.25+t*.06)+.7*sin(p.y*2.3+p.x*.9-t*.045)+.35*sin(p.x*1.7-p.y*.6+t*.05);float ph=p.x*1.9+p.y*.8+w*1.6;return .6*sin(ph)+.22*sin(ph*2.03+1.7+p.y*.7);}
void main(){vec2 uv=gl_FragCoord.xy/R;float a=R.x/R.y;vec2 p=vec2(uv.x*a,uv.y);float t=T,m=min(a,1.);
  vec2 sp=p*2.3;float e=.003,h=SAT(sp,t);vec3 n=normalize(vec3(-(SAT(sp+vec2(e,0.),t)-h)/e*.6,-(SAT(sp+vec2(0.,e),t)-h)/e*.6,1.));
  float sv=.012+.05*pow(max(dot(n,normalize(vec3(-.45,.55,.7))),0.),2.)+.22*pow(max(dot(n,normalize(vec3(-.2,.3,1.))),0.),60.);
  C=vec3(sv*mix(.5,1.,smoothstep(.15,.7,length((uv-vec2(.52,.45))*vec2(1.,1.15)))));/* dim satin folds underneath, darkest mid-screen */
  if(MO>.5){/* Bronze Ribbon: near-black, one big copper ribbon curling down the left, a smaller one top right */
    C*=.45;
    rib(p,vec2(.95*a,.86),2.3,2.2,.05,1.1,.07*m,1.5,t);
    rib(p,vec2(.11*a,.5),1.5,2.6,.08,4.2,.12*m,1.05,t);
    float v=C.r;vec3 K=vec3(1.,.66,.42);v=pow(v,.8)*1.9;C=mix(K*v,vec3(1.,.9,.8),smoothstep(.8,1.4,v));gl_FragColor=vec4(C,1.);return;}
  /* back to front */
  rib(p,vec2(.78*a,.02),.22,2.2,.06,1.3,.11*m,1.3,t);         /* bottom right sweep */
  rib(p,vec2(.93*a,.78),1.05,2.6,.05,2.4,.1*m,1.5,t);         /* top right */
  rib(p,vec2(.45*a,.98),-.08,2.0,.07,.4,.15*m,1.1,t);          /* across the top */
  rib(p,vec2(.2*a,-.02),.35,3.1,.03,3.1,.05*m,2.2,t);          /* low left corner */
  rib(p,vec2(.07*a,.5),1.42,2.4,.07,5.2,.11*m,1.4,t);           /* tall S down the left */
  gl_FragColor=vec4(C,1.);}
`;
  const init=()=>{g=cv.getContext("webgl",{antialias:false,alpha:false,preserveDrawingBuffer:false});if(!g)return false;const sh=(ty,s)=>{const o=g.createShader(ty);g.shaderSource(o,s);g.compileShader(o);return o};
    const pr=g.createProgram();g.attachShader(pr,sh(g.VERTEX_SHADER,"attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"));g.attachShader(pr,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(pr);if(!g.getProgramParameter(pr,g.LINK_STATUS))return false;g.useProgram(pr);
    const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const l=g.getAttribLocation(pr,"a");g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);
    const uR=g.getUniformLocation(pr,"R"),uT=g.getUniformLocation(pr,"T"),uM=g.getUniformLocation(pr,"MO");draw=t=>{g.viewport(0,0,cv.width,cv.height);g.uniform2f(uR,cv.width,cv.height);g.uniform1f(uT,t);g.uniform1f(uM,mo);g.drawArrays(g.TRIANGLES,0,3)};return true};
  const size=()=>{const d=Math.min(1,(devicePixelRatio||1)*.5),H=(window.aotFullH?aotFullH():innerHeight);cv.width=Math.round(innerWidth*d);cv.height=Math.round(H*d)};
  const loop=n=>{raf=requestAnimationFrame(loop);if(document.hidden||n-last<33)return;last=n;draw(n/1000-t0)};
  const check=()=>{const h=document.documentElement,want=(h.classList.contains("tpl-chrome")||h.classList.contains("tpl-bronze"))&&h.classList.contains("tpl-bg")&&!h.classList.contains("vt-img");mo=h.classList.contains("tpl-bronze")?1:0;/* was Chrome only */
    if(want&&!on){if(!draw&&!init())return;on=true;size();raf=requestAnimationFrame(loop)}else if(!want&&on){on=false;cancelAnimationFrame(raf)}};
  new MutationObserver(check).observe(document.documentElement,{attributes:true,attributeFilter:["class"]});addEventListener("resize",()=>{if(on)size()});check()})();
/* one-time: Liquid Chrome was redone to match its mockup — drop old Chrome slider/fine-tune tweaks so the new look shows */
(()=>{const go=()=>{try{if(typeof data!=="object"||!data||!data.profile)return setTimeout(go,300);const P=data.profile;if(P.template==="flow"&&!P.flowSilk){P.flowSilk=1;delete P.vtLook;if(typeof fineLoad==="function")fineLoad(VTFINE("flow"));if(typeof save==="function")save();if(typeof applyLook==="function")applyLook();if(typeof render==="function")render()}if(P.vtV4)return;P.vtV4=1;P.vtV3=1;/* was vtV3 */P.chromeV2=1;delete P.vtLook;const _T=typeof tplOf==="function"&&tplOf();if(_T&&_T.visual&&typeof fineLoad==="function")fineLoad(VTFINE(_T.id));/* was: chromeV2 — Chrome only */if(typeof save==="function")save();if(typeof applyLook==="function")applyLook();if(typeof render==="function")render()}catch(e){}};setTimeout(go,600)})();
