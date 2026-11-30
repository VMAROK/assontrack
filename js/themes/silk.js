/* Visual template backdrops: silk/ribbon light drawn as many fine strands that twist and catch the light, and lit golden pyramids. ~24 fps, paused when hidden */
(()=>{const c=document.getElementById("vtbg");if(!c)return;const x=c.getContext("2d");let W=0,H=0,M=0,raf=0,last=0,cur=null,D=[];
  const size=()=>{const d=Math.min(matchMedia("(pointer:coarse)").matches?1.5:2.5/* was 2.5 everywhere: full-screen canvases at 2x+ were most of the iPad's GPU memory */,devicePixelRatio||1);W=innerWidth;H=(window.aotFullH?aotFullH():innerHeight);M=Math.min(W,H);c.width=Math.round(W*d);c.height=Math.round(H*d);x.setTransform(d,0,0,d,0,0);
    D=[...Array(Math.round(Math.min(160,W*H/9000)))].map(()=>({x:Math.random()*W,y:Math.random()*H,r:.4+Math.random()*1.1,v:.05+Math.random()*.18,ph:Math.random()*6.28}))};
  /* a ribbon: centre curve P(s), width, twist; drawn as n strands; brightness = facing + a moving specular streak */
  const ribbon=(P,wid,tw,n,col,amp,t)=>{const S=56;for(let k=0;k<n;k++){const o=k/(n-1)*2-1;let px=null,py=null,acc=0,cnt=0;x.beginPath();
      for(let i=0;i<=S;i++){const s=i/S,a=P(s,t),b=P(Math.min(1,s+.01),t),tx=b[0]-a[0],ty=b[1]-a[1],tl=Math.hypot(tx,ty)||1,nx=-ty/tl,ny=tx/tl,T=tw(s,t),w=wid(s,t),off=o*w*Math.cos(T),X=a[0]+nx*off,Y=a[1]+ny*off;
        const face=Math.abs(Math.cos(T)),spec=Math.pow(Math.max(0,1-Math.abs(o-Math.sin(T+t*.15)*.85)*1.6),6),fade=Math.pow(Math.sin(Math.PI*s),.7),br=(.1+.45*face+.9*spec)*fade;
        if(i===0){x.moveTo(X,Y)}else x.lineTo(X,Y);acc+=br;cnt++;
        if(cnt===7||i===S){x.strokeStyle=`rgba(${col[0]},${col[1]},${col[2]},${Math.min(1,acc/cnt*amp).toFixed(3)})`;x.stroke();x.beginPath();x.moveTo(X,Y);acc=0;cnt=0}}}};
  const dust=(col,t,al)=>{for(const p of D){p.y-=p.v;p.x+=Math.sin(t*.3+p.ph)*.1;if(p.y<-3){p.y=H+3;p.x=Math.random()*W}x.fillStyle=`rgba(${col},${(al*(.3+.7*(.5+.5*Math.sin(t*1.1+p.ph)))).toFixed(3)})`;x.fillRect(p.x,p.y,p.r,p.r)}};
  const R={
    silk(t){x.globalCompositeOperation="lighter";x.lineWidth=.8;
      /* glowing arc low on the left */
      const g=x.createRadialGradient(-W*.05,H*1.05,M*.1,-W*.05,H*1.05,M*.75);g.addColorStop(0,"rgba(120,100,240,.0)");g.addColorStop(.55,"rgba(130,110,250,.16)");g.addColorStop(.62,"rgba(170,150,255,.05)");g.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=g;x.fillRect(0,0,W,H);
      ribbon((s,t)=>[-W*.08+s*W*1.2,H*(.95-.7*s)+Math.sin(s*5+t*.25)*M*.12+Math.sin(s*2-t*.18)*M*.06],(s,t)=>M*(.05+.1*Math.sin(s*3.1+t*.2)**2),(s,t)=>s*6+t*.35,46,[170,150,255],.75,t);
      ribbon((s,t)=>[W*.25+s*W*.85,H*(.15+.5*s)+Math.cos(s*4-t*.22)*M*.09],(s,t)=>M*(.03+.06*Math.sin(s*2.4-t*.15)**2),(s,t)=>s*5-t*.3,30,[140,125,250],.5,t);
      x.globalCompositeOperation="source-over";dust("200,190,255",t,.35)},
    /* chrome: replaced by the glossy satin shader (#chromebg) to match the mockup — old striped ribbons kept, unused */
    chromeOld(t){x.lineWidth=1.1;
      ribbon((s,t)=>[-W*.1+s*W*1.25,H*(.2+.25*Math.sin(s*2.2+t*.12))+s*H*.35],(s,t)=>M*(.09+.06*Math.sin(s*2+t*.14)),(s,t)=>s*4.2+t*.22,60,[235,235,242],.35,t);
      ribbon((s,t)=>[W*(.95-s*.3)+Math.sin(s*3+t*.15)*M*.08,-H*.1+s*H*1.25],(s,t)=>M*(.07+.05*Math.cos(s*2.5-t*.12)),(s,t)=>s*3.6-t*.2,50,[215,215,224],.3,t);
      ribbon((s,t)=>[W*(.02+.12*Math.sin(s*2.4+t*.1)),H*(1.1-s*1.2)],(s,t)=>M*(.05+.04*Math.sin(s*3+t*.2)),(s,t)=>s*5+t*.25,40,[200,200,210],.28,t)},
    /* bronze: now the copper ribbon shader (#chromebg) — old strands kept, unused */
    bronzeOld(t){x.globalCompositeOperation="lighter";x.lineWidth=.9;
      ribbon((s,t)=>[W*(.06+.09*Math.sin(s*4.2+t*.2)),H*(1.08-s*1.2)],(s,t)=>M*(.06+.07*Math.sin(s*3+t*.18)**2),(s,t)=>s*6.5+t*.32,50,[240,165,100],.8,t);
      ribbon((s,t)=>[W*(.55+.5*s),H*(.05+.35*s)+Math.sin(s*3.4+t*.2)*M*.07],(s,t)=>M*(.04+.06*Math.sin(s*2.6-t*.16)**2),(s,t)=>s*5-t*.28,36,[230,150,90],.5,t);
      x.globalCompositeOperation="source-over";dust("240,180,120",t,.4)},
    pyramid(t){const L=.5+.5*Math.sin(t*.18),hz=H*.98;
      const pyr=(cx,base,w,h,k)=>{const ax=cx+w*.08,ay=base-h,lx=cx-w/2,rx=cx+w/2,fx=cx+w*.18,fy=base+h*.02;
        /* shadow face */let g=x.createLinearGradient(lx,base,ax,ay);g.addColorStop(0,"rgba(20,15,8,.95)");g.addColorStop(1,`rgba(${60+50*(1-L)|0},${45+35*(1-L)|0},${22+15*(1-L)|0},.95)`);x.fillStyle=g;x.beginPath();x.moveTo(ax,ay);x.lineTo(lx,base);x.lineTo(fx,fy);x.closePath();x.fill();
        /* lit face: the light slowly sweeps across it */g=x.createLinearGradient(fx,fy,rx,ay);const p=Math.max(.05,Math.min(.95,.2+.6*L+.1*Math.sin(t*.4+k)));g.addColorStop(0,"rgba(40,28,12,.97)");g.addColorStop(p,"rgba(232,186,104,.95)");g.addColorStop(1,"rgba(70,50,22,.97)");x.fillStyle=g;x.beginPath();x.moveTo(ax,ay);x.lineTo(fx,fy);x.lineTo(rx,base);x.closePath();x.fill();
        /* glowing ridge + a glint that climbs it */x.globalCompositeOperation="lighter";x.strokeStyle=`rgba(255,214,140,${(.35+.4*L).toFixed(2)})`;x.lineWidth=1.2;x.beginPath();x.moveTo(fx,fy);x.lineTo(ax,ay);x.stroke();
        const q=((t*.08+k*.37)%1),gx=fx+(ax-fx)*q,gy=fy+(ay-fy)*q,gg=x.createRadialGradient(gx,gy,0,gx,gy,M*.05);gg.addColorStop(0,"rgba(255,220,150,.55)");gg.addColorStop(1,"rgba(255,200,120,0)");x.fillStyle=gg;x.fillRect(gx-M*.05,gy-M*.05,M*.1,M*.1);x.globalCompositeOperation="source-over"};
      pyr(W*.1,hz,M*.7,M*.42,0);pyr(W*.28,hz,M*.45,M*.24,1);pyr(-W*.03,hz,M*.4,M*.2,2);pyr(W*.9,hz,M*.55,M*.28,3);pyr(W*1.03,hz,M*.36,M*.16,4);
      const hg=x.createLinearGradient(0,hz-M*.04,0,H);hg.addColorStop(0,"rgba(255,200,120,0)");hg.addColorStop(.5,"rgba(255,200,120,.12)");hg.addColorStop(1,"rgba(0,0,0,.4)");x.fillStyle=hg;x.fillRect(0,hz-M*.04,W,H);
      dust("240,200,130",t,.4)},
    /* threads: same as the Threads opening screen — the canvas keeps a fading trail instead of clearing */
    flowmono(t){R.flow(t,1)},
    flow(t,mono){if(!S.fp){S.fp=[...Array(Math.round(Math.min(1400,W*H/400)))].map(()=>({x:Math.random()*W,y:Math.random()*H,age:Math.random()*200}));x.fillStyle=mono?"#040405":"#090d1c";x.fillRect(0,0,W,H)}
      x.fillStyle=mono?"rgba(4,4,5,.1)":"rgba(9,13,28,.1)";x.fillRect(0,0,W,H);x.lineWidth=.7;
      for(const p of S.fp){const a=Math.sin(p.x*.0042+t*.12)*1.6+Math.cos(p.y*.0051-t*.09)*1.4+Math.sin((p.x+p.y)*.0017)*.8,nx=p.x+Math.cos(a)*.9,ny=p.y+Math.sin(a)*.9;x.strokeStyle=mono?`hsla(${(248+8*Math.sin(p.y*.004+t*.1))|0},10%,97%,.42)`:`hsla(${(228+22*Math.sin(p.y*.004+t*.1))|0},85%,80%,.36)`;x.beginPath();x.moveTo(p.x,p.y);x.lineTo(nx,ny);x.stroke();p.x=nx;p.y=ny;if(--p.age<0||p.x<0||p.x>W||p.y<0||p.y>H){p.x=Math.random()*W;p.y=Math.random()*H;p.age=80+Math.random()*180}}}};
  const KEEP={flow:1,flowmono:1};let S={};
  const loop=n=>{raf=requestAnimationFrame(loop);if(document.hidden||n-last<(KEEP[cur]?16:41))return;last=n;if(!KEEP[cur])x.clearRect(0,0,W,H);R[cur](n/1000)};
  const check=()=>{const h=document.documentElement;let want=null;if(h.classList.contains("tpl-bg")&&!h.classList.contains("vt-img")/* was: kept drawing under the picture wallpaper */)for(const k in R)if(h.classList.contains("tpl-"+k))want=k;
    if(want!==cur){cancelAnimationFrame(raf);cur=want;S={};x.clearRect(0,0,W,H);if(cur){size();raf=requestAnimationFrame(loop)}}};
  new MutationObserver(check).observe(document.documentElement,{attributes:true,attributeFilter:["class"]});addEventListener("resize",()=>{if(cur){S={};size()}});check()})();
