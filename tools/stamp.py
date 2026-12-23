#!/usr/bin/env python3
"""Run before publishing. Writes one version number behind every script in index.html, so that a phone never mixes
yesterday's files with today's (GitHub Pages lets browsers keep each file for ten minutes, one by one)."""
import glob, hashlib, json, os, re
os.chdir(os.path.join(os.path.dirname(__file__), '..'))
files = sorted(glob.glob('src/*.js')); v = hashlib.sha1(b''.join(open(f, 'rb').read() for f in files)).hexdigest()[:8]
m = {'three': './lib/three.module.min.js', **{f'./{f}': f'./{f}?v={v}' for f in files}}
s = open('index.html').read()
s = re.sub(r'<script type="importmap">.*?</script>', '<script type="importmap">' + json.dumps({'imports': m}, separators=(',', ':')) + '</script>', s, flags=re.S)
s = re.sub(r'src="\./src/main\.js[^"]*"', f'src="./src/main.js?v={v}"', s)
open('index.html', 'w').write(s); print('version', v, len(files), 'files')
