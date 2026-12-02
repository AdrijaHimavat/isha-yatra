import json, os, urllib.request
S = ["Guru Pooja with Sadhguru", "Join the Guru Pooja", "See you tomorrow morning 🙏", "Guru Pooja"]
L = ["hi","bn","mr","gu","pa","ta","te","kn","ml","ur","ne","vi","id","th","zh","ja","ko","ru","uk","pl","de","nl","fr","es","pt","it","tr","ar","fa","sa"]
p = ("Translate these UI strings of a devotional game about the Isha Yoga Center into each language code. 'Guru Pooja' is a ritual name: transliterate it naturally in the native script (e.g. Hindi गुरु पूजा); keep 'Sadhguru' as commonly written in that language; keep emoji. "
     "Return ONLY JSON: {lang: {english: translation}}.\nLanguages: " + ", ".join(L) + "\nStrings: " + json.dumps(S, ensure_ascii=False))
body = {"contents":[{"parts":[{"text":p}]}], "generationConfig":{"responseMimeType":"application/json","temperature":.2}}
req = urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent", data=json.dumps(body).encode(), headers={"Content-Type":"application/json","x-goog-api-key":os.environ['GKEY']})
d = json.load(urllib.request.urlopen(req, timeout=150)); out = json.loads(d['candidates'][0]['content']['parts'][0]['text'])
base = json.load(open('i18n.json'))
n = 0
for l in L:
    for k in S:
        if k in out.get(l, {}): base.setdefault(l, {})[k] = out[l][k]; n += 1
json.dump(base, open('i18n.json','w'), ensure_ascii=False, separators=(',',':')); print('added', n, out.get('fa'), out.get('hi'))
