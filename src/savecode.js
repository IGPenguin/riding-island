// A whole saved game as one line of text: compressed, web-safe, with a checksum so a half-copied code is refused.
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const raw = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const sum = u => { let h = 2166136261; for (const b of u) h = Math.imul(h ^ b, 16777619) >>> 0; return h.toString(36).padStart(7, '0'); };
const pipe = async (u, S) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(S)).arrayBuffer());
export async function pack(json) { let u = new TextEncoder().encode(json), k = 'RI0'; try { u = await pipe(u, new CompressionStream('deflate')); k = 'RI1'; } catch { } return `${k}.${sum(u)}.${b64(u)}`; }
export async function unpack(text) {
  const m = /(RI[01])\.([0-9a-z]{7})\.([\w-]+)/.exec(decodeURIComponent(text).replace(/\s+/g, '')); if (!m) throw new Error('no code'); let u = raw(m[3]); if (sum(u) !== m[2]) throw new Error('damaged'); if (m[1] === 'RI1') u = await pipe(u, new DecompressionStream('deflate'));
  const s = new TextDecoder().decode(u), d = JSON.parse(s); if (!d || typeof d !== 'object' || !d.items || !Array.isArray(d.builds)) throw new Error('not a save'); return s;
}
