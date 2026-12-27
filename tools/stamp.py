#!/usr/bin/env python3
"""Run before publishing. Writes one version number behind every script in index.html, so that a phone never mixes
yesterday's files with today's (GitHub Pages lets browsers keep each file for ten minutes, one by one)."""
import datetime, glob, hashlib, html, json, os, re, subprocess, zoneinfo
os.chdir(os.path.join(os.path.dirname(__file__), '..'))
files = sorted(glob.glob('src/*.js')); v = hashlib.sha1(b''.join(open(f, 'rb').read() for f in files)).hexdigest()[:8]
m = {'three': './lib/three.module.min.js', **{f'./{f}': f'./{f}?v={v}' for f in files}}
s = open('index.html').read()
s = re.sub(r'<script type="importmap">.*?</script>', '<script type="importmap">' + json.dumps({'imports': m}, separators=(',', ':')) + '</script>', s, flags=re.S)
pre = '<!--pre-->' + ''.join(f'<link rel="preload" as="fetch" crossorigin href="assets/{a}">' for a in ('horse.glb', 'horse-lod.bin', 'rider.glb', 'rider-skin.glb')) + ''.join(f'<link rel="modulepreload" href="{u}">' for u in m.values()) + '<!--/pre-->'  # everything is asked for at once, not one file after the other
s = re.sub(r'\n?<!--pre-->.*?<!--/pre-->', '', s, flags=re.S); i = s.index('</script>', s.index('<script type="importmap">')) + 9; s = s[:i] + '\n' + pre + s[i:]
s = re.sub(r'src="\./src/main\.js[^"]*"', f'src="./src/main.js?v={v}"', s)

# Read latest release version, author, and short summary from src/changelog.js
ver, author, summary = '', '', ''
if os.path.exists('src/changelog.js'):
    ch = open('src/changelog.js').read()
    hit = re.search(r"\[\s*'([^']+)'\s*,\s*'([^']+)'\s*,\s*'([^']+)'\s*,\s*'([^']+)'", ch)
    if hit: ver, _, author, summary = hit.groups()
author = os.environ.get('AUTHOR') or author
if not author:
    try:
        r = subprocess.run(['gh', 'api', 'user', '--jq', '.login'], capture_output=True, text=True, timeout=3)
        if r.returncode == 0 and r.stdout.strip(): author = r.stdout.strip()
    except Exception: pass
if not author:
    try:
        u = subprocess.check_output(['git', 'remote', 'get-url', 'origin'], text=True, timeout=2).strip()
        hm = re.search(r'github\.com[:/]([^/]+)/', u)
        if hm: author = hm.group(1)
    except Exception: pass
author = author or 'IGPenguin'

now = datetime.datetime.now(zoneinfo.ZoneInfo('Europe/Prague')); when = f'{now.day} {now:%b %Y, %H:%M}'
label = f'{ver} · {when}' if ver else f'Version {when}'
s = re.sub(r'<small id="ver">.*?</small>', f'<small id="ver">{html.escape(label)}<br><span>by {html.escape(author)}</span></small>', s, flags=re.S)
if summary:
    s = re.sub(r'(<button id="chBar"[^>]*><b>[^<]*</b>)<span>.*?</span>', r'\1<span>' + html.escape(summary) + '</span>', s, flags=re.S)
open('index.html', 'w').write(s); print('version', v, label, 'by', author, len(files), 'files')
