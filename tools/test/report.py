"""The report page: from the settings and from the title, four kinds, the save code only when ticked, what is sent, both ways up."""
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from play import *
from urllib.parse import urlparse,parse_qs
def fn(g):
    ev=g.evaluate; ev("()=>{window.OPENED=[];window.open=u=>{OPENED.push(u);return {}};window.CLIP=[];Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{CLIP.push(t)}},configurable:true})}")
    ev("()=>{__game.surv.menu()}"); g.wait_for_timeout(400); shot(g,TAG+'title'); g.click('#gBug'); shot(g,TAG+'bug_title'); g.click('#bugSave'); g.wait_for_timeout(300); print('nothing saved yet:',g.inner_text('#bugMsg')); ev("()=>__game.surv.closePanel()")
    tour(g,.42); sim(g,1); ev("()=>{__game.surv.menu()}"); g.wait_for_timeout(400); shot(g,TAG+'set'); g.click('#gBug'); print('default',ev("()=>[document.querySelector('.bug .on').textContent,bugSave.checked,bugSend.disabled]"))
    g.click('#bugText'); g.keyboard.type('The horse stands in the air. wasd ijgx'); print('typed',g.input_value('#bugText'),'| still open',ev("()=>__game.surv.panel")); shot(g,TAG+'bug')
    for k in ('works','looks','says','idea'):
        g.click('#k_'+k); g.click('#bugSend'); u=ev("()=>OPENED.at(-1)"); q=parse_qs(urlparse(u).query); print(k,len(u),q['title'],q.get('labels'),'save' if 'Save code' in q['body'][0] else 'no save')
    print(q['body'][0]); g.click('#bugSave'); g.wait_for_timeout(600); g.click('#bugSend'); u=ev("()=>OPENED.at(-1)"); print('with code',len(u),'copied',ev("()=>CLIP.at(-1)?.length"),g.inner_text('#bugMsg')); shot(g,TAG+'bug_sent')
    print('code opens again',ev("async()=>{const m=await import('./src/savecode.js');const c=CLIP.at(-1)||decodeURIComponent(OPENED.at(-1));return !!JSON.parse(await m.unpack(c)).items}"))
    ev("()=>{__game.surv.report.code='RI1.0000000.'+'x'.repeat(30000);bugSend.click()}"); print('a long code',ev("()=>[OPENED.at(-1).length,CLIP.at(-1)?.length,OPENED.at(-1).includes('PASTE'),bugMsg.textContent]"))
    small=ev("()=>[...document.querySelectorAll('.pg.bug button,.pg.bug label,.tiles button')].filter(e=>e.offsetParent).map(e=>[e.id||e.className,e.getBoundingClientRect()]).filter(([,r])=>r.height<38||r.right>innerWidth||r.left<0).map(([i])=>i)"); print('too small or cut off',small)
W=os.environ.get('SIZE','390x664'); TAG=W[:3]+'_'
if __name__=='__main__': run(fn,*map(int,W.split('x')),True,None,2)
