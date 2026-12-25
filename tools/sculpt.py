#!/usr/bin/env python3
"""Reshapes the horse. Takes the model as it was bought (from git) and writes assets/horse.glb: withers, an even crest, rounder ribs, no sharp hips, calmer fetlocks, wider hooves.
Also closes the slit in the throat and re-hangs the neck and the cheek on their bones, so the head bends at the poll and not half way down the neck.
Bones and the order of the points stay, so everything built on top (tack, mane, lighter version) keeps working.   python3 tools/sculpt.py [out.npz]"""
import json, struct, subprocess, sys, os
import numpy as np
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); SRC = '3e0e6cf'
raw = bytearray(subprocess.check_output(['git', 'show', f'{SRC}:assets/horse.glb'], cwd=ROOT)); n = struct.unpack('<I', raw[12:16])[0]; J = json.loads(raw[20:20 + n]); OFF = 20 + n + 8
def view(i):
    a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; t, s = {5126: ('f4', 4), 5123: ('u2', 2), 5121: ('u1', 1), 5125: ('u4', 4)}[a['componentType']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
    return np.ndarray((a['count'], k), '<' + t, raw, OFF + v.get('byteOffset', 0) + a.get('byteOffset', 0), (v.get('byteStride') or s * k, s))
prims = J['meshes'][0]['primitives']; name = lambda p: J['materials'][p['material']]['name']; parts = {name(p): p for p in prims}; coat = parts['Coat']
Pv = view(coat['attributes']['POSITION']); P = Pv.astype('f8').copy(); I = view(coat['indices']).reshape(-1, 3).astype(int); W = np.unique(np.round(P, 5), axis=0, return_inverse=True)[1].reshape(-1); M = W.max() + 1
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); G = lambda x, m, s: np.exp(-((x - m) / s) ** 2)
# welded points and who is next to whom
E = np.concatenate([W[I[:, [0, 1]]], W[I[:, [1, 2]]], W[I[:, [2, 0]]]]); E = E[E[:, 0] != E[:, 1]]; E = np.unique(np.concatenate([E, E[:, ::-1]]), axis=0); DEG = np.bincount(E[:, 0], minlength=M)
q = np.zeros((M, 3)); q[W] = P
Ee = np.sort(np.concatenate([W[I[:, [0, 1]]], W[I[:, [1, 2]]], W[I[:, [2, 0]]]]), axis=1); ue, ce = np.unique(Ee, axis=0, return_counts=True); PIN = np.ones(M); PIN[np.unique(ue[(ce == 1) & (ue[:, 0] != ue[:, 1])])] = 0  # the edges of a slit in the throat: left alone, or it gapes
for _ in range(2): r = PIN.copy(); np.minimum.at(r, E[:, 0], PIN[E[:, 1]] + .5); PIN = np.minimum(1, r)
def smooth(mask, it, lam=.5, keep=0.):
    """rubs the clay smooth where mask is 1; keep: how much of the lost volume comes back"""
    global q
    m = (np.clip(mask, 0, 1) * PIN)[:, None] * lam
    for _ in range(it):
        for k in ([1, -keep] if keep else [1]): s = np.zeros((M, 3)); np.add.at(s, E[:, 0], q[E[:, 1]]); q = q + (s / DEG[:, None] - q) * m * k
