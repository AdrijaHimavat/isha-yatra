#!/usr/bin/env python3
"""Rapid Fire question bank: fetch official pages and check every question.

  python3 tools/quiz_check.py page URL          # cache a page, print its text
  python3 tools/quiz_check.py check [FILE ...]  # check question files (default src/quiz/questions.json)

Each question:
  {"id": "pr012", "cat": "pr|mn|sb|pl", "lvl": 1-3, "type": "mc|tf",
   "q": "...", "a": "...", "w": ["...", "...", "..."],   # tf: a is "true"/"false", no w
   "fact": "...", "src": "https://isha.sadhguru.org/...", "ev": "verbatim words from src"}
"""
import hashlib
import html
import json
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.environ.get('QZ_CACHE', '/tmp/claude-0/quiz/pages')
CATS = {'pr': 'Practices & programs', 'mn': 'Mantras & chants', 'sb': 'Sandhya & the body', 'pl': 'Places & festivals'}
HOSTS = ('https://isha.sadhguru.org/',)
LIM = {'q': 110, 'opt': 42, 'fact': 170}


def norm(s):
    s = html.unescape(s)
    s = s.replace('’', "'").replace('‘', "'").replace('“', '"').replace('”', '"')
    s = s.replace('–', '-').replace('—', '-').replace(' ', ' ').replace('​', '')
    s = re.sub(r'\s+', ' ', s)
    return s.strip().lower()


def text_of(raw):
    t = re.sub(r'(?is)<(script|style|noscript)[^>]*>.*?</\1>', ' ', raw)
    t = re.sub(r'(?s)<[^>]+>', ' ', t)
    out = norm(t)
    # article bodies can also sit in the Next.js data blob
    m = re.search(r'(?s)<script id="__NEXT_DATA__"[^>]*>(.*?)</script>', raw)
    if m:
        try:
            blob = json.loads(m.group(1))
            strs = []

            def walk(x):
                if isinstance(x, str):
                    if len(x) > 20:
                        strs.append(re.sub(r'(?s)<[^>]+>', ' ', x))
                elif isinstance(x, dict):
                    for v in x.values():
                        walk(v)
                elif isinstance(x, list):
                    for v in x:
                        walk(v)
            walk(blob)
            out += ' ' + norm(' '.join(strs))
        except Exception:
            pass
    return out


def page(url):
    os.makedirs(CACHE, exist_ok=True)
    f = os.path.join(CACHE, hashlib.sha1(url.encode()).hexdigest()[:16] + '.txt')
    if os.path.exists(f) and os.path.getsize(f) > 500:
        return open(f, encoding='utf-8').read()
    raw = subprocess.run(['curl', '-sL', '--max-time', '40', url], capture_output=True).stdout.decode('utf-8', 'ignore')
    t = text_of(raw)
    if len(t) > 500:
        open(f, 'w', encoding='utf-8').write(t)
    return t


def load(files):
    qs = []
    for fn in files:
        d = json.load(open(fn, encoding='utf-8'))
        qs += d if isinstance(d, list) else d['questions']
    return qs


def check(qs, need=None):
    errs, seen, seenq = [], set(), set()
    cnt = {c: 0 for c in CATS}
    for i, q in enumerate(qs):
        tag = q.get('id', '#%d' % i)

        def bad(m):
            errs.append('%s: %s' % (tag, m))
        if not re.fullmatch(r'(pr|mn|sb|pl)\d{3}', q.get('id', '')):
            bad('id must be pr|mn|sb|pl + 3 digits')
        elif q['id'][:2] != q.get('cat'):
            bad('id prefix must match cat')
        if q.get('id') in seen:
            bad('duplicate id')
        seen.add(q.get('id'))
        if q.get('cat') in cnt:
            cnt[q['cat']] += 1
        if q.get('lvl') not in (1, 2, 3):
            bad('lvl must be 1..3')
        for k in ('q', 'fact', 'src', 'ev'):
            if not isinstance(q.get(k), str) or not q[k].strip():
                bad('missing ' + k)
        if errs and errs[-1].startswith(tag + ': missing'):
            continue
        if len(q['q']) > LIM['q']:
            bad('question longer than %d chars' % LIM['q'])
        if len(q['fact']) > LIM['fact']:
            bad('fact longer than %d chars' % LIM['fact'])
        if norm(q['q']) in seenq:
            bad('duplicate question text')
        seenq.add(norm(q['q']))
        if q.get('type') == 'tf':
            if q.get('a') not in ('true', 'false'):
                bad('tf answer must be "true" or "false"')
            if q.get('w'):
                bad('tf must not have w')
        elif q.get('type') == 'mc':
            opts = [q.get('a')] + list(q.get('w') or [])
            if len(opts) != 4 or not all(isinstance(o, str) and o.strip() for o in opts):
                bad('mc needs a + exactly 3 w')
            elif len({norm(o) for o in opts}) != 4:
                bad('options must all differ')
            elif max(len(o) for o in opts) > LIM['opt']:
                bad('option longer than %d chars' % LIM['opt'])
        else:
            bad('type must be mc or tf')
        if not q['src'].startswith(HOSTS):
            bad('src must be on ' + ' / '.join(HOSTS))
            continue
        if len(q['ev']) < 12:
            bad('ev too short to prove anything')
        t = page(q['src'])
        if len(t) < 500:
            bad('could not read ' + q['src'])
        elif norm(q['ev']) not in t:
            bad('ev not found verbatim on the page')
    return errs, cnt


def main():
    a = sys.argv[1:]
    if a[:1] == ['page']:
        print(page(a[1]))
        return
    files = a[1:] if a[:1] == ['check'] and len(a) > 1 else [os.path.join(ROOT, 'src/quiz/questions.json')]
    qs = load(files)
    errs, cnt = check(qs)
    for e in errs:
        print('✗', e)
    print('questions:', len(qs), ' per category:', ', '.join('%s %d' % (k, v) for k, v in cnt.items()))
    tf = sum(1 for q in qs if q.get('type') == 'tf')
    print('true/false: %d (%.0f%%)' % (tf, 100.0 * tf / max(1, len(qs))))
    print('OK' if not errs else '%d problem(s)' % len(errs))
    sys.exit(1 if errs else 0)


if __name__ == '__main__':
    main()
