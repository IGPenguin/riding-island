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
def relight(i, mean, amp):
    im = j['images'][i]; v = j['bufferViews'][im['bufferView']]; o = v.get('byteOffset', 0)
    g = cv2.imdecode(np.frombuffer(bytes(bin_[o:o+v['byteLength']]), 'u1'), 0).astype('f4')
    g = (g-g.mean())/(g.std()+1e-3)
    out = np.clip(mean+g*amp, 0, 255).astype('u1')
    return cv2.imencode('.jpg', cv2.merge([out]*3), [cv2.IMWRITE_JPEG_QUALITY, 90])[1].tobytes()
new = {0: relight(0, 238, 7), 2: relight(2, 226, 20)}
# rebuild the binary chunk with the new images
out = bytearray(); img = {j['images'][i]['bufferView']: d for i, d in new.items()}
for i, v in enumerate(j['bufferViews']):
    o = v.get('byteOffset', 0); d = img.get(i) or bytes(bin_[o:o+v['byteLength']])
    while len(out) % 4: out.append(0)
    v['byteOffset'] = len(out); v['byteLength'] = len(d); out += d
while len(out) % 4: out.append(0)
j['buffers'][0]['byteLength'] = len(out)
j['asset'].setdefault('extras', {})['changes'] = 'Coat, mane and tail recoloured white'
for m in j['materials']:
    if m['name'] == 'Hoof': m['pbrMetallicRoughness']['baseColorFactor'] = [.17, .15, .13, 1]
    if m['name'] == 'Coat': m['pbrMetallicRoughness']['roughnessFactor'] = .62
s = json.dumps(j, separators=(',', ':')).encode(); s += b' '*(-len(s) % 4)
open(sys.argv[2], 'wb').write(struct.pack('<4sII', b'glTF', 2, 28+len(s)+len(out)) + struct.pack('<I4s', len(s), b'JSON') + s + struct.pack('<I4s', len(out), b'BIN\0') + out)
