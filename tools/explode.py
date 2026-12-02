#!/usr/bin/env python3
"""One-time: cut game-v60.html into editable source.

  src/core/game.html        the game minus the module code, module CSS and translation literals
  src/modules/<name>.js     each module's code (as appended at the end of the main script)
  src/modules/<name>.css    each module's CSS (as appended before </style>)
  src/i18n/<id>.json        every translation literal (const I18N = {...} / const T = {...}), raw text

tools/build.py --inline puts it back together byte for byte.
usage: python3 tools/explode.py game-v60.html
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LEG = os.path.join(ROOT, 'src', 'legacy')
sys.path.insert(0, os.path.join(ROOT, 'tools'))
from layout import MODULES, CSS_MODULES, JS_MARK, CSS_MARK

JS_ANCHOR = {'journal': 'jr_logic.js', 'living': 'lv_logic.js', 'sanctuary': 'sa_logic.js', 'tree': 'toh_logic.js', 'fb3': 'fb3_logic.js',
             'kitchen': 'ak_logic.js', 'bus2': 'bus2_logic.js', 'mango': 'mg_logic.js', 'vyfix': 'vyfix_logic.js', 'hub': 'hub_logic.js', 'arcade': 'arcade_logic.js'}
CSS_ANCHOR = {'journal': 'jr.css', 'sanctuary': 'sa.css', 'tree': 'toh.css', 'kitchen': 'ak.css', 'mango': 'mg.css', 'vyfix': 'vyfix.css', 'hub': 'hub.css', 'arcade': 'arcade.css'}
LIVING_CSS = '#volPop .lv-row{'
TAIL = '\n})();\n</script>'


def first_line(path):
    for ln in open(path, encoding='utf-8').read().split('\n'):
        if ln.strip():
            return ln.strip()


def spans(s, anchors, end):
    starts = []
    for a in anchors:
        assert s.count(a) == 1, ('anchor not unique', a[:60], s.count(a))
        starts.append(s.index(a))
    assert starts == sorted(starts), 'modules out of order'
    return [(starts[i], starts[i + 1] if i + 1 < len(starts) else end) for i in range(len(starts))]


LIT = re.compile(r'const (I18N|T) = (?=\{)')


def pull_i18n(text, prefix, out):
    """replace every JSON translation literal with __I18N_<id>__ and store the raw literal"""
    dec = json.JSONDecoder(); res = []; pos = 0; n = 0
    for m in LIT.finditer(text):
        i = m.end()
        if i < pos:
            continue
        try:
            obj, j = dec.raw_decode(text, i)
        except json.JSONDecodeError:
            continue                    # a JS object literal, not JSON: stays in the code
        if not (isinstance(obj, dict) and obj and all(isinstance(v, dict) for v in obj.values())):
            continue
        ident = prefix if prefix != 'core' else f'core-{n:02d}'
        if prefix != 'core' and n:
            ident = f'{prefix}-{n:02d}'
        out[ident] = text[i:j]; n += 1
        res.append(text[pos:i]); res.append(f'__I18N_{ident}__'); pos = j
    res.append(text[pos:])
    return ''.join(res)


def main():
    src = sys.argv[1]
    s = open(src, encoding='utf-8').read()
    tail = s.rindex(TAIL)
    js_anchors = [first_line(os.path.join(LEG, JS_ANCHOR[m])) for m in MODULES]
    js = spans(s, js_anchors, tail)
    css_anchor = {m: first_line(os.path.join(LEG, CSS_ANCHOR[m])) for m in CSS_ANCHOR}
    css_anchor['living'] = LIVING_CSS
    cs = spans(s, [css_anchor[m] for m in CSS_MODULES], None)
    cend = s.index('</style>', cs[-1][0]); cs[-1] = (cs[-1][0], cend)
    assert s.count('</style>') == 1
    mods = {m: s[a:b] for m, (a, b) in zip(MODULES, js)}
    mcss = {m: s[a:b] for m, (a, b) in zip(CSS_MODULES, cs)}
    core = s[:cs[0][0]] + CSS_MARK + s[cs[-1][1]:js[0][0]] + JS_MARK + s[tail:]
    i18n = {}
    core = pull_i18n(core, 'core', i18n)
    for m in MODULES:
        mods[m] = pull_i18n(mods[m], m, i18n)
    os.makedirs(os.path.join(ROOT, 'src', 'core'), exist_ok=True)
    os.makedirs(os.path.join(ROOT, 'src', 'modules'), exist_ok=True)
    os.makedirs(os.path.join(ROOT, 'src', 'i18n'), exist_ok=True)
    open(os.path.join(ROOT, 'src', 'core', 'game.html'), 'w', encoding='utf-8').write(core)
    for m in MODULES:
        open(os.path.join(ROOT, 'src', 'modules', m + '.js'), 'w', encoding='utf-8').write(mods[m])
    for m in CSS_MODULES:
        open(os.path.join(ROOT, 'src', 'modules', m + '.css'), 'w', encoding='utf-8').write(mcss[m])
    for k, v in i18n.items():
        open(os.path.join(ROOT, 'src', 'i18n', k + '.json'), 'w', encoding='utf-8').write(v)
    print('core', len(core), 'chars;', len(MODULES), 'modules;', len(i18n), 'translation blocks:', ', '.join(i18n))


if __name__ == '__main__':
    main()
