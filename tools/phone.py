#!/usr/bin/env python3
"""Measure on a real phone. `phone.py` serves the game and prints an address; open it on the phone, then `phone.py run file.js` (or `-` and the script on stdin) runs there and prints what it returns."""
import http.server,json,os,re,secrets,socket,socketserver,sys,tempfile,threading,urllib.request
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); KEY=os.path.join(tempfile.gettempdir(),'riding-island-phone'); PORT=int(os.environ.get('PORT',8140))
HOOK="""<script>(async()=>{const K=new URLSearchParams(location.search).get('k'),id=Math.random().toString(36).slice(2);for(;;){try{const r=await fetch('/_ask?k='+K+'&id='+id,{cache:'no-store'});if(r.status!==200){if(r.status===403)return;continue}const q=await r.json();let v;try{v=await(0,eval)('(async()=>{'+q.js+'\\n})()')}catch(e){v='ERR '+(e.stack||e)}await fetch('/_said?k='+K+'&n='+q.n,{method:'POST',body:JSON.stringify(v??null)})}catch{await new Promise(r=>setTimeout(r,1000))}}})()</script>"""
# one order at a time. A page that was reloaded gets the order its predecessor took along
C=threading.Condition(); job={'n':None,'js':'','to':None,'out':None}
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a): super().__init__(*a,directory=ROOT)
    def log_message(s,*a): pass
    def end_headers(s): s.send_header('Cache-Control','no-store'); super().end_headers()
    def out(s,code,b=b'',t='application/json'): s.send_response(code); s.send_header('Content-Type',t); s.send_header('Content-Length',str(len(b))); s.end_headers(); s.wfile.write(b)
    def args(s): return dict(q.split('=',1) for q in s.path.partition('?')[2].split('&') if '=' in q)
    def do_GET(s):
        p=s.path.partition('?')[0]
        if p=='/_ask':
            if s.args().get('k')!=TOKEN: return s.out(403)
            me=s.args().get('id')
            with C:
                if not C.wait_for(lambda: job['n'] and job['out'] is None and job['to']!=me,15): return s.out(204)
                job['to']=me; return s.out(200,json.dumps({'n':job['n'],'js':job['js']}).encode())
        if p in('/','/index.html'): return s.out(200,re.sub(rb'\?v=\w+',b'?v='+secrets.token_hex(4).encode(),open(ROOT+'/index.html','rb').read()).replace(b'<head>',b'<head>'+HOOK.encode(),1),'text/html; charset=utf-8')
        if '/.' in p: return s.out(404)
        super().do_GET()
    def do_POST(s):
        b=s.rfile.read(int(s.headers.get('Content-Length',0))).decode(); a=s.args(); p=s.path.partition('?')[0]
        if a.get('k')!=TOKEN: return s.out(403)
        if p=='/_said':
            with C:
                if a.get('n')==job['n']: job['out']=b; C.notify_all()
            return s.out(200)
        if p!='/_do' or s.client_address[0]!='127.0.0.1': return s.out(403) # only this computer gives orders
        with C:
            job.update(n=secrets.token_hex(4),js=b,to=None,out=None); C.notify_all(); r=json.dumps('ERR no answer: is the page open and the phone awake?')
            if C.wait_for(lambda: job['out'] is not None,float(a.get('t',60))): r=job['out']
            job['n']=None
        s.out(200,r.encode())
class S(socketserver.ThreadingMixIn,http.server.HTTPServer): daemon_threads=True
if sys.argv[1:2]==['run']:
    js=sys.stdin.read() if sys.argv[2]=='-' else open(sys.argv[2]).read(); r=json.load(urllib.request.urlopen(urllib.request.Request(f'http://127.0.0.1:{PORT}/_do?t={os.environ.get("WAIT",60)}&k={open(KEY).read()}',js.encode()),timeout=float(os.environ.get('WAIT',60))+5))
    print(r if isinstance(r,str) else json.dumps(r,ensure_ascii=False)); sys.exit(isinstance(r,str) and r.startswith('ERR'))
TOKEN=os.environ.get('KEY') or secrets.token_hex(3); fd=os.open(KEY,os.O_WRONLY|os.O_CREAT|os.O_TRUNC,0o600); os.write(fd,TOKEN.encode()); os.close(fd)
q=socket.socket(socket.AF_INET,socket.SOCK_DGRAM)
try: q.connect(('192.0.2.1',9)); ip=q.getsockname()[0]
except OSError: ip='localhost'
print(f'http://{ip}:{PORT}/?test&k={TOKEN}',flush=True); S(('',PORT),H).serve_forever()
