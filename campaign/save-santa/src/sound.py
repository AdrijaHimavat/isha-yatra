# Original comedy music, sounds and the final mix for "Save Santa!". usage: python3 sound.py VOICEDIR OUTDIR
import sys, os, json, wave, numpy as np
here = os.path.dirname(os.path.abspath(__file__)); VD, OUT = sys.argv[1:3]; TL = json.load(open(here + '/timeline.json')); src = open(here + '/../../santa/src/sound.py').read()
exec(src.split('m, x = new(), new()')[0].replace('T = 25.0', f"T = {TL['end']}").replace('OUT = sys.argv[1]', 'pass'))   # the same home-made instruments
m, x, v = new(), new(), new(); NT = {tuple(C): 36, tuple(F): 41, tuple(G): 43, tuple(Am): 45, tuple(Dm): 38, tuple(Em): 40}
def strum(t0, chords, bar=1., g=1, busy=1):
    for k, ch in enumerate(chords):
        t = t0 + k*bar
        for o, up in ((0, 0), (.25, 1), (.375, 0), (.625, 1), (.75, 0), (.875, 1)) if busy else ((0, 0), (.5, 1)):
            for i, n in enumerate(ch[::-1] if up else ch): put(m, t + o*bar + i*.011, pluck(n, .5, .65), g*.17, -.25)
        r = NT[tuple(ch)]; put(m, t, bass(r), .34*g); put(m, t + .5*bar, bass(r + 7, .3), .24*g); put(m, t, kick(), .5*g); put(m, t + .5*bar, clap(), .42*g, .1)
        for h in range(8): put(m, t + h*.125*bar, jing(1 if h % 2 == 0 else .55), .15*g, .3)
def tune(t0, notes, g=.17, inst=bell):
    t = t0
    for n, d in notes:
        if n: put(m, t, inst(n), g, .15)
        t += d
def tuba(n, d=.3): t = tt(d); w = f(n)*2*np.pi*t; return np.tanh(2.2*(np.sin(w) + .5*np.sin(2*w) + .3*np.sin(3*w)))*np.exp(-t*5)*np.minimum(1, t*90)*np.minimum(1, (d - t)/.04)
def brass(ns, d=.3): t = tt(d); s = sum(sum(np.sin(2*np.pi*f(n)*h*t)/h for h in range(1, 9)) for n in ns)/len(ns); return lp(s, 2600)*np.minimum(1, t*70)*np.minimum(1, (d - t)/.06)
def sweep(a, b, d): t = tt(d); return np.sin(2*np.pi*(a*t + (b - a)*t*t/(2*d)))*np.minimum(1, t*200)*np.minimum(1, (d - t)/.03)
def tiptoe(t0, roots, g=1, bar=1.):   # oom-pah with sneaky pizzicato
    for k, (r, ch) in enumerate(roots):
        t = t0 + k*bar; put(m, t, tuba(r), .3*g); put(m, t + .5*bar, tuba(r + 7 if k % 2 else r - 5), .24*g)
        for j in (.25, .75): [put(m, t + j*bar, pizz(n + 12, .2), .1*g, .2) for n in ch[1:]]
        for h in range(4): put(m, t + h*.25*bar, jing(.5), .1*g, .3)
# "Jingle Bells" (J. Pierpont, 1857, public domain), arranged here: one bar = (chord, melody as note:beats)
JB = [(C, 'E1 E1 E2'), (C, 'E1 E1 E2'), (C, 'E1 G1 C1.5 D.5'), (C, 'E4'), (F, 'F1 F1 F1.5 F.5'), (C, 'F1 E1 E1 E.5 E.5'), (G, 'E1 D1 D1 E1'), (G, 'D2 G2'),
      (C, 'E1 E1 E2'), (C, 'E1 E1 E2'), (C, 'E1 G1 C1.5 D.5'), (C, 'E4'), (F, 'F1 F1 F1.5 F.5'), (C, 'F1 E1 E1 E.5 E.5'), (G, 'G1 G1 F1 D1'), (C, 'C4')]
