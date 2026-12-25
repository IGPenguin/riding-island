"""The horse as one sees it while riding: a third of the triangles, with what is lost far below a dot on a phone. Appended to assets/horse-lod.bin (u16), after what make_lod.py and
sculpt.py wrote there. Run it after sculpt.py: python3 tools/make_mid.py [triangles]"""
import os, struct, subprocess, sys, tempfile
import json, numpy as np
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); G = os.path.join(ROOT, 'assets/horse.glb'); L = os.path.join(ROOT, 'assets/horse-lod.bin'); target = int(sys.argv[1]) if len(sys.argv) > 1 else 17000
b = open(G, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + n]); B = b[28 + n:]; p = next(p for p in J['meshes'][0]['primitives'] if J['materials'][p['material']]['name'] == 'Coat')
def acc(i):
    a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; t = {5126: '<f4', 5125: '<u4', 5123: '<u2'}[a['componentType']]; c = {'SCALAR': 1, 'VEC3': 3}[a['type']]; z = np.dtype(t).itemsize
    return np.ndarray((a['count'], c), t, B, v.get('byteOffset', 0) + a.get('byteOffset', 0), (v.get('byteStride') or c * z, z)).copy()
P = acc(p['attributes']['POSITION']).astype('f4'); I = acc(p['indices']).reshape(-1, 3).astype('u4')
# at the end of the list lies the strip that sews neck and head together, every triangle twice, seen from either side: it stays, and so do its points
k = len(I)
while k > 1 and (I[k - 1][::-1] == I[k - 2]).all(): k -= 2
strip, body = I[k:], I[:k]; lock = np.unique(strip); print(len(body), 'triangles, and a seam of', len(strip))
exe = os.path.join(tempfile.gettempdir(), 'riding-lod'); subprocess.check_call(['g++', '-O2', '-w', '-std=c++17', '-o', exe, os.path.join(ROOT, 'tools/make_lod.cpp')])
r = subprocess.run([exe], input=struct.pack('<III', len(P), len(body), target) + P.tobytes() + body.tobytes() + struct.pack('<I', len(lock)) + lock.astype('<u4').tobytes(), capture_output=True).stdout
mid = np.concatenate([np.frombuffer(r, '<u4').reshape(-1, 3), strip]); o = open(L, 'rb').read(); nc, nh = struct.unpack('<II', o[:8]); open(L, 'wb').write(o[:8 + (nc + nh) * 4] + mid.astype('<u2').tobytes()); print('in between:', len(mid), 'triangles')
