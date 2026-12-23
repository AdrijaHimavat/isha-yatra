# Original comedy music, sounds and the final mix for "A cow just cancelled Christmas". usage: python3 sound.py VOICEDIR OUTDIR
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
W2 = [(w, TL['voice']['b1'] + q) for w, q in json.load(open(VD + '/words.json'))['b1']['w']]
noise = lambda d: rng.normal(0, 1, int(d*SR))
def moo(t0, g=.2, p=-.3, d=.62): q = tt(d); ph = 2*np.pi*np.cumsum(118 + 60*np.sin(np.pi*q/d)**.8)/SR; put(x, t0, lp(sum(np.sin(ph*h)/h**.7 for h in range(1, 10)), 1100)*np.sin(np.pi*q/d)**.5, g, p)
def thud(t0, g=.6): q = tt(.5); put(x, t0, np.sin(2*np.pi*(46*q + 5*(1 - np.exp(-q*16))))*np.exp(-q*6) + .3*lp(noise(.5)[:len(q)], 900)*np.exp(-q*14), g)
def clop(t0, g=.3, p=0): q = tt(.07); put(x, t0, (np.sin(2*np.pi*520*q) + .6*np.sin(2*np.pi*870*q))*np.exp(-q*75), g, p)
def boing(t0, g=.2): q = tt(.4); put(x, t0, np.sin(2*np.pi*np.cumsum(260 + 130*np.sin(2*np.pi*11*q)*np.exp(-q*5))/SR)*np.exp(-q*7), g)
def rip(t0, d=.16, g=.5): q = tt(d); put(x, t0, hp(rng.normal(0, 1, len(q)), 1800)*(.5 + .5*np.sign(np.sin(2*np.pi*90*q)))*np.sin(np.pi*q/d)**.5, g)
# 1. the tug, the snatch, the chase: loud from the first sample
thud(0, .5); put(m, 0, brass((48, 60, 64, 67), .16), .3); [put(x, .04 + i*.075, sweep(300 + 60*i, 420 + 60*i, .06), .1) for i in range(5)]
rip(.4); q = sweep(420, 1900, .22); put(x, .42, q, .2); thud(.44, .6); boing(.55)
jingle(.44, JB[:4], .184)
for k in range(18): clop(.95 + k*.119 + (.03 if k % 3 == 2 else 0), .34, -.2 + .4*(k % 2))
moo(1.0, .12, .2, .5)
# 2. the record scratches. She chews, he counts the reindeer
for a, b, t_, d in ((900, 260, 3.4, .1), (300, 1300, 3.5, .08), (1500, 180, 3.58, .16)): q = sweep(a, b, d); put(x, t_, lp(np.sign(q)*.5 + rng.normal(0, .35, len(q)), 3800), .4)
jingle(3.72, JB[4:8], .206, 'sneaky')
for t_ in (3.5, 3.92, 4.35, 4.75): q = tt(.13); put(x, t_, hp(rng.normal(0, 1, len(q)), 1500)*np.exp(-q*30)*(rng.uniform(0, 1, len(q)) > .55), .34, .25)
moo(6.72, .2, .4, .5)
# 3. the game
jingle(7.1, JB[8:14], .225)
for t_, n in ((8.05, 84), (9.05, 88), (9.35, 91), (11.3, 88)): put(x, t_, bell(n, .5), .2)
q = tt(.5); [put(x, 11.9 + i*.07, bell(n, .6), .15) for i, n in enumerate((76, 79, 84, 88))]
jingle(12.5, [(G, 'G1 F1 D1 C1')], .27, 'lazy')
# 4. silence
put(x, 13.62, temple(), .3); t = tt(4.8); w = lp(rng.normal(0, 1, len(t)), 420); put(x, 13.6, w/np.max(abs(w))*np.sin(np.pi*t/4.8), .045)
# 5. joy, and she is back
jingle(18.4, JB[:4] + JB[13:16], .21); thud(18.56, .4); thud(18.9, .6)
for k in range(13): clop(21.4 + k*.119, .32, -.7 + .11*k)
moo(21.5, .2, 0, .5); rip(21.95, .1, .2)
for i, n in enumerate((48, 55, 60, 64, 67, 72, 84)): put(m, 24.1 + i*.004, pluck(n, .25, .8), .2)
put(m, 24.1, kick(), .5)
def whoosh(d=.42): t = tt(d); return lp(rng.normal(0, 1, len(t)), 1900)*np.sin(np.pi*t/d)**2*2.2
for t_ in (.85, 2.0, 4.85, 7.0, 8.4, 9.7, 11.1, 12.4, 18.3, 19.85): put(x, t_, whoosh(), .24)
for t_ in (W2[3][1], W2[4][1]): thud(t_, .22)
# voices
W = json.load(open(VD + '/words.json')); caps = []
for k, t0 in TL['voice'].items():
    with wave.open(f'{VD}/{k}.wav') as q: a = np.frombuffer(q.readframes(q.getnframes()), '<i2')/32768; sr = q.getframerate()
    a = np.interp(np.arange(0, len(a), sr/SR), np.arange(len(a)), a); sa = W[k]['who'] == 'santa'
    if sa: a = a + .55*lp(a, 230)        # a rounder belly
    else: a = hp(a, 110)
    a /= np.percentile(abs(a), 99.5)
    put(v, t0, a, .68 if sa else .66)
    caps.append({'id': k, 'who': W[k]['who'], 't': t0, 'd': W[k]['d'], 'w': [[p, round(t0 + q, 2)] for p, q in W[k]['w']]}); print(k, t0, '->', round(t0 + W[k]['d'], 2))
json.dump(caps, open(OUT + '/caps.json', 'w'))
env = np.convolve(abs(v).max(1), np.ones(int(.16*SR))/int(.16*SR), 'same'); duck = 1 - .62*np.minimum(1, env/.07); m = reverb(m*duck[:, None]); x = reverb(x*(1 - .35*np.minimum(1, env/.07))[:, None], 1.4, .16); v = reverb(v, .5, .05)
def save(b, name): 
    b = b[:N].copy(); b *= np.minimum(1, (N - np.arange(N))/(.25*SR))[:, None]; b = np.tanh(b)
    with wave.open(f'{OUT}/{name}.wav', 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(b, -1, 1)*32000).astype('<i2').tobytes())
save(m*.7 + x*.75 + v, 'full'); save(x*.75 + v, 'nomusic')
