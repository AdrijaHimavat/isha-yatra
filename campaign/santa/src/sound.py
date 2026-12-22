# Original music and sounds for the Santa reel, made from scratch with numpy (25 s, 120 bpm, C major).
# usage: python3 sound.py OUTDIR  ->  music.wav, sfx.wav
import sys, wave, numpy as np
SR = 44100; T = 25.0; N = int(SR*T); rng = np.random.default_rng(5); OUT = sys.argv[1]
f = lambda m: 440*2**((m - 69)/12)
def new(): return np.zeros((N + SR*3, 2))
def put(b, t, s, g=1, pan=0):
    i = int(t*SR)
    if i >= N or i < 0: return
    b[i:i+len(s), 0] += s[:len(b)-i]*g*(1 - max(0, pan)); b[i:i+len(s), 1] += s[:len(b)-i]*g*(1 + min(0, pan))
def lp(x, fc):   # cheap low-pass through the spectrum
    X = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1/SR); return np.fft.irfft(X/np.sqrt(1 + (q/fc)**4), len(x))
def hp(x, fc): return x - lp(x, fc)
def tt(d): return np.arange(int(d*SR))/SR
def pluck(m, d=.9, br=.5):   # ukulele-like string (Karplus-Strong)
    n = int(SR/f(m)); b = lp(rng.uniform(-1, 1, n), 5200*br + 900); L = int(d*SR); o = np.empty(L); o[:n] = b; k = n
    while k < L:
        p = o[k-n:k]; y = .996*(.5*p + .5*np.roll(p, 1)); m_ = min(n, L - k); o[k:k+m_] = y[:m_]; k += n
    o *= np.minimum(1, (d - tt(d)[:L])/.08); return o/np.max(np.abs(o))
def bell(m, d=1.6, a=1): t = tt(d); w = f(m)*2*np.pi; return a*(np.sin(w*t)*np.exp(-t*3.2) + .45*np.sin(w*2.76*t)*np.exp(-t*6) + .22*np.sin(w*5.4*t)*np.exp(-t*11))*np.minimum(1, t*900)
def pizz(m, d=.35): t = tt(d); w = f(m)*2*np.pi*t; return (np.sin(w) + .4*np.sin(2*w) + .15*np.sin(3*w))*np.exp(-t*13)*np.minimum(1, t*600)
def bass(m, d=.42): t = tt(d); w = f(m)*2*np.pi*t; return np.tanh(1.6*(np.sin(w) + .3*np.sin(2*w)))*np.exp(-t*4.5)*np.minimum(1, t*400)*np.minimum(1, (d - t)/.04)
def kick(): t = tt(.3); return np.sin(2*np.pi*(48*t + 70/18*(1 - np.exp(-t*18))))*np.exp(-t*11)
def clap(): t = tt(.22); x = hp(rng.normal(0, 1, len(t)), 1100); e = sum(np.exp(-np.maximum(0, t - k)*55)*(t >= k) for k in (0, .011, .023)); return x*e*.35
def jing(a=1): t = tt(.17); return a*hp(rng.normal(0, 1, len(t)), 6500)*np.exp(-t*30)*.5 + a*.12*sum(np.sin(2*np.pi*q*t) for q in (5210, 6480, 7730))*np.exp(-t*26)
def pad(ms, d): t = tt(d); e = np.minimum(1, t/.6)*np.minimum(1, (d - t)/.8); return sum(np.sin(2*np.pi*f(m)*t + i) + .5*np.sin(2*np.pi*f(m)*1.004*t) for i, m in enumerate(ms))*e/len(ms)
def temple(d=5.5): t = tt(d); return sum(a*np.sin(2*np.pi*392*r*t)*np.exp(-t*k) for r, a, k in ((1, 1, .8), (1.003, .7, .9), (2.0, .5, 1.5), (2.74, .35, 2.2), (4.1, .15, 4)))*np.minimum(1, t*700)
def reverb(b, sec=1.1, g=.16):
    n = int(sec*SR); ir = rng.normal(0, 1, (n, 2))*np.exp(-np.arange(n)/SR*6.5/sec)[:, None]; M = len(b) + n; o = np.empty_like(b)
    for c in (0, 1): w = lp(ir[:, c], 5000); w /= np.sqrt((w**2).sum()); o[:, c] = b[:, c] + g*np.fft.irfft(np.fft.rfft(b[:, c], M)*np.fft.rfft(w, M), M)[:len(b)]
    return o
