#!/usr/bin/env python3
"""Copies every css rule that styles the playlist inside #view (selector has '#view' and '.att-') so the same rule also
applies inside the full-screen viewer (#attViewer). Rewrites the block between the markers at the end of css/app.css.
Run automatically by build.py."""
import os,re
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P=os.path.join(root,"css","app.css")
A="/* ==== AUTO: playlist rules copied for the full-screen viewer (tools/clone_viewer_css.py) ==== */"
B="/* ==== END AUTO ==== */"
css=open(P).read()
if A in css:css=css[:css.index(A)].rstrip()+"\n"
def strip_comments(s):return re.sub(r"/\*.*?\*/","",s,flags=re.S)
def parse(s):
    out=[];i=0;n=len(s)
    while i<n:
        j=s.find("{",i)
        if j<0:break
        pre=s[i:j].strip();d=1;k=j+1
        while k<n and d:
            c=s[k]
            if c=="{":d+=1
            elif c=="}":d-=1
            k+=1
        out.append((pre,s[j+1:k-1]));i=k
    return out
def sels(pre):
    parts=[];d=0;cur=""
    for ch in pre:
        if ch in "([":d+=1
        if ch in ")]":d-=1
        if ch=="," and d==0:parts.append(cur);cur=""
        else:cur+=ch
    parts.append(cur);return [p.strip() for p in parts if p.strip()]
VW=re.compile(r"#view(?![\w-])")
def clone(rules):
    res=[]
    for pre,body in rules:
        if pre.startswith("@"):
            if re.match(r"@(media|supports|container|layer)",pre):
                inner=clone(parse(body))
                if inner:res.append(pre+"{"+"".join(inner)+"}")
            continue
        ss=[x for x in sels(pre) if VW.search(x) and (".att-" in x or ".tk2-menu" in x or ".tk2-more" in x)]
        if ss:res.append(",".join(VW.sub("#attViewer",x) for x in ss)+"{"+body.strip()+"}")
    return res
out=clone(parse(strip_comments(css)))
over=open(os.path.join(root,"tools","attviewer-over.css")).read()
open(P,"w").write(css+"\n"+A+"\n"+"\n".join(out)+"\n"+over+"\n"+B+"\n")
print("viewer css:",len(out),"rules copied")
