(()=>{
  const STY=["specks","aurora","orbit","ripple","threads","threadsmono","halftone"];
  const rnd=(a,b)=>a+Math.random()*(b-a);
  function play(id,{min=2200,max=4000,manual=false}={}){
    const old=document.getElementById("aotSplash");if(old)old.remove();
    if(STY.indexOf(id)<0)id="specks";
    const R=matchMedia("(prefers-reduced-motion:reduce)").matches;
    const el=document.createElement("div");el.id="aotSplash";el.setAttribute("aria-hidden","true");
    el.innerHTML='<canvas></canvas>'+(id==="aurora"||id==="threads"||id==="threadsmono"?'<div class="sp-grain"></div>':'')+'<div class="sp-mid"><div class="sp-word">Ass<b>On</b>Track</div><div class="sp-line"><i></i></div><div class="sp-sub">one quiet step at a time</div></div><div class="sp-tap">Tap to enter</div>';
    (document.body||document.documentElement).appendChild(el);
    const cv=el.querySelector("canvas"),x=cv.getContext("2d",{alpha:false}),mid=el.querySelector(".sp-mid");
    let W=0,H=0,dpr=1,raf=0,S={},t0=performance.now();
    const bg=(a,b,cx=.5,cy=.44)=>{const g=x.createRadialGradient(W*cx,H*cy,0,W*cx,H*cy,Math.hypot(W,H)*.62);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,W,H)};
    const dot=(px,py,r)=>{x.beginPath();x.arc(px,py,r,0,6.2832);x.fill()};
    /* Threads: press a finger (or the mouse) and every thread is drawn toward it; two fingers = two magnets. The pull eases in and out */
    const MAG={pts:[],k:0};
    const magStep=(p,vx,vy)=>{const k=MAG.k;if(k<.002||!MAG.pts.length)return[vx,vy,0];let ax=0,ay=0,hit=0;
      for(const q of MAG.pts){const dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy)||1;if(d<10)hit=1;const w=1/(.35+d/Math.max(W,H));ax+=dx/d*w;ay+=dy/d*w}
      const al=Math.hypot(ax,ay)||1;ax/=al;ay/=al;const sp=.9+2.1*k,mx=vx*(1-k*.85)+ax*sp*k,my=vy*(1-k*.85)+ay*sp*k,ml=Math.hypot(mx,my)||1,cap=Math.min(ml,3);
      /* a soft swirl so they spiral in instead of hitting the point in straight lines */
      return[mx/ml*cap-ay*.35*k,my/ml*cap+ax*.35*k,hit]};
    const V={
      specks:{y:.5,init(){const n=Math.round(Math.min(240,Math.max(90,W*H/6500)));S.p=[...Array(n)].map(()=>({x:rnd(0,W),y:rnd(0,H),r:Math.random()<.85?rnd(.35,1.05):rnd(.9,1.8),v:rnd(.06,.28),ph:rnd(0,6.28),tw:rnd(.4,1.8),h:Math.random()<.2?260:215}))},
        draw(t){bg("#18233f","#070a14");const M=Math.min(W,H),cx=W/2,cy=H*.46,b=.92+.14*(.5+.5*Math.sin(t*1.14));const g=x.createRadialGradient(cx,cy,0,cx,cy,M*.36*b);g.addColorStop(0,"rgba(91,157,255,.22)");g.addColorStop(.5,"rgba(120,110,255,.07)");g.addColorStop(1,"rgba(91,157,255,0)");x.fillStyle=g;x.fillRect(0,0,W,H);
          const rr=Math.min(M*.19,140);x.strokeStyle="rgba(160,190,255,.12)";x.lineWidth=1;x.beginPath();x.arc(cx,cy,rr,0,6.2832);x.stroke();const a=t*.26-1.57;x.fillStyle="#d6e5ff";x.shadowColor="rgba(150,190,255,.9)";x.shadowBlur=12;dot(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr,1.6);x.shadowBlur=0;
          for(const p of S.p){p.y-=p.v;p.x+=Math.sin(t*.35+p.ph)*.08;if(p.y<-4){p.y=H+4;p.x=rnd(0,W)}x.fillStyle=`hsla(${p.h},90%,86%,${(.18+.5*(.5+.5*Math.sin(t*p.tw+p.ph))).toFixed(3)})`;dot(p.x,p.y,p.r)}}},
      aurora:{y:.5,init(){S.b=[{h:222,s:80,l:50,a:.55},{h:262,s:70,l:55,a:.45},{h:192,s:75,l:45,a:.38},{h:240,s:60,l:35,a:.5}].map((b,i)=>({...b,ph:i*1.7,sp:rnd(.05,.11)}));S.p=[...Array(80)].map(()=>({x:rnd(0,W),y:rnd(0,H),r:rnd(.3,.9),ph:rnd(0,6.28)}))},
        draw(t){x.fillStyle="#0a0f1e";x.fillRect(0,0,W,H);x.globalCompositeOperation="lighter";const M=Math.max(W,H);
          S.b.forEach((b,i)=>{const cx=W*(.5+.28*Math.sin(t*b.sp*2+b.ph)),cy=H*(.45+.22*Math.cos(t*b.sp*1.6+b.ph*1.3)),r=M*(.42+.08*Math.sin(t*.4+i)),h=b.h+Math.sin(t*.15+i)*14;const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,`hsla(${h},${b.s}%,${b.l}%,${b.a*.55})`);g.addColorStop(.3,`hsla(${h},${b.s}%,${b.l*.85}%,${b.a*.32})`);g.addColorStop(.6,`hsla(${b.h},${b.s}%,${b.l*.6}%,${b.a*.12})`);g.addColorStop(1,`hsla(${b.h},${b.s}%,${b.l*.5}%,0)`);x.fillStyle=g;x.fillRect(0,0,W,H)});
          x.globalCompositeOperation="source-over";const v=x.createRadialGradient(W/2,H/2,M*.2,W/2,H/2,M*.75);v.addColorStop(0,"rgba(5,8,16,0)");v.addColorStop(1,"rgba(5,8,16,.75)");x.fillStyle=v;x.fillRect(0,0,W,H);
          for(const p of S.p){x.fillStyle=`rgba(230,240,255,${(.15+.35*(.5+.5*Math.sin(t*.9+p.ph))).toFixed(3)})`;dot(p.x,p.y,p.r)}}},
      orbit:{y:.7,init(){const M=Math.min(W,H);S.r=[...Array(9)].map((_,i)=>({rad:M*(.08+i*.045),tilt:.38+.05*Math.sin(i),sp:(i%2?1:-1)*rnd(.04,.16),dots:[...Array(1+(i%3))].map(()=>rnd(0,6.28)),al:.07+.06*(1-i/9)}));S.p=[...Array(120)].map(()=>({x:rnd(0,W),y:rnd(0,H),r:rnd(.25,.8),ph:rnd(0,6.28)}))},
        draw(t){bg("#141d35","#060912");for(const p of S.p){x.fillStyle=`rgba(200,215,255,${(.12+.25*(.5+.5*Math.sin(t*.8+p.ph))).toFixed(3)})`;dot(p.x,p.y,p.r)}
          x.save();x.translate(W/2,H*.44);x.rotate(-.35);
          for(const o of S.r){x.strokeStyle=`rgba(170,200,255,${o.al})`;x.lineWidth=.8;x.beginPath();x.ellipse(0,0,o.rad,o.rad*o.tilt,0,0,6.2832);x.stroke();
            for(const d of o.dots){const a=d+t*o.sp,px=Math.cos(a)*o.rad,py=Math.sin(a)*o.rad*o.tilt,front=Math.sin(a)>0;x.fillStyle=front?"#dbe7ff":"rgba(180,200,255,.45)";x.shadowColor="rgba(150,190,255,.9)";x.shadowBlur=front?10:0;dot(px,py,front?1.5:1);x.shadowBlur=0}}
          const b=.8+.2*Math.sin(t*1.3),g=x.createRadialGradient(0,0,0,0,0,26*b);g.addColorStop(0,"rgba(210,225,255,.95)");g.addColorStop(.25,"rgba(120,170,255,.45)");g.addColorStop(1,"rgba(120,170,255,0)");x.fillStyle=g;dot(0,0,26*b);x.restore()}},
      ripple:{y:.5,init(){const gap=Math.max(14,Math.round(Math.min(W,H)/34));S.g=[];for(let yy=gap/2;yy<H;yy+=gap)for(let xx=gap/2;xx<W;xx+=gap)S.g.push([xx,yy])},
        draw(t){bg("#121a30","#070a14");const cx=W/2,cy=H*.46,M=Math.hypot(W,H)*.6;
          for(const [px,py] of S.g){const d=Math.hypot(px-cx,py-cy),w=Math.max(0,Math.sin(d*.028-t*1.3)),e=Math.max(0,1-d/M),a=(.12+.7*w*w)*e;if(a<.03)continue;x.fillStyle=`rgba(${150+60*w|0},${185+40*w|0},255,${a.toFixed(3)})`;dot(px,py,.7+1.3*w*w*w*e)}
          const g=x.createRadialGradient(cx,cy,0,cx,cy,Math.min(W,H)*.3);g.addColorStop(0,"rgba(80,140,255,.14)");g.addColorStop(1,"rgba(80,140,255,0)");x.fillStyle=g;x.fillRect(0,0,W,H)}},
      /* was (v786): flat halftone toward a drifting light —       /* halftone: a grid of dots on near-black, growing and… (full code in git history) */
      /* was (v787): halftone grid of round dots shaded by ray-marching a turning sphere / pyramid / hat / ring — in git history */
      /* halftone (stipple): thousands of fine points shaped into a turning figure that morphs into a sphere, pyramid, hat and ring,
         with two slow flowing ribbons of dots sweeping through the corners — monochrome, quiet */
      halftone:{y:.8,mono:1,touch:1,init(){const N=Math.round(Math.min(8000,Math.max(5000,W*H/70))),M=[];
          const P=(n,f)=>{const o=[];let g=0;while(o.length<n&&g++<n*40){const r=f();if(r)o.push(r)}while(o.length<n)o.push(o[o.length%Math.max(1,o.length)]||[0,0,0,0,1,0]);return o};
          const U=()=>Math.random(),nrm=(a,b,c)=>{const l=Math.hypot(a,b,c)||1;return[a/l,b/l,c/l]};
          const onEll=(cx,cy,cz,rx,ry,rz)=>{let a=U()*2-1,t=U()*6.2832,q=Math.sqrt(1-a*a),ux=q*Math.cos(t),uy=a,uz=q*Math.sin(t);const n=nrm(ux/rx,uy/ry,uz/rz);return[cx+ux*rx,cy+uy*ry,cz+uz*rz,...n]};
          const inEll=(p,cx,cy,cz,rx,ry,rz)=>((p[0]-cx)/rx)**2+((p[1]-cy)/ry)**2+((p[2]-cz)/rz)**2<1;
          /* figure: head, neck, shoulders — a bust like "Your figure" */
          /* figure: one smooth bust (head, neck, shoulders sloping into arms) — points are pulled onto its surface */
          const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
          const ell=(px,py,pz,cx,cy,cz,rx,ry,rz)=>{const qx=(px-cx)/rx,qy=(py-cy)/ry,qz=(pz-cz)/rz,k0=Math.hypot(qx,qy,qz),k1=Math.hypot(qx/rx,qy/ry,qz/rz)||1e-6;return k0*(k0-1)/k1};
          const cap=(px,py,pz,ax,ay,az,bx,by,bz,r)=>{const pax=px-ax,pay=py-ay,paz=pz-az,bax=bx-ax,bay=by-ay,baz=bz-az,h=Math.max(0,Math.min(1,(pax*bax+pay*bay+paz*baz)/(bax*bax+bay*bay+baz*baz)));return Math.hypot(pax-bax*h,pay-bay*h,paz-baz*h)-r};
          const bust=(px,py,pz)=>{let d=ell(px,py,pz,0,.64,.03,.2,.26,.23);d=smin(d,cap(px,py,pz,0,.22,-.01,0,.48,.01,.1),.1);
            let t=ell(px,py,pz,0,-.38,0,.56,.56,.28);t=smin(t,ell(px,py,pz,0,.04,-.01,.74,.17,.25),.22);
            t=smin(t,cap(px,py,pz,.6,-.02,0,.7,-.78,.03,.15),.16);t=smin(t,cap(px,py,pz,-.6,-.02,0,-.7,-.78,.03,.15),.16);
            d=smin(d,t,.12);return Math.max(d,-(py+.86))};
          const fig=P(N,()=>{let p=[U()*2-1,U()*1.8-.9,U()*.8-.4];for(let it=0;it<8;it++){const d=bust(p[0],p[1],p[2]),e=.003,gx=bust(p[0]+e,p[1],p[2])-d,gy=bust(p[0],p[1]+e,p[2])-d,gz=bust(p[0],p[1],p[2]+e)-d,gl=Math.hypot(gx,gy,gz)||1;p[0]-=d*gx/gl;p[1]-=d*gy/gl;p[2]-=d*gz/gl;if(Math.abs(d)<.002&&it>1){if(p[1]<-.855)return null;return[p[0],p[1],p[2],gx/gl,gy/gl,gz/gl]}}return null});
          const sph=P(N,()=>onEll(0,0,0,.8,.8,.8));
          const pyr=P(N,()=>{const f=Math.floor(U()*5),a=U(),b=U(),h=1.5,y0=-.62,s=.82;if(f===4){if(U()<.6)return null;return[(a*2-1)*s,y0,(b*2-1)*s,0,-1,0]}let u=a,v=b;if(u+v>1){u=1-u;v=1-v}const C=[[s,s],[-s,s],[-s,-s],[s,-s]],A=C[f],B=C[(f+1)%4],x0=A[0]*(1-u-v)+B[0]*u,z0=A[1]*(1-u-v)+B[1]*u,yy=y0+h*v,X=x0*(1-v)+0,Z=z0*(1-v);const mx=(A[0]+B[0])/2,mz=(A[1]+B[1])/2;return[x0*(1),yy,z0,...nrm(mx,s/h*.9,mz)]});
          const hat=P(N,()=>{const k=U(),t=U()*6.2832,c=Math.cos(t),sn=Math.sin(t);if(k<.42){const y=-.22+U()*.62;return[c*.5,y,sn*.5,c,0,sn]}if(k<.56){const r=Math.sqrt(U())*.5;return[c*r,.4,sn*r,0,1,0]}const r=Math.sqrt(.25+U()*(1.02-.25));const top=k<.8;return[c*r,top?-.22:-.25,sn*r,0,top?1:-1,0]});
          const tor=P(N,()=>{const u=U()*6.2832,v=U()*6.2832,R=.62,r=.25;if(U()>(R+r*Math.cos(v))/(R+r))return null;const cx=Math.cos(u),sx=Math.sin(u);return[(R+r*Math.cos(v))*cx,r*Math.sin(v),(R+r*Math.cos(v))*sx,Math.cos(v)*cx,Math.sin(v),Math.cos(v)*sx]});
          S.sd=Float32Array.from({length:N},()=>.3+Math.random()*.7);S.ur=0;S.uv=0;S.ux=0;S.spill=0;S.lt=0;S.px=-1e4;S.py=-1e4;
          /* planet (from the mockup): a dotted globe wrapped in a tilted ring of dots */
          const pla=(()=>{const tilt=.42,roll=-.3,ct=Math.cos(tilt),st=Math.sin(tilt),cr=Math.cos(roll),sr=Math.sin(roll);return P(N,()=>{if(U()<.64){const q=onEll(0,0,0,.6,.6,.6);return q}
            const a=U()*6.2832,r=.82+Math.pow(U(),1.6)*.32,yy=(U()-.5)*.025;let px=Math.cos(a)*r,py=yy,pz=Math.sin(a)*r;let nx=0,ny=1,nz=0;
            /* tilt the ring */const y1=py*ct-pz*st,z1=py*st+pz*ct,x2=px*cr-y1*sr,y2=px*sr+y1*cr;const ny1=ny*ct,nz1=ny*st,nx2=-ny1*sr,ny2=ny1*cr;return[x2,y2,z1,nx2,ny2,nz1]})})();
          S.sh=[fig,pla,sph,pyr,hat,tor].map(a=>a.sort((p,q)=>p[1]-q[1]||Math.atan2(p[2],p[0])-Math.atan2(q[2],q[0])));S.N=N;S.k0=0;
          /* two ribbons of dots, bottom-left and top-right */
          S.rb=[];const cols=Math.round(Math.min(190,W/3.2)),rows=48;for(const side of [0,1])for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)S.rb.push([side,i/(cols-1),j/(rows-1),U()*6.2832])},
        draw(t){x.fillStyle="#0b0b0f";x.fillRect(0,0,W,H);const T=Math.max(0,t);
          /* ribbons */
          for(const [side,s0,w,ph] of S.rb){const s=side?1-s0:s0,bx=side?W*1.05:-W*.05,by=side?-H*.05:H*1.02,ex=side?W*.42:W*.62,ey=side?H*.34:H*.58;
            const px=bx+(ex-bx)*s+Math.sin(s*5+T*.35+side)*26,py=by+(ey-by)*s+Math.cos(s*4-T*.3+side*2)*22,th=(Math.min(W,H)*.16+Math.min(W,H)*.09*Math.sin(s*3+T*.4))*(1-s*.5),ang=Math.atan2(ey-by,ex-bx)+1.5708,off=(w-.5)*th*2.2+Math.sin(w*9+s*7+T*.8)*4;
            const X=px+Math.cos(ang)*off,Y=py+Math.sin(ang)*off,den=.5+.5*Math.sin(w*6.2832*1.5+s*9-T*.6),al=Math.pow(1-s,1.2)*(.25+.75*den)*(.1+.62*Math.pow(1-Math.abs(w-.5)*2,1.2));if(al<.02)continue;x.fillStyle=`rgba(214,212,234,${al.toFixed(3)})`;x.fillRect(X,Y,1.2,1.2)}
          /* the shape */
          const cyc=7.5,ph=T/cyc,i0=Math.floor(ph)%6,i1=(i0+1)%6,fr=ph-Math.floor(ph),m=fr<.72?0:(fr-.72)/.28,mm=m*m*(3-2*m),A=S.sh[i0],B=S.sh[i1];
          /* touch / mouse: drag to spin it (it keeps turning, then settles); fast spins make the points spill outward */
          const dt=Math.min(.05,Math.max(0,T-(S.lt||T)));S.lt=T;S.uv=Math.max(-1.1,Math.min(1.1,S.uv));S.ur+=S.uv*dt;S.uv*=Math.pow(.3,dt);S.ux*=Math.pow(.4,dt);
          /* spill eases toward its target (no jumps): a little from spinning, a slow cosmic spread while two fingers rest on it */
          {const tg=Math.min(.35,Math.abs(S.uv)*.3)+(S.two?1.25:0),r=tg>S.spill?(S.two?1-Math.pow(.72,dt):1-Math.pow(.5,dt)):1-Math.pow(.55,dt);S.spill+=(tg-S.spill)*r}
          /* was: S.uv*=Math.pow(.18,dt);S.spill*=Math.pow(.06,dt);S.spill=Math.min(1.4,S.spill+Math.abs(S.uv)*dt*.32);S.ux*=Math.pow(.3,dt) */
          const sc=Math.min(W,H)*.31,cx=W/2,cy=H*.4,ry=T*.4+(i0===0?Math.sin(T*.5)*.35-T*.4+.35:0)+S.ur,rx=-.18+S.ux,sp=S.spill,pxp=S.px,pyp=S.py,cR=Math.cos(ry),sR=Math.sin(ry),cX=Math.cos(rx),sX=Math.sin(rx),L=[-.5,.55,-.67];
          for(let i=0;i<S.N;i++){const a=A[i],b=B[i];let px=a[0],py=a[1],pz=a[2],nx=a[3],ny=a[4],nz=a[5];if(mm){px+=(b[0]-px)*mm;py+=(b[1]-py)*mm;pz+=(b[2]-pz)*mm;nx+=(b[3]-nx)*mm;ny+=(b[4]-ny)*mm;nz+=(b[5]-nz)*mm}
            if(sp>.003){const k=sp*S.sd[i]*.55;px+=nx*k;py+=ny*k-k*k*.18;pz+=nz*k}
            const x1=px*cR+pz*sR,z1=-px*sR+pz*cR,y2=py*cX-z1*sX,z2=py*sX+z1*cX,nx1=nx*cR+nz*sR,nz1=-nx*sR+nz*cR,ny2=ny*cX-nz1*sX,nz2=ny*sX+nz1*cX;
            const dif=Math.max(0,nx1*L[0]+ny2*L[1]+nz2*L[2]),back=nz2>0.12,b2=back?.05+.08*dif:.07+.93*Math.pow(dif,1.3),pr=1/(1+z2*.18);
            x.fillStyle=`rgba(${(205+30*dif)|0},${(205+28*dif)|0},${(228+20*dif)|0},${Math.min(1,b2).toFixed(3)})`;const sz=back?.7:.85+.65*dif;let X=cx+x1*sc*pr,Y=cy-y2*sc*pr;const ddx=X-pxp,ddy=Y-pyp,dd=ddx*ddx+ddy*ddy;if(dd<4900){const f=(1-Math.sqrt(dd)/70)*14;const l=Math.sqrt(dd)||1;X+=ddx/l*f;Y+=ddy/l*f}x.fillRect(X-sz/2,Y-sz/2,sz,sz)}}},
      threads:{y:.5,magnet:1,init(){const n=Math.round(Math.min(1400,W*H/400));S.p=[...Array(n)].map(()=>({x:rnd(0,W),y:rnd(0,H),age:rnd(0,200)}));x.fillStyle="#090d1c";x.fillRect(0,0,W,H)},
        draw(t){x.fillStyle="rgba(9,13,28,.1)";x.fillRect(0,0,W,H);x.lineWidth=.7;
          for(const p of S.p){const a=Math.sin(p.x*.0042+t*.12)*1.6+Math.cos(p.y*.0051-t*.09)*1.4+Math.sin((p.x+p.y)*.0017)*.8,nx0=Math.cos(a)*.9,ny0=Math.sin(a)*.9,mg=magStep(p,nx0,ny0),nx=p.x+mg[0],ny=p.y+mg[1];x.strokeStyle=`hsla(${(228+22*Math.sin(p.y*.004+t*.1))|0},85%,80%,.22)`;x.beginPath();x.moveTo(p.x,p.y);x.lineTo(nx,ny);x.stroke();p.x=nx;p.y=ny;if(--p.age<0||mg[2]||p.x<0||p.x>W||p.y<0||p.y>H){p.x=rnd(0,W);p.y=rnd(0,H);p.age=rnd(80,260)}}}},
      /* threads in the mockup colours: near-black with soft grey-lavender threads */
