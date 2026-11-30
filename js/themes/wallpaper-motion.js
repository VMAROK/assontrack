/* Animated wallpaper images for the visual templates: the picture stays exactly as designed; it breathes with a very slow drift and zoom, the folds ripple gently, and a soft sheen of light slides across the highlights. Add a template by putting its image in VTIMG. */
(()=>{const VTIMG={chrome:"wp/vt/chrome.jpg",silk:"wp/vt/silk.jpg",pyramid:"wp/vt/pyramid.jpg",bronze:"wp/vt/bronze.jpg",stipple:"wp/vt/stipple.jpg"},FOC={chrome:.5,silk:.66,pyramid:.18,bronze:.78,stipple:.5};/* (unused while fitted) FOC = which side of the picture to keep when the screen is narrower (portrait) */
  const cv=document.getElementById("vtimg");if(!cv)return;let g=null,pr=null,tex=null,cur=null,img=null,raf=0,last=0,U={};const t0=performance.now()/1000;
  const FS=`precision mediump float;uniform vec2 R;uniform float T;uniform sampler2D TX;uniform vec2 IS;uniform float FX;
  void main(){vec2 uv=gl_FragCoord.xy/R;uv.y=1.-uv.y;float ra=R.x/R.y,ia=IS.x/IS.y;vec2 s=vec2(1.);/* STRETCHED to fill the screen exactly, whole picture, nothing cut (user) — was cover-crop: ra>ia?vec2(1.,ia/ra):vec2(ra/ia,1.) + zoom 1.09±.045; then letterbox fit: ra>ia?vec2(ra/ia,1.):vec2(1.,ia/ra) */
    float z=1.02+.015*sin(T*.11);/* stays slightly zoomed so the drift never shows an edge */vec2 q=(uv-.5)*s/z+.5+vec2(.006*sin(T*.07),.005*cos(T*.06));
    q+=vec2(sin(q.y*5.+T*.55)*.007+sin(q.y*9.-T*.38)*.0035,cos(q.x*4.-T*.47)*.006+sin(q.x*8.+T*.33)*.003);
    vec2 o=max(max(-q,q-1.),0.);vec3 c=texture2D(TX,clamp(q,.001,.999)).rgb*(1.-smoothstep(0.,.12,max(o.x,o.y)));/* beyond the picture: its own edge, fading to black, so there are no hard bars */float l=dot(c,vec3(.299,.587,.114));
    float b=(q.x*.85+q.y*.55)-(fract(T*.06)*2.6-.5);float band=exp(-b*b*22.);
    c+=c*smoothstep(.08,.5,l)*band*.7;gl_FragColor=vec4(c,1.);}`;
  const init=()=>{g=cv.getContext("webgl",{antialias:false,alpha:false});if(!g)return false;const sh=(ty,src)=>{const o=g.createShader(ty);g.shaderSource(o,src);g.compileShader(o);return o};
    pr=g.createProgram();g.attachShader(pr,sh(g.VERTEX_SHADER,"attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"));g.attachShader(pr,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(pr);if(!g.getProgramParameter(pr,g.LINK_STATUS))return false;g.useProgram(pr);
    const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const l=g.getAttribLocation(pr,"a");g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);
    for(const k of ["R","T","TX","IS","FX"])U[k]=g.getUniformLocation(pr,k);tex=g.createTexture();return true};
  const size=()=>{const d=Math.min(matchMedia("(pointer:coarse)").matches?1:1.5,devicePixelRatio||1),H=(window.aotFullH?aotFullH():innerHeight);cv.width=Math.round(innerWidth*d);cv.height=Math.round(H*d)};
  const draw=t=>{g.viewport(0,0,cv.width,cv.height);g.uniform2f(U.R,cv.width,cv.height);g.uniform1f(U.T,t);g.uniform2f(U.IS,img.width,img.height);g.uniform1f(U.FX,FOC[cur]??.5);g.uniform1i(U.TX,0);g.drawArrays(g.TRIANGLES,0,3)};
  const loop=n=>{raf=requestAnimationFrame(loop);if(document.hidden||n-last<33)return;last=n;draw(n/1000-t0)};
  const stop=()=>{cancelAnimationFrame(raf);raf=0;cur=null;document.documentElement.classList.remove("vt-img")};
  const check=()=>{const h=document.documentElement;let want=null;if(h.classList.contains("tpl-bg"))for(const k in VTIMG)if(h.classList.contains("tpl-"+k))want=k;
    if(want===cur)return;stop();if(!want)return;if(!g&&!init())return;cur=want;const im=new Image();im.onload=()=>{if(cur!==want)return;img=im;g.bindTexture(g.TEXTURE_2D,tex);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,im);
      for(const [p,v] of [[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,p,v);
      size();h.classList.add("vt-img");raf=requestAnimationFrame(loop)};im.src=VTIMG[want]};
  new MutationObserver(check).observe(document.documentElement,{attributes:true,attributeFilter:["class"]});addEventListener("resize",()=>{if(cur)size()});check()})();