def ball(x, y, z, r): return ss(r, r * .45, np.sqrt((np.abs(q[:, 0]) - x) ** 2 + (q[:, 1] - y) ** 2 + (q[:, 2] - z) ** 2))
X = lambda: np.abs(q[:, 0]); Y = lambda: q[:, 1]; Z = lambda: q[:, 2]
# ---- the bones that stick out, and creases ----
smooth(ball(.24, 1.45, -.32, .24), 60, .5, .30); smooth(ball(.10, 1.80, .96, .13), 40, .5, .2); smooth(ball(.0, 1.95, .62, .34) * (X() < .09), 50, .5, .3); smooth(ball(.22, 1.25, .12, .26), 26, .5, .4); smooth(ball(.16, 1.2, .72, .22), 26, .5, .4); smooth(ball(.0, 1.38, .82, .30) * ss(.60, .72, Z()), 60, .5, .3); smooth(ball(.10, .735, -.845, .075), 9, .5, .3); smooth(ball(.0, 1.60, -.45, .40) * ss(1.45, 1.55, Y()), 16, .5, .4)
# ---- the line of the top: poll, crest, a small dip, withers, back, croup, tail ----
top_z = np.arange(-.92, 1.13, .02); cur = np.array([q[(np.abs(Z() - z) < .022) & (X() < .035) & (Y() > 1.3), 1].max() if ((np.abs(Z() - z) < .022) & (X() < .035) & (Y() > 1.3)).any() else np.nan for z in top_z]); ok = ~np.isnan(cur); cur = np.interp(top_z, top_z[ok], cur[ok])
K = np.array([[-.92, None], [-.80, None], [-.62, 1.640], [-.48, 1.652], [-.34, 1.634], [-.16, 1.607], [.0, 1.612], [.12, 1.650], [.22, 1.688], [.31, 1.697], [.40, 1.722], [.52, 1.806], [.66, 1.925], [.80, 2.030], [.94, 2.105], [1.05, None], [1.13, None]], dtype=object)
ky = np.array([np.interp(z, top_z, cur) if y is None else y for z, y in K], float); kz = K[:, 0].astype(float)
def pchip(x, xs, ys):
    h = np.diff(xs); d = np.diff(ys) / h; m = np.zeros(len(xs)); m[0], m[-1] = d[0], d[-1]
    for i in range(1, len(xs) - 1): m[i] = 0 if d[i - 1] * d[i] <= 0 else (3 * (h[i - 1] + h[i])) / ((2 * h[i] + h[i - 1]) / d[i - 1] + (h[i] + 2 * h[i - 1]) / d[i])
    i = np.clip(np.searchsorted(xs, x) - 1, 0, len(h) - 1); t = (x - xs[i]) / h[i]; return ys[i] * (2 * t ** 3 - 3 * t ** 2 + 1) + h[i] * m[i] * (t ** 3 - 2 * t ** 2 + t) + ys[i + 1] * (-2 * t ** 3 + 3 * t ** 2) + h[i] * m[i + 1] * (t ** 3 - t ** 2)
tgt = pchip(top_z, kz, ky); tgt = np.convolve(np.pad(tgt, 3, 'edge'), [1 / 16, 2 / 16, 3 / 16, 4 / 16, 3 / 16, 2 / 16, 1 / 16], 'valid')
d = np.interp(Z(), top_z, cur) - Y(); f = ss(.30, .0, d) * ss(-.93, -.80, Z()) * ss(1.13, 1.0, Z()) * (Y() > 1.25); wit = G(Z(), .24, .17); f *= 1 - wit * ss(.03, .16, X()) * .75; q[:, 1] += np.interp(Z(), top_z, tgt - cur) * f
q[:, 0] *= 1 - .16 * wit * ss(.16, .03, np.interp(Z(), top_z, tgt) - Y())  # the withers are a ridge
# ---- the trunk: ribs well sprung, flat boxes off the hips and thighs, the breast a little less in front ----
sg = np.sign(q[:, 0]); body = ss(.02, .12, X()); q[:, 0] += sg * body * (.036 * G(Z(), -.06, .23) * G(Y(), 1.24, .20) - .020 * G(Z(), -.40, .17) * G(Y(), 1.16, .17) - .010 * G(Z(), -.36, .14) * G(Y(), 1.44, .10)); q[:, 1] -= .022 * G(Z(), .02, .30) * ss(1.10, .95, Y()) * (Y() > .84) * (X() < .20) * ss(.60, .30, np.abs(Z()))
q[:, 2] -= .030 * G(Y(), 1.17, .16) * ss(.60, .80, Z()) * ss(.30, .10, X())
# ---- legs: fetlocks that aren't balls, a pastern with some body, hocks and knees as they were ----
def limb(sel, prof):
    for s in (-1, 1):
        m = sel & (np.sign(q[:, 0]) == s); idx = np.where(m)[0]; y = q[idx, 1]; b = np.arange(0, .56, .015); c = np.array([q[idx][np.abs(y - k) < .016][:, [0, 2]].mean(0) if (np.abs(y - k) < .016).any() else [np.nan] * 2 for k in b]); g = ~np.isnan(c[:, 0]); cx, cz = np.interp(y, b[g], c[g, 0]), np.interp(y, b[g], c[g, 1]); k = np.interp(y, *zip(*prof)); q[idx, 0] = cx + (q[idx, 0] - cx) * k; q[idx, 2] = cz + (q[idx, 2] - cz) * (1 + (k - 1) * .8)
