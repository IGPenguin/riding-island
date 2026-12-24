#!/usr/bin/env python3
"""Run before publishing. Writes one version number behind every script in index.html, so that a phone never mixes
yesterday's files with today's (GitHub Pages lets browsers keep each file for ten minutes, one by one)."""
import glob, hashlib, json, os, re
os.chdir(os.path.join(os.path.dirname(__file__), '..'))
files = sorted(glob.glob('src/*.js')); v = hashlib.sha1(b''.join(open(f, 'rb').read() for f in files)).hexdigest()[:8]
m = {'three': './lib/three.module.min.js', **{f'./{f}': f'./{f}?v={v}' for f in files}}
s = open('index.html').read()
s = re.sub(r'<script type="importmap">.*?</script>', '<script type="importmap">' + json.dumps({'imports': m}, separators=(',', ':')) + '</script>', s, flags=re.S)
pre = '<!--pre-->' + ''.join(f'<link rel="preload" as="fetch" crossorigin href="assets/{a}">' for a in ('horse.glb', 'horse-lod.bin', 'rider.glb')) + ''.join(f'<link rel="modulepreload" href="{u}">' for u in m.values()) + '<!--/pre-->'  # everything is asked for at once, not one file after the other
s = re.sub(r'\n?<!--pre-->.*?<!--/pre-->', '', s, flags=re.S); i = s.index('</script>', s.index('<script type="importmap">')) + 9; s = s[:i] + '\n' + pre + s[i:]
s = re.sub(r'src="\./src/main\.js[^"]*"', f'src="./src/main.js?v={v}"', s)
open('index.html', 'w').write(s); print('version', v, len(files), 'files')
