/* hold a folder (touch) or right-click it -> Choose picture / Remove picture / Rename / Delete */
(function(){let m=null;const close=()=>{if(m){const o=m;m=null;o.classList.add("out");setTimeout(()=>o.remove(),160)}};
  const pick=x=>{const f=document.createElement("input");f.type="file";f.accept="image/*";f.style.display="none";document.body.appendChild(f);
    f.onchange=()=>{const file=f.files&&f.files[0];f.remove();if(!file)return;const rd=new FileReader();rd.onload=()=>{const im=new Image();im.onload=()=>{const S=96,c=document.createElement("canvas");c.width=c.height=S;const g=c.getContext("2d"),k=Math.max(S/im.width,S/im.height),w=im.width*k,h=im.height*k;g.drawImage(im,(S-w)/2,(S-h)/2,w,h);x.img=c.toDataURL("image/jpeg",.82);try{save()}catch(_){}render()};im.src=rd.result};rd.readAsDataURL(file)};f.click()};
  window.pjHoldMenu=(id,el)=>{const x=prjById(id);if(!x)return;close();m=document.createElement("div");m.className="pjm";m.innerHTML=`<button class="pjm-i" data-k="pic">${x.img?"Change picture":"Choose picture"}</button>${x.img&&kidsOf(x).length?`<button class="pjm-i" data-k="kids">Use this picture on everything inside</button>`:""}${x.img?`<button class="pjm-i" data-k="nopic">Remove picture</button>`:""}<button class="pjm-i" data-k="task2">New task</button><button class="pjm-i" data-k="sub2">New sub-project</button><button class="pjm-i" data-k="ren">Rename</button><button class="pjm-i" data-k="dup">Duplicate</button><button class="pjm-i del" data-k="del">Delete</button>`;document.body.appendChild(m);
    const r=(el&&el.isConnected?el:document.querySelector(`.tkw [data-pjsel="${id}"]`)||document.body).getBoundingClientRect(),w=m.offsetWidth,h=m.offsetHeight,isD=!!(el&&el.matches&&el.matches("[data-pjdots]"));m.style.left=Math.max(8,Math.min(innerWidth-w-8,isD?r.right-w:r.left+40))+"px";m.style.top=(r.bottom+6+h>innerHeight?Math.max(8,r.top-h-6):r.bottom+6)+"px";
    m.onclick=e=>{const b=e.target.closest(".pjm-i");if(!b)return;e.preventDefault();e.stopPropagation();const k=b.dataset.k;close();
      if(k==="pic")pick(x);else if(k==="nopic"){delete x.img;delete x.imgBg;try{save()}catch(_){}render()}else if(k==="bg"){x.imgBg=!x.imgBg;try{save()}catch(_){}render()}
      else if(k==="kids"){const ids=treeIds(x).filter(q=>q!==x.id);ids.forEach(q=>{const y=prjById(q);if(!y)return;y.img=x.img;if(x.imgBg)y.imgBg=true;else delete y.imgBg});
        const all=treeIds(x);(D().passions||[]).forEach(pp=>(pp.tasks||[]).forEach(t=>{if(all.includes(t.proj)){t.img=x.img;t.imgBg=true}}));   /* tasks inside get the picture background too */try{save()}catch(_){}render()}   /* each child can still get its own picture afterwards */
      else if(k==="ren"){pjRenStart(id)}
      else if(k==="dup"){pjDuplicate(id)}
      else if(k==="task2"){/* v1261: New task inside this folder — same New task window, folder already picked */if(x.pid&&selP!==x.pid)selP=x.pid;prjFocus=id;pTab="tasks";tkNew=true;render();setTimeout(()=>{const i=document.getElementById("tkT");i&&i.focus({preventScroll:true})},350)}
      else if(k==="sub2"){const n={id:uid(),pid:x.pid,parent:x.id,title:"New folder",due:"",status:"todo",created:Date.now()};data.projects.push(n);pjFold.delete(x.id);try{save()}catch(_){}pjRenStart(n.id)}
      else if(k==="del"){if(!confirm("Delete \""+x.title+"\"? Its tasks and sub-folders move up one level."))return;const d=document.createElement("button");d.dataset.delprj=id;d.dataset.armed="1";d.style.display="none";(document.getElementById("view")||document.body).appendChild(d);d.click();d.remove()}}};
  addEventListener("pointerdown",e=>{if(m&&!(e.target.closest&&e.target.closest(".pjm")))close()},true);addEventListener("scroll",close,true);
})();
/* v1255: folders work like cloud storage — ⋮ on each folder opens its menu; New sub-project appears right below and its name is typed in place; Rename edits the name in place */
window.pjRen=null;
window.pjRenStart=id=>{window.pjRen=id;render();setTimeout(()=>{const i=document.querySelector(`[data-pjren="${id}"]`);if(i){i.focus({preventScroll:true});i.select();try{i.scrollIntoView({block:"nearest"})}catch(_){}}},40)};
(function(){let st=null;const end=i=>{const x=prjById(i.dataset.pjren);window.pjRen=null;if(x){x.title=(i.value||"").trim()||x.title||"New folder";try{save()}catch(_){}}render()};
  document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-pjdots]");if(!b)return;e.preventDefault();e.stopPropagation();window.pjHoldMenu&&pjHoldMenu(b.dataset.pjdots,b)},true);
  document.addEventListener("input",e=>{const i=e.target;if(!i.matches||!i.matches("[data-pjren]"))return;const x=prjById(i.dataset.pjren);if(x&&i.value.trim()){x.title=i.value.trim();clearTimeout(st);st=setTimeout(()=>{try{save()}catch(_){}},600)}},true);
  document.addEventListener("keydown",e=>{const i=e.target;if(!i.matches||!i.matches("[data-pjren]"))return;if(e.key==="Enter"||e.key==="Escape"){e.preventDefault();i.__done=1;end(i)}},true);
  document.addEventListener("focusout",e=>{const i=e.target;if(i.matches&&i.matches("[data-pjren]")&&!i.__done&&i.isConnected){i.__done=1;setTimeout(()=>end(i),0)}},true);
})();

