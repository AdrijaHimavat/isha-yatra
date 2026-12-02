import json, os, urllib.request
S = ["Your time", "Automatic", "The sky follows your own clock: sunrise, sunset and starry nights at your local time.", "Done", "Save your journey ☁️",
 "Create an account to keep your lamps, meditation minutes and coins on any device.", "Create account", "Log in", "Username", "Password",
 "Keep your password safe. It can't be recovered.", "Signed in as", "Log out", "Close", "Saved", "Save progress",
 "Username must be 3–20 characters", "Password needs at least 6 characters", "That username is taken", "Wrong username or password",
 "Too many tries. Please wait 15 minutes.", "Couldn't connect. Please try again.", "Welcome back, {name}!", "Account created. Your progress is saved.",
 "Log in or create an account to save your progress"]
L = ["hi","bn","mr","gu","pa","ta","te","kn","ml","ur","ne","vi","id","th","zh","ja","ko","ru","uk","pl","de","nl","fr","es","pt","it","tr","ar","fa","sa"]
p = ("Translate these UI strings of a calm, friendly game about the Isha Yoga Center into each language code. Keep {name} placeholders and emoji. Short natural UI wording. "
     "Return ONLY JSON: {lang: {english: translation}}.\nLanguages: " + ", ".join(L) + "\nStrings: " + json.dumps(S, ensure_ascii=False))
body = {"contents":[{"parts":[{"text":p}]}], "generationConfig":{"responseMimeType":"application/json","temperature":.2}}
req = urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent", data=json.dumps(body).encode(), headers={"Content-Type":"application/json","x-goog-api-key":os.environ['GKEY']})
d = json.load(urllib.request.urlopen(req, timeout=280)); out = json.loads(d['candidates'][0]['content']['parts'][0]['text'])
bad = [(l,k) for l in L for k in S if k not in out.get(l,{}) or (('{name}' in k) != ('{name}' in out[l][k]))]
for l, k in bad: out.setdefault(l, {}).pop(k, None)
print('missing/bad', len(bad), bad[:5])
json.dump(out, open('i18n_feat.json','w'), ensure_ascii=False, separators=(',',':')); print(out['fa'])