prof = [(0, 1.10), (.05, 1.08), (.09, 1.05), (.12, 1.08), (.155, 1.10), (.195, .97), (.235, .885), (.285, .93), (.34, 1.0), (.56, 1.0)]
limb((Y() < .55) & (Z() > 0), prof); limb((Y() < .55) & (Z() <= 0), prof); smooth(ss(.33, .26, Y()) * ss(.09, .13, Y()), 5, .5, .5)
smooth(ball(.0, 1.545, 1.60, .085) * ss(.055, .035, X()), 10, .5, .5); smooth(ball(.0, 1.50, 1.50, .09), 6, .5, .5)  # the tip of the nose and the chin
smooth(np.ones(M) * (Y() > 1.0) * ss(1.12, 1.0, Z()) * .5, 2, .5, .8)
# ---- the hooves follow ----
def hoof(p):
    V = view(p['attributes']['POSITION']); a = V.astype('f8').copy()
    for sx in (-1, 1):
        for front in (True, False):
            m = (np.sign(a[:, 0]) == sx) & ((a[:, 2] > 0) == front); cc = HC[(sx, front)]; k = np.interp(a[m, 1], [0, .05, .09, .12], [1.10, 1.08, 1.05, 1.08]); a[m, 0] = cc[0] + (a[m, 0] - cc[0]) * k; a[m, 2] = cc[1] + (a[m, 2] - cc[1]) * (1 + (k - 1) * .8)
    return V, a
HC = {}; h0 = np.concatenate([view(parts[k]['attributes']['POSITION']) for k in ('Hoof', 'Hoof_Light') if k in parts])
for sx in (-1, 1):
    for front in (True, False): m = (np.sign(h0[:, 0]) == sx) & ((h0[:, 2] > 0) == front); HC[(sx, front)] = h0[m][:, [0, 2]].mean(0)
# ---- the slit behind the cheeks: both rims onto one line ----
from scipy.spatial import cKDTree
import scipy.sparse as sp
bnd = ue[(ce == 1) & (ue[:, 0] != ue[:, 1])]; q0 = np.zeros((M, 3)); q0[W] = P; nb = {}
for a, b in bnd: nb.setdefault(a, []).append(b); nb.setdefault(b, []).append(a)
def loop(s):
    out = [s]; prev = None
    while True:
        nx = [k for k in nb[out[-1]] if k != prev]; prev = out[-1]
        if not nx or nx[0] == s or len(out) > 2000: return np.array(out)
        out.append(nx[0])
loops = []; seen = set()
for s in nb:
    if s not in seen: l = loop(s); seen |= set(l); loops.append(l)
rims = sorted([l for l in loops if np.ptp(q0[l][:, 1]) > .3], key=len); coarse, fine = rims[0], rims[-1]
def onto(p, poly):
    a, b = poly, np.roll(poly, -1, 0); ab = b - a; best = np.zeros_like(p)
    for i, x in enumerate(p): t = np.clip(((x - a) * ab).sum(1) / np.maximum(1e-12, (ab * ab).sum(1)), 0, 1); c = a + ab * t[:, None]; best[i] = c[np.argmin(((c - x) ** 2).sum(1))]
    return best