PIT = dict(C=72, D=74, E=76, F=77, G=79)
def jingle(t0, bars, b, style='full'):   # full: bells and strings; sneaky: plucked with a tuba; lazy: soft bells
    for k, (ch, mel) in enumerate(bars):
        t = t0 + k*4*b; st = style(t) if callable(style) else style; r = NT[tuple(ch)]; q = t
        for w_ in mel.split():
            n, d = PIT[w_[0]], float(w_[1:])*b
            if st == 'sneaky': put(m, q, pizz(n, .25), .3, .1); put(m, q, bell(n + 12, .5), .1, .2)
            else: put(m, q, bell(n + 12, .6), .19, .15); put(m, q, pluck(n, .5, .7), .22, -.15)
            q += d
        for h in range(4):
            u = t + h*b; put(m, u, jing(1), .22, .3); put(m, u + b/2, jing(.5), .16, .3)
            if h % 2 == 0: put(m, u, tuba(r if h == 0 else r + 7, .26), .3) if st == 'sneaky' else put(m, u, bass(r if h == 0 else r + 7, .3), .34); st == 'full' and put(m, u, kick(), .42)
            else: [put(m, u + i*.008, pluck(n, .22, .7), .13, -.3) for i, n in enumerate(ch)]; st == 'full' and put(m, u, clap(), .3, .1)
