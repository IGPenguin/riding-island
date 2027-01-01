"""After a visit that broke off: one report, made by itself, only if nobody has made it yet, without a name in it. GitHub and the script are played by this test, nothing goes out."""
from play import *
def s(g):
    import json
    ev=g.evaluate; sent=[]; asked=[]; items=[]; say={'code':200}
    def script(r): sent.append(json.loads(r.request.post_data)); r.fulfill(status=200,content_type='application/json',headers={'Access-Control-Allow-Origin':'*'},body='{"ok":true,"url":"https://github.com/IGPenguin/riding-island/issues/1"}')
    def github(r): asked.append(r.request.url); r.fulfill(status=say['code'],content_type='application/json',headers={'Access-Control-Allow-Origin':'*'},body=json.dumps({'items':items}))
    g.route(re.compile('script.google.com'),script); g.route(re.compile('api.github.com'),github)
    tour(g); ride(g); sim(g,.3)
    c=ev("""()=>{const B=__game.box,t=performance.now();for(let i=0;i<200;i++)B.keep();return [(performance.now()-t)/200,localStorage.getItem('riding-island.box').length]}"""); ok('a note costs next to nothing',c[0]<1 and c[1]<4000,c)
    TRY="""async([how,at,v])=>{const {BlackBox}=await import('./src/blackbox.js'),m={},S={get:(k,d)=>m[k]??d,set:(k,w)=>{m[k]=String(w)}},b=JSON.parse(localStorage.getItem('riding-island.box'));b.at=at;b.v=v;b.env.platform='iOS';b.events=[{t:1,type:'mount',horse:'Luna'}];S.set('box',JSON.stringify(b));const B=new BlackBox(S,how,__game);B.live=window.__live??true;const r=await B.tell();return [r,await B.tell(),m.crash??'null']}"""
    go=lambda how='memory',at='playing',v='0.43.0': ev(TRY,[how,at,v]); note='The game crashed by itself (iOS, while playing)'
    r=go(''); ok('an ordinary visit says nothing',r[0]=='nothing' and not asked and not sent,r)
    r=go(); ok('a new crash is told once',r[:2]==['sent','nothing'] and len(sent)==1 and r[2]=='null',r); q=sent[0]; ok('what it says',q['note']==note and q['issueType']=='bug' and q['gameVersion']=='0.43.0' and q['env']['automatic'] is True,q)
    ok('no name, no replay, no save',not re.search('Luna|"save"',json.dumps(q)) and not q['replay'] and not q['nearby'],q)
    for what,it,want in (('it is open already, from an older version',[('v0.40.0','open')],'known'),('closed for this version',[('v0.43.0','closed')],'known'),('closed for an older one: it came back',[('v0.40.0','closed')],'sent'),('another crash is open',[('x','open')],'sent')):
        items[:]=[{'title':f"[Blocker] {v if v!='x' else 'v0.43.0'}: {note if v!='x' else note.replace('playing','loading')}",'state':st} for v,st in it]; n=len(sent); r=go(); ok(what,r[0]==want and len(sent)-n==(want=='sent'),r)
    items.clear(); say['code']=403; n=len(sent); r=go(); ok('nobody can say whether it exists: it waits for the next visit',r[:2]==['later','later'] and len(sent)==n and note in r[2],r); say['code']=200
    ev("()=>{__game.surv.opts.tell=0}"); r=go(); ok('switched off: nothing goes out',r[0]=='off' and len(sent)==n,r); ev("()=>{delete __game.surv.opts.tell;window.__live=false}"); r=go(); ok('at home nothing goes out',r[0]=='not live' and len(sent)==n,r)
    for w,h in ((725,331),(390,664)):
        g.set_viewport_size({'width':w,'height':h}); ev("()=>{const s=__game.surv;s.panel||s.menu('set')}"); g.wait_for_timeout(250); shot(g,f'blackbox_{w}'); R=ev("()=>{const b=document.getElementById('oTell'),on=()=>[b.classList.contains('on'),__game.box.on],a=on(),e=document.querySelector('#menu .sheet'),more=e.scrollHeight-e.clientHeight;b.click();const c=on();b.click();return [b.offsetWidth>0,a,c,on(),more]}"); ok('the switch in the settings: on, off, on',R[:4]==[True,[True,True],[False,False],[True,True]],R); ev("()=>__game.surv.closePanel()")
    done()
run(s,725,331,True,scale=2,expect='403')