line = q[coarse].copy()
for _ in range(6): line += (np.roll(line, 1, 0) + np.roll(line, -1, 0) - 2 * line) * .25
line = (line + onto(line, q[fine])) / 2; mv = np.zeros((M, 3)); mv[coarse] = line - q[coarse]; mv[fine] = onto(q[fine], line) - q[fine]; rim = np.concatenate([coarse, fine]); t = cKDTree(q0[rim]); dd, ii = t.query(q0, k=6); g = np.exp(-(dd / .010) ** 2) + 1e-9; soft = (mv[rim][ii] * g[..., None]).sum(1) / g.sum(1)[:, None] * ss(.045, .0, dd[:, 0])[:, None]; soft[rim] = mv[rim]; q += soft; print('slit closed, at most', round(np.linalg.norm(mv, axis=1).max() * 1000, 1), 'mm')
# then the whole joint is rubbed smooth, both sides as one skin, and the rims are put back onto one line
ex = [(a, coarse[k]) for a, l in zip(fine, cKDTree(q[coarse]).query(q[fine], k=2)[1]) for k in l]; E2 = np.concatenate([E, ex, np.array(ex)[:, ::-1]]); D2 = np.bincount(E2[:, 0], minlength=M); mm = ss(.055, .010, dd[:, 0])[:, None]
for it in range(30):
    for k in (.6, -.50 if it > 8 else 0): s = np.zeros((M, 3)); np.add.at(s, E2[:, 0], q[E2[:, 1]]); q += (s / D2[:, None] - q) * mm * k
    q[fine] = onto(q[fine], q[coarse])
q[fine[cKDTree(q[fine]).query(q[coarse])[1]]] = q[coarse]  # every corner of the coarse rim has a point of the fine one on it: no pinholes
# the skin right beside the closed slit, rubbed even across it
near = np.where(ss(.035, .008, dd[:, 0]) > 0)[0]
def across(v, sig, pos=None):
    T = cKDTree(q); o = v.copy()
    for i in near: k = T.query_ball_point(q[i], sig * 2.6); w = np.exp(-((q[k] - q[i]) ** 2).sum(1) / (2 * sig * sig)); m = (v[k] * w[:, None]).sum(0) / w.sum(); f = ss(.035, .008, dd[i, 0]); o[i] = v[i] * (1 - f) + m * f
    return o
# ---- which bone carries what: neck and head ----
skin = J['skins'][0]; bones = [J['nodes'][i]['name'] for i in skin['joints']]; Jv, Wv = view(coat['attributes']['JOINTS_0']), view(coat['attributes']['WEIGHTS_0']); w0 = np.zeros((len(P), len(bones))); [np.add.at(w0, (np.arange(len(P)), Jv[:, k].astype(int)), Wv[:, k] / 65535) for k in range(4)]
B = np.zeros((M, len(bones))); np.add.at(B, W, w0); B /= np.bincount(W, minlength=M)[:, None]; bx = [bones.index(k) for k in ('Chest', 'Neck1', 'Neck2', 'Neck3', 'Head', 'Jaw')]; y, z = q[:, 1], q[:, 2]
r = ss(1.09, 1.20, z) * (y >= 1.4)
for k in bx[1:4]: m = B[:, k] * r; B[:, k] -= m; B[:, bx[4]] += m
def ahead(a, b): d = np.subtract(b, a) / np.hypot(*np.subtract(b, a)); return (y - a[1]) * d[0] - (z - a[0]) * d[1]  # how far in front of a line (z, y) from the crest down to the throat
s1, s2, s3 = -ahead((.505, 1.80), (.735, 1.16)), -ahead((.60, 1.90), (.90, 1.45)), -ahead((.82, 2.06), (1.0, 1.66)); s1, s2, s3 = [(-v if v[np.argmax(z)] < 0 else v) for v in (s1, s2, s3)]
ta, tb = ahead((1.10, 2.16), (1.03, 1.98)), ahead((1.03, 1.98), (.955, 1.78)); ta, tb = [(-v if v[np.argmax(z)] < 0 else v) for v in (ta, tb)]; k = ss(1.90, 2.06, y); sh = ta * k + tb * (1 - k); k = ss(1.90, 2.10, y); low = np.interp(z, [.9, 1.0, 1.05, 1.10, 1.2], [1.775, 1.765, 1.71, 1.60, 1.40])
uH = ss(-.075 - .115 * k, .030 + .045 * k, sh) * ss(low - .075, low + .015, y); u1, u2, u3 = ss(-.235, .165, s1), ss(-.13, .13, s2), ss(-.12, .12, s3)
new = np.stack([1 - u1, u1 * (1 - u2), u1 * u2 * (1 - u3), u1 * u2 * u3], 1) * (1 - uH)[:, None]; new = np.concatenate([new, uH[:, None]], 1); r = (ss(-.16, .06, s2) * (z > .30))[:, None]; tot = np.maximum(0, B[:, bx].sum(1) - B[:, bx[5]])[:, None]; B[:, bx[:5]] = B[:, bx[:5]] * (1 - r) + new * tot * r
A = sp.coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), (M, M)).tocsr(); A.data[:] = 1; A = sp.diags(1 / np.maximum(1, np.asarray(A.sum(1)).ravel())) @ A; m = (ss(.10, .30, z) * (y > 1.05) * (1 - ss(1.10, 1.16, z)))[:, None] * .7
for _ in range(14): B += (A @ B - B) * m
B = across(B, .016)
# both rims carry the same weights, on the same three bones, or the joint gapes as the neck bends. The skin next to it follows
three = [bones.index(k) for k in ('Neck2', 'Neck3', 'Head')]; keep = np.zeros(len(bones)); keep[three] = 1; f = ss(.030, .0, dd[:, 0])[:, None]; B3 = B * keep; B3 /= np.maximum(1e-6, B3.sum(1, keepdims=True)); B = B * (1 - f) + B3 * f; B[coarse] = B3[coarse]
def between(p, poly, val):
    a, b = poly, np.roll(poly, -1, 0); ab = b - a; va, vb = val, np.roll(val, -1, 0); o = np.zeros((len(p), val.shape[1]))
    for i, x in enumerate(p): t = np.clip(((x - a) * ab).sum(1) / np.maximum(1e-12, (ab * ab).sum(1)), 0, 1); c = a + ab * t[:, None]; k = np.argmin(((c - x) ** 2).sum(1)); o[i] = va[k] * (1 - t[k]) + vb[k] * t[k]
    return o
