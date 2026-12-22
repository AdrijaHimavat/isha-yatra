# Voices for "Save Santa!": two free offline Kokoro voices (Apache 2.0). usage: voice.py MODELDIR WHISPERDIR OUTDIR -> <id>.wav (24 kHz) + words.json
import sys, os, json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
from faster_whisper import WhisperModel
M, W, O = sys.argv[1:4]; os.makedirs(O, exist_ok=True); k = Kokoro(M + '/kokoro-v1.0.onnx', M + '/voices-v1.0.bin'); w = WhisperModel(W, compute_type='int8'); SA, NW = 'am_santa', 'bm_george'
# id, voice, speed, pitch factor, what is said, what is shown
L = [('a1', SA, .9, .92, '/hˈɔʊ! hˈɔʊ! hˈɔʊ!', 'HO HO HO!'), ('a2', SA, .95, .92, 'Ho? Hmm. Where am I?', 'Ho? Hmm… Where am I?'),
 ('b1', NW, 1.12, 1, 'Breaking news! Santa... is missing!', 'Breaking news! Santa is MISSING!'), ('b2', NW, 1.08, 1, 'He followed a cow.', 'He followed a cow.'), ('a3', SA, 1.08, .92, 'She looked like she knew the way!', 'She looked like she knew the way!'),
 ('b3', NW, 1.08, 1, 'The cow ate his map.', 'The cow ate his map.'), ('a4', SA, 1.08, .92, 'That... was not a reindeer!', 'That was NOT a reindeer!'),
 ('b4', NW, 1.15, 1, 'Two billion messages. One very busy mind.', 'Two billion messages. One very busy mind.'), ('a5', SA, 1.08, .92, 'I need a holiday... from the holidays!', 'I need a holiday from the holidays!'),
 ('b5', NW, 1.0, 1, 'Only you can save Santa!', 'Only YOU can save Santa!'), ('b6', NW, 1.15, 1, 'Find him. And take him to Adi yogi.', 'Find him. And take him to Adiyogi.'),
 ('a6', SA, .88, .92, 'Aah. So this is quiet.', 'Aah… So this is quiet.'), ('b7', NW, 1.08, 1, 'Save Santa! Play Isha Yatra. Free, in your browser.', 'Save Santa! Play Isha Yatra. Free, in your browser.'), ('a7', SA, 1.05, .92, 'Ho, ho... hurry!', 'Ho ho… HURRY!')]
out = {}
for i, v, sp, pf, say, show in L:
    a, sr = k.create(say.lstrip('/'), is_phonemes=say[0] == '/', voice=v, speed=sp, lang='en-us' if v[0] == 'a' else 'en-gb'); q = np.where(abs(a) > .012)[0]; a = a[max(0, q[0] - 300):q[-1] + 1500]; a[:150] *= np.linspace(0, 1, 150); a[-900:] *= np.linspace(1, 0, 900)
    a = np.interp(np.arange(0, len(a) - 1, pf), np.arange(len(a)), a)   # deeper Santa
    a *= .11/np.sqrt((a[abs(a) > .02]**2).mean()); sf.write(f'{O}/{i}.wav', a, sr)
    b = np.interp(np.arange(0, len(a), sr/16000), np.arange(len(a)), a).astype('float32'); s, _ = w.transcribe(b, word_timestamps=True, vad_filter=False); h = [(x.word.strip(), x.start, x.end) for z in s for x in z.words]; words = show.split(); d = len(a)/sr
    T = [x[1] for x in h] if len(h) == len(words) else list(np.interp(np.linspace(0, 1, len(words), endpoint=False), np.linspace(0, 1, len(h) + 1), [x[1] for x in h] + [d]))
    out[i] = {'d': round(d, 2), 'who': 'santa' if v == SA else 'news', 'w': [[a_, round(float(t), 2)] for a_, t in zip(words, T)]}; print(i, round(d, 2), len(h) == len(words), ' '.join(x[0] for x in h))
json.dump(out, open(O + '/words.json', 'w'))