C, F, G, Am, Dm, Em = [60, 64, 67, 72], [60, 65, 69, 72], [59, 62, 67, 71], [57, 60, 64, 69], [57, 62, 65, 69], [59, 64, 67, 71]
m, x = new(), new()
def groove(t0, chords, drums=1, g=1):   # one chord per half bar (1 s)
    for k, ch in enumerate(chords):
        t = t0 + k
        for j, (o, up) in enumerate(((0, 0), (.25, 1), (.375, 0), (.625, 1), (.75, 0), (.875, 1))):
            for i, n in enumerate(ch[::-1] if up else ch): put(m, t + o + i*.011 + rng.uniform(0, .004), pluck(n, .5, .6 if j else .85), g*(.16 if up else .2), -.25)
        r = ch[0] - 24 if ch[0] > 58 else ch[0] - 12; r = {tuple(C): 36, tuple(F): 41, tuple(G): 43, tuple(Am): 45, tuple(Dm): 38, tuple(Em): 40}[tuple(ch)]
        put(m, t, bass(r), .34*g); put(m, t + .375, bass(r + 7, .2), .2*g); put(m, t + .5, bass(r + 12, .3), .26*g)
        if drums:
            put(m, t, kick(), .55); put(m, t + .5, clap(), .5, .1); 
            if drums > 1: put(m, t + .75, kick(), .35)
            for h in range(8): put(m, t + h*.125, jing(1 if h % 2 == 0 else .55), .16, .3)
def tune(t0, notes, g=.17, inst=bell):
    t = t0
    for n, d in notes:
        if n: put(m, t, inst(n), g, .15)
        t += d
E8, Q = .25, .5
groove(0, [C, Am, F]); tune(0, [(79, E8), (76, E8), (81, E8), (79, E8), (84, Q), (83, E8), (81, E8), (79, E8), (77, E8), (81, E8), (84, E8)])
groove(3, [G, C, G], 2); tune(3, [(83, E8), (79, E8), (74, E8), (79, E8), (88, Q), (84, E8), (79, E8), (86, E8), (83, E8), (79, Q)])
# lost: tiptoe pizzicato
for k, (a, ch) in enumerate([(45, Am), (43, Em), (41, F), (40, Em)]):
    for j in range(4): put(m, 6 + k + j*.25, pizz(a + (0, 7, 12, 7)[j]), .3 if j % 2 == 0 else .2, -.2)
    for j in (1, 3): [put(m, 6 + k + j*.25, pizz(n + 12, .2), .09, .2) for n in ch[1:]]
    put(m, 6 + k, kick(), .32); [put(m, 6 + k + h*.25, jing(.5), .12, .3) for h in range(4)]
