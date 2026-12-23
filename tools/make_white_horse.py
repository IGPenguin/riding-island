"""Recolours the CC BY 4.0 "Bay Horse" by vinish.dev into a white (grey) horse.
usage: python3 make_white_horse.py bay-horse.glb horse.glb   (needs numpy + opencv)"""
import sys, json, struct, numpy as np, cv2
b = open(sys.argv[1], 'rb').read()
n = struct.unpack('<I', b[12:16])[0]
j = json.loads(b[20:20+n]); bin_ = bytearray(b[28+n:])
CT = {5126: ('f4', 1), 5121: ('u1', 255), 5123: ('u2', 65535)}
NC = {'VEC3': 3, 'VEC4': 4}
def view(i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]
    t, k = CT[a['componentType']]; c = NC[a['type']]; sz = np.dtype(t).itemsize
    st = v.get('byteStride', 0) or sz*c
    return np.ndarray((a['count'], c), '<'+t, bin_, v.get('byteOffset', 0)+a.get('byteOffset', 0), (st, sz)), k
def smooth(a, b, x):
    t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
for p in j['meshes'][0]['primitives']:
    if 'COLOR_0' not in p['attributes']: continue
    col, k = view(p['attributes']['COLOR_0']); pos, _ = view(p['attributes']['POSITION'])
    old = col[:, :3].astype('f4')/k; lum = old.mean(1)
    if '--info' in sys.argv: print(p['material'], col.dtype, old.min(0), old.max(0), np.percentile(lum, [5, 25, 50, 75, 95]), pos.min(0), pos.max(0))
    x, y, z = pos.T
    if p['material'] == 0:
        c = np.tile(np.array([.93, .915, .89], 'f4'), (len(pos), 1))
        muzzle = smooth(1.40, 1.56, z) * smooth(1.98, 1.80, y)
        c = c*(1-muzzle[:, None]) + np.array([.23, .19, .185])*muzzle[:, None]
        joint = np.exp(-((y-.56)/.07)**2)*.12 + smooth(.30, .10, y)*.22      # soft grey knees/pasterns
        c *= (1-joint)[:, None]
        c *= (1-.10*smooth(1.05, .85, y)*smooth(.6, .85, y))[:, None]
    else:
        c = np.tile(np.array([.95, .925, .87], 'f4'), (len(pos), 1))
        c *= (.86+.14*smooth(.5, 1.5, y))[:, None]
    col[:, :3] = np.round(c*k) if k > 1 else c
# ---- the head, refitted slice by slice to a warmblood's proportions (widths, depths and eye height taken from an anatomy plate)
Tdir, Udir = np.array([0, -.78, .62]), np.array([0, .62, .78])               # along the head from poll to lips, and out through the forehead
def tu(P): return (P[:, 2]-1.08)*.62-(P[:, 1]-2.12)*.78, (P[:, 2]-1.08)*.78+(P[:, 1]-2.12)*.62
def back(P, t, u): Q = P.copy(); Q[:, 1] = 2.12-.78*t+.62*u; Q[:, 2] = 1.08+.62*t+.78*u; k = 1/(.62**2+.78**2); Q[:, 1] = 2.12+k*(-.78*t+.62*u); Q[:, 2] = 1.08+k*(.62*t+.78*u); return Q
bump = lambda t, u, tc, uc, rt, ru: np.exp(-((t-tc)/rt)**2-((u-uc)/ru)**2)
coat = j['meshes'][0]['primitives'][0]; pos, _ = view(coat['attributes']['POSITION']); P0 = pos.astype('f8').copy(); t0, u0 = tu(P0)
hm = (P0[:, 1] < 2.17) & (P0[:, 2] > 1.0) & (u0 > -.12); TG = np.arange(-.06, .80, .02)
def edge(sel, val, f): 
    o = np.array([f(val[sel & (np.abs(t0-t) < .016)]) if (sel & (np.abs(t0-t) < .016)).sum() > 3 else np.nan for t in TG]); g = ~np.isnan(o); o = np.interp(TG, TG[g], o[g]); return np.convolve(np.pad(o, 1, 'edge'), [.25, .5, .25], 'valid')