B[fine] = between(q[fine], q[coarse], B[coarse]); top4 = np.argsort(-B, 1)[:, :4]; v4 = np.take_along_axis(B, top4, 1); print('weight lost to four bones a point: at most', round((1 - v4.sum(1) / B.sum(1)).max(), 3)); v4 /= v4.sum(1, keepdims=True); u16 = np.round(v4 * 65535).astype(int); u16[:, 0] += 65535 - u16.sum(1); chg = np.abs(B[W] - w0).max(1) > .002; Jv[chg] = top4[W][chg]; Wv[chg] = u16[W][chg]
def normals(pos, idx):
    w = np.unique(np.round(pos, 5), axis=0, return_inverse=True)[1].reshape(-1); fn = np.cross(pos[idx[:, 1]] - pos[idx[:, 0]], pos[idx[:, 2]] - pos[idx[:, 0]]); s = np.zeros((w.max() + 1, 3)); [np.add.at(s, w[idx[:, k]], fn) for k in range(3)]; s = s[w]; return s / (np.linalg.norm(s, axis=1, keepdims=True) + 1e-12)
new = q[W]; Nv = view(coat['attributes']['NORMAL']); old = Nv.astype('f8').copy(); moved = np.linalg.norm(new - P, axis=1); k = ss(.0002, .003, moved)[:, None]; dn = normals(new, I) - normals(P, I); nn = old + dn; nn /= np.linalg.norm(nn, axis=1, keepdims=True); nq = np.zeros((M, 3)); np.add.at(nq, W, nn); nq /= np.linalg.norm(nq, axis=1, keepdims=True) + 1e-9; f = ss(.030, .006, dd[:, 0])[W][:, None]; nn = nn * (1 - f) + across(nq, .010)[W] * f; nn /= np.linalg.norm(nn, axis=1, keepdims=True)
Pv[:] = new; Nv[:] = nn; J['accessors'][coat['attributes']['POSITION']].update(min=new.min(0).tolist(), max=new.max(0).tolist())
for key in ('Hoof', 'Hoof_Light', 'Sole', 'Shoe'):
    if key in parts: V, a = hoof(parts[key]); V[:] = a; J['accessors'][parts[key]['attributes']['POSITION']].update(min=a.min(0).tolist(), max=a.max(0).tolist())
# ---- a strip of thin triangles sews the two rims together, in the full model and in the light one: whatever the neck does, no daylight ----
def along(p):
    poly = q[coarse]; a, b = poly, np.roll(poly, -1, 0); ab = b - a; o = np.zeros(len(p))
    for i, x in enumerate(p): t = np.clip(((x - a) * ab).sum(1) / np.maximum(1e-12, (ab * ab).sum(1)), 0, 1); k = np.argmin((((a + ab * t[:, None]) - x) ** 2).sum(1)); o[i] = k + t[k]
    return o
