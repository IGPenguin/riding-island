#!/usr/bin/env python3
"""Builds assets/rider.glb: a blonde rider in white shirt, fitted breeches and tall boots.

Source: adult avatar "f001" of the Microsoft Rocketbox Avatar Library (MIT), as repackaged by avatar-studio
(github.com/gokerabidine-gif/avatar-studio, models/emma_casual.glb).
Usage: python3 tools/make_rider.py emma_casual.glb assets/rider.glb
"""
import sys, json, struct, io, re
import numpy as np
from PIL import Image
src, dst = sys.argv[1:3]
raw = open(src, 'rb').read(); n = struct.unpack('<I', raw[12:16])[0]; J = json.loads(raw[20:20+n]); BIN = raw[28+n:]
DT = {5126: 'f4', 5123: 'u2', 5121: 'u1', 5125: 'u4', 5122: 'i2', 5120: 'i1'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
def acc(i):
    a = J['accessors'][i]; c = NC[a['type']]; dt = np.dtype(DT[a['componentType']]); out = np.zeros((a['count'], c), dt)
    if 'bufferView' in a:
        v = J['bufferViews'][a['bufferView']]; o = v.get('byteOffset', 0)+a.get('byteOffset', 0); st = v.get('byteStride', c*dt.itemsize)
        out = np.ndarray((a['count'], c), dt, BIN, o, (st, dt.itemsize)).copy()
    if 'sparse' in a:
        s = a['sparse']; iv, vv = J['bufferViews'][s['indices']['bufferView']], J['bufferViews'][s['values']['bufferView']]
        ix = np.frombuffer(BIN, DT[s['indices']['componentType']], s['count'], iv.get('byteOffset', 0)+s['indices'].get('byteOffset', 0))
        out[ix] = np.frombuffer(BIN, dt, s['count']*c, vv.get('byteOffset', 0)+s['values'].get('byteOffset', 0)).reshape(-1, c)
    if a.get('normalized'): out = out.astype('f4')/np.iinfo(dt).max
    return out
S = lambda a, b, x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a), 0, 1))
# ---- skeleton: the face bones fold into the head, two new bones carry the ponytail
sk = J['skins'][0]; joints = sk['joints']; name = [J['nodes'][k]['name'].replace('mixamorig:', '') for k in joints]
ibm = acc(sk['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1); bind = np.linalg.inv(ibm); parent = {c: k for k, nd in enumerate(J['nodes']) for c in nd.get('children', [])}
keep = [i for i, q in enumerate(name) if not q.startswith('Bip01') and 'Eye' not in q]; head = name.index('Head'); new = {o: i for i, o in enumerate(keep)}
remap = np.array([new.get(i, new[head]) for i in range(len(name))]); T1, T2 = len(keep), len(keep)+1
bones = [(name[i], bind[i].copy()) for i in keep]
TAIL = [np.array([0, 1.655, -.158]), np.array([0, 1.530, -.205])]
for q, p in zip(('Tail1', 'Tail2'), TAIL): m = np.eye(4); m[:3, 3] = p; bones.append((q, m))
par = []
for i in keep: p = parent.get(joints[i]); par.append(new[joints.index(p)] if p in joints and joints.index(p) in new else -1)
par += [new[head], T1]; idx = {q: i for i, (q, _) in enumerate(bones)}
def part(mesh):
    nd = next(x for x in J['nodes'] if x['name'] == mesh and 'mesh' in x); p = J['meshes'][nd['mesh']]['primitives'][0]; a = p['attributes']; jn, w = acc(a['JOINTS_0']), acc(a['WEIGHTS_0']).astype('f4')
    names = J['meshes'][nd['mesh']].get('extras', {}).get('targetNames') or []
    return dict(P=acc(a['POSITION']), N=acc(a['NORMAL']), U=acc(a['TEXCOORD_0']).astype('f4'), J=remap[jn].astype('u1'), W=w/w.sum(1, keepdims=True), I=acc(p['indices'])[:, 0].astype('u4'), M={q: acc(p['targets'][names.index(q)]['POSITION']) for q in names}, mat=J['materials'][p['material']])
hd, hair, shirt, skin, leg, shoes = [part(q) for q in ('Body', 'Hair', 'Top_shirt', 'Skin_shirt', 'Trousers', 'Shoes')]
# ---- ponytail weights
for m in (hd, hair):
    P = m['P']; tail = S(-.150, -.172, P[:, 2]); low = S(1.60, 1.47, P[:, 1]); sel = tail > 0
    m['J'][sel] = [new[head], T1, T2, 0]; m['W'][sel] = np.stack([1-tail, tail*(1-low), tail*low, 0*low], 1)[sel]
# ---- breeches: close-fitting legs, tucked into boots, and tucked under the shirt
P = leg['P']; s = np.sign(P[:, 0]); y = P[:, 1]
def axis(y, s): k = np.clip((.499-y)/.399, -1.2, 1.2); up = np.clip((y-.499)/.424, 0, 1); return np.where(y < .499, s*(.104+.014*k), s*(.104-.016*up)), np.where(y < .499, -.032-.031*k, -.032+.032*up)
ax, az = axis(y, s); dx, dz = P[:, 0]-ax, P[:, 2]-az; r = np.hypot(dx, dz)+1e-9
prof = np.interp(y, [.0, .10, .18, .32, .42, .50, .58], [.030, .034, .040, .052, .050, .056, .064]); k = S(.66, .50, y); t = r*(1-k)+(prof*.8+np.minimum(r, .08)*.2)*k; t *= 1-.05*S(.86, .70, y)*(1-k)
P[:, 0] = ax+dx/r*t; P[:, 2] = az+dz/r*t; hem = S(.925, .945, y); P[:, 0] *= 1-.03*hem; P[:, 2] *= 1-.03*hem
# shirt: tucked in. The hem below the waist is dropped, and a waistband with a belt covers the join
def drop(m, keep):
    I = m['I'].reshape(-1, 3); m['I'] = I[keep(m['P'][I])].reshape(-1)
drop(shirt, lambda T: (T[:, :, 1].max(1) > .985) | (np.abs(T[:, :, 0]).min(1) > .23)); P = shirt['P']; low = (P[:, 1] < .965) & (np.abs(P[:, 0]) < .23); P[low, 1] = .965; tuck = S(1.0, .972, P[:, 1])*(np.abs(P[:, 0]) < .23); P[:, 0] *= 1-.07*tuck; P[:, 2] = (P[:, 2]+.012)*(1-.07*tuck)-.012
def outline(ms, y0, y1, seg, c=(0, 0), lim=None):
    """furthest surface point in each direction around c, between two heights"""
    L = []; rng = np.random.default_rng(3)
    for m in ms:
        T = m['P'][m['I'].reshape(-1, 3)]; T = T[(T[:, :, 1].max(1) > y0) & (T[:, :, 1].min(1) < y1)]; w = rng.dirichlet((1, 1, 1), (len(T), 160)); q = np.einsum('tkc,tcd->tkd', w, T).reshape(-1, 3); L.append(q[(q[:, 1] > y0) & (q[:, 1] < y1)])
    q = np.concatenate(L); q = q[np.abs(q[:, 0]-c[0]) < (lim or 9)]; a = np.arctan2(q[:, 2]-c[1], q[:, 0]-c[0]); r = np.hypot(q[:, 2]-c[1], q[:, 0]-c[0]); k = np.floor(a/(2*np.pi)*seg+.5).astype(int) % seg
    out = np.array([np.percentile(r[k == i], 88) if (k == i).any() else np.nan for i in range(seg)]); g = ~np.isnan(out); out = np.interp(np.arange(seg), np.arange(seg)[g], out[g], period=seg)
    return (np.roll(out, 1)+2*out+np.roll(out, -1))/4
def normals(m):
    P, I = m['P'], m['I'].reshape(-1, 3); key = np.unique(np.round(P, 5), axis=0, return_inverse=True)[1].reshape(-1); f = np.cross(P[I[:, 1]]-P[I[:, 0]], P[I[:, 2]]-P[I[:, 0]]); N = np.zeros((key.max()+1, 3))
    for c in range(3): np.add.at(N, key[I[:, c]], f)
    N = N[key]; m['N'] = (N/(np.linalg.norm(N, axis=1, keepdims=True)+1e-12)).astype('f4')
I = leg['I'].reshape(-1, 3); leg['I'] = I[leg['P'][I][:, :, 1].max(1) > .40].reshape(-1); normals(leg)
# ---- tall boots: a lofted shaft over the calf, joined to the shoes
def tube(rings, seg, weights):
    """rings: (y, radius for every direction, centre x, centre z)"""
    P, W, U = [], [], []
    for y, r, cx, cz in rings:
        for q in range(seg+1): a = q/seg*2*np.pi; P.append((cx+np.cos(a)*r[q % seg], y, cz+np.sin(a)*r[q % seg])); W.append(weights(y)[1]); U.append((q/seg*3, y*4))
    I = [];
    for i in range(len(rings)-1):
        for q in range(seg): a, b = i*(seg+1)+q, (i+1)*(seg+1)+q; I += [a, b, a+1, a+1, b, b+1] if rings[0][0] < rings[-1][0] else [a, a+1, b, a+1, b+1, b]
    m = dict(P=np.array(P, 'f4'), U=np.array(U, 'f4'), W=np.array(W, 'f4'), I=np.array(I, 'u4'), M={}); m['J'] = np.tile(np.array(weights(0)[0], 'u1'), (len(P), 1)); normals(m); return m
def shaft(s, seg=26):
    R = [(.424, .050, .054, -.004), (.446, .056, .061, -.004), (.452, .062, .067, -.004), (.446, .0645, .0695, -.004), (.426, .064, .069, -.005), (.36, .0605, .067, -.010), (.29, .056, .063, -.012), (.21, .048, .054, -.007), (.155, .0425, .048, .002), (.115, .0415, .052, .008)]
    A = np.arange(seg)/seg*2*np.pi; el = lambda rx, rz: 1/np.sqrt((np.cos(A)/rx)**2+(np.sin(A)/rz)**2); rings = []
    for y, rx, rz, dz in R: cx, cz = axis(np.array([y]), s); rings.append((y, el(rx, rz)*(1+.02*np.sin(A*3+y*60)*S(.24, .15, y)*S(.08, .12, y)), cx[0], cz[0]+dz))
    cx, cz = rings[-1][2:]; side = 'Left' if s > 0 else 'Right'; rings.append((.085, el(.036, .042), cx, cz+.002)); f = lambda y: float(S(.17, .09, y)); return tube(rings, seg, lambda y: ([idx[side+'Leg'], idx[side+'Foot'], 0, 0], (1-f(y), f(y), 0, 0)))
def foot(s, seg=24):
    """boot foot along the line from heel to toe: (distance from the ankle, half width, height at the top)"""
    R = [(-.0665, .0004, .0300, .0304), (-.066, .010, .020, .040), (-.063, .022, .010, .062), (-.050, .032, .0, .092), (-.025, .037, .0, .112), (.010, .0385, .0, .118), (.040, .040, .0, .106), (.070, .043, .0, .086), (.100, .046, .0, .069), (.130, .046, .0, .058), (.158, .041, .0, .050), (.180, .031, .001, .042), (.193, .018, .005, .033), (.198, .008, .010, .025), (.1985, .0004, .0175, .0178)]
    d = np.array([s*.18, 0, .984]); side_ = np.array([.984, 0, -s*.18]); o = np.array([s*.118, 0, -.063]); P, W, U, I = [], [], [], []
    for t, rx, y0, y1 in R:
        for q in range(seg+1):
            a = q/seg*2*np.pi; c, e = np.cos(a), np.sin(a); x = np.sign(c)*abs(c)**.8*rx; y = (y0+y1)/2+np.sign(e)*abs(e)**(.55 if e < 0 else 1)*(y1-y0)/2; x *= 1.05 if y < y0+.012 else 1; P.append(o+d*t+side_*x+[0, y-.004, 0]); w = float(S(.085, .125, t)); W.append((1-w, w, 0, 0)); U.append((q/seg, t))
    for i in range(len(R)-1):
        for q in range(seg): a, b = i*(seg+1)+q, (i+1)*(seg+1)+q; I += [a, a+1, b, a+1, b+1, b]
    side = 'Left' if s > 0 else 'Right'; m = dict(P=np.array(P, 'f4'), U=np.array(U, 'f4'), W=np.array(W, 'f4'), I=np.array(I, 'u4'), M={}); m['J'] = np.tile(np.array([idx[side+'Foot'], idx[side+'ToeBase'], 0, 0], 'u1'), (len(P), 1)); normals(m); return m
SEG = 40; o = outline([shirt, leg], .935, 1.0, SEG, (0, -.012), .23); hw = lambda y: ([idx['Hips'], idx['Spine'], 0, 0], (1-(t := float(S(.94, 1.03, y))), t, 0, 0))
mid = leg['U'][np.argmin(np.linalg.norm(leg['P']-[.1, .75, .06], axis=1))]; band = tube([(.930, o-.006, 0, -.012), (.940, o+.0015, 0, -.012), (.990, o+.004, 0, -.012), (1.000, o+.003, 0, -.012), (1.002, o-.004, 0, -.012)], SEG, hw); band['U'] = (mid+(band['U']-[0, 3.9])*.02).astype('f4')
belt = tube([(.951, o+.003, 0, -.012), (.952, o+.0065, 0, -.012), (.979, o+.007, 0, -.012), (.980, o+.003, 0, -.012)], SEG, hw)
def join(ms):
    o = {k: np.concatenate([m[k] for m in ms]) for k in 'PNUJW'}; off = np.cumsum([0]+[len(m['P']) for m in ms]); o['I'] = np.concatenate([m['I']+off[i] for i, m in enumerate(ms)]); o['M'] = {}; return o
boots = join([shaft(1), shaft(-1), foot(1), foot(-1), belt]); leg = join([leg, band]) | {'mat': leg['mat']}
hd['M'] = {q: hd['M'][q] for q in ('eyeBlinkLeft', 'eyeBlinkRight', 'mouthSmileLeft', 'mouthSmileRight', 'browInnerUp')}
for m in (hair, shirt, skin, leg): m['M'] = {}
# ---- write
out = bytearray(); V, A, IM, TX, MT, PR = [], [], [], [], [], []
def view(b, target=None):
    while len(out) % 4: out.append(0)
    V.append({'buffer': 0, 'byteOffset': len(out), 'byteLength': len(b), **({'target': target} if target else {})}); out.extend(b); return len(V)-1
def put(a, typ, ct, target=34962, mm=False, norm=False):
    A.append({'bufferView': view(a.tobytes(), target), 'componentType': ct, 'count': len(a), 'type': typ, **({'min': a.min(0).tolist(), 'max': a.max(0).tolist()} if mm else {}), **({'normalized': True} if norm else {})}); return len(A)-1
def tex(ref, size, q):
    t = J['textures'][ref['index']]; im = J['images'][t['extensions']['EXT_texture_webp']['source']]; v = J['bufferViews'][im['bufferView']]; o = v.get('byteOffset', 0); im = Image.open(io.BytesIO(BIN[o:o+v['byteLength']])); im = im.convert('RGBA' if 'A' in im.getbands() else 'RGB').resize((size, size), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6); IM.append({'bufferView': view(b.getvalue()), 'mimeType': 'image/webp'}); TX.append({'sampler': 0, 'extensions': {'EXT_texture_webp': {'source': len(IM)-1}}}); return {'index': len(TX)-1}
def material(name, m, size, color=(1, 1, 1, 1), rough=.8, nsize=512, **k):
    p = m['pbrMetallicRoughness']; d = {'name': name, 'pbrMetallicRoughness': {'baseColorFactor': list(color), 'metallicFactor': 0, 'roughnessFactor': rough}, **k}
    if size: d['pbrMetallicRoughness']['baseColorTexture'] = tex(p['baseColorTexture'], size, 86)
    if nsize and 'normalTexture' in m: d['normalTexture'] = tex(m['normalTexture'], nsize, 84)
    MT.append(d); return len(MT)-1
for nm, m, mt in [('Head', hd, lambda: material('head', hd['mat'], 1024, rough=.56)), ('Hair', hair, lambda: material('hair', hair['mat'], 1024, rough=.55, alphaMode='MASK', alphaCutoff=.4, doubleSided=True)), ('Shirt', shirt, lambda: material('shirt', shirt['mat'], 512, (.96, .94, .90, 1), .88, doubleSided=True)),
                  ('Skin', skin, lambda: material('skin', skin['mat'], 512, rough=.6)), ('Breeches', leg, lambda: material('breeches', leg['mat'], 512, (.60, .44, .27, 1), .9)), ('Boots', boots, lambda: material('boots', shoes['mat'], 0, (.085, .036, .017, 1), .40, 0))]:
    pr = {'attributes': {'POSITION': put(m['P'].astype('f4'), 'VEC3', 5126, mm=True), 'NORMAL': put(m['N'].astype('f4'), 'VEC3', 5126), 'TEXCOORD_0': put(m['U'], 'VEC2', 5126), 'JOINTS_0': put(m['J'], 'VEC4', 5121), 'WEIGHTS_0': put(np.round(m['W']*65535).astype('u2'), 'VEC4', 5123, norm=True)}, 'indices': put(m['I'].astype('u2')[:, None], 'SCALAR', 5123, 34963), 'material': mt()}
    if m['M']: pr['targets'] = [{'POSITION': put(q.astype('f4'), 'VEC3', 5126, mm=True)} for q in m['M'].values()]
    PR.append({'name': nm, 'primitives': [pr], **({'extras': {'targetNames': list(m['M'])}} if m['M'] else {})}); print(nm, len(m['P']), 'verts', len(m['I'])//3, 'tris')
N = []; 
for i, (q, b) in enumerate(bones):
    l = b if par[i] < 0 else np.linalg.inv(bones[par[i]][1])@b; N.append({'name': q, 'matrix': l.T.flatten().round(7).tolist(), **({'children': c} if (c := [k for k, p in enumerate(par) if p == i]) else {})})
B = len(N); N += [{'name': m['name'], 'mesh': i, 'skin': 0} for i, m in enumerate(PR)]
inv = put(np.array([np.linalg.inv(b).T.flatten() for _, b in bones], 'f4'), 'MAT4', 5126, None)
G = {'asset': {'version': '2.0', 'generator': 'tools/make_rider.py', 'copyright': 'Microsoft Rocketbox Avatar Library, MIT License, (c) Microsoft Corporation; clothing altered'}, 'extensionsUsed': ['EXT_texture_webp'], 'scene': 0, 'scenes': [{'nodes': [i for i, p in enumerate(par) if p < 0]+list(range(B, len(N)))}], 'nodes': N, 'meshes': PR, 'skins': [{'joints': list(range(B)), 'inverseBindMatrices': inv}], 'materials': MT, 'textures': TX, 'images': IM, 'samplers': [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 10497, 'wrapT': 10497}], 'accessors': A, 'bufferViews': V, 'buffers': [{'byteLength': 0}]}
while len(out) % 4: out.append(0)
G['buffers'][0]['byteLength'] = len(out); js = json.dumps(G, separators=(',', ':')).encode(); js += b' '*(-len(js) % 4)
open(dst, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28+len(js)+len(out))+struct.pack('<II', len(js), 0x4E4F534A)+js+struct.pack('<II', len(out), 0x004E4942)+out); print('bones', B, 'bytes', 28+len(js)+len(out))
