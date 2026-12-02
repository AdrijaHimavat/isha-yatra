import json, re, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
STR = json.load(open(sys.argv[1] if len(sys.argv) > 1 else '/tmp/claude-0/ds/jr_strings.json'))
LN = {"hi": "Hindi", "bn": "Bengali", "mr": "Marathi", "gu": "Gujarati", "pa": "Punjabi (Gurmukhi)", "ta": "Tamil", "te": "Telugu", "kn": "Kannada", "ml": "Malayalam", "ur": "Urdu", "ne": "Nepali",
 "vi": "Vietnamese", "id": "Indonesian", "th": "Thai", "zh": "Simplified Chinese", "ja": "Japanese", "ko": "Korean", "ru": "Russian", "uk": "Ukrainian", "pl": "Polish", "de": "German", "nl": "Dutch",
 "fr": "French", "es": "Spanish", "pt": "Portuguese", "it": "Italian", "tr": "Turkish", "ar": "Arabic", "fa": "Persian (Farsi)", "sa": "Sanskrit (Devanagari)"}
KEY = open('/tmp/claude-0/guide/.gkey').read().strip()
OUT = sys.argv[2] if len(sys.argv) > 2 else '/tmp/claude-0/ds/i18n_jr.json'
try: RES = json.load(open(OUT))
except Exception: RES = {}
def ask(prompt):
    body = {"contents": [{"parts": [{"text": prompt}]}], "generationConfig": {"responseMimeType": "application/json", "temperature": .2, "maxOutputTokens": 16000, "thinkingConfig": {"thinkingBudget": 0}}}
    for a in range(8):
        MS = __import__('os').environ.get('MODELS', 'gemini-3.5-flash,gemini-flash-latest,gemini-3-flash-preview').split(','); m = MS[a % len(MS)]
        if 'lite' in m: body["generationConfig"].pop("thinkingConfig", None)
        try:
            req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent", data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": KEY})
            d = json.load(urllib.request.urlopen(req, timeout=180)); return json.loads(d['candidates'][0]['content']['parts'][0]['text'])
        except Exception as e: print('  ', m, str(e)[:90], flush=True); time.sleep(5 + a*4)
ph = lambda x: sorted(re.findall(r'\{\w+\}', x))
# a word glued from Latin and another script (e.g. "इsha") is a broken lite-model output
MIX = re.compile(r'(?=\w*[A-Za-z])(?=\w*[Ͱ-෿຀-᷿ἀ-῿])\w+')  # Greek..Sinhala, Tibetan..; not Thai/CJK/Vietnamese
mixed = lambda s: bool(MIX.search(re.sub(r'\{\w+\}', ' ', s)))
def one(code, name):
    have = RES.get(code, {}); want = [k for k in STR if k not in have]
    if not want: return code, have
    for i in range(0, len(want), 100):
        chunk = want[i:i + 100]
        p = f"""You are translating the user interface of a peaceful fan-made game inspired by the Isha Yoga Center (a gentle reflection journal, a private sanctuary, a cooking mini-game with sattvic recipes, and other places), into {name}.
Tone: warm, calm, kind and non-judgmental, never clinical or preachy. Address the reader informally and gently where the language allows. Keep it short and natural for buttons.
Rules: keep {{placeholders}} exactly; keep emoji and symbols (·, –, …, ✓) exactly; keep the word DELETE in Latin capital letters; keep "isha.sadhguru.org" unchanged.
Proper names (Sadhguru, Isha, Mahashivratri, Guru Purnima, Purnima, Amavasya, Ekadashi, sadhana, mandala, panchang, sattvic) should be written the way {name} speakers usually write them (transliterate where natural).
Emotion words must stay neutral, without implying good or bad. Return ONLY a JSON object mapping each English string to its translation.

{json.dumps(chunk, ensure_ascii=False)}"""
        for t in range(3):
            r = ask(p)
            if isinstance(r, list) and r and isinstance(r[0], dict): r = r[0]
            if not isinstance(r, dict): r = None
            if r and all(k in r for k in chunk) and all(ph(k) == ph(r[k]) for k in chunk):
                good = {k: r[k] for k in chunk if isinstance(r[k], str) and not mixed(r[k])}; have.update(good)
                if len(good) == len(chunk): break
                chunk = [k for k in chunk if k not in good]
        else: print(code, 'chunk failed', i, flush=True)
    return code, have
with ThreadPoolExecutor(4) as ex:
    for code, d in ex.map(lambda kv: one(*kv), LN.items()):
        RES[code] = d; json.dump(RES, open(OUT, 'w'), ensure_ascii=False); print(code, len(d), '/', len(STR), flush=True)

print('done')
