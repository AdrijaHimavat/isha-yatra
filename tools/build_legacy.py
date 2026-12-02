#!/usr/bin/env python3
"""Rebuild the game from game-v37.html with the legacy patch chain kept in src/legacy/.

The patches were written with absolute paths (/tmp/claude-0/ds/...). This runner points them at
src/legacy/ instead, runs them in order and (optionally) checks the result against a reference build.

usage: python3 tools/build_legacy.py OUT.html [--check game-v60.html]
"""
import hashlib, os, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src', 'legacy') + '/'
BASE = os.path.join(ROOT, 'game-v37.html')
CHAIN = ['journal', 'living', 'sanctuary', 'tree', 'fb3', 'kitchen', 'bus2', 'mango', 'vyfix', 'hub', 'arcade']


def run_patch(name, src, dst, work):
    code = open(SRC + name + '.py', encoding='utf-8').read()
    code = code.replace('/tmp/claude-0/quotes/quotes.json', SRC + 'quotes.json').replace('/tmp/claude-0/ds/', SRC)
    if '/tmp/claude-0' in code:
        raise SystemExit(f'{name}.py still refers to /tmp/claude-0')
    p = os.path.join(work, name + '.py')
    open(p, 'w', encoding='utf-8').write(code)
    r = subprocess.run([sys.executable, p, src, dst], capture_output=True, text=True, cwd=work)
    if r.returncode:
        raise SystemExit(f'patch {name} failed:\n{r.stdout}\n{r.stderr}')


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def main():
    out = sys.argv[1]
    with tempfile.TemporaryDirectory() as work:
        cur = BASE
        for i, name in enumerate(CHAIN):
            nxt = os.path.join(work, f'{i:02d}_{name}.html')
            run_patch(name, cur, nxt, work)
            cur = nxt
        open(out, 'wb').write(open(cur, 'rb').read())
    print('built', out, os.path.getsize(out), 'bytes', sha(out)[:16])
    if '--check' in sys.argv:
        ref = sys.argv[sys.argv.index('--check') + 1]
        ok = sha(out) == sha(ref)
        print('matches', ref, ':', ok)
        sys.exit(0 if ok else 1)


if __name__ == '__main__':
    main()