# 1. ho ho ho: "jingle bells, jingle bells", then the record scratches
jingle(0, JB[:2], .215); i0 = int(1.72*SR); m[i0:] = 0
for a, b, t_, d in ((900, 260, 1.72, .1), (300, 1300, 1.82, .08), (1500, 180, 1.9, .16)): q = sweep(a, b, d); put(x, t_, lp(np.sign(q)*.5 + rng.normal(0, .35, len(q)), 3800), .42)
t = tt(2.3); w = lp(rng.normal(0, 1, len(t)), 500); put(x, 2.1, w/np.max(abs(w))*np.sin(np.pi*t/2.3), .06)
for t_ in (2.15, 2.2, 2.25, 3.0, 3.05, 3.1, 4.05, 4.1, 4.15): q = tt(.035); put(x, t_, np.sin(2*np.pi*4300*q)*np.sin(np.pi*q/.035), .09, .5)   # crickets
q = tt(.62); ph = 2*np.pi*np.cumsum(118 + 60*np.sin(np.pi*q/.62)**.8)/SR; put(x, 3.72, lp(sum(np.sin(ph*h)/h**.7 for h in range(1, 10)), 1100)*np.sin(np.pi*q/.62)**.5, .13, -.5)   # moo
# 2. breaking news
for t_, ns, d in ((4.45, (48, 60, 63, 67), .14), (4.6, (48, 60, 63, 67), .14), (4.75, (51, 63, 67, 72), .5)): put(m, t_, brass(ns, d), .26); put(m, t_, kick(), .5)
# the whole chorus runs under the story, 5.2 to 23.8
jingle(5.2, JB, .29, lambda t: 'sneaky' if 7 < t < 13.4 else 'lazy' if 16.6 < t < 19.2 else 'full')
# 3. the cow knows the way / the map
q = tt(1.0); put(m, 11.86, lp(brass((55,), 1.0)*0 + sum(np.sin(2*np.pi*np.cumsum(f(n)*(1 - .06*q))/SR*h)/h for n, h in ((55, 1), (55, 2), (55, 3), (55, 4))), 1200)*np.sin(np.pi*q)**.4, .1)   # wah
# 4. two billion messages: too fast
for i in range(22): put(x, 13.62 + i*.135, (lambda q: (np.sin(2*np.pi*q[1]*q[0]) + .4*np.sin(4*np.pi*q[1]*q[0]))*np.exp(-q[0]*14))((tt(.3), (1318, 1568, 1760, 2093)[i*3 % 4])), .06, (-.5, .5, 0)[i % 3])
# 5. holiday: lazy
for k in range(7): q = tt(.12); put(x, 16.75 + k*.37, np.sin(2*np.pi*((180 + 30*(k % 2))*q + 400*q*q))*np.exp(-q*34), .14)
# 6. only you
t = tt(2.1); 
for t_, ns in ((19.42, (48, 55, 60, 64)),): put(m, t_, brass(ns, .42), .24); put(m, t_, kick(), .7); put(m, t_, tuba(ns[0] - 12, .5), .3)
q = tt(.9); put(x, 20.7, hp(rng.normal(0, 1, len(q)), 3000)*(q/.9)**2, .09)
# 7. silence
put(x, 24.12, temple(), .3); t = tt(4.8); w = lp(rng.normal(0, 1, len(t)), 420); put(x, 24.1, w/np.max(abs(w))*np.sin(np.pi*t/4.8), .045)
# 8. joy
jingle(28.9, JB[8:12] + JB[14:15], .265)
for i, n in enumerate((48, 55, 60, 64, 67, 72, 84)): put(m, 34.2 + i*.008, pluck(n, .5, .8), .2)
put(m, 34.2, kick(), .5); put(m, 34.2, bell(96, .5), .14)
def whoosh(d=.42): t = tt(d); return lp(rng.normal(0, 1, len(t)), 1900)*np.sin(np.pi*t/d)**2*2.2
for t_ in (4.3, 6.9, 9.8, 13.4, 16.5, 19.2, 21.42, 22.12, 22.82, 30.2): put(x, t_, whoosh(), .24)
for k in range(4): q = tt(.13); put(x, 10.2 + k*.698, hp(rng.normal(0, 1, len(q)), 1500)*np.exp(-q*30)*(rng.uniform(0, 1, len(q)) > .55), .3, .25)
for t_ in (20.45, 30.5): q = tt(.5); put(x, t_, np.sin(2*np.pi*(46*q + 5*(1 - np.exp(-q*16))))*np.exp(-q*6) + .3*lp(rng.normal(0, 1, len(q)), 900)*np.exp(-q*14), .6)   # the slam
# voices
W = json.load(open(VD + '/words.json')); caps = []
for k, t0 in TL['voice'].items():
    with wave.open(f'{VD}/{k}.wav') as q: a = np.frombuffer(q.readframes(q.getnframes()), '<i2')/32768; sr = q.getframerate()
    a = np.interp(np.arange(0, len(a), sr/SR), np.arange(len(a)), a); sa = W[k]['who'] == 'santa'
    if sa: a = a + .55*lp(a, 230)        # a rounder belly
    else: a = hp(a, 110)
    a /= np.percentile(abs(a), 99.5)
    put(v, t0, a, .62 if sa else .56)
    caps.append({'id': k, 'who': W[k]['who'], 't': t0, 'd': W[k]['d'], 'w': [[p, round(t0 + q, 2)] for p, q in W[k]['w']]}); print(k, t0, '->', round(t0 + W[k]['d'], 2))
json.dump(caps, open(OUT + '/caps.json', 'w'))
env = np.convolve(abs(v).max(1), np.ones(int(.16*SR))/int(.16*SR), 'same'); duck = 1 - .5*np.minimum(1, env/.07); m = reverb(m*duck[:, None]); x = reverb(x*(1 - .35*np.minimum(1, env/.07))[:, None], 1.4, .16); v = reverb(v, .5, .05)
def save(b, name): 
    b = b[:N].copy(); b *= np.minimum(1, (N - np.arange(N))/(.25*SR))[:, None]; b = np.tanh(b)
    with wave.open(f'{OUT}/{name}.wav', 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(b, -1, 1)*32000).astype('<i2').tobytes())
save(m*.7 + x*.75 + v, 'full'); save(x*.75 + v, 'nomusic')