W0, U0, D0 = edge(hm, np.abs(P0[:, 0]), np.max), edge(hm, u0, np.max), edge((t0 > .40) & (P0[:, 2] > 1.1), u0, np.min)
if '--info' in sys.argv: [print('%.2f  half %.3f  top %.3f  jaw %.3f' % q) for q in zip(TG, W0, U0, D0)]
WARP = ([-.4, -.06, .02, .18, .33, .48, .62, .80, 1.2], [-.4, -.06, .012, .125, .245, .435, .605, .80, 1.2])        # eyes up towards the ears, longer nose
from numpy import interp
def curve(x, X, Y):                                                       # smooth monotone interpolation
    X, Y = np.array(X, float), np.array(Y, float); d = np.diff(Y)/np.diff(X); m = np.r_[d[0], np.where(d[1:]*d[:-1] > 0, 2*d[1:]*d[:-1]/(d[1:]+d[:-1]+1e-12), 0), d[-1]]; k = np.clip(np.searchsorted(X, x)-1, 0, len(X)-2); h = X[k+1]-X[k]; q = np.clip((x-X[k])/h, 0, 1); return Y[k]*(2*q**3-3*q**2+1)+h*m[k]*(q**3-2*q**2+q)+Y[k+1]*(3*q**2-2*q**3)+h*m[k+1]*(q**3-q**2)
WIDE = ([-.06, .04, .13, .24, .31, .40, .50, .58, .665, .72, .77, .80], [.106, .124, .146, .166, .156, .143, .114, .096, .104, .088, .056, .03])
TOP = ([.20, .26, .40, .55, .66, .72, .77], [.116, .114, .103, .090, .080, .068, .045])
JAW = ([.30, .40, .48, .56, .63, .69, .74, .78], [-.215, -.190, -.160, -.136, -.133, -.130, -.100, -.045])
EYE, NOSE, LIP = (.247, .040), (.725, .030), (.640, -.052); CHEEK = (.225, -.095); CR = .160
def sculpt(P):
    P = P.astype('f8').copy(); y, z = P[:, 1], P[:, 2]; t, u = tu(P); ears = smooth(2.13, 2.20, y); X = P[:, 0].copy(); sx = np.sign(X)
    head = smooth(-.10, .05, t)*smooth(1.00, 1.13, z)*smooth(1.48, 1.60, y)*(1-ears)
    # neck: slimmer where it meets the head, both ways
    nk = np.exp(-(((z-1.02)/.17)**2+((y-1.80)/.36)**2))*(1-head); X *= 1-.36*nk
    un = np.exp(-(((z-1.07)/.15)**2+((y-1.60)/.20)**2))*smooth(.02, -.16, u); P[:, 1] += .070*un; P[:, 2] -= .060*un; t, u = tu(P)
    # width, eye height, depth
    k = curve(curve(t, *WARP), *WIDE)/interp(t, TG, W0); X *= 1+(np.clip(k, .7, 1.75)-1)*head*smooth(-.34, -.16, u); X += ears*sx*smooth(1.0, 1.1, z)*.016
    t1 = t+(curve(t, *WARP)-t)*head; w = smooth(.33, .47, t)*head; T, D = interp(t, TG, U0), interp(t, TG, D0); f = (u-D)/(T-D); u1 = u+((curve(t1, *JAW)+f*(curve(t1, *TOP)-curve(t1, *JAW)))-u)*w; u1 += (1-w)*head*smooth(.05, .10, u)*(curve(np.maximum(t1, .2), *TOP)-T)*smooth(.10, .25, t1)
    t, u = t1, u1; ax = np.abs(X); side = smooth(.012, .06, ax)
    # cheek: a round plate standing proud of the neck, with a groove behind it
    a, b = t-CHEEK[0], u-CHEEK[1]; r = np.hypot(a, b)/CR; lower = smooth(.02, -.05, b); u -= .105*np.exp(-((t-.235)/.095)**2-((u+.165)/.085)**2); t -= .018*np.exp(-((t-.16)/.07)**2-((u+.20)/.08)**2)
    X += sx*side*(.022*smooth(1.02, .72, r)*smooth(.10, .02, b) - .030*np.exp(-((r-1.20)/.16)**2)*smooth(.03, -.05, a+b*.6)*smooth(.10, -.02, b))
    X -= sx*side*.012*bump(t, u, .47, -.055, .075, .035); X += sx*side*.010*bump(t, u, *NOSE, .035, .035)                       # hollow in front of the cheek, flared nostril
    u -= .013*bump(t, u, .690, -.130, .034, .035); u += .010*bump(t, u, .625, -.130, .030, .035)                                  # a chin, and the groove before it
    e0, e1 = t-NOSE[0], u-NOSE[1]; q = np.hypot(e0, e1)+1e-9; g = .019*np.exp(-(q/.036)**2)*np.minimum(1, q/.008)*side*head; t += e0/q*g; u += e1/q*g; X -= sx*side*.022*np.exp(-(q/.020)**2)*head
    Q = back(P, t, u); Q[:, 0] = X; return Q
