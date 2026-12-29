# The picture behind the loading bar: the game photographs its own island at sunset, nobody in it. Needs a server on port 8124.
# python3 tools/splash.py tall|wide [view]   without a view: all of them side by side in tools/test/out/; with one: writes assets/splash-*.webp
import os, sys; ROOT = os.path.abspath(os.path.dirname(__file__) + '/..'); sys.path.insert(0, ROOT + '/tools/test')
from strips import *
KIND = sys.argv[1]; PICK = int(sys.argv[2]) if len(sys.argv) > 2 else -1; TALL = KIND == 'tall'; W, H = (1080, 1920) if TALL else (1920, 1080)
# round the island (radians), steps out to sea, height over the water, time of day, degrees the volcano stands right of the middle
VIEWS = [(6.1, 9, 1.4, .752, 0), (6.1, 16, 2.6, .757, 4), (5.98, 12, 1.8, .752, 0), (5.76, 14, 2.2, .752, -4), (5.62, 10, 1.6, .755, 3), (0.06, 14, 2.2, .757, 2), (5.24, 12, 2.0, .752, 0), (6.1, 7, 1.0, .760, -3)]
def grade(im):
    f = im.astype(np.float32) / 255; f = f + (f * f * (3 - 2 * f) - f) * .45; m = f.mean(2, keepdims=True); return (np.clip(m + (f - m) * 1.16, 0, 1) * 255).astype(np.uint8)
def fn(g):
    setup(g, .752); g.evaluate("async()=>{window.I=await import('./src/island.js')}"); ims = []
    for k, (a, out, up, tod, side) in enumerate(VIEWS):
        if PICK not in (-1, k): continue
        g.evaluate("""([a,o,t])=>{const r=I.shoreR(a)+o,x=Math.cos(a)*r,z=Math.sin(a)*r;G.rider.pos.set(x*.985,0,z*.985);G.weather.tod=t;G.weather.bake();G.camSet(Math.atan2(-x,-z));for(let i=0;i<8;i++)G.step(.05)}""", [a, out, tod])
        g.evaluate("""([a,o,U,s,f,t])=>{const r=I.shoreR(a)+o,x=Math.cos(a)*r,z=Math.sin(a)*r,C=G.camera,q=Math.atan2(-x,-z)+s*Math.PI/180;for(const h of [...G.herd,G.rider])h.root.visible=false;
          C.position.set(x,U,z);C.fov=f;C.updateProjectionMatrix();C.lookAt(x+Math.sin(q),U+Math.tan(t*Math.PI/180),z+Math.cos(q));C.updateMatrixWorld(true)}""", [a, out, up, side, *((50, 1) if TALL else (38, 3))]); ims.append(grade(grab(g)))
    if PICK < 0: sheet('splash_' + KIND, ims, 4, 400 if TALL else 640)
    else: f = f'{ROOT}/assets/splash-{KIND}.webp'; cv2.imwrite(f, ims[0], [cv2.IMWRITE_WEBP_QUALITY, 74]); print(f, os.path.getsize(f) // 1024, 'KB')
run(fn, W, H, False, None, 1)
