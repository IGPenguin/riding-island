"""Writes assets/horse-lod.bin: header [coatCount, hairCount] then u16/u32 indices. usage: make_lod.py horse.glb out.bin ./lod"""
import sys, json, struct, subprocess, numpy as np
b = open(sys.argv[1], 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20+n]); B = b[28+n:]
def acc(i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = {5126: 'f4', 5125: 'u4', 5123: 'u2'}[a['componentType']]; c = {'SCALAR': 1, 'VEC3': 3}[a['type']]
    z = np.dtype(t).itemsize; return np.ndarray((a['count'], c), '<'+t, B, v.get('byteOffset', 0)+a.get('byteOffset', 0), (v.get('byteStride') or c*z, z)).copy().ravel()
out = []
for k, target in ((0, 7000), (1, 7500)):
    p = j['meshes'][0]['primitives'][k]; P = acc(p['attributes']['POSITION']).astype('f4'); I = acc(p['indices']).astype('u4')
    r = subprocess.run([sys.argv[3]], input=struct.pack('<III', len(P)//3, len(I)//3, target)+P.tobytes()+I.tobytes(), capture_output=True).stdout
    q = np.frombuffer(r, '<u4'); print(len(I)//3, '->', len(q)//3); out.append(q)
open(sys.argv[2], 'wb').write(struct.pack('<II', len(out[0]), len(out[1]))+out[0].tobytes()+out[1].tobytes())
