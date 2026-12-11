/* passions: hold (touch) or right-click a passion -> picture / background */
(function(){let m=null,t=null,sx=0,sy=0,row=null,fired=false;const close=()=>{if(m){const o=m;m=null;o.classList.add("out");setTimeout(()=>o.remove(),160)}};
  const P=id=>(D().passions||[]).find(p=>p.id===id);
  /* v1521: picture picker made safe — any image the browser can open (JPG, PNG, WebP, GIF, HEIC on iPad/Mac Safari, SVG, BMP…); a picture it can't open now says so instead of silently doing nothing; huge photos load without copying the whole file into memory; see-through PNG/GIF/SVG get a dark backdrop instead of turning black-on-black; pictures with no set size (some SVGs) no longer end up blank */
  const pick=p=>{const f=document.createElement("input");f.type="file";f.accept="image/*,.heic,.heif,.avif,.webp";f.style.display="none";document.body.appendChild(f);
    const fail=m=>{try{toast(m)}catch(_){alert(m)}};
    f.onchange=()=>{const file=f.files&&f.files[0];f.remove();if(!file)return;
      if(file.type&&!/^image\//.test(file.type)&&!/\.(heic|heif|avif|webp)$/i.test(file.name||"")){fail("That file isn't a picture");return}
      if(file.size>80*1024*1024){fail("That picture is too large (over 80 MB)");return}
      const url=URL.createObjectURL(file),im=new Image();
      im.onerror=()=>{URL.revokeObjectURL(url);fail(/\.(heic|heif)$/i.test(file.name||"")||/hei[cf]/i.test(file.type||"")?"This browser can't open HEIC pictures — choose a JPG or PNG, or pick it on your iPad":"Couldn't open that picture — try a JPG or PNG")};
      im.onload=()=>{try{/* v1199: keep the whole picture at good quality (longest side up to 1200px, original shape) */
        const W=im.naturalWidth||im.width||1200,H=im.naturalHeight||im.height||W,M=1200,k=Math.min(1,M/Math.max(W,H)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(W*k));c.height=Math.max(1,Math.round(H*k));
        const g=c.getContext("2d");g.fillStyle="#12121a";g.fillRect(0,0,c.width,c.height);g.imageSmoothingQuality="high";g.drawImage(im,0,0,c.width,c.height);
        const out=c.toDataURL("image/jpeg",.82);URL.revokeObjectURL(url);if(!out||out.length<100){fail("Couldn't open that picture — try a JPG or PNG");return}
        p.img=out;if(p.wall)delete p.wall;try{save()}catch(_){}render()}catch(e){URL.revokeObjectURL(url);fail("Couldn't use that picture — try a different one")}};
      im.src=url};
    f.click()};
  window.passPickPic=id=>{const p=P(id);if(p)pick(p)};/* v1504: the empty picture box on the passion panel uses this too */
  const open=(id,el)=>{const p=P(id);if(!p)return;close();m=document.createElement("div");m.className="pjm";m.innerHTML=`<button class="pjm-i" data-k="pic">${p.img?"Change picture":"Choose picture"}</button>${p.img?`<button class="pjm-i" data-k="nopic">Remove picture</button>`:""}<button class="pjm-i del" data-k="pdel">Delete passion</button>`;document.body.appendChild(m);
    const r=el.getBoundingClientRect(),w=m.offsetWidth,h=m.offsetHeight;m.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+40))+"px";m.style.top=(r.bottom+6+h>innerHeight?Math.max(8,r.top-h-6):r.bottom+6)+"px";
    m.onclick=e=>{const b=e.target.closest(".pjm-i");if(!b)return;e.preventDefault();e.stopPropagation();const k=b.dataset.k;close();if(k==="pic")pick(p);else if(k==="bg"){p.imgBg=!p.imgBg;try{save()}catch(_){}render()}else if(k==="nopic"){delete p.img;delete p.imgBg;try{save()}catch(_){}render()}else if(k==="pdel"){/* v1252: delete passion lives in the hold menu now */if(selP!==p.id){selP=p.id;render()}setTimeout(()=>{const d=document.querySelector(".pd-danger [data-delopen]");if(d){d.click();setTimeout(()=>{const f=document.querySelector(".pd-danger form,.pd-danger");f&&f.scrollIntoView({block:"center",behavior:"smooth"})},60)}},60)}}};
  addEventListener("pointerdown",e=>{fired=false;if(m&&!(e.target.closest&&e.target.closest(".pjm")))close();const r=e.target.closest&&e.target.closest(".plrow[data-selp]");if(!r||e.pointerType==="mouse"||e.target.closest(".pl-grip,.pjs-grip"))return;row=r;sx=e.clientX;sy=e.clientY;fired=false;clearTimeout(t);t=setTimeout(()=>{fired=true;try{navigator.vibrate&&navigator.vibrate(12)}catch(_){}open(r.dataset.selp,r)},550)},true);
  addEventListener("pointermove",e=>{if(row&&Math.hypot(e.clientX-sx,e.clientY-sy)>10){clearTimeout(t);row=null}},true);
  addEventListener("pointerup",()=>{clearTimeout(t);row=null},true);addEventListener("pointercancel",()=>{clearTimeout(t);row=null},true);
  addEventListener("click",e=>{if(fired&&e.target.closest&&e.target.closest(".plrow")){e.preventDefault();e.stopImmediatePropagation();fired=false}},true);
  addEventListener("contextmenu",e=>{const r=e.target.closest&&e.target.closest(".plrow[data-selp]");if(!r)return;e.preventDefault();open(r.dataset.selp,r)},true);
  addEventListener("scroll",close,true);
})();