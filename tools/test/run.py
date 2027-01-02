#!/usr/bin/env python3
"""Runs the tests that a change needs, side by side.
run.py                looks at what git says has changed and picks the suites, smoke is always there
run.py clothes hair   these suites and smoke; the name of a script picks its lines
run.py release        everything, before a big release
run.py --list         the suites, what is in them and which files lead to them
With nobody watching (no terminal) it only prints what went wrong, and the last line.
Without names it leaves out what has passed since the files behind it were last touched; --all runs it again all the same.
Most tests share a running game (chain.py). One that fails there gets a game of its own, and only that counts."""
import fnmatch, glob, importlib.util, json, os, re, shlex, signal, socket, subprocess, sys, threading, time
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); OUT = os.environ.get('OUT', HERE + '/out')
HUNG = 45; LIMIT = 200; LAST = OUT + '/last.json'
def equipped():
    """any python3 will do to start this: without the packages it goes on with the one in .venv"""
    lack = [m for m in ('playwright', 'cv2', 'numpy') if not importlib.util.find_spec(m)]; py = ROOT + '/.venv/bin/python'
    if not lack: return
    if os.path.exists(py) and not os.environ.get('VENV_TRIED'): os.execve(py, [py, *sys.argv], {**os.environ, 'VENV_TRIED': '1'})
    sys.exit(f"nothing was tested, {', '.join(lack)} missing: python3 -m venv .venv && .venv/bin/pip install playwright opencv-python numpy")


