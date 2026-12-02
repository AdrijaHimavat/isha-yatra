import re, json
s = open('/tmp/claude-0/ds/jr_logic.js').read()
out = []
def add(x):
    if x and x not in out: out.append(x)
for m in re.finditer(r"\b(?:tr|S|B_|card|field|note|ch)\(", s):
    i = m.end(); depth = 1; j = i
    while j < len(s) and depth:
        c = s[j]
        if c in '([{': depth += 1
        elif c in ')]}': depth -= 1
        elif c == "'":
            k = s.index("'", j + 1); lit = s[j + 1:k]; j = k
            if m.group(0).startswith(('card', 'field', 'note', 'B_', 'ch(')):
                add(lit); depth = 0; break
            if ' ' in lit or lit[:1].isupper() or any(ord(ch) > 127 for ch in lit): add(lit)
        j += 1
for m in re.finditer(r"stepper\('[^']+', '([^']+)', '([^']+)'\)", s): add(m.group(1)); add(m.group(2))
for m in re.finditer(r"toggle\('[^']+', '([^']+)'\)", s): add(m.group(1))
for m in re.finditer(r"area\('[^']+', '([^']+)'", s): add(m.group(1))
for m in re.finditer(r"boardSign\(g, '([^']+)'", s): add(m.group(1))
BAD = {'too_fast', 'signed_out', 'auto', 'morning', 'evening', 'u'}
for x in ['glasses', 'today', 'Anything you noticed…', 'approximate']: add(x)
out = [x for x in out if x in ('glasses', 'today', 'Anything you noticed…', 'approximate') or x not in BAD and not re.fullmatch(r'[a-z_.#\-]+', x) and not x.startswith(('#', '.', 'jr', 'IYJ'))]
# practice names stay as they are (proper names)
print(json.dumps(out, ensure_ascii=False))
