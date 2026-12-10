/* v1630: on the Passions tab, a redraw only changes what actually changed instead of rebuilding the whole page.
   The new HTML is built as before, then compared with what's on screen: unchanged parts (the banner, calendar, cards, playing video…) stay as they are. */
function viewSet(v,soft,html){if(!soft||!v.firstChild){v.innerHTML=html;return}const T=document.createElement("template");T.innerHTML=html;try{morphKids(v,T.content)}catch(e){v.innerHTML=html}}
function morphAttrs(a,b){const A=a.attributes,B=b.attributes;
  for(let i=A.length-1;i>=0;i--){const n=A[i].name;if(!b.hasAttribute(n)&&!n.startsWith("data-")&&n!=="style")a.removeAttribute(n)}/* data-* and add-on inline styles (sizes, CSS variables) left alone: the add-ons re-check them and only write when something changed */
  for(let i=0;i<B.length;i++){const n=B[i].name,val=B[i].value;if(a.getAttribute(n)!==val)a.setAttribute(n,val)}}
function morphSame(a,b){if(a.nodeType!==b.nodeType||a.nodeName!==b.nodeName)return false;if(a.nodeType!==1)return true;const ai=a.id,bi=b.getAttribute("id");if((ai||bi)&&ai!==bi)return false;
  const k=x=>x.getAttribute("data-tk2")||x.getAttribute("data-pjid")||x.getAttribute("data-tksec")||x.getAttribute("data-attsel")||x.getAttribute("data-secid")||"";return k(a)===k(b)}
function morphNode(a,b){if(a.nodeType===3||a.nodeType===8){if(a.nodeValue!==b.nodeValue)a.nodeValue=b.nodeValue;return}
  const tag=a.nodeName;
  /* what you're typing in stays put */if(a===document.activeElement&&/^(INPUT|TEXTAREA|SELECT)$/.test(tag))return;
  /* a playing video / embedded player keeps playing when its source is the same */if(/^(VIDEO|AUDIO|IFRAME)$/.test(tag)&&a.getAttribute("src")===b.getAttribute("src")){morphAttrs(a,b);return}
  if(/^(svg|SVG)$/.test(tag)||a.namespaceURI==="http://www.w3.org/2000/svg"){if(a.outerHTML!==b.outerHTML)a.replaceWith(b.cloneNode(true));return}
  morphAttrs(a,b);if(tag==="INPUT"||tag==="TEXTAREA"){const nv=b.getAttribute("value");if(tag==="TEXTAREA"){if(a.value!==b.textContent)a.value=b.textContent}else if(a.type!=="file"&&a.value!==(nv??"")&&a.type!=="checkbox"&&a.type!=="radio")a.value=nv??"";if(a.type==="checkbox"||a.type==="radio")a.checked=b.hasAttribute("checked")}
  if(tag==="TEXTAREA")return;morphKids(a,b)}
function morphKids(A,B){let a=A.firstChild,b=B.firstChild;
  while(b){const nb=b.nextSibling;
    if(a&&morphSame(a,b)){morphNode(a,b);a=a.nextSibling}
    else{/* look a little ahead for a match (a row added or removed) */let m=a,n=0;while(m&&n<6&&!morphSame(m,b)){m=m.nextSibling;n++}
      if(m&&n<6&&morphSame(m,b)){while(a!==m){const x=a.nextSibling;a.remove();a=x}morphNode(a,b);a=a.nextSibling}
      else{A.insertBefore(b,a)}}
    b=nb}
  while(a){const x=a.nextSibling;a.remove();a=x}}
