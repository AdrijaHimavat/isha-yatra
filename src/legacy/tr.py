import json, os, urllib.request
S = ["Darshan with Sadhguru", "Live now", "Starts in {t}", "{time} your time", "Join the Darshan", "Opening song", "Chant", "Satsang with Sadhguru", "Video language", "Leave", "The Darshan has ended. Thank you 🙏", "Tap the video if it does not start", "Video coming soon", "In front of Adiyogi"]
L = ["hi","bn","mr","gu","pa","ta","te","kn","ml","ur","ne","vi","id","th","zh","ja","ko","ru","uk","pl","de","nl","fr","es","pt","it","tr","ar","fa","sa"]
p = ("Translate these UI strings for a gentle, devotional fan-made game about the Isha Yoga Center into each language code listed. "
     "Keep placeholders like {t} and {time} unchanged, keep emoji, keep 'Sadhguru', 'Darshan', 'Satsang' and 'Adiyogi' as the names commonly used in that language (transliterate in the native script). Short, natural UI wording. "
     "Return ONLY JSON: {lang: {english: translation}}.\nLanguages: " + ", ".join(L) + "\nStrings: " + json.dumps(S, ensure_ascii=False))
body = {"contents":[{"parts":[{"text":p}]}], "generationConfig":{"responseMimeType":"application/json","temperature":.2}}
req = urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent", data=json.dumps(body).encode(), headers={"Content-Type":"application/json","x-goog-api-key":os.environ['GKEY']})
d = json.load(urllib.request.urlopen(req, timeout=280))
out = json.loads(d['candidates'][0]['content']['parts'][0]['text'])
bad = [(l,k) for l in L for k in S if k not in out.get(l,{}) or (('{t}' in k) != ('{t}' in out[l][k])) or (('{time}' in k) != ('{time}' in out[l][k]))]
print('missing', bad[:10], len(bad))
json.dump(out, open('i18n.json','w'), ensure_ascii=False)
print(out['fa']); print(out['hi'])
