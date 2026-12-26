# joins the page: build.py OUT [test]   (test: lets the checks look inside the running game)
import sys,base64,glob,os,re
R=os.path.dirname(os.path.abspath(__file__));rd=lambda p:open(os.path.join(R,p),encoding='utf-8').read()
out=sys.argv[1];test=len(sys.argv)>2
js=''.join(rd(p) for p in sorted(os.path.relpath(p,R) for p in glob.glob(R+'/src/*.js')))+'}\n'
mark='// ---------- Start ----------'
assert js.count(mark)==1
if test:js=js.replace(mark,'window.__e=s=>eval(s);cv.requestPointerLock=()=>{setTimeout(()=>{locked=true},0)};document.exitPointerLock=()=>{};\n'+mark);assert js.count("script-src 'none'")==1;js=js.replace("script-src 'none'","script-src 'unsafe-eval'");u="const NETU='https://dbneonomwrqwlbitwdtr.supabase.co'";assert js.count(u)==1;js=js.replace(u,"const NETU=window.__net||'http://127.0.0.1:9'") # (a test never talks to the real one)
meta=rd('page/meta.txt').strip();assert len(meta)<600,len(meta)
font=base64.b64encode(open(R+'/font/cube.woff2','rb').read()).decode()
css="@font-face{font-family:CubePixel;src:url(data:font/woff2;base64,"+font+") format('woff2');font-display:block}\n"+rd('page/style.css')
h=rd('page/head.html').replace('@META@',meta)+'<style>\n'+css+'</style>\n</head>\n'+rd('page/body.html')+'<script>\n'+js+'</script>\n</body>\n</html>\n'
assert '</script' not in js.lower()
open(out,'w',encoding='utf-8').write(h);print(out,len(h.encode()),'bytes, search text',len(meta))