/* was: bg #0b0b0f, threads 22% sat 86% light .28 alpha — now darker and whiter for contrast */
      threadsmono:{y:.5,mono:1,magnet:1,init(){const n=Math.round(Math.min(1400,W*H/400));S.p=[...Array(n)].map(()=>({x:rnd(0,W),y:rnd(0,H),age:rnd(0,200)}));x.fillStyle="#040405";x.fillRect(0,0,W,H)},
        draw(t){x.fillStyle="rgba(4,4,5,.1)";x.fillRect(0,0,W,H);x.lineWidth=.7;
          for(const p of S.p){const a=Math.sin(p.x*.0042+t*.12)*1.6+Math.cos(p.y*.0051-t*.09)*1.4+Math.sin((p.x+p.y)*.0017)*.8,nx0=Math.cos(a)*.9,ny0=Math.sin(a)*.9,mg=magStep(p,nx0,ny0),nx=p.x+mg[0],ny=p.y+mg[1];x.strokeStyle=`hsla(${(248+8*Math.sin(p.y*.004+t*.1))|0},10%,97%,.42)`;x.beginPath();x.moveTo(p.x,p.y);x.lineTo(nx,ny);x.stroke();p.x=nx;p.y=ny;if(--p.age<0||mg[2]||p.x<0||p.x>W||p.y<0||p.y>H){p.x=rnd(0,W);p.y=rnd(0,H);p.age=rnd(80,260)}}}}};
    const v=V[id];mid.style.top=(v.y*100)+"%";el.classList.toggle("sp-mono",!!v.mono);
    /* sharp on every screen: the canvas uses the device's real pixel density (up to 3×) */
    const size=()=>{W=innerWidth;H=window.aotFullH?window.aotFullH():innerHeight;dpr=Math.min(3,window.devicePixelRatio||1);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);x.setTransform(dpr,0,0,dpr,0,0);x.imageSmoothingQuality="high";S={};v.init()};
    size();addEventListener("resize",size);
    let lastN=0;const loop=n=>{const ddt=Math.min(.05,lastN?(n-lastN)/1000:0);lastN=n;if(v.magnet){const tg=MAG.pts.length?1:0;MAG.k+=(tg-MAG.k)*(1-Math.pow(tg?.25:.08,ddt))}v.draw((n-t0)/1000);if(!R)raf=requestAnimationFrame(loop)};loop(performance.now());
    let gate=false;/* "Tap to begin" removed — one tap enters the app and that tap plays the sound (was: gate when a sound was picked) */
    if(gate){el.classList.add("sp-gate");el.insertAdjacentHTML("beforeend",'<div class="sp-begin">Tap to begin</div>')}requestAnimationFrame(()=>requestAnimationFrame(()=>mid.classList.add("on")));
    /* Halftone can be played with while the app loads: drag to spin, points push away from the finger; the screen waits while you play */
    let busy=0,moved=0;
    /* was: one-finger drag only, fast spins allowed (full code in git history, v790) */
    if(v.touch){let d=null;const F=new Map();el.style.touchAction="none";el.style.cursor="grab";
      el.addEventListener("pointerdown",e=>{F.set(e.pointerId,1);moved=0;try{el.setPointerCapture(e.pointerId)}catch(_){}
        if(F.size>=2){d=null;S.two=true;moved=1;S.px=-1e4;S.py=-1e4;S.uv*=.3}else{d={x:e.clientX,y:e.clientY,t:performance.now()};el.style.cursor="grabbing"}});
      el.addEventListener("pointermove",e=>{if(S.two)return;S.px=e.clientX;S.py=e.clientY;if(!d)return;const n=performance.now(),dx=e.clientX-d.x,dy=e.clientY-d.y,dtm=Math.max(16,n-d.t)/1000;if(Math.abs(dx)+Math.abs(dy)>3)moved=1;
        /* gentle: half the turn per finger move, and the spin speed is capped so the points never go wild */
        S.ur+=Math.max(-.05,Math.min(.05,dx*.004));S.uv=S.uv*.6+Math.max(-1.1,Math.min(1.1,dx*.004/dtm))*.4;S.ux=Math.max(-.5,Math.min(.5,S.ux-dy*.003));d={x:e.clientX,y:e.clientY,t:n}});
      const up=e=>{F.delete(e.pointerId);if(F.size<2&&S.two){S.two=false;moved=1}if(!F.size){d=null;el.style.cursor="grab"}};el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up);el.addEventListener("pointerleave",()=>{S.px=-1e4;S.py=-1e4})}
    if(v.magnet){const P=new Map();let t0p=0;el.style.touchAction="none";
      const sync=()=>{MAG.pts=[...P.values()]};
      el.addEventListener("pointerdown",e=>{P.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=0;t0p=performance.now();if(P.size>1)moved=1;try{el.setPointerCapture(e.pointerId)}catch(_){}sync()});
      el.addEventListener("pointermove",e=>{const q=P.get(e.pointerId);if(!q)return;if(Math.abs(q.x-e.clientX)+Math.abs(q.y-e.clientY)>3)moved=1;q.x=e.clientX;q.y=e.clientY;sync()});
      /* holding counts as playing, so lifting after a hold doesn't enter the app — only a quick tap does */
      const up=e=>{if(performance.now()-t0p>300)moved=1;P.delete(e.pointerId);sync()};el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up)}
    let gone=false,waitT0=0;
    /* the app must be fully built behind it before it fades: page loaded, the first screen drawn, phone/iPad layout applied — otherwise a quick tap on a slow connection showed a half-built page (huge tab bar, empty screen) */
    const appReady=()=>{const v=document.getElementById("view"),H=document.documentElement;return document.readyState==="complete"&&!!v&&v.children.length>0&&(H.classList.contains("phone")||H.classList.contains("tablet")||innerWidth>1100)};
    const done=()=>{if(gone)return;if(!appReady()&&(!waitT0||performance.now()-waitT0<10000)){if(!waitT0)waitT0=performance.now();setTimeout(done,80);return}
      if(!el.__rf){el.__rf=1;requestAnimationFrame(()=>requestAnimationFrame(done));return}gone=true;/* closes only on a tap now, so no wait-while-playing check */el.classList.add("out");setTimeout(()=>{cancelAnimationFrame(raf);removeEventListener("resize",size);el.remove()},1000)};
    const ready=()=>setTimeout(done,Math.max(0,(R?400:min)-(performance.now()-t0)));
    /* stays until the user taps to enter (was: faded out by itself after ~2s — if(manual||document.readyState==="complete")ready();else addEventListener("load",ready,{once:true});setTimeout(done,max);) */
    const hint=()=>{if(gate){setTimeout(hint,400);return}el.classList.add("sp-ready")};if(document.readyState==="complete")setTimeout(hint,1600);else addEventListener("load",()=>setTimeout(hint,1200),{once:true});
    el.addEventListener("click",()=>{if(gate){gate=false;el.classList.remove("sp-gate");return}if(!moved){if(!manual&&window.aotSound)window.aotSound.now();done()}});/* was: any click closed it — a drag on Halftone no longer does */
  }
  window.aotSplash={STY,play};
  let pick="specks";try{pick=localStorage.getItem("aot-splash")||"specks"}catch(_){}
  if(pick!=="off")play(pick);
})();