nor, _ = view(coat['attributes']['NORMAL']); col, ck = view(coat['attributes']['COLOR_0'])
ia = j['accessors'][coat['indices']]; iv = j['bufferViews'][ia['bufferView']]; tri = np.frombuffer(bytes(bin_), {5125: '<u4', 5123: '<u2'}[ia['componentType']], ia['count'], iv.get('byteOffset', 0)+ia.get('byteOffset', 0)).reshape(-1, 3).astype(int)
_, weld = np.unique(np.round(P0, 5), axis=0, return_inverse=True); weld = weld.reshape(-1); W = weld[tri]; nw = weld.max()+1; Q = np.zeros((nw, 3)); Q[weld] = P0
E = np.unique(np.sort(np.concatenate([W[:, [0, 1]], W[:, [1, 2]], W[:, [2, 0]]]), 1), axis=0); E = E[E[:, 0] != E[:, 1]]; deg = np.bincount(E.reshape(-1), minlength=nw)[:, None]
def soften(Q, mask, n):
    for _ in range(n):
        S = np.zeros_like(Q); np.add.at(S, E[:, 0], Q[E[:, 1]]); np.add.at(S, E[:, 1], Q[E[:, 0]]); Q = Q+(S/np.maximum(deg, 1)-Q)*mask[:, None]*.6
    return Q
t, u = tu(Q); lid = np.hypot(t-.332, u-.040); live = smooth(1.0, 1.08, Q[:, 2])*smooth(1.45, 1.55, Q[:, 1])
Q = soften(Q, live*bump(t, u, .335, .105, .085, .040)*smooth(.034, .052, lid), 26)                                          # the ridges over the eyes were lumps
Q = sculpt(Q); t, u = tu(Q); Q = soften(Q, smooth(.90, 1.0, Q[:, 2])*smooth(1.30, 1.42, Q[:, 1])*bump(t, u, .25, -.30, .20, .12)*.9, 14)
Q = Q.astype('f4'); pos[:] = Q[weld]
fn = np.cross(Q[W[:, 1]]-Q[W[:, 0]], Q[W[:, 2]]-Q[W[:, 0]]); NN = np.zeros((nw, 3)); [np.add.at(NN, W[:, c], fn) for c in range(3)]; NN /= np.linalg.norm(NN, axis=1, keepdims=True)+1e-12
near = (smooth(.62, .80, Q[:, 2])*smooth(1.15, 1.30, Q[:, 1]))[weld][:, None]*(P0[:, 1] < 2.12)[:, None]; m = nor*(1-near)+NN[weld]*near; nor[:] = m/(np.linalg.norm(m, axis=1, keepdims=True)+1e-9)
done = {coat['attributes']['POSITION']}
for p in sorted(j['meshes'][0]['primitives'], key=lambda p: j['materials'][p['material']]['name']):                 # Eye before Lash
    if p['attributes']['POSITION'] in done: continue
    done.add(p['attributes']['POSITION']); q, _ = view(p['attributes']['POSITION']); nm = j['materials'][p['material']]['name']
    if nm.startswith(('Eye', 'Lash')):                                    # eyeballs stay round: carried, and a little larger
        for sd in (-1, 1):
            m = q[:, 0]*sd > 0; c = EC[sd] if nm == 'Lash' else (q[m].min(0)+q[m].max(0))/2; EC = {**globals().get('EC', {}), sd: c}; q[m] = sculpt(c[None].astype('f8'))[0]+(q[m]-c)*(1.20, 1.16, 1.16)+np.array([sd*.003, 0, 0])
    else: q[:] = sculpt(q)
# dark skin where a horse has it: around the eye, inside the nostril, along the lips; a soft shadow behind the cheek
t, u = tu(pos); side = smooth(.02, .05, np.abs(pos[:, 0])); on = smooth(1.05, 1.15, pos[:, 2]); r = np.hypot((t-EYE[0])/1.15, u-EYE[1]); d = np.maximum(.88*smooth(.056, .030, r), .94*smooth(.033, .017, np.hypot((t-NOSE[0])*.78+(u-NOSE[1])*.25, u-NOSE[1])))
lip = np.exp(-((u-(LIP[1]+.42*(t-LIP[0])))/.0075)**2)*smooth(.600, .625, t); d = np.maximum(d, .75*lip)*side*on
a, b = t-CHEEK[0], u-CHEEK[1]; rr = np.hypot(a, b)/CR; sh = .34*np.exp(-((rr-1.13)/.10)**2)*smooth(.03, -.06, a+b*.6)*smooth(.06, -.04, b)*smooth(.95, 1.02, pos[:, 2])
c = col[:, :3].astype('f4')/ck; c = c*(1-sh[:, None]); c = c*(1-d[:, None])+np.array([.055, .045, .042])*d[:, None]; col[:, :3] = np.round(c*ck) if ck > 1 else c
# a fuller forelock: more strands fanned over the forehead, appended so the light version's index still fits
hr = next(p for p in j['meshes'][0]['primitives'] if j['materials'][p['material']]['name'] == 'Hair'); A = {}
def raw_(i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; dt = np.dtype({5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4'}[a['componentType']]); c = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
    return np.ndarray((a['count'], c), dt, bin_, v.get('byteOffset', 0)+a.get('byteOffset', 0), (v.get('byteStride', 0) or dt.itemsize*c, dt.itemsize)).copy()
A = {k: raw_(i) for k, i in hr['attributes'].items()}; I = raw_(hr['indices'])[:, 0].astype('u4'); hp = A['POSITION'].astype('f8'); T3 = I.reshape(-1, 3); knot = (hp[:, 1] > 2.13) & (hp[:, 2] > 1.05) & (hp[:, 2] < 1.205) & (np.abs(hp[:, 0]) < .12); hp[knot] = hp[knot]*(.35, 1, 1)-np.array([0, .10, .02]); A['POSITION'] = hp.astype('<f4')          # the cut end of the mane between the ears sinks into the coat
t, u = tu(hp); fore = (u > .055) & (t > -.03) & (np.abs(hp[:, 0]) < .14) & (hp[:, 2] > 1.10) & (hp[:, 1] < 2.155); ft = T3[fore[T3].all(1)]; use = np.unique(ft); ren = np.full(len(hp), -1); ren[use] = np.arange(len(use)); n0 = len(hp); add = {k: [v] for k, v in A.items()}; idx_ = [I]
for q, (sx_, dx, turn, ln, up) in enumerate([(1.35, .000, .10, 1.06, .004), (-1.0, .012, -.05, .94, .006), (1.0, -.034, .16, 1.0, .002), (-1.25, .030, -.14, 1.10, .003), (.55, .006, .03, .86, .009), (-.6, -.010, -.09, 1.14, .007)]):
    P = hp[use].copy(); tt, uu = tu(P); x = P[:, 0]*sx_; k_ = np.clip((tt+.01)/.30, 0, 1.3); x = x+dx*k_+turn*.16*k_*k_; face = curve(np.maximum(tt*ln, .2), *TOP); uu = np.maximum(uu+up, face+.006+up*.6-np.maximum(np.abs(x)-.05, 0)**2*3.2); R_ = back(P, tt*ln-.004, uu); R_[:, 0] = x; nn = A['NORMAL'][use].astype('f4').copy(); nn[:, 0] *= np.sign(sx_)
    for k in A: add[k].append(R_.astype(A[k].dtype) if k == 'POSITION' else nn.astype(A[k].dtype) if k == 'NORMAL' else A[k][use])
    f = ren[ft]+n0+q*len(use); idx_.append((f if sx_ > 0 else f[:, ::-1]).reshape(-1).astype('u4'))
def append(arr):
    global bin_
    while len(bin_) % 4: bin_.append(0)
    j['bufferViews'].append({'buffer': 0, 'byteOffset': len(bin_), 'byteLength': arr.nbytes}); bin_ = bin_+bytearray(arr.tobytes()); return len(j['bufferViews'])-1
del pos, nor, col
for k, i in list(hr['attributes'].items()):
    arr = np.concatenate(add[k]); a = {q: v for q, v in j['accessors'][i].items() if q not in ('byteOffset', 'min', 'max')}
    if arr.itemsize*arr.shape[1] % 4: arr = np.pad(arr, ((0, 0), (0, 4//arr.itemsize-arr.shape[1])))
    a.update(bufferView=append(arr), count=len(arr)); 
    if k == 'POSITION': a.update(min=arr.min(0).tolist(), max=arr.max(0).tolist())
    j['accessors'].append(a); hr['attributes'][k] = len(j['accessors'])-1
ii = np.concatenate(idx_); j['accessors'].append({'bufferView': append(ii[:, None]), 'componentType': 5125, 'count': len(ii), 'type': 'SCALAR'}); hr['indices'] = len(j['accessors'])-1; print('forelock strands added:', 6*len(ft), 'triangles')
def relight(i, mean, amp):
    im = j['images'][i]; v = j['bufferViews'][im['bufferView']]; o = v.get('byteOffset', 0)
    g = cv2.imdecode(np.frombuffer(bytes(bin_[o:o+v['byteLength']]), 'u1'), 0).astype('f4')
    g = (g-g.mean())/(g.std()+1e-3)
    out = np.clip(mean+g*amp, 0, 255).astype('u1')
    return cv2.imencode('.jpg', cv2.merge([out]*3), [cv2.IMWRITE_JPEG_QUALITY, 90])[1].tobytes()
new = {0: relight(0, 238, 7), 2: relight(2, 226, 20)}
# rebuild the binary chunk with the new images
live_ = {a['bufferView'] for a in (j['accessors'][i] for p in j['meshes'][0]['primitives'] for i in [*p['attributes'].values(), p['indices']])}  | {a['bufferView'] for q in j.get('animations', []) for s_ in q['samplers'] for a in (j['accessors'][s_['input']], j['accessors'][s_['output']])} | {j['accessors'][k_['inverseBindMatrices']]['bufferView'] for k_ in j['skins']} | {im['bufferView'] for im in j['images']}
out = bytearray(); img = {j['images'][i]['bufferView']: d for i, d in new.items()}
for i, v in enumerate(j['bufferViews']):
    o = v.get('byteOffset', 0); d = img.get(i) or bytes(bin_[o:o+v['byteLength']]) if i in live_ else b'\0\0\0\0'
    while len(out) % 4: out.append(0)
    v['byteOffset'] = len(out); v['byteLength'] = len(d); out += d
while len(out) % 4: out.append(0)
j['buffers'][0]['byteLength'] = len(out)
j['asset'].setdefault('extras', {})['changes'] = 'Coat, mane and tail recoloured white; head and throat reshaped'
for m in j['materials']:
    if m['name'] == 'Hoof': m['pbrMetallicRoughness']['baseColorFactor'] = [.17, .15, .13, 1]
    if m['name'] == 'Coat': m['pbrMetallicRoughness']['roughnessFactor'] = .62
s = json.dumps(j, separators=(',', ':')).encode(); s += b' '*(-len(s) % 4)
open(sys.argv[2], 'wb').write(struct.pack('<4sII', b'glTF', 2, 28+len(s)+len(out)) + struct.pack('<I4s', len(s), b'JSON') + s + struct.pack('<I4s', len(out), b'BIN\0') + out)