def browsers():
    """as many as this machine carries: five on ten cores, three on an M1 Air, two with little memory. BROWSERS=n decides otherwise"""
    try: gb = os.sysconf('SC_PAGE_SIZE') * os.sysconf('SC_PHYS_PAGES') / 2 ** 30
    except (ValueError, OSError): gb = 8
    n = os.cpu_count() or 4; return int(os.environ.get('BROWSERS') or max(1, min(5, n // 2 - (n < 10), 2 if gb < 12 else 5)))


BROWSERS = browsers()
# these start the page themselves, or measure it: never in a shared game (nor any script with a reload or a save of its own)
ALONE = {'real_loop', 'perf', 'frames', 'seen', 'webapp', 'title', 'monkey'}
# To add a test: put its line into one suite: settings, script, arguments. Pictures and helpers go into BY_HAND.
SUITES = {
    'smoke': ('always: the syntax of every module, and the page as a player gets it', ['real_loop']),
    'clothes': ('what she wears: her page, every new piece, capes, the mirror', ['wardrobe', 'newclothes', 'cape', 'mirror', 'TALL=1 mirror']),
    'hair': ('her hair, hats and helmets (hats and newclothes make pictures to look at)', ['hats', 'newclothes hair', 'mirror']),
    'horse': ('how it moves, what it does by itself, hearts, mane and tail', ['hearts', 'saddle_feet', 'WHAT="speed jump" trust', 'stick_speeds', 'bond', 'headgear', 'horses', 'tails', 'moments', 'rides round', 'N=2 home', 'WHAT=herd mountain', 'WHAT="zorse wait" habits', 'WHAT=flies company', 'WHAT=out company', 'zebra', 'ridingwhip', 'ridingwhip buck']),
    'care': ('tack, its page, hooves, health and illness', ['tack', 'newtack', 'horsemenu', 'WHAT="hooves stone water" horsecare', 'clean_hoof', 'stirrups', 'saddles', 'layers', 'closeby', 'issues', 'WHAT="salt home" horsecare', 'ails', 'healer', 'remedies', 'salt_place']),
    'lessons': ('groundwork, schooling, the working horse', ['WHAT="tent goat" ground', 'WHAT="saddle ridden" ground', 'school', 'WHAT="pull save" haul', 'WHAT="hitch drive" cart', 'WHAT="roll load goods chest" cart', 'WHAT="goats pets" cart', 'WHAT=bodies cart']),
    'animals': ('dogs, cats, hens and small game', ['WHAT="dog hens cat" habits', 'WHAT="meet herd" lively', 'WHAT="dogs cats" lively', 'WHAT="mixed tease her" lively', 'WHAT="wild raid" lively', 'WHAT="gull bonk" lively', 'feeding', 'SIDE=1 feeding', 'knacks', 'coop', 'hens', 'WHAT="kittens save" cats', 'WHAT="feed guard pups" dogs', 'fence', 'pals', 'bandana', 'small_game', 'flamingo', 'nudge', 'manners', 'WHAT="learn button save fetch" tricks', 'WHAT="flock home" parrot', 'WHAT="feed way" parrot']),
    'herds': ('oxen, goats and the plains, mice', ['WHAT="tame breed" cattle', 'WHAT="kick mice" cattle', 'WHAT=dog cattle', 'WHAT="map run bull" plains', 'WHAT="pen rope hunt save" plains']),
    'combat': ('weapons, blows, wounds, the bow', ['gear', 'WHAT=up gear', 'WHAT=side gear', 'combat breath blows feel guard', 'combat dodge lock stun wounds fall carry far', 'combat ride pad mine beasts brawl', 'combat hud round saddle bull first', 'target', 'bow', 'start_range range']),
    'raids': ('pirates: how they come, fight, drop, are saved', ['WHAT=sims SEEDS="3 11" pirates', 'WHAT=manners pirates', 'WHAT="rule treasure" pirates', 'WHAT="save blades" pirates', 'loot', 'raid_dogs', 'torches', 'raidmusic', 'combat guard brawl', 'WHAT=sail parrot', 'WHAT=watch parrot']),
    'parley': ('standing with the pirates, the talk, the trade', ['trader', 'WHAT=beasts trader', 'WHAT="standing approach" parley', 'WHAT="talk trade potion" parley', 'WHAT="rules leave" livestock', 'WHAT="horses farewell grief" livestock', 'WHAT="chilli trade" exotics']),
    'camp': ('building, cooking, garden, stable, wood', ['plan', 'hearth', 'pack_camp', 'beds', 'wildfood', 'roast', 'yards', 'yards_save', 'WHAT="well stables book" homecare', 'WHAT="bowls corn parrots" homecare', 'WHAT="dog guard" kennel', 'WHAT="goats raid build" kennel', 'kennel_save', 'WHAT="bag stores" carry', 'WHAT="build many" carry', 'carry_save', 'stable_day', 'stable_night', 'stable_ride', 'bucket', 'trees', 'timber', 'shake', 'drink', 'cave_fire', 'craft', 'worms']),
    'world': ('ground, plants, weather, light, and what is left out of the picture', ['seen', 'ISLE=1 seen 5 10', 'skies', 'roofs', 'cave_rain', 'trees', 'impact']),
    'islet': ('Coral Islet from end to end', ['WHAT="swim play" islet', 'WHAT="finds rpg" islet', 'WHAT="save old" islet', 'WHAT=solved islet']),
    'places': ('landmarks and finds, the reef, the far shores', ['keepsakes', 'WHAT=wish mountain', 'WHAT=bath mountain', 'WHAT=rough mountain', 'WHAT=wild summer', 'WHAT="friends herbs eaters" summer', 'WHAT=snake summer', 'WHAT="climb light" shores', 'WHAT="boat page" shores', 'reef', 'landmarks', 'knightsaddle', 'painted_wall', 'temple_play', 'hunt', 'WHAT=film courier', 'apple', 'spyglass']),
    'ui': ('every screen upright and sideways, texts, buttons', ['any_screen up 393x671 main', 'any_screen side 725x331 main', 'texts', 'pad', 'TALL=1 pad', 'lure', 'errands', 'slots', 'SIDE=1 slots', 'call', 'tidy', 'journal', 'built', 'SIDE=1 journal', 'SIDE=1 tidy']),
    'title': ('title, settings, reports, frames, the home screen of an iPhone', ['title 0', 'title 1', 'title flow', 'webapp', 'frames', 'WHAT="text page keys" report', 'blackbox']),
    'saves': ('old, damaged and moved saves', ['broken', 'save_from_smaller_island look', 'WHAT=saves courier', 'WHAT="save old" islet', 'WHAT=save pirates', 'WHAT=save parley', 'WHAT="save horsesave" livestock', 'WHAT=save exotics', 'parrot_save']),
    'story': ('the chapters played through, and who Eva is', ['story_1_6', 'story_7_8', 'free_days', 'first_night', 'eva', 'start_range start']),
    'perf': ('draw calls and triangles at thirteen places, the page Graphics and the memory', ['perf', 'gfx']),
}
RELEASE = ['RING=1 DOGS=1 STABLE=1 monkey 91 7', 'HORSE=1 monkey 7 5', 'FAMILY=1 monkey 23 5', 'haul', 'WHAT="mend wood gate" cart', 'WHAT="water fright feed" cart', 'WHAT=save cart', 'home', 'WHAT=first parrot', 'flow', 'curious_horse', 'odds', 'tiny', 'snakes', 'WHAT="send replay" report']
BY_HAND = '''chain stroke layout play strips grid fight player joints arms poses horse_poses agility gaits run_angles body mouth hair hoof living family barding barding_motion
    horsebook males roundpen bond_pace dogbody dogmoves stable_views stable_life tour from_above effects first_days'''.split()
# the first pattern that fits decides
src = lambda names: ' '.join(f'src/{n}.js' for n in names.split())
PATHS = [
    (src('clothes trim wardrobe dress stuffs skirt jewels boots belts cape dye armour face mask'), 'clothes'),
    (src('herhair hairdo scalp helms'), 'hair'),
    (src('standing parley parleytext parleymove barter trader livestock grief chilli'), 'parley'),
    (src('pirates lootcard crew crewmove sloop tidings torches') + ' assets/pirate.glb', 'raids parley'),
    (src('combat vitals weapons'), 'combat raids'), (src('blows arms archery range ragdoll bang'), 'combat'),
    (src('ridingwhip buckoff horse gait mane hair mouth hoof nature life trust bond rides herdlife moments flow sense way genes footing agility kick zebra family eyes') + ' assets/horse*', 'horse'),
    (src('care tack stirrups saddles saddleloot layers barding finery trophies togs rugs horsemenu horsebook body ails healer legwork salt potions greens stake') + ' tools/test/layers.js', 'care'),
    (src('ground school roundpen whip haul hitch leads cart cartshape driver aboard deck'), 'lessons'),
    (src('thick'), 'animals herds'), (src('animals goat* ox* plains cattle mice ranch bonk'), 'herds'),
    (src('dog* cat catbody cats hen* coop knack pals playmates raiders bandana smalls smallgame tiny snake birds flocks parrot wildlife tricks nudge macaw'), 'animals'),
    (src('yards yardwood chest trough carry kennel shed well'), 'camp'), (src('bowls'), 'camp animals'), (src('wishes warmspring springbed feelings'), 'places horse'), (src('flies rideout'), 'horse'), (src('waits catback'), 'horse animals'), (src('wildbath'), 'places horse'), (src('calmby'), 'horse'), (src('serpent'), 'places'), (src('flyguard'), 'horse animals'), (src('henwork'), 'animals camp'), (src('aviary'), 'camp animals'), (src('lookout trek'), 'raids animals'), (src('indoors'), 'care camp'), (src('males'), 'care animals'), (src('muck topple firstsight'), 'care'), (src('plan built'), 'camp ui'), (src('hearth'), 'camp'), (src('camp landcamp tent stable* bucket cook roast farm wildfood herbs forage flint timber roots yard sticks drink fishing roofs lights craft shack'), 'camp'),
    (src('islet isle*'), 'islet'),
    (src('finds_rpg maskfind'), 'places islet'),
    (src('reef* oldlight idasboat courier temple cave puzzles boons keepsakes hunt spyglass apple sights rockhorse volcano crater remains coffer boxes tide wreckage props odds'), 'places'),
    (src('island earth soil shade grass flora land landpack landwood leaf rock rocktop overgrown world ocean sky skies clouds weather fx* effects air see ridge impact toss matter grain bake dressing marks'), 'world perf'),
    (src('post pace rate lamp bench warm loading gfx spare'), 'world perf'),
    (src('hud map icons verb think mutter tips call pointer tidy remedy'), 'ui'), (src('screen input') + ' index.html', 'ui title'),
    (src('report reporttext telemetry replay blackbox') + ' manifest.webmanifest tools/report/*', 'title'),
    (src('migrate savecode safe'), 'saves title'),
    (src('errands'), 'ui story'), (src('story quest lore eva eve castaway'), 'story'),
    (src('music shanty'), 'raids'), (src('audio ambience'), ''), (src('deeds'), 'ui'),
    (src('rider hands'), 'clothes combat'), ('assets/rider*', 'clothes hair'),
    (src('survival'), 'saves camp'), (src('main'), 'ui horse'),
    ('*.md src/changelog.js .gitignore tools/publish.sh tools/stamp.py tools/check.sh tools/phone.py tools/test/run.py', ''),
]
WRONG = re.compile(r'^\s*(BAD|NOT|ERR|FAIL|FAILED|PROBLEM|Traceback)\b|^\s*!!|PAGEERR|^NOT READY|^(problems|errors:) *\[.+\]|Error: ')

# the connection to our own little server, not the game. Only this is worth a second try
LINE = re.compile(r'net::ERR_(INVALID_HTTP_RESPONSE|EMPTY_RESPONSE|CONNECTION_\w+|SOCKET_NOT_CONNECTED|NETWORK_CHANGED)')


def changed():
    git = lambda *a: subprocess.run(['git', *a], cwd=ROOT, capture_output=True, text=True).stdout.split('\n')
    return sorted({f for f in git('diff', '--name-only', 'HEAD') + git('ls-files', '--others', '--exclude-standard') if f})


def script(line): return next(w for w in shlex.split(line) if '=' not in w)
def lines_of(name): return [l for l in dict.fromkeys(l for L in [*(L for _, L in SUITES.values()), RELEASE] for l in L) if script(l) == name]


def homeless():
    """says which scripts nobody would ever run, and which lines have no script"""
    here = {f[:-3] for f in os.listdir(HERE) if f.endswith('.py')} - {'run'}; known = {script(l) for l in [l for _, L in SUITES.values() for l in L] + RELEASE} | set(BY_HAND)
    for n in sorted(here - known): print(f'{n}.py is in no suite: add it to SUITES or BY_HAND in run.py')
    for n in sorted(known - here): print(f'{n}.py is in run.py but does not exist')


def choose(files):
    """names of suites, and single lines for tests that were changed themselves"""
    names, lines = [], []
    for f in files:
        test = re.fullmatch(r'tools/test/(\w+)\.py', f); hit = next((s for p, s in PATHS if any(fnmatch.fnmatch(f, q) for q in p.split())), None)
        if test: lines += lines_of(test[1])
        elif hit is None: print(f'{f}: no suite knows this file, smoke only')
        names += [s for s in (hit or '').split() if s not in names]
    return names, lines


def family(pid):
    """the process and everything it started: Chrome sits in a process group of its own"""
    kids = {}
    for l in subprocess.run(['ps', '-axo', 'pid=,ppid='], capture_output=True, text=True).stdout.splitlines(): a, b = map(int, l.split()); kids.setdefault(b, []).append(a)
    out = [pid]
    for p in out: out += kids.get(p, [])
    return out


RUNNING = set()


def stop(p):
    for q in family(p.pid):
        try: os.kill(q, signal.SIGKILL)
        except ProcessLookupError: pass
    p.wait()


def source(name):
    try: return open(f'{HERE}/{name}.py').read()
    except OSError: return ''


def alone(line): t = source(script(line)); return script(line) in ALONE or bool(re.search(r'\.reload\(|storage=|sync_playwright|\.goto\(', t))


def behind(line, suites):
    """every file that can change what this test says: its suite's, its own, and the helpers it imports"""
    pats = [q for p, to in PATHS for q in p.split() if suites & {*to.split(), *(['smoke'] if q.startswith(('src/', 'index', 'assets/')) else [])}]
    files = {f for q in pats for f in glob.glob(f'{ROOT}/{q}')}; todo, seen = [script(line)], set()
    while todo:
        n = todo.pop()
        if n in seen: continue
        seen.add(n); files.add(f'{HERE}/{n}.py'); todo += [m for m in re.findall(r'^from (\w+) import', source(n), re.M) if os.path.exists(f'{HERE}/{m}.py')]
    return [f for f in files if os.path.exists(f)]


def remembered():
    try: return json.load(open(LAST))
    except (OSError, ValueError): return {}


def tell(line, secs, wrong, last, bad, note=''):
    with LOCK:
        like = SAME.setdefault(tuple(wrong), line); text = ['the same as ' + like] if wrong and like != line else [l[:300] for l in wrong[:6]] + ([f'and {len(wrong) - 6} more'] if len(wrong) > 6 else [])
        if wrong or sys.stdout.isatty(): print(f"{'BAD' if wrong else 'ok ':4}{line:60}{secs:4.0f} s{note}", *('      ' + l for l in text), sep='\n' if wrong else '', flush=True)
        last[line] = {'ok': not wrong, 'secs': round(secs), 'at': time.time() - secs}; json.dump(last, open(LAST, 'w'), indent=0)
        if wrong: bad.append(line)


LOCK = threading.Lock(); SAME = {}


def one(line, port, last, bad, note='', dropped=False):
    words = shlex.split(line); env = dict(w.split('=', 1) for w in words if '=' in w); args = [w for w in words if '=' not in w]
    tag = re.sub(r'\W+', '_', line).strip('_')[:60]; out = f'{OUT}/{tag}'; log = f'{out}/log.txt'; os.makedirs(out, exist_ok=True)
    env = {**os.environ, 'OUT': out, 'PORT': str(port), 'BROWSERS': str(BROWSERS), 'PYTHONUNBUFFERED': '1', 'RUNNER': '1', **env}
    for go in range(3):
        t = seen = time.time(); starts = 0; why = ''
        with open(log, 'w') as f: p = subprocess.Popen([sys.executable, f'{HERE}/{args[0]}.py', *args[1:]], cwd=HERE, stdout=f, stderr=subprocess.STDOUT, env=env); RUNNING.add(p)
        while p.poll() is None:
            time.sleep(.3); s = open(log, errors='replace').read(); n = len(re.findall('^slot', s, re.M)); now = time.time()
            if n != starts: t = t if starts else now; starts, seen = n, now
            if starts > len(re.findall('^load ', s, re.M)) and now - seen > HUNG: why = 'hung'
            elif now - t > (LIMIT if starts else 900): why = f'stopped after {LIMIT} s'
            if why: stop(p); break
        RUNNING.discard(p)
        if why != 'hung': break
    s = open(log, errors='replace').read(); wrong = [l for l in s.splitlines() if WRONG.search(l)]
    if why: wrong.append('the browser never started' if why == 'hung' else why)
    elif p.returncode and not wrong: wrong = s.splitlines()[-3:]
    if wrong and not dropped and all(LINE.search(l) for l in wrong): return one(line, port, last, bad, note + '  (again, the connection had dropped)', True)
    tell(line, time.time() - t, wrong, last, bad, note + (f'  (browser started {go + 1} times)' if go else ''))


def worker(together, apart, port, last, bad):
    """one browser: first what can share a game, then what cannot"""
    p = None; env = {**os.environ, 'PORT': str(port), 'BROWSERS': str(BROWSERS), 'PYTHONUNBUFFERED': '1'}; again = []
    while together:
        try: line = together.pop(0)
        except IndexError: break
        if p is None: p = subprocess.Popen([sys.executable, f'{HERE}/chain.py', OUT], cwd=HERE, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True, env=env); RUNNING.add(p)
        t = time.time(); clock = threading.Timer(LIMIT, stop, (p,)); clock.start()
        try: p.stdin.write(line + '\n'); p.stdin.flush(); s = p.stdout.readline()
        except OSError: s = ''
        clock.cancel()
        if s.startswith('ok '): tell(line, time.time() - t, [], last, bad)
        else: again.append(line)
        if not s: stop(p); RUNNING.discard(p); p = None
    if p:
        try: p.stdin.close(); p.wait(20)
        except (OSError, subprocess.TimeoutExpired): pass
        stop(p); RUNNING.discard(p)
    for line in again: one(line, port, last, bad, '  (in a game of its own)')
    while apart:
        try: line = apart.pop(0)
        except IndexError: break
        one(line, port, last, bad)


def check(bad):
    t = time.time(); s = subprocess.run([ROOT + '/tools/check.sh'], capture_output=True, text=True).stdout.strip()
    print(f"{'BAD' if s else 'ok ':4}{'tools/check.sh':60}{time.time() - t:4.0f} s", *(['      ' + l for l in s.splitlines()]), sep='\n' if s else '', flush=True)
    if s: bad.append('tools/check.sh')


def server():
    with socket.socket() as s: s.bind(('', 0)); port = s.getsockname()[1]
    p = subprocess.Popen([sys.executable, ROOT + '/tools/serve.py', str(port)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(50):
        try: socket.create_connection(('localhost', port), 1).close(); return p, port
        except OSError: time.sleep(.1)
    sys.exit('the server did not start')


def main():
    equipped()
    names = [a.lstrip('-') for a in sys.argv[1:]]; again = 'all' in names; names = [n for n in names if n != 'all']
    homeless()
    if 'list' in names:
        for n, (what, lines) in SUITES.items(): print(f'{n:9}{what}', *('           ' + l for l in lines), sep='\n')
        print('release  all of these and', *('           ' + l for l in RELEASE), sep='\n'); print('\nfiles'); [print(f'  {s or "nothing":18}{p}') for p, s in PATHS]; return
    more = []
    guess = not names
    if not names: files = changed(); names, more = choose(files); print(f'{len(files)} changed files:', ' '.join(['smoke', *names]))
    single = [n for n in names if n not in SUITES and lines_of(n)]; names = [n for n in names if n not in single]
    for n in single: more += lines_of(n)
    everything = 'release' in names
    if everything: names = list(SUITES)
    if wrong := [n for n in names if n not in SUITES]: sys.exit(f"no suite {', '.join(wrong)}. There are: {', '.join(SUITES)}, release, and every script in them")
    lines = list(dict.fromkeys(l for n in ['smoke', *names] for l in SUITES[n][1]) | dict.fromkeys(more + (RELEASE if everything else [])))
    t = time.time(); bad = []; os.makedirs(OUT, exist_ok=True); last = remembered()
    if guess and not again:
        suites = {l: {n for n in ['smoke', *names] if l in SUITES[n][1]} for l in lines}; done = [l for l in lines if last.get(l, {}).get('ok') and max(map(os.path.getmtime, behind(l, suites[l]))) < last[l]['at']]
        lines = [l for l in lines if l not in done]; done and print(f'{len(done)} have passed since their files were touched (--all runs them too)', flush=True)
    lines.sort(key=lambda l: -last.get(l, {}).get('secs', 25)); together = [l for l in lines if not alone(l)]; apart = [l for l in lines if alone(l)]; print(f'{len(lines)} tests, {BROWSERS} browsers', flush=True)
    signal.signal(signal.SIGTERM, lambda *_: sys.exit(1)); p, port = server()
    try:
        T = [threading.Thread(target=check, args=(bad,), daemon=True)] + [threading.Thread(target=worker, args=(together, apart, port, last, bad), daemon=True) for _ in range(min(BROWSERS, len(lines)))]
        for x in T: x.start(); time.sleep(.7)
        for x in T: x.join()
    finally: [stop(q) for q in [*RUNNING, p]]
    print(f"{len(lines) + 1 - len(bad)} ok, {len(bad)} bad, {time.time() - t:.0f} s. Logs and pictures: {OUT.replace(ROOT + '/', '')}"); sys.exit(1 if bad else 0)


if __name__ == '__main__': main()