/* v1260: duplicate a folder — the copy sits right below the original and brings along its sub-folders and the tasks inside them (fresh: no time logged, not done), videos and photos included */
window.pjDuplicate=async id=>{const x=prjById(id);if(!x)return;const P=data.projects,map={},copyP=(o,par)=>{const n=Object.assign({},JSON.parse(JSON.stringify(o)),{id:uid(),created:Date.now()});if(par!==undefined)n.parent=par;delete n.doneAt;map[o.id]=n.id;return n};
  const top=copyP(x);top.title=x.title+" (copy)";const out=[top],walk=src=>P.filter(q=>q.parent===src.id).forEach(k=>{const n=copyP(k,map[src.id]);out.push(n);walk(k)});walk(x);
  const at=P.indexOf(x);P.splice(at+1,0,...out);
  for(const pp of (data.passions||[]))for(const t of [...(pp.tasks||[])]){if(!map[t.proj])continue;const c=JSON.parse(JSON.stringify(t));c.id=uid();c.proj=map[t.proj];c.created=Date.now();c.runs=[];delete c.doneAt;delete c.deadline;delete c.remAt;
    if(Array.isArray(c.notes))c.notes=c.notes.map(n=>Object.assign({},n,{id:uid()}));
    if(Array.isArray(t.att)&&t.att.length){c.att=[];for(const a of t.att){const n=Object.assign({},a,{id:uid(),src:a.src||a.id});delete n.path;
      if(a.kind!=="yt"&&a.kind!=="aud"){try{const bl=await MDB.get(a.id);if(bl){await MDB.put(n.id,bl);if(typeof sbOn==="function"&&sbOn()){const ext=(a.path||"").split(".").pop()||(a.kind==="vid"?"mp4":"jpg"),pth=sbUser.id+"/att/"+n.id+"."+ext;sb.storage.from("models").upload(pth,bl,{upsert:true,contentType:bl.type||"application/octet-stream"}).then(({error})=>{if(!error){attSetPath(n.id,pth)}}).catch(()=>{})}}else if(a.path)n.path=a.path;else continue}catch(_){if(a.path)n.path=a.path;else continue}}
      c.att.push(n)}}
    pp.tasks.push(c)}
  try{save()}catch(_){}render();toast("Folder duplicated")};