vid = np.zeros(M, int); vid[W[::-1]] = np.arange(len(W))[::-1]; sC = dict(zip(coarse, np.arange(len(coarse)))); sF = dict(zip(fine, along(q[fine])))
def sew(idx):
    """idx: triangles. Finds what is left of both rims and joins them, seen from either side"""
    w = W[idx]; e = np.sort(np.concatenate([w[:, [0, 1]], w[:, [1, 2]], w[:, [2, 0]]]), axis=1); u, c = np.unique(e, axis=0, return_counts=True); on = set(u[c == 1].ravel()); A, B_ = [sorted((s[v], v) for v in on if v in s) for s in (sC, sF)]; n = len(coarse); i = k = 0; out = []
    A = A + [(A[0][0] + n, A[0][1])]; B_ = B_ + [(B_[0][0] + n, B_[0][1])]
    while i < len(A) - 1 or k < len(B_) - 1:
        if k == len(B_) - 1 or (i < len(A) - 1 and A[i + 1][0] <= B_[k + 1][0]): t = (A[i][1], A[i + 1][1], B_[k][1]); i += 1
        else: t = (A[i][1], B_[k + 1][1], B_[k][1]); k += 1
        out += [t, t[::-1]]
    out = vid[np.array(out)]; print('sewn with', len(out), 'triangles;', len(A) - 1, len(B_) - 1, 'points on the rims'); return np.concatenate([idx, out])
exe = os.path.join(__import__("tempfile").gettempdir(), "riding-lod"); subprocess.check_call(['g++', '-O2', '-w', '-o', exe, os.path.join(ROOT, 'tools/make_lod.cpp')]); r = subprocess.run([exe], input=struct.pack('<III', len(new), len(I), 7000) + new.astype('<f4').tobytes() + I.astype('<u4').tobytes(), capture_output=True).stdout
light = sew(np.frombuffer(r, '<u4').reshape(-1, 3).astype(int)); full = sew(I); LP = os.path.join(ROOT, 'assets/horse-lod.bin'); lb = open(LP, 'rb').read(); nc, nh = struct.unpack('<II', lb[:8]); hair = lb[8 + nc * 4:8 + (nc + nh) * 4]; open(LP, 'wb').write(struct.pack('<II', light.size, nh) + light.astype('<u4').tobytes() + hair); print('light version', len(light), 'triangles')
ca = J['accessors'][coat['indices']]; bv = J['bufferViews'][ca['bufferView']]; o0 = bv.get('byteOffset', 0) + ca.get('byteOffset', 0); o1 = o0 + ca['count'] * 2; more = full.astype('<u2').tobytes(); more += b'\0' * ((o1 - o0 - len(more)) % 4); grow = len(more) - (o1 - o0); data = raw[OFF:OFF + J['buffers'][0]['byteLength']]; data = data[:o0] + more + data[o1:]  # the longer list goes where the old one was; everything behind it moves up
for a in J['accessors']:
    if a.get('bufferView') == ca['bufferView'] and a.get('byteOffset', 0) > ca.get('byteOffset', 0): a['byteOffset'] += grow
for v in J['bufferViews']:
    if v is not bv and v.get('byteOffset', 0) > bv.get('byteOffset', 0): v['byteOffset'] += grow
bv['byteLength'] += grow; ca['count'] = full.size; J['buffers'][0]['byteLength'] = len(data); data += b'\0' * (-len(data) % 4)
js = json.dumps(J, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); out = b'glTF' + struct.pack('<II', 2, 12 + 8 + len(js) + 8 + len(data)) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(data)) + b'BIN\0' + data; open(os.path.join(ROOT, 'assets/horse.glb'), 'wb').write(out)
print('moved', int((moved > .001).sum()), 'of', len(P), 'points, at most', round(moved.max() * 100, 1), 'cm;', len(out), 'bytes')
if len(sys.argv) > 1: np.savez(sys.argv[1], P=q[W].astype('f4'), I=I, w=B[W].astype('f4'))