tune(6, [(76, E8), (75, E8), (76, Q), (71, E8), (70, E8), (71, Q), (72, E8), (69, E8), (65, E8), (69, E8), (68, E8), (71, E8), (None, Q)], .22, pizz)
# the climb: it opens up
groove(10, [F, G, Am], 1, .85); put(m, 10, pad([53, 60, 65, 69], 1.3), .2); put(m, 11, pad([55, 59, 62, 67], 1.3), .22); put(m, 12, pad([57, 60, 64, 72], 1.0), .24); tune(10, [(81, Q), (84, Q), (83, Q), (86, Q), (88, E8), (89, E8), (91, E8), (93, E8)], .17)
# silence, then joy
groove(17, [C, G, Am, F, C, G, F], 2); tune(17, [(84, E8), (88, E8), (91, Q), (86, E8), (83, E8), (86, Q), (84, E8), (81, E8), (88, E8), (84, E8), (81, Q), (77, E8), (81, E8), (88, E8), (84, E8), (91, Q), (86, E8), (83, E8), (79, E8), (83, E8), (84, E8), (81, E8), (84, E8), (86, E8)], .18)
for n in (48, 55, 60, 64, 67, 72, 84): put(m, 24, pluck(n, 1.4, .8), .2)
put(m, 24, bell(96, 1.6), .12); put(m, 24, kick(), .5); put(m, 24, bass(36, .9), .35)
# sounds
def buzz(d=.42): t = tt(d); return np.sign(np.sin(2*np.pi*155*t))*.25*(np.sin(2*np.pi*24*t) > -.4)*np.minimum(1, (d - t)*40)
def ping(q): t = tt(.35); return (np.sin(2*np.pi*q*t) + .4*np.sin(2*np.pi*2*q*t))*np.exp(-t*14)
def pop(q=520): t = tt(.12); return np.sin(2*np.pi*(q*t + q*2.2*t*t))*np.exp(-t*34)
def whoosh(d=.5): t = tt(d); return (lp(rng.normal(0, 1, len(t)), 1700))*np.sin(np.pi*t/d)**2*2.2
def crunch(): t = tt(.13); return hp(rng.normal(0, 1, len(t)), 1500)*np.exp(-t*30)*(rng.uniform(0, 1, len(t)) > .55)
for t in (0, .5, 1.5): put(x, t, lp(buzz(), 900), .5)
for i, t in enumerate((.05, .3, .5, .75, .95, 1.1, 1.3, 1.45, 1.6, 1.8, 1.95, 2.1, 2.3, 2.45, 2.6, 2.75)): put(x, t, ping([1318, 1568, 1760, 2093][i % 4]), .1, (-.5, .5, 0)[i % 3])
for t in (2.78, 5.78, 9.78, 16.85, 19.8, 22.3): put(x, t, whoosh(), .3)
for k in range(8): put(x, 3 + k*.375, pop(180 + 30*(k % 2)), .16)          # hooves
for k in range(5): put(x, 6.1 + k*.698, crunch(), .3, .25)
t = tt(.55); put(x, 8.0, np.sin(2*np.pi*(260*t + 40*np.sin(2*np.pi*7*t)/7))*np.exp(-t*6), .3)   # boing
put(x, 13.02, temple(), .34); 
for k in range(6): put(x, 13.4 + k*.23, pop(760 - 70*k), .1, (-.3, .3)[k % 2])
t = tt(4.2); w = lp(rng.normal(0, 1, len(t)), 420); put(x, 12.9, w/np.max(np.abs(w))*np.sin(np.pi*t/4.2)**1.2, .05)      # soft wind
for k, n in enumerate((84, 88, 91, 96)): put(x, 17 + k*.07, bell(n, 1.2), .1)
for t_ in (20.25, 21.0, 21.75): put(x, t_, pop(640), .22)
for k, n in enumerate((79, 84, 88)): put(x, 22.5 + k*.08, bell(n, 1.2), .1)
def save(b, name, peak):
    b = b[:N].copy(); e = np.minimum(1, (N - np.arange(N))/(.35*SR)); b *= e[:, None]; b *= peak/np.max(np.abs(b)); b = np.tanh(b*1.15)/np.tanh(1.15)
    with wave.open(f'{OUT}/{name}.wav', 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(b, -1, 1)*32000).astype('<i2').tobytes())
g = np.ones(len(m)); a, b_ = int(12.96*SR), int(16.96*SR); g[a:b_] = np.exp(-np.arange(b_ - a)/SR*7)   # the noise stops
save(reverb(m*g[:, None]), 'music', .85); save(reverb(x, 1.6, .2), 'sfx', .8)
