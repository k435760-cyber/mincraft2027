# lets the checks look inside the old page
import sys
s=sys.stdin.read();m='// ---------- Start ----------'
print(s.replace(m,'window.__e=s=>eval(s);cv.requestPointerLock=()=>{locked=true};document.exitPointerLock=()=>{};\n'+m) if s.count(m)==1 else s)
