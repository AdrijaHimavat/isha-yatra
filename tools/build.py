#!/usr/bin/env python3
"""Build the game from src/.

  python3 tools/build.py --inline OUT.html [--check REF.html]
      everything in one file, translations embedded (byte-identical to the legacy build)
  python3 tools/build.py [--out DIR]
      release build: DIR/game-<hash>.html, DIR/i18n/<lang>.<hash>.json, DIR/index.html
"""
import hashlib, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
sys.path.insert(0, os.path.join(ROOT, 'tools'))
from layout import MODULES, CSS_MODULES, JS_MARK, CSS_MARK

PH = re.compile(r'__I18N_([A-Za-z0-9_-]+)__')


def rd(*p):
    return open(os.path.join(SRC, *p), encoding='utf-8').read()


def assemble():
    core = rd('core', 'game.html')
    assert core.count(JS_MARK) == 1 and core.count(CSS_MARK) == 1
    js = ''.join(rd('modules', m + '.js') for m in MODULES)
    css = ''.join(rd('modules', m + '.css') for m in CSS_MODULES)
    core = core.replace('/*@@REAL_JS@@*/', rd('core', 'real.js')).replace('/*@@BODY_JS@@*/', rd('core', 'body.js'))
    return core.replace(CSS_MARK, css).replace(JS_MARK, js)


def blocks(html):
    """translation placeholders in document order (= the order their merges run at start-up)"""
    return [m.group(1) for m in PH.finditer(html)]


def inline(html):
    return PH.sub(lambda m: rd('i18n', m.group(1) + '.json'), html)


def h8(b):
    return hashlib.sha256(b).hexdigest()[:8]


def split(html, out):
    ids = blocks(html)
    data = [json.loads(rd('i18n', i + '.json')) for i in ids]
    langs = sorted({l for d in data for l in d})
    os.makedirs(os.path.join(out, 'i18n'), exist_ok=True)
    files = {}
    for l in langs:
        pack = {str(k): d[l] for k, d in enumerate(data) if l in d}   # block index → that block's strings
        b = json.dumps(pack, ensure_ascii=False, separators=(',', ':')).encode()
        name = f'i18n/{l}.{h8(b)}.json'
        open(os.path.join(out, name), 'wb').write(b); files[l] = '/' + name
    pos = {i: k for k, i in enumerate(ids)}
    html = PH.sub(lambda m: f'__I18NB({pos[m.group(1)]})', html)
    return html, files


def quiz_packs(out, codes):
    """Rapid Fire questions: one pack per language, fetched only when the quiz opens.
    A question uses its translation only when every field of it is translated; otherwise it stays in English."""
    qs = json.loads(rd('quiz', 'questions.json'))
    urls = sorted({q['src'] for q in qs})
    ui = {u: i for i, u in enumerate(urls)}
    os.makedirs(os.path.join(out, 'quiz'), exist_ok=True)
    files, done = {}, {}
    for l in codes:
        f = os.path.join(SRC, 'quiz', 'tr', l + '.json')
        tt = json.load(open(f, encoding='utf-8')) if os.path.exists(f) else {}
        rows, n = [], 0
        for q in qs:
            t = tt.get(q['id']) or {}
            row = [q['id'], q['lvl'], q['type'], q['q'], q['a'], q.get('w') or None, q['fact'], ui[q['src']]]
            ok = all(isinstance(t.get(k), str) and t[k].strip() for k in ('q', 'fact'))
            if ok and q['type'] == 'mc':
                tw = t.get('w')
                ok = isinstance(t.get('a'), str) and t['a'].strip() and isinstance(tw, list) and len(tw) == 3 \
                    and all(isinstance(x, str) and x.strip() for x in tw) and len({x.strip().lower() for x in [t['a']] + tw}) == 4
            if ok:
                row[3], row[6] = t['q'].strip(), t['fact'].strip()
                if q['type'] == 'mc':
                    row[4], row[5] = t['a'].strip(), [x.strip() for x in t['w']]
                n += 1
            rows.append(row)
        b = json.dumps({'u': urls, 'q': rows}, ensure_ascii=False, separators=(',', ':')).encode()
        name = f'quiz/{l}.{h8(b)}.json'
        open(os.path.join(out, name), 'wb').write(b)
        files[l], done[l] = '/' + name, n
    return files, done


def main():
    a = sys.argv[1:]
    html = assemble()
    if '--inline' in a:
        html = html.replace("'__QZ_PACKS__'", 'null')
        out = a[a.index('--inline') + 1]
        b = inline(html).encode()
        open(out, 'wb').write(b)
        print('inline build', out, len(b), 'bytes')
        if '--check' in a:
            ref = open(a[a.index('--check') + 1], 'rb').read()
            ok = ref == b
            print('identical to reference:', ok)
            sys.exit(0 if ok else 1)
        return
    out = a[a.index('--out') + 1] if '--out' in a else ROOT
    codes = [c for c, _ in json.loads(re.search(r'const LANGS = (\[.*?\]);', html).group(1))]
    qfiles, qdone = quiz_packs(out, codes)
    assert html.count("'__QZ_PACKS__'") == 1
    html = html.replace("'__QZ_PACKS__'", json.dumps(qfiles, separators=(',', ':')))
    html, files = split(html, out)
    tpl = rd('index.template.html')
    hid = h8(html.encode())
    html = html.replace("'__BUILD__'", f"'{hid}'")
    b = html.encode()
    game = f'game-{hid}.html'
    open(os.path.join(out, game), 'wb').write(b)
    langs = json.loads(re.search(r'const LANGS = (\[.*?\]);', html).group(1))
    codes = [c for c, _ in langs]
    idx = tpl.replace('__GAME__', '/' + game).replace('__I18N_FILES__', json.dumps(files, separators=(',', ':'))).replace('__LANGS__', json.dumps(codes))
    open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(idx)
    sizes = sorted(os.path.getsize(os.path.join(out, f.lstrip('/'))) for f in files.values())
    print('quiz packs:', len(qfiles), 'languages; translated questions:', ' '.join(f'{l}:{n}' for l, n in qdone.items() if l != 'en'))
    print('release build:', game, len(b), 'bytes;', len(files), 'languages, pack size', sizes[0], '…', sizes[-1], 'bytes')


if __name__ == '__main__':
    main()
