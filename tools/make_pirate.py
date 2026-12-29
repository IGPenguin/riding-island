#!/usr/bin/env python3
"""Builds assets/pirate.glb: six heads (four men, two women) for the crews that raid the island. Their bodies, arms and clothes are made in the
game out of the rider's own shapes (src/crew.js), so only heads, two pictures and nothing else has to be loaded.

Source: Microsoft Rocketbox avatars (MIT) as repackaged by avatar-studio (github.com/gokerabidine-gif/avatar-studio, models/*.glb).
Usage: python3 -I tools/make_pirate.py FOLDER_WITH_THE_GLBS assets/rider.glb assets/pirate.glb      (needs numpy and opencv-python)
"""
import sys, json, struct
import numpy as np, cv2
src, rider, dst = sys.argv[1:4]
MEN, WOMEN = ['ryan_smart', 'noah_smart', 'andre_casual', 'marcus_formal'], ['aisha_formal', 'sophia_formal']
CELL, COLS, NCELL = 512, 3, 256
DT = {5126: 'f4', 5123: 'u2', 5121: 'u1', 5125: 'u4', 5122: 'i2', 5120: 'i1'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
S = lambda a, b, x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a), 0, 1))

class Glb:
    def __init__(s, path):
        raw = open(path, 'rb').read(); n = struct.unpack('<I', raw[12:16])[0]; s.J = json.loads(raw[20:20+n]); s.B = raw[28+n:]
        sk = s.J['skins'][0]; s.names = [s.J['nodes'][q]['name'].replace('mixamorig:', '') for q in sk['joints']]
        s.bind = np.linalg.inv(s.acc(sk['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1)); s.at = {q: m[:3, 3] for q, m in zip(s.names, s.bind)}
    def acc(s, i):
        a = s.J['accessors'][i]; c = NC[a['type']]; dt = np.dtype(DT[a['componentType']]); out = np.zeros((a['count'], c), dt)
        if 'bufferView' in a:
            v = s.J['bufferViews'][a['bufferView']]; o = v.get('byteOffset', 0)+a.get('byteOffset', 0); out = np.ndarray((a['count'], c), dt, s.B, o, (v.get('byteStride', c*dt.itemsize), dt.itemsize)).copy()
        if 'sparse' in a:
            q = a['sparse']; iv, vv = s.J['bufferViews'][q['indices']['bufferView']], s.J['bufferViews'][q['values']['bufferView']]
            ix = np.frombuffer(s.B, DT[q['indices']['componentType']], q['count'], iv.get('byteOffset', 0)+q['indices'].get('byteOffset', 0))
            out[ix] = np.frombuffer(s.B, dt, q['count']*c, vv.get('byteOffset', 0)+q['values'].get('byteOffset', 0)).reshape(-1, c)
        return out.astype('f4')/np.iinfo(dt).max if a.get('normalized') else out
    def image(s, ref):
        t = s.J['textures'][ref['index']]; k = t.get('extensions', {}).get('EXT_texture_webp', t)['source']; v = s.J['bufferViews'][s.J['images'][k]['bufferView']]; o = v.get('byteOffset', 0)
        return cv2.imdecode(np.frombuffer(s.B[o:o+v['byteLength']], np.uint8), cv2.IMREAD_COLOR).astype('f4')/255

# ---- the face is a small part of its picture. The middle gets more room, the back of the head less
KU, KV = ([0, .24, .76, 1], [0, .135, .865, 1]), ([0, .13, .62, .83, 1], [0, .065, .78, .82, 1])
warp = lambda x, k: np.interp(x, *k)
def repack(im, size):
    c = (np.arange(size)+.5)/size; u, v = np.interp(c, KU[1], KU[0]), np.interp(c, KV[1], KV[0]); h, w = im.shape[:2]
    im = cv2.GaussianBlur(im, (0, 0), max(.01, w/size*.28)); return cv2.remap(im, *np.meshgrid((u*w-.5).astype('f4'), (v*h-.5).astype('f4')), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
def grid(n=1024): c = (np.arange(n)+.5)/n; return np.meshgrid(c, c)
def beard(U, V):
    """where a beard grows, in the picture that all the men share: cheeks, chin, upper lip and down the throat, without the lips"""
    x = np.abs(U-.5); top = np.interp(x, [0, .018, .05, .085, .13, .17, .200], [.392, .388, .398, .432, .418, .372, .285]); low = np.interp(x, [0, .08, .14, .20, .24], [.575, .565, .515, .440, .400])
    m = S(-.006, .014, V-top)*S(-.012, .020, low-V)*S(.232, .205, x); lip = np.hypot(x/.050, (V-.4215)/.0165); m *= S(.86, 1.12, lip); return m*(1-.75*S(.024, .012, x)*S(.449, .443, V)*S(.436, .440, V))
def head(name, man):
    G = Glb(f'{src}/{name}.glb'); J = G.J; nd = next(q for q in J['nodes'] if q['name'] == 'Body' and 'mesh' in q); me = J['meshes'][nd['mesh']]; p = me['primitives'][0]; a = p['attributes']; T = me['extras']['targetNames']
    P, N, U, I = G.acc(a['POSITION']), G.acc(a['NORMAL']), G.acc(a['TEXCOORD_0']).astype('f4'), G.acc(p['indices'])[:, 0].reshape(-1, 3).astype(int); D = lambda **k: sum(w*G.acc(p['targets'][T.index(q)]['POSITION']) for q, w in k.items())
    blink = D(eyeBlinkLeft=1, eyeBlinkRight=1); rage = D(browDownLeft=1, browDownRight=1, noseSneerLeft=.7, noseSneerRight=.7, eyeSquintLeft=.5, eyeSquintRight=.5, mouthFrownLeft=.6, mouthFrownRight=.6, mouthPressLeft=.5, mouthPressRight=.5)
    jn, w = G.acc(a['JOINTS_0']), G.acc(a['WEIGHTS_0']).astype('f4'); near = [q if q in ('Spine2', 'Neck', 'LeftShoulder', 'RightShoulder') else 'Head' for q in G.names]; W = np.zeros((len(P), 5), 'f4')
    for c, q in enumerate(near): W[:, ['Head', 'Neck', 'Spine2', 'LeftShoulder', 'RightShoulder'].index(q)] += (w*(jn == c)).sum(1)
    W /= W.sum(1, keepdims=True)
    k = 1/1.045 if man else 1; P = (P-G.at['Head'])*k+R.at['Head']; blink, rage = blink*k, rage*k
    inside = (U[:, 0] < .205) & (U[:, 1] > .60); I = I[~inside[I].any(1)]; use = np.unique(I); to = np.full(len(P), -1); to[use] = np.arange(len(use)); I = to[I]; P, N, U, blink, rage, W = [q[use] for q in (P, N, U, blink, rage, W)]
    # ---- pictures
    mt = J['materials'][p['material']]; C, Z = G.image(mt['pbrMetallicRoughness']['baseColorTexture']), G.image(mt['normalTexture']); C = cv2.resize(C, (1536, 1536), interpolation=cv2.INTER_AREA); gu, gv = grid(1536); x = np.abs(gu-.5)
    hole = C.sum(2) < .02; C = cv2.inpaint((C*255).astype('u1'), cv2.dilate(hole.astype('u1'), np.ones((3, 3))) & (gv < .8).astype('u1'), 5, cv2.INPAINT_TELEA).astype('f4')/255 if hole.any() else C
    if name == 'sophia_formal' or name == 'aisha_formal': # jewels they do not bring along: a chain round the neck, a stone in each ear
        m = ((gv > .565) & (gv < .82) & (gu > .02) & (gu < .98)).astype('f4'); b = cv2.GaussianBlur(cv2.medianBlur((C*255).astype('u1'), 61).astype('f4')/255, (0, 0), 14); m = cv2.GaussianBlur(m, (0, 0), 10)[..., None]; C = C*(1-m)+b*m
    L = C@np.array([.12, .57, .31], 'f4'); cheek = np.median(L[(np.abs(x-.075) < .02) & (np.abs(gv-.36) < .02)]); oval = np.hypot(x/(.150 if man else .135), (gv-.33)/np.where(gv < .33, .20, .27)); far = S(.90, 1.10, oval); brow = S(.018, .010, np.abs(gv-.252-.10*np.maximum(0, .035-x)))*S(.098, .085, x)*S(.012, .02, x)
    soft = cv2.GaussianBlur(L, (0, 0), 4); dark = S(*{'andre_casual': (.72, .42), 'aisha_formal': (.62, .34)}.get(name, (.80, .52)), soft/cheek); low = S(.60, .50, gv)*np.maximum(S(.42, .37, gv), S(.27, .32, x)); ear = np.exp(-(((x-.245)/.045)**2+((gv-.355)/.06)**2)*1.2); hair = np.clip(np.maximum(dark*far*low*(1-.92*np.clip(ear*1.6, 0, 1)), S(.86, .62, L/cheek)*brow*.8), 0, 1); hair[gv > .62] = 0; hair[(gv > .835) & (gu > .33)] = 0 if man else 1; hair = cv2.GaussianBlur(hair, (0, 0), 2)
    fine = C-cv2.GaussianBlur(C, (0, 0), 7); face = (1-hair)*S(.80, .74, gv); C = np.clip(C+fine*(.75 if man else .30)*face[..., None], 0, 1)  # every pore and crease a little deeper: wind, salt and rum
    q = (np.abs(gv-.555) < .03) & (x < .10); tone = np.median(C[q], axis=0)[::-1]; tone = np.where(tone < .04045, tone/12.92, ((tone+.055)/1.055)**2.4).round(4).tolist()
    e = (U[:, 0] > .206) & (U[:, 0] < .3205) & (U[:, 1] > .874) & (P[:, 0] > 0); E = P[e]; sol = np.linalg.lstsq(np.c_[2*E, np.ones(len(E))], (E**2).sum(1), rcond=None)[0][:3].round(5).tolist() # the middle of an eyeball
    B = beard(gu, gv) if man else np.zeros_like(gu); B[gv > .82] = 0; Z = cv2.resize(Z, (1536, 1536), interpolation=cv2.INTER_AREA); Z = np.dstack([B.astype('f4'), Z[..., 1], Z[..., 2]])
    col = repack(np.dstack([C, 1-.5*hair.astype('f4')]), CELL)  # hair in the fourth channel, never down to 0: what is under 0 gets lost
    nor = repack(Z, NCELL); print(name, tone, sol, len(P), 'verts', len(I), 'tris', 'blink', round(float(np.abs(blink).max()), 4), 'rage', round(float(np.abs(rage).max()), 4))
    return dict(P=P, N=N, U=np.stack([warp(U[:, 0], KU), warp(U[:, 1], KV)], 1), O=U, I=I, W=W, blink=blink, rage=rage, info={'skin': tone, 'eye': sol, 'man': int(man)}), col, nor

R = Glb(rider); heads = [(q, *head(q, q in MEN)) for q in MEN+WOMEN]; ROWS = -(-len(heads)//COLS)
sheet = lambda k, c: np.vstack([np.hstack([heads[r*COLS+q][k] if r*COLS+q < len(heads) else np.zeros((c, c, heads[0][k].shape[2]), 'f4') for q in range(COLS)]) for r in range(ROWS)])
webp = lambda a, q: cv2.imencode('.webp', (np.clip(a, 0, 1)*255+.5).astype('u1'), [cv2.IMWRITE_WEBP_QUALITY, q])[1].tobytes()
colour, bump = webp(sheet(2, CELL), 80), webp(sheet(3, NCELL), 82)

# ---- write
out = bytearray(); V, A, M, ND = [], [], [], []
def view(b, stride=None):
    while len(out) % 4: out.append(0)
    V.append({'buffer': 0, 'byteOffset': len(out), 'byteLength': len(b), **({'byteStride': stride} if stride else {})}); out.extend(b); return len(V)-1
def put(a, typ, ct, norm=False, scale=1):
    dt = np.dtype(DT[ct]); a = np.asarray(a); a = np.round(np.clip(a/scale, -1, 1)*np.iinfo(dt).max).astype(dt) if norm else a.astype(dt); raw = a.reshape(len(a), -1); size = raw.shape[1]*dt.itemsize; step = -(-size//4)*4
    b = raw.tobytes() if typ == 'SCALAR' or step == size else np.pad(raw, ((0, 0), (0, (step-size)//dt.itemsize))).tobytes(); A.append({'bufferView': view(b, None if typ == 'SCALAR' else step), 'componentType': ct, 'count': len(a), 'type': typ, **({'normalized': True} if norm else {}), **({'min': raw.min(0).tolist(), 'max': raw.max(0).tolist()} if ct == 5122 else {})}); return len(A)-1
for i, (name, h, _, _) in enumerate(heads):
    u = (h['U']*.996+.002+[i % COLS, i//COLS])/[COLS, ROWS]
    at = {'POSITION': put(h['P'], 'VEC3', 5122, True, 2), 'NORMAL': put(h['N'], 'VEC3', 5120, True), 'TEXCOORD_0': put(u, 'VEC2', 5123, True), '_FLAT': put(h['O'], 'VEC2', 5123, True), '_BLINK': put(h['blink'], 'VEC3', 5120, True, .02), '_RAGE': put(h['rage'], 'VEC3', 5120, True, .02), '_HOLD': put(h['W'][:, 1:], 'VEC4', 5121, True)}
    M.append({'name': name.split('_')[0], 'primitives': [{'attributes': at, 'indices': put(h['I'].reshape(-1, 1), 'SCALAR', 5123), 'material': 0}], 'extras': h['info']}); ND.append({'name': M[-1]['name'], 'mesh': i})
im = [{'bufferView': view(b), 'mimeType': 'image/webp'} for b in (colour, bump)]
G = {'asset': {'version': '2.0', 'generator': 'tools/make_pirate.py', 'copyright': 'Microsoft Rocketbox Avatar Library, MIT License, (c) Microsoft Corporation; altered'}, 'extensionsUsed': ['EXT_texture_webp', 'KHR_mesh_quantization'], 'scene': 0, 'scenes': [{'nodes': list(range(len(ND)))}], 'nodes': ND, 'meshes': M,
     'materials': [{'name': 'pirate', 'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicFactor': 0, 'roughnessFactor': .62}, 'normalTexture': {'index': 1}}], 'textures': [{'sampler': 0, 'extensions': {'EXT_texture_webp': {'source': i}}} for i in (0, 1)], 'images': im, 'samplers': [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 33071, 'wrapT': 33071}], 'accessors': A, 'bufferViews': V, 'buffers': [{'byteLength': 0}]}
while len(out) % 4: out.append(0)
G['buffers'][0]['byteLength'] = len(out); js = json.dumps(G, separators=(',', ':')).encode(); js += b' '*(-len(js) % 4)
open(dst, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28+len(js)+len(out))+struct.pack('<II', len(js), 0x4E4F534A)+js+struct.pack('<II', len(out), 0x004E4942)+out); print('colour', len(colour), 'bump', len(bump), 'all', 28+len(js)+len(out), 'bytes')
if len(sys.argv) > 4: cv2.imwrite(sys.argv[4], np.vstack([np.dstack([sheet(2, CELL)[..., 3]]*3), sheet(2, CELL)[..., :3], cv2.resize(sheet(3, NCELL), (CELL*COLS, CELL*ROWS))])*255)
