/* Settings art: a ribbon of ~900 glowing points tracing a slow 3D knot that sways, breathes and shifts colour — runs only while it's on screen */
(()=>{let cv=null,x=null,W=0,H=0,raf=0,last=0;
  /* touch / mouse: drag sideways to spin it (glides, then settles; speed is capped so it stays smooth), points part around your finger,
     a tap sends a soft pulse through it, two fingers slowly loosen it into a cloud. Up-and-down still scrolls the page */
  const I={ur:0,uv:0,tilt:0,sp:0,pulse:0,px:-1e4,py:-1e4,two:false,lt:0,hold:false,sx:-1e4,sy:-1e4,sk:0};/* hold: first finger keeps it still; sx/sy/sk: the second finger and how hard it is splashing */const N=2200,P=[...Array(N)].map((_,i)=>({u:Math.random(),o:Math.random()*6.28,j:(Math.random()-.5)*.08,a:Math.random()*6.28,r:Math.sqrt(Math.random())*.09}));
  const size=()=>{const d=Math.min(matchMedia("(pointer:coarse)").matches?1.5:2.5/* was 2.5 everywhere: full-screen canvases at 2x+ were most of the iPad's GPU memory */,devicePixelRatio||1),r=cv.getBoundingClientRect();W=r.width;H=r.height;cv.width=Math.max(1,Math.round(W*d));cv.height=Math.max(1,Math.round(H*d));x.setTransform(d,0,0,d,0,0)};
  const draw=t=>{const dt=Math.min(.05,Math.max(0,t-(I.lt||t)));I.lt=t;I.uv=Math.max(-1.2,Math.min(1.2,I.uv));if(I.hold){I.uv=0;I.hs=(I.hs||0)+dt}else{I.ur+=I.uv*dt;}I.sk*=Math.pow(.15,dt);I.uv*=Math.pow(.25,dt);I.tilt*=Math.pow(.5,dt);
    {const tg=Math.min(.25,Math.abs(I.uv)*.2);/* was: two fingers = slow spread; now two fingers = hold + splash */I.sp+=(tg-I.sp)*(1-Math.pow(I.two?.7:.45,dt))}I.pulse*=Math.pow(.2,dt);
    x.clearRect(0,0,W,H);const S=Math.min(W,H)*.3,cx=W/2,cy=H/2,ry=(t-(I.hs||0))*.25+I.ur,rx=.5+.25*Math.sin(t*.31)+I.tilt,cR=Math.cos(ry),sR=Math.sin(ry),cX=Math.cos(rx),sX=Math.sin(rx),br=1+.06*Math.sin(t*1.3),hb=(t*12)%360;
    {const g=x.createRadialGradient(cx,cy,0,cx,cy,S*1.3);g.addColorStop(0,`hsla(${hb},80%,60%,.10)`);g.addColorStop(1,"hsla(0,0%,0%,0)");x.fillStyle=g;x.fillRect(0,0,W,H)}
    x.globalCompositeOperation="lighter";
    for(const p of P){const a=p.u*6.2832*2,sw=.25*Math.sin(t*.9+p.u*12.6);
      /* trefoil knot that sways */let X=(Math.sin(a/2*3)+2*Math.sin(a))*.36,Y=(Math.cos(a/2*3)-2*Math.cos(a))*.36+sw*.3,Z=(-Math.sin(a*1.5))*.55+p.j;const tr=p.r*(1+.4*Math.sin(t*1.7+p.u*20))+I.sp*(.25+p.r*4)*(.6+.4*Math.sin(p.o*3))+I.pulse*.18*Math.max(0,Math.sin(p.u*40-t*8));X+=Math.cos(p.a+t*.6)*tr;Y+=Math.sin(p.a+t*.6)*tr;/* points spread around the line, so it reads as a soft glowing ribbon */
      X*=br;Y*=br;const x1=X*cR+Z*sR,z1=-X*sR+Z*cR,y2=Y*cX-z1*sX,z2=Y*sX+z1*cX,pr=1/(1.6-z2*.5);let px=cx+x1*S*pr,py=cy+y2*S*pr;{const dx=px-I.px,dy=py-I.py,d2=dx*dx+dy*dy;if(d2<5000){const d=Math.sqrt(d2)||1,f=(1-d/70.7)*16;px+=dx/d*f;py+=dy/d*f}}
      if(I.sk>.01){const dx=px-I.sx,dy=py-I.sy,d2=dx*dx+dy*dy,R=110;if(d2<R*R){const d=Math.sqrt(d2)||1,k=(1-d/R),f=k*k*I.sk*60*(.5+p.r*6);px+=dx/d*f+Math.cos(p.o)*f*.35;py+=dy/d*f+Math.sin(p.o)*f*.35-f*.15}}
      const tw=.5+.5*Math.sin(t*2.2+p.o),al=(.18+.45*(z2*.5+.5))*(.45+.55*tw),r=(.5+1.1*(z2*.5+.5))*pr;
      x.fillStyle=`hsla(${(hb+p.u*140)%360},85%,${62+18*tw}%,${al.toFixed(3)})`;x.beginPath();x.arc(px,py,r,0,6.2832);x.fill()}
    x.globalCompositeOperation="source-over"};
  const loop=n=>{raf=requestAnimationFrame(loop);if(!cv||!cv.isConnected){stop();return}if(document.hidden||n-last<33)return;last=n;{const r=cv.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight||!r.width)return}/* skip while scrolled out of sight */draw(n/1000)};
  const stop=()=>{cancelAnimationFrame(raf);raf=0;cv=null};
  const hook=c=>{const F=new Map();let d=null;c.style.touchAction="pan-y";c.style.cursor="grab";const loc=e=>{const r=c.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
    /* one finger: spin. Two fingers: the first one holds it still, the second one splashes the points around (was: two fingers loosened it and it kept spinning) */
    const noSel=on=>{document.documentElement.classList.toggle("art-busy",on);if(on)try{getSelection().removeAllRanges()}catch(_){}};
    c.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse")e.preventDefault();noSel(true);const [lx,ly]=loc(e);F.set(e.pointerId,{x:lx,y:ly,t:performance.now()});
      if(F.size>=2){I.hold=true;I.two=true;d=null;I.px=I.py=-1e4;I.sx=lx;I.sy=ly;return}d={x:e.clientX,y:e.clientY,t:performance.now(),m:0,id:e.pointerId};I.px=lx;I.py=ly;c.style.cursor="grabbing"});
    c.addEventListener("pointermove",e=>{const [lx,ly]=loc(e),f=F.get(e.pointerId);
      if(I.two){if(f&&d===null&&[...F.keys()].indexOf(e.pointerId)>0){const n=performance.now(),sp=Math.hypot(lx-f.x,ly-f.y)/Math.max(16,n-f.t)*16;I.sx=lx;I.sy=ly;I.sk=Math.min(1.2,I.sk+sp*.035);f.x=lx;f.y=ly;f.t=n}return}
      I.px=lx;I.py=ly;if(!d||e.pointerId!==d.id)return;const n=performance.now(),dx=e.clientX-d.x,dy=e.clientY-d.y,dts=Math.max(16,n-d.t)/1000;if(Math.abs(dx)+Math.abs(dy)>4)d.m=1;
      I.ur+=Math.max(-.05,Math.min(.05,dx*.005));I.uv=I.uv*.6+Math.max(-1.2,Math.min(1.2,dx*.005/dts))*.4;I.tilt=Math.max(-.4,Math.min(.4,I.tilt+dy*.002));d.x=e.clientX;d.y=e.clientY;d.t=n});
    const up=e=>{F.delete(e.pointerId);if(F.size<2){I.two=false;I.hold=F.size===1;I.sx=I.sy=-1e4}if(!F.size){I.hold=false;if(d&&!d.m)I.pulse=1;noSel(false)}d=F.size?d:null;c.style.cursor="grab";if(e.pointerType!=="mouse"){I.px=I.py=-1e4}};
    c.addEventListener("pointerup",up);c.addEventListener("pointercancel",up);c.addEventListener("pointerleave",()=>{I.px=I.py=-1e4});c.addEventListener("selectstart",e=>e.preventDefault())};
  const check=()=>{const c=document.querySelector(".set-art canvas,.ob-art canvas");/* also the Dashboard Overview art spot — was .set-art only */if(c&&c!==cv){cv=c;x=c.getContext("2d");size();hook(c);if(!raf)raf=requestAnimationFrame(loop)}else if(!c&&cv)stop()};
  new MutationObserver(check).observe(document.body,{childList:true,subtree:true});addEventListener("resize",()=>{if(cv)size()});check()})();
