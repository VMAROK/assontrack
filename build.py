#!/usr/bin/env python3
"""Builds js/app.js from the source tree in src/ (order in src/ORDER).
The app's core runs as ONE script, exactly like before the split: every function
is available everywhere from the start, so nothing depends on file load timing.
Run after changing anything in src/:  python3 build.py"""
import os
root=os.path.dirname(os.path.abspath(__file__))
order=[l.strip() for l in open(os.path.join(root,"src","ORDER")) if l.strip() and not l.startswith("#")]
parts=["/* AUTO-BUILT from src/ by build.py — edit the files in src/, then run: python3 build.py */\n"]
for f in order:
    parts.append("\n/* ===== src/%s ===== */\n"%f+open(os.path.join(root,"src",f)).read())
open(os.path.join(root,"js","app.js"),"w").write("".join(parts))
print("js/app.js built from",len(order),"files")

import subprocess,sys
subprocess.run([sys.executable,os.path.join(root,"tools","clone_viewer_css.py")],check=True)
