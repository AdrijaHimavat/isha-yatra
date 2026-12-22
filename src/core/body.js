/* ================= People: one smooth body per person, moved by 18 bones =================
   Everything is drawn in one go: skin, hair, clothes and garlands share one mesh, coloured through a small palette.
   Shapes are built once per kind of person (gender, outfit, accessory) and shared. Poses say where hands, feet, hips and
   head go; elbows and knees follow by themselves, so palms really meet in namaskar and feet stay on the ground.
   Side 0 is the person's right (x < 0 when facing +z), side 1 the left. */
const BODY = (() => {
  const P = {skin: 0, lip: 1, white: 2, dark: 3, hair: 4, gold: 5, cloth: 6, sash: 7, pant: 8, cream: 9, red: 10, brown: 11, a: 12, b: 13, c: 14, light: 15, blush: 16};
  /* a chubby doll: the round head is half of the height, the body is short and soft. Shapes are described on a tall figure (easier to
     read: hips at 1.02, shoulders at 1.585) and every point is then moved onto the doll by DOLL. The head keeps its own small units. */
  const HEAD = 3.1, HX = .139, HY = .131, HZ = .136, YM = [[0, 0], [.085, .085], [.55, .235], [1.02, .37], [1.16, .5], [1.34, .65], [1.585, .8], [1.66, .87], [1.72, .9], [2.2, 1.3]];
  const dY = y => { let i = 0; while (i < YM.length - 2 && YM[i + 1][0] < y) i++; const a = YM[i], b = YM[i + 1]; return a[1] + (b[1] - a[1])*(y - a[0])/(b[0] - a[0]); };
  const B = {pelvis: 0, spine: 1, chest: 2, neck: 3, head: 4, eyes: 5, ua: 6, fa: 8, hand: 10, th: 12, sh: 14, ft: 16};
  const EY = 1.86, HC = [0, 1.875, .012], L1 = .325, L2 = .3, SHY = 1.585, shX = f => f ? .18 : .205, AK = .66;
  const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a)/(b - a))); return t*t*(3 - 2*t); }, mix = (a, b, t) => a + (b - a)*t, PI = Math.PI;
  const TAB = {m: [[.8, .15, .115, 0], [.9, .168, .128, 0], [1.0, .182, .138, .002], [1.1, .188, .144, .006], [1.2, .184, .14, .008], [1.32, .18, .13, .006], [1.45, .182, .12, .004], [1.54, .184, .11, 0], [1.605, .172, .094, -.004], [1.65, .125, .078, -.006], [1.7, .07, .064, -.002], [1.8, .05, .05, 0]],
    f: [[.8, .16, .125, 0], [.9, .176, .136, 0], [1.0, .186, .142, .001], [1.1, .182, .138, .004], [1.2, .168, .126, .004], [1.32, .16, .118, .005], [1.43, .162, .116, .006], [1.54, .164, .104, .002], [1.605, .155, .087, -.004], [1.65, .112, .073, -.006], [1.7, .064, .06, -.002], [1.8, .045, .046, 0]]};
  const prof = (T, y) => { let i = 0; while (i < T.length - 2 && T[i + 1][0] < y) i++; const p1 = T[i], p2 = T[i + 1], p0 = T[Math.max(0, i - 1)], p3 = T[Math.min(T.length - 1, i + 2)], t = Math.max(0, Math.min(1, (y - p1[0])/(p2[0] - p1[0])));
    return [1, 2, 3].map(k => .5*(2*p1[k] + (p2[k] - p0[k])*t + (2*p0[k] - 5*p1[k] + 4*p2[k] - p3[k])*t*t + (3*p1[k] - p0[k] - 3*p2[k] + p3[k])*t*t*t)); };
  const sq = v => Math.sign(v)*Math.pow(Math.abs(v), .86);
  const skinAt = (T, y, a, off) => { const r = prof(T, y); return [(r[0] + off)*sq(Math.cos(a)), y, r[2] + (r[1] + off)*sq(Math.sin(a))]; };
  const NEW = {L1: L1*AK, L2: L2*AK, HIP: .37, SHY: .8, CH: .65, HD: .86, HO: .115, T1: .145, T2: .14, shX: f => f ? .2 : .215};
  const DOLL = {torso: q => { const k = ss(1.4, 1.64, q[1]); return [q[0]*mix(1.54, 1.03, k), dY(q[1]), q[2]*mix(1.62, 1.35, k)]; },
    leg: i => q => { const g = i ? 1 : -1; return [g*NEW.HO + (q[0] - g*.1)*1.45, dY(q[1]), q[2]*1.45]; }, foot: i => q => { const g = i ? 1 : -1; return [g*NEW.HO + (q[0] - g*.1)*1.55, q[1]*1.35, q[2]*.88]; },
    arm: (i, f) => q => { const g = i ? 1 : -1; return [g*NEW.shX(f) + (q[0] - g*shX(f))*1.42, NEW.SHY + (q[1] - SHY)*AK, q[2]*1.42]; }, raw: q => q};
  // --- which bones carry a point of the body or of the clothes
  const torsoW = (x, y) => { const s1 = ss(1.05, 1.2, y), s2 = ss(1.22, 1.4, y), s3 = ss(1.64, 1.71, y), w = [[B.pelvis, 1 - s1], [B.spine, s1*(1 - s2)], [B.chest, s2*(1 - s3)], [B.neck, s3]]; const u = ss(.13, .2, Math.abs(x))*ss(1.44, 1.56, y)*.45; if (u > .01) { w.forEach(q => q[1] *= 1 - u); w.push([B.ua + (x > 0 ? 1 : 0), u]); } return w; };
  const skirtW = (x, y) => { if (y > 1.03) return torsoW(0, y); const f = ss(1.04, .8, y)*.94, l = ss(-.085, .085, x), k = ss(.66, .44, y); return [[B.pelvis, 1 - f], [B.th, f*(1 - l)*(1 - k)], [B.th + 1, f*l*(1 - k)], [B.sh, f*(1 - l)*k], [B.sh + 1, f*l*k]]; };
  const legW = i => (x, y) => { const p = ss(.92, 1.05, y)*.6, k = ss(.61, .49, y); return [[B.pelvis, p], [B.th + i, (1 - p)*(1 - k)], [B.sh + i, (1 - p)*k]]; };
  const armW = i => (x, y) => { const e = SHY - L1, c = ss(1.6, 1.68, y)*.5, k = ss(e + .055, e - .055, y), h = ss(e - L2 + .03, e - L2 - .02, y); return [[B.chest, c], [B.ua + i, (1 - c)*(1 - k)], [B.fa + i, (1 - c)*k*(1 - h)], [B.hand + i, (1 - c)*k*h]]; };
  const one = b => { const w = () => [[b, 1]]; w.head = b === B.head || b === B.eyes; return w; };   // the head and the eyes are drawn in their own units

  class Shape { constructor(){ this.W = DOLL.torso; this.k = 1.35; this.pos = []; this.nor = []; this.idx = []; this.si = []; this.sw = []; this.pal = []; }
    // a patch of nu × nv points; wrap joins its first and last column
    surf(nu, nv, fn, pal, wfn, wrap){ const n0 = this.pos.length/3, cols = wrap ? nu : nu + 1, p = [];
      for (let j = 0; j <= nv; j++) for (let i = 0; i < cols; i++) { const q = fn(i/nu, j/nv), e = wfn.head ? q : this.W(q); p.push(e[0], e[1], e[2]); let w = wfn(q[0], q[1], q[2]).filter(k => k[1] > .003).sort((a, b) => b[1] - a[1]).slice(0, 4); const sum = w.reduce((a, k) => a + k[1], 0); while (w.length < 4) w.push([0, 0]); this.si.push(...w.map(k => k[0])); this.sw.push(...w.map(k => k[1]/sum)); this.pal.push(pal); }
      const nn = new Float32Array(p.length), t = [];
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j*cols + i, b = j*cols + (i + 1) % cols, c = a + cols, d = b + cols; t.push(a, c, b, b, c, d); }
      for (let k = 0; k < t.length; k += 3) { const [a, b, c] = [t[k]*3, t[k + 1]*3, t[k + 2]*3], ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2], x = uy*vz - uz*vy, y = uz*vx - ux*vz, z = ux*vy - uy*vx; for (const q of [a, b, c]) { nn[q] += x; nn[q + 1] += y; nn[q + 2] += z; } this.idx.push(n0 + t[k], n0 + t[k + 1], n0 + t[k + 2]); }
      for (let k = 0; k < nn.length; k += 3) { const l = Math.hypot(nn[k], nn[k + 1], nn[k + 2]) || 1; this.nor.push(nn[k]/l, nn[k + 1]/l, nn[k + 2]/l); }
      for (const v of p) this.pos.push(v); }
    ball(x, y, z, rx, ry, rz, pal, wfn, nu = 6, nv = 4){ const W = this.W, w0 = wfn; if (!w0.head) { const o = [x, y, z], k = this.W === DOLL.raw ? 1 : this.k; [x, y, z] = W(o); rx *= k; ry *= k; rz *= k; wfn = () => w0(o[0], o[1], o[2]); this.W = DOLL.raw; } this.surf(nu, nv, (u, v) => { const a = u*2*PI, b = v*PI; return [x + rx*Math.sin(b)*Math.cos(a), y + ry*Math.cos(b), z + rz*Math.sin(b)*Math.sin(a)]; }, pal, wfn, true); this.W = W; }
    // a tube through rings [y, radiusX, radiusZ, centreX, centreZ]
    tube(R, nu, nv, pal, wfn, fold){ this.surf(nu, nv, (u, v) => { const f = v*(R.length - 1), i = Math.min(R.length - 2, Math.floor(f)), t = f - i, a = R[i], b = R[i + 1], g = k => { const z = R[Math.max(0, i - 1)][k], w = R[Math.min(R.length - 1, i + 2)][k]; return .5*(2*a[k] + (b[k] - z)*t + (2*z - 5*a[k] + 4*b[k] - w)*t*t + (3*a[k] - z - 3*b[k] + w)*t*t*t); }, an = u*2*PI, y = mix(a[0], b[0], t), k = fold ? fold(an, y) : 0; return [g(3) + (g(1) + k)*Math.cos(an), y, g(4) + (g(2) + k)*Math.sin(an)]; }, pal, wfn, true); }
    geometry(){ const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.sw, 4)); g.setAttribute('isyB', new THREE.Float32BufferAttribute(this.pal, 1)); g.setIndex(this.idx); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 1.6); g.userData.shared = true; return g; } }

  // --- the head: an egg with a jaw, a nose, eye hollows; everything on the face is laid on this surface
  const AX = HX*HX, AY = HY*HY, AZ = HZ*HZ;
  const headP = (th, ph, off = 0, raw) => { const s = Math.sin(ph), c = Math.cos(ph), j = ss(-.05, -1, s), f = Math.cos(th); let x = HX*c*Math.sin(th)*(1 - .05*j), y = HY*s, z = HZ*c*f;
    if (!raw && f > 0) { const ax = Math.abs(x); z += .0075*Math.exp(-((x/.0095)**2) - (((y + .029)/.007)**2)) + .004*Math.exp(-(((ax - .078)/.03)**2) - (((y + .045)/.026)**2)); }
    const l = Math.hypot(x/AX, y/AY, z/AZ) || 1; return [HC[0] + x + off*x/AX/l, HC[1] + y + off*y/AY/l, HC[2] + z + off*z/AZ/l]; };
  const faceP = (x, y, off) => { const yr = y - HC[1], ph = Math.asin(Math.max(-1, Math.min(1, yr/HY))), j = ss(-.05, -1, Math.sin(ph)), th = Math.asin(Math.max(-1, Math.min(1, x/(HX*Math.cos(ph)*(1 - .05*j) + 1e-5)))), p = headP(th, ph); return [x, y, p[2] + off]; };

  function make(o, hi){   // o: gender, style, beard, acc, divine, robe
    const H = one(B.head), S = new Shape(), f = o.gender === 'f', T = TAB[o.gender], n = (a, b) => hi ? a : b, X = shX(f), robe = o.robe;
    const line = (x0, x1, yf, hf, off, pal, w, nu) => S.surf(nu || n(8, 3), 1, (u, v) => { const x = mix(x0, x1, u); return faceP(x, yf(u) + (v - .5)*hf(u), off); }, pal, w);
    /* head, face, hair */
    S.surf(n(40, 14), n(32, 10), (u, v) => { const q = u*2 - 1; return headP(PI*(.42*q + .58*q*q*q), PI/2 - v*PI); }, P.skin, H, true);
    S.tube([[1.74, .066, .06, 0, -.002], [1.62, .09, .07, 0, -.004]], n(14, 7), 1, P.skin, one(B.chest));
    for (const s of [-1, 1]) { S.ball(s*.141, 1.862, -.004, .013, .026, .017, P.skin, H, n(9, 5), n(6, 3));
      if (f) S.ball(s*.15, 1.832, .002, .0075, .0095, .0075, P.gold, H);
      const ex = s*.056, E1 = one(B.eyes), RX = .0168, RY = .0222, oval = (cx, cy, rx, ry, off, pal, w, nu, nv = 1) => S.surf(nu, nv, (u, v) => { const a = u*2*PI; return faceP(cx + Math.cos(a)*rx*v, cy + Math.sin(a)*ry*v, off); }, pal, w, true);
      line(ex - .0175, ex + .0175, u => EY - .007*Math.sin(PI*u) - .001, u => .0036*Math.sin(PI*(.1 + u*.8)), .0022, P.dark, H);   // the closed eye: a small happy curve, hidden while the eye is open
      oval(ex, EY, RX, RY, .0034, P.dark, E1, n(20, 8), n(3, 1));
      if (hi) { oval(ex, EY - .0078, RX*.7, RY*.45, .0044, P.brown, E1, 14); oval(ex + .0055, EY + .009, .0064, .0074, .0054, P.white, E1, 12); oval(ex - .0062, EY - .0085, .0032, .0036, .0054, P.white, E1, 8); }
      else oval(ex + .0055, EY + .009, .0068, .0078, .0054, P.white, E1, 5);
      if (f) for (const k of hi ? [0, 1] : [0]) S.surf(4, 1, (u, v) => { const a = .62 - k*.42, q = RX*.9 + u*.0085; return faceP(ex + s*Math.cos(a)*q, EY + Math.sin(a)*(q + .004) + (v - .5)*.0036*(1 - u*.8), .0046); }, P.dark, E1);
      line(s*.044, s*.066, u => EY + .037 + .005*Math.sin(PI*(.1 + u*.85)), u => (f ? .0036 : .0052)*Math.sin(PI*(.14 + u*.74)), .0035, P.hair, H);
      oval(s*.088, 1.8245, .0165, .0108, .0022, P.blush, H, n(16, 7)); }
    // a small smile
    line(-.0165, .0165, u => 1.8245 + .0085*(2*u - 1)**2, u => .0044*Math.sin(PI*(.16 + u*.68)), .0034, P.lip, H, n(14, 5));
    if (f) S.surf(10, 1, (u, v) => { const a = u*2*PI; return faceP(Math.cos(a)*v*.0062, 1.915 + Math.sin(a)*v*.0062, .003); }, P.red, H);
    else { for (const dy of [0, .0085, .017]) line(-.022, .022, () => 1.916 + dy, () => .004, .0028, P.cream, H); S.surf(8, 1, (u, v) => { const a = u*2*PI; return faceP(Math.cos(a)*v*.0055, 1.9245 + Math.sin(a)*v*.0055, .0042); }, P.red, H); }
    const hl = q => { const a = Math.abs(q), front = f ? .7 - .3*ss(-.75, .8, q) + .16*ss(.35, 1, a)*ss(1.2, .8, a) : .6 + .075*Math.sin(q*8.5 + .6)*ss(1.1, .6, a) + .05*q; return mix(mix(front, .1, ss(.78, 1.2, a)), f ? -.66 : -.52, ss(1.34, 1.72, a)); };   // girls: a fringe swept to one side; boys: a tousled one
    S.surf(n(44, 16), n(13, 6), (u, v) => { const th = u*2*PI - PI, ph = mix(PI/2, hl(th), v), top = 1 - v; let k = (f ? .0135 : .015) + .008*Math.sin(PI*v*.9) + .0014*Math.sin(th*26 + v*7)*v; k *= 1 - ss(.82, 1, v)*.8; const p = headP(th, ph, 0, true); return headP(th, ph, k, true); }, P.hair, H, true);
    if (f) { S.ball(0, 1.962, -.118, .062, .058, .054, P.hair, H, n(16, 8), n(11, 6)); const m = n(18, 9); for (let i = 0; i < m; i++) { const a = i/m*2*PI; S.ball(Math.cos(a)*.056, 1.947 + Math.sin(a)*.036, -.1 - Math.sin(a)*.044, .0125, .0125, .0125, i % 2 ? P.cream : P.white, H, 5, 3); } }
    if (o.beard) for (const [m, ph, w, q] of [[10, -.72, .95, .022], [7, -.98, .85, .027]]) for (let i = 0; i < m; i++) { const k = i/(m - 1)*2 - 1, c = headP(k*w, ph + .16*k*k, 0, true), z = q*(1 - .3*k*k); S.ball(c[0], c[1], c[2], z*1.1, z, z*.8, P.hair, H, n(12, 6), n(8, 4)); }   // a small cloud of a beard
    else if (!f && hi && o.acc !== 9 && !o.divine) for (const [x, z, h, t] of [[-.012, .022, .034, -.55], [.01, .014, .042, .2], [.03, .002, .032, .8]]) S.surf(6, 4, (u, v) => { const a = u*2*PI, q = .0155*(1 - v*v*.75)*(v > .98 ? .1 : 1); return [x + Math.sin(t)*h*v + Math.cos(a)*q, 2.008 + h*v*Math.cos(t), z + .03*v*v + Math.sin(a)*q]; }, P.hair, H, true);   // a tuft that never lies flat
    /* arms and hands */
    const bare = robe || (!f && o.style === 1), short = !robe && f && o.style !== 1;
    for (const i of [0, 1]) { const s = i ? 1 : -1, x = s*X, W = armW(i), hw = one(B.hand + i), g = f ? .92 : 1; S.W = DOLL.arm(i, f);
      if (short) S.tube([[1.47, .044, .046, x, 0], [1.35, .037, .038, x, .002], [1.26, .032, .033, x, -.002], [1.18, .032, .034, x, .001], [1.07, .0265, .0275, x, 0], [.965, .0185, .023, x, 0]], n(14, 7), n(18, 8), P.skin, W);
      else if (bare) S.tube([[SHY + .058, .012, .012, x*.93, 0], [SHY + .042, .047*g, .046*g, x*.95, 0], [SHY - .01, .055*g, .056*g, x, 0], [1.46, .047*g, .049*g, x, 0], [1.35, .043*g, .044*g, x, .002], [1.26, .037*g, .038*g, x, -.002], [1.18, .037*g, .039*g, x, .001], [1.07, .03*g, .031*g, x, 0], [.965, .021*g, .026*g, x, 0]], n(14, 7), n(24, 10), P.skin, W);
      else S.tube([[1.07, .029*g, .03*g, x, 0], [.965, .021*g, .026*g, x, 0]], n(10, 5), 2, P.skin, W);
      if (!bare) { const wr = (a, y) => .0022*Math.sin(y*95 + a*2) + .0016*Math.sin(y*47 - a*3); const c = o.style === 2 && f ? P.sash : short ? P.b : P.cloth;
        if (short) { S.tube([[SHY + .05, .018, .018, x*.88, -.004], [SHY + .037, .05, .05, x*.92, -.003], [SHY - .012, .06, .061, x, 0], [1.47, .056, .058, x, 0], [1.41, .054, .056, x, 0]], n(16, 8), n(9, 5), c, W, wr); S.tube([[1.424, .0555, .0575, x, 0], [1.405, .0555, .0575, x, 0]], n(16, 8), 1, P.gold, W); }
        else { S.tube([[SHY + .056, .02, .02, x*.86, -.004], [SHY + .043, .056*g, .056*g, x*.91, -.003], [SHY - .012, .066*g, .068*g, x, 0], [1.45, .061*g, .063*g, x, 0], [1.33, .056*g, .058*g, x, 0], [1.24, .052*g, .054*g, x, 0], [1.12, .049*g, .052*g, x, 0], [.995, .046*g, .05*g, x, 0]], n(16, 8), n(24, 9), c, W, wr); S.tube([[.995, .046*g, .05*g, x, 0], [.99, .02, .02, x, 0]], n(16, 8), 1, c, W); } }
      if (f) for (const dy of hi ? [0, .013, .026] : [.01]) S.tube([[1.0 + dy - .02, .0275, .031, x, 0], [1.0 + dy - .015, .0295, .033, x, 0], [1.0 + dy - .01, .0275, .031, x, 0]], n(12, 6), 2, i && dy ? P.red : P.gold, W);
      S.W = DOLL.raw; { const wx = s*NEW.shX(f), y0 = NEW.SHY - NEW.L1 - NEW.L2; S.ball(wx, y0 - .052, .004, .052*g, .074*g, .066*g, P.skin, hw, n(14, 7), n(10, 5)); S.ball(wx - s*.012, y0 - .03, .058*g, .024*g, .036*g, .026*g, P.skin, hw, n(8, 5), n(6, 4)); } }
    S.W = DOLL.torso;
    /* legs and feet */
    const skirt = robe || (f && o.style !== 1) || (!f && o.style === 1);
    for (const i of [0, 1]) { const s = i ? 1 : -1, x = s*.1, W = legW(i), F = one(B.ft + i); S.W = DOLL.leg(i);
      S.tube([[.62, .056, .06, x, 0], [.55, .05, .056, x, .004], [.44, .049, .058, x, -.012], [.3, .042, .05, x, -.01], [.16, .031, .036, x, -.004], [.07, .033, .04, x, -.006]], n(12, 6), n(12, 5), P.skin, (a, y) => { const k = ss(.13, .08, y); return W(a, y).map(q => [q[0], q[1]*(1 - k)]).concat([[B.ft + i, k]]); });
      S.W = DOLL.foot(i); S.surf(n(14, 7), n(10, 5), (u, v) => { const a = u*2*PI, k = Math.sqrt(Math.max(0, 1 - (2*v - 1)**2)), z = mix(-.07, .15, v), w = .056*Math.pow(k, .75), h = (.075 - .02*v)*Math.pow(k, .6); return [x + s*.006*v + Math.cos(a)*Math.max(.004, w), .012 + h*(.5 + .5*Math.sin(a)), z]; }, P.skin, F, true);
      S.W = DOLL.leg(i);
      if (!skirt) { const c = f ? P.sash : P.pant; S.tube([[.93, .06, .066, x*.9, -.012], [.86, .074, .08, x*.96, -.008], [.78, .078, .085, x, -.003], [.62, .073, .08, x, 0], [.5, .067, .073, x, 0], [.35, .061, .066, x, -.006], [.2, .053, .058, x, -.004], [.115, .047, .055, x, 0]], n(16, 8), n(22, 8), c, W, (a, y) => .0035*Math.sin(y*60 + a*2)*ss(.5, .15, y) + .003*Math.sin(a*5 + y*8)); } }
    S.W = DOLL.torso;
    /* clothes */
    const shell = (y0, y1, off, pal, nv, fold, W = torsoW, a0 = 0, a1 = 1) => S.surf(n(36, 16), n(nv, Math.ceil(nv/2.6)), (u, v) => { const y = mix(y0, y1, v), a = mix(a0, a1, u)*2*PI; return skinAt(T, y, a, off + (fold ? fold(a, y) : 0)); }, pal, W, a0 === 0 && a1 === 1);
    // a skirt or a long shirt: follows the hips, then falls and widens
    const gown = (y0, y1, off, rx, rz, pal, fold, nv = 26) => S.surf(n(52, 20), n(nv, Math.ceil(nv/3)), (u, v) => { const y = mix(y0, y1, v), a = u*2*PI, k = ss(1.0, .5, y), l = ss(1.02, .94, y), q = skinAt(T, Math.max(y, .97), a, off), e = Math.max(0, Math.min(1, (1.0 - y)/(1.0 - y1 + 1e-6))), g = fold(a, y)*(.15 + .85*e)*ss(1.1, .9, y); const bx = (rx + g)*Math.cos(a), bz = (rz + g)*Math.sin(a) - .004; return [mix(q[0], mix(q[0], bx, Math.pow(e, .8)) + g*Math.cos(a)*(1 - e), l), y, mix(q[2], mix(q[2], bz, Math.pow(e, .8)) + g*Math.sin(a)*(1 - e), l)]; }, pal, skirtW, true);
    // a length of cloth across the chest: high on the left shoulder, low on the right hip
    const sash = (off, y0, amp, w, pal, edge, fold = .005) => { const pt = (a, k, o2) => { const y = y0 + amp*Math.cos(a) + k*w*(1 - .25*Math.cos(a)); return skinAt(T, Math.min(y, 1.672), a, off + o2 + .016*Math.max(0, Math.cos(a))**3 + fold*Math.sin(k*9 + Math.sin(a*2)*1.2)); };
      S.surf(n(44, 18), n(10, 3), (u, v) => pt(u*2*PI, 1 - 2*v, 0), pal, torsoW, true); if (edge) for (const k of [-1, 1]) S.surf(n(44, 18), 1, (u, v) => pt(u*2*PI, k*(1.01 - .14*v), .0022), edge, torsoW, true); };
    const tail = (x0, w, y0, y1, side, off, pal, edge) => { const pt = (u, y, o2) => { const x = x0 + (u - .5)*w*(.75 + .4*ss(1.5, y1, y)), yy = Math.max(y, .97), r = prof(T, Math.min(yy, 1.655)), c = Math.max(-.97, Math.min(.97, x/(r[0] + off))), z = r[2] + side*(r[1] + off + o2 + .02*ss(1.1, .8, y))*Math.pow(1 - Math.pow(Math.abs(c), 2.3), .44) + side*.007*Math.sin(u*19 + y*3); return [x, y, z]; };
      S.surf(n(12, 5), n(16, 6), (u, v) => pt(u, mix(y0, y1, v), 0), pal, (x, y) => y > 1.0 ? torsoW(0, y) : [[B.pelvis, 1]]); if (edge) S.surf(n(12, 5), 1, (u, v) => pt(u, y1 + .005 + v*.05, .008), edge, (x, y) => y > 1.0 ? torsoW(0, y) : [[B.pelvis, 1]]); };
    const soft = (a, y) => .009*Math.sin(a*9 + y*2) + .006*Math.sin(a*5 - y*3 + 1), creases = (a, y) => .0025*Math.sin(y*38 + a*3) + .002*Math.sin(y*21 - a*2);
    const pleats = (a, y) => { const d = Math.atan2(Math.sin(a - PI/2), Math.cos(a - PI/2)), c = Math.exp(-((d/.5)**2)); return c*.017*Math.sin(d*30) + (1 - c)*(.016*Math.sin(a*9 + y*1.4) + .009*Math.sin(a*5 - y*2)); };
    if (robe || (f && o.style === 1)) shell(1.72, 1.56, .002, P.skin, 6);
    if (robe) { shell(1.655, 1.0, .013, P.a, 16, creases); gown(1.02, .1, .013, .245, .215, P.a, soft); sash(.026, 1.38, .235, .085, P.b, 0, .008); }
    else if (f && o.style === 1) { shell(1.655, 1.0, .013, P.cloth, 18, creases); gown(1.02, .56, .013, .245, .205, P.cloth, soft, 16); gown(.6, .56, .0175, .249, .209, P.gold, soft, 1);
      const pt = (a, k, o2) => skinAt(T, Math.min(1.672, 1.612 - .2*ss(.1, 1, Math.sin(a)) + k*(.045 + .02*Math.sin(a))), a, .024 + o2 + .007*Math.sin(k*8 + a*2)); S.surf(n(26, 10), n(8, 3), (u, v) => pt(-.35 + u*(PI + .7), 1 - 2*v, 0), P.sash, torsoW); for (const x of [-.1, .1]) tail(x, .13, 1.645, .78, -1, .024, P.sash, P.gold); }
    else if (f) { const two = o.style === 2; shell(1.63, 1.235, .009, two ? P.sash : P.b, 11, creases); shell(1.25, 1.232, .0105, P.gold, 1); shell(1.3, 1.02, .001, P.skin, 6); shell(1.72, 1.52, .002, P.skin, 7);
      gown(1.13, .035, .01, two ? .3 : .262, two ? .285 : .235, P.cloth, two ? (a, y) => .021*Math.sin(a*15) : pleats, 30); const w = two ? .1 : .055; gown(.035 + w, .035, .0135, (two ? .3 : .262) + .003, (two ? .285 : .235) + .003, P.gold, two ? a => .021*Math.sin(a*15) : pleats, 2);
      sash(.024, 1.36, .245, two ? .088 : .118, two ? P.light : P.sash, P.gold, .007); tail(.095, two ? .15 : .21, 1.645, two ? .95 : .66, -1, .03, two ? P.light : P.sash, P.gold); }
    else if (o.style === 1) { shell(1.66, .98, 0, P.skin, 20, (a, y) => .006*Math.exp(-(((y - 1.46)/.05)**2))*Math.max(0, Math.sin(a))*(1 - Math.exp(-((Math.cos(a)/.12)**2)))); gown(1.12, .06, .012, .235, .205, P.cream, pleats, 28); gown(.1, .06, .0155, .238, .208, P.cloth, pleats, 2); shell(1.13, 1.09, .017, P.cream, 2, creases);
      sash(.014, 1.38, .235, .062, P.sash, P.gold, .008); tail(.105, .11, 1.645, 1.0, 1, .02, P.sash, P.gold); tail(.105, .11, 1.645, 1.0, -1, .02, P.sash, P.gold); beads(.0085, 34, [P.brown], .19, .008); }
    else { shell(1.668, 1.0, .014, P.cloth, 20, creases); gown(1.02, .57, .014, .225, .19, P.cloth, soft, 16); S.tube([[1.7, .056, .058, 0, -.006], [1.665, .069, .066, 0, -.006]], n(18, 8), 1, P.cloth, torsoW); if (hi) for (let i = 0; i < 4; i++) { const y = 1.6 - i*.05, q = skinAt(T, y, PI/2, .018); S.ball(q[0], y, q[2], .006, .006, .004, P.gold, torsoW, 5, 3); }
      if (o.style === 2) { shell(1.655, 1.03, .029, P.sash, 16, creases, torsoW, .25 + .012, 1.25 - .012); S.tube([[1.705, .061, .063, 0, -.006], [1.66, .078, .074, 0, -.006]], n(18, 8), 1, P.sash, torsoW); } else { sash(.026, 1.37, .24, .07, P.sash, P.gold, .008); tail(.105, .14, 1.645, .9, 1, .032, P.sash, P.gold); } }
    if (f && !robe && hi) beads(.0042, 60, [P.gold], .1, .004);
    /* garlands, beads, shawl, flowers, feather, lotus */
    function beads(r, m, pals, drop, lift){ const M_ = hi ? m : Math.ceil(m/2), rr = hi ? r : r*1.6; for (let i = 0; i < M_; i++) { const a = i/M_*2*PI, fr = ss(.05, 1, Math.sin(a)), y = 1.648 - drop*fr, q = skinAt(T, y, a, .012 + lift + r*.6), x = q[0]*mix(1, .7, fr), pr = prof(T, y), c = Math.min(.96, Math.abs(x)/(pr[0] + .02)), z = Math.sin(a) > 0 ? pr[2] + (pr[1] + .012 + lift + r*.6)*Math.pow(1 - Math.pow(c, 2.3), .44) : q[2]; S.ball(x, y, z, rr, rr, rr, pals[i % pals.length], torsoW, n(6, 4), n(4, 3)); } }
    const acc = o.acc || 0;
    if (acc === 1) beads(.026, 26, [P.a, P.b], .3, .02); else if (acc === 3) beads(.02, 34, [P.white, P.cream], .3, .018); else if (acc === 8) beads(.025, 26, [P.red, P.a], .3, .02);
    else if (acc === 5) { beads(.013, 54, [P.brown], .34, .018); const q = skinAt(T, 1.29, PI/2, .045); S.ball(q[0], 1.285, q[2], .02, .026, .02, P.brown, torsoW, 8, 6); }
    else if (acc === 6) { const pt = (a, k, o2) => skinAt(T, Math.min(1.68, 1.63 - .06*ss(.2, 1, Math.sin(a)) + k*.05), a, .036 + o2 + .008*Math.sin(k*7 + a*3)); S.surf(n(34, 14), n(8, 3), (u, v) => pt(u*2*PI, 1 - 2*v, 0), P.a, torsoW, true); for (const x of [-.09, .09]) tail(x, .13, 1.62, x < 0 ? .92 : 1.02, 1, .044, P.a, P.b); }
    else if (acc === 2) { const m = n(18, 10); for (let i = 0; i < m; i++) { const a = i/m*2*PI, q = headP(a, .74 - .12*Math.cos(a), .021, true), c = [P.a, P.white, P.b, P.c][i % 4]; if (hi) for (let k = 0; k < 5; k++) { const b = k*1.257; S.ball(q[0] + Math.cos(b)*.011*Math.cos(a), q[1] + Math.sin(b)*.011, q[2] - Math.cos(b)*.011*Math.sin(a), .0095, .0095, .0095, c, H, 5, 3); } else S.ball(q[0], q[1], q[2], .018, .018, .018, c, H, 4, 3); S.ball(q[0], q[1], q[2], .007, .007, .007, P.gold, H, 4, 3); } }
    else if (acc === 7 && !robe) { S.surf(4, 8, (u, v) => { const w = (v < .12 ? .003 : .006 + .024*Math.sin(PI*Math.min(1, (v - .12)*1.12)))*(u*2 - 1); return [.075 + v*.075 + w*.9, 1.965 + v*.21, -.045 - v*.05 + w*.35]; }, P.a, H); S.ball(.137, 2.135, -.083, .017, .021, .006, P.gold, H, 8, 5); S.ball(.137, 2.135, -.08, .011, .014, .006, P.b, H, 8, 5); }
    else if (acc === 9 && !robe) { // a soft red hat with a woolly brim, its tip fallen to one side
      const mid = v => [.115*v*v, .07 + .235*v - .11*v*v*v, -.012 - .05*v*v], rim = a => headP(a, .56 - .12*Math.cos(a), .017, true);
      S.surf(n(24, 12), n(12, 6), (u, v) => { const a = u*2*PI, c = mid(v), q = rim(a), rr = .14*Math.pow(1 - v, .8) + .006, k = ss(0, .22, v); return [mix(q[0], HC[0] + c[0] + Math.sin(a)*rr, k), mix(q[1], HC[1] + c[1] + Math.cos(a)*.03*(1 - v), k), mix(q[2], HC[2] + c[2] + Math.cos(a)*rr*1.1, k)]; }, P.a, H, true);
      S.surf(n(30, 14), n(8, 5), (u, v) => { const a = u*2*PI, b = v*2*PI, q = rim(a), k = .02 + .0025*Math.sin(a*17 + b*2); return [q[0] + Math.sin(a)*Math.cos(b)*k, q[1] + Math.sin(b)*k*1.15, q[2] + Math.cos(a)*Math.cos(b)*k]; }, P.b, H, true);
      const t = mid(1); S.ball(HC[0] + t[0] + .008, HC[1] + t[1] - .006, HC[2] + t[2], .034, .033, .034, P.b, H, n(12, 6), n(8, 4)); }
    if (o.divine) { S.surf(n(26, 12), n(6, 3), (u, v) => { const a = u*2*PI, p = headP(a, .62 - .1*Math.cos(a), .02, true), y = p[1] + v*(.075 + .055*Math.pow(Math.max(0, Math.cos(a)), 4) + .012*Math.cos(a*8)); return [p[0]*(1 + .06*v), y, p[2]*(1 + .06*v)]; }, P.gold, H, true); S.tube([[2.03, .075, .075, 0, -.01], [2.09, .058, .058, 0, -.012], [2.15, .03, .03, 0, -.014], [2.19, .004, .004, 0, -.015]], n(16, 8), n(8, 4), P.gold, H, (a, y) => .003*Math.sin(a*10)); [[-.034, P.a], [0, P.red], [.034, P.b]].forEach(([x, c]) => { const q = headP(Math.asin(x/.1), .56, .028, true); S.ball(q[0], q[1] + .035, q[2] + .004, .009, .011, .006, c, H, 7, 5); }); beads(.011, 40, [P.gold], .26, .016); }
    return S.geometry(); }
  const cache = {}; const geo = (o, hi) => { const k = [o.gender, o.style, o.beard ? 1 : 0, o.acc || 0, o.divine ? 1 : 0, o.robe ? 1 : 0, hi ? 1 : 0].join(); return cache[k] || (cache[k] = make(o, hi)); };
  const ORDER = [['pelvis', -1, () => [0, NEW.HIP, 0]], ['spine', 0, () => [0, .5, 0]], ['chest', 1, () => [0, NEW.CH, 0]], ['neck', 2, () => [0, .82, 0]], ['head', 3, () => [0, NEW.HD, .005]], ['eyes', 4, () => [0, EY, 0]],
    ...[-1, 1].map((g, i) => [i ? 'uaL' : 'uaR', 2, f => [g*NEW.shX(f), NEW.SHY, 0]]), ...[-1, 1].map((g, i) => [i ? 'faL' : 'faR', 6 + i, f => [g*NEW.shX(f), NEW.SHY - NEW.L1, 0]]), ...[-1, 1].map((g, i) => [i ? 'hdL' : 'hdR', 8 + i, f => [g*NEW.shX(f), NEW.SHY - NEW.L1 - NEW.L2, 0]]),
    ...[-1, 1].map((g, i) => [i ? 'thL' : 'thR', 0, () => [g*NEW.HO, NEW.HIP, 0]]), ...[-1, 1].map((g, i) => [i ? 'shL' : 'shR', 12 + i, () => [g*NEW.HO, NEW.HIP - NEW.T1, 0]]), ...[-1, 1].map((g, i) => [i ? 'ftL' : 'ftR', 14 + i, () => [g*NEW.HO, NEW.HIP - NEW.T1 - NEW.T2, 0]])];
  const rig = f => { const bones = [], inv = [], at = ORDER.map(o => o[2](f)); ORDER.forEach(([n, p], i) => { const b = new THREE.Bone(); b.name = n; const q = p < 0 ? [0, 0, 0] : i === 5 ? [0, 1.745, .005] : at[p]; b.position.set(at[i][0] - q[0], at[i][1] - q[1], at[i][2] - q[2]); if (p >= 0) bones[p].add(b); bones.push(b); const h = i === 4 ? [0, 1.745, .005] : at[i]; inv.push(new THREE.Matrix4().makeTranslation(-h[0], -h[1], -h[2])); }); return {bones, inv, at}; };
  const key = () => 'person' + REAL.q;
  const material = pal => { const m = new THREE.MeshLambertMaterial({color: 0xffffff, side: THREE.DoubleSide, skinning: true, defines: {ISY_K: KIND.person}}); m.userData.pal = pal; m.onBeforeCompile = s => { s.uniforms.isyPal = {value: pal}; }; m.customProgramCacheKey = key; return m; };
  return Object.assign({HEAD, P, B, geo, rig, material, ss, mix, AK}, NEW);
})();

/* ---------- poses: where things go, in metres on a standing body. [out, up, forward]; "out" is away from the middle ---------- */
const POSES = (() => {
  const base = {py: 0, pz: 0, ry: 0, rx: 0, spin: 0, b: 0, tw: 0, hd: 0, eyes: 1, ft: 0, fp: 0, fy: .14, br: 1};
  const vec = (o, n, v) => { for (const s of ['R', 'L']) { o[n + s + 'o'] = v[0]; o[n + s + 'y'] = v[1]; o[n + s + 'z'] = v[2]; } }, side = (o, n, s, v) => { o[n + s + 'o'] = v[0]; o[n + s + 'y'] = v[1]; o[n + s + 'z'] = v[2]; };
  const mk = q => { const o = Object.assign({}, base), d = Object.assign({h: [.262, .985, .07], e: [.35, -.2, -1], f: [.1, .085, 0], k: [.08, 0, 1], w: 0, p: 0, r: 0}, q);
    for (const n of ['h', 'e', 'f', 'k']) { vec(o, n, d[n]); for (const s of ['R', 'L']) if (d[n + s]) side(o, n, s, d[n + s]); }
    for (const n of ['w', 'p', 'r']) for (const s of ['R', 'L']) o[n + s] = d[n + s] !== undefined ? d[n + s] : d[n];
    for (const k in base) if (q[k] !== undefined) o[k] = q[k]; return o; };
  const SIT = {py: -.885, fR: [.0, .075, .35], fL: [.03, .06, .2], k: [1, .12, .5], ft: 1, h: [.36, 1.1, .27], e: [.8, -.3, -.6], w: 1, p: -1.3, r: 1.45, eyes: .1, hd: .03}, NAM = {h: [.017, 1.375, .235], e: [1, -.75, .1], w: 1, p: 2.95, r: 0};
  const S = q => Object.assign({}, SIT, q), N = q => Object.assign({}, NAM, q);
  const O = {
    idle: {}, walk: {b: .03}, sit: SIT, presence: S({eyes: 0, hd: .12, b: .02}), neck: S({eyes: .08}), nada: S({eyes: .05, hd: .03}),
    namaskar: N({b: .1, hd: .16, eyes: .3}), sitNamaskar: S(N({b: .06, hd: .14, eyes: .1})), bow: N({b: .85, hd: .28, eyes: .25}),
    dandam: {rx: 1.5708, ry: .2, h: [.2, 2.19, .05], e: [1, .2, -.4], w: 1, p: 3.14, fp: 1.35, hd: -.12, eyes: .1},
    dip: N({py: -.55, ry: -.8, f: [.14, .085, 0], k: [.5, 0, 1], b: .16, hd: .1, eyes: .1}),
    eat: S({b: .14, hd: .16, eyes: .6, hR: [.06, 1.2, .38], pR: -1.5, rR: -.3}),
    dig: {f: [.2, .085, .06], fR: [.18, .085, -.2], py: -.1, b: .6, hR: [.06, 1.16, .34], hL: [-.04, 1.3, .3], e: [1, -.3, -.5], w: 1, p: -.5, hd: .1, eyes: .8},
    feed: {b: .3, hd: .25, eyes: .7, hR: [.12, 1.36, .5], wR: 1, pR: -1.4, rR: 1.3, py: -.02, f: [.13, .085, 0]},
    gaja: {py: -.34, b: .62, hd: -.35, fL: [.16, .085, .42], fR: [.2, .085, -.42], k: [.25, 0, 1], h: [.03, 1.42, .52], e: [1, -.5, 0], w: 1, p: -1.5},
    simha: {py: -.36, b: .3, hd: -.25, fL: [.24, .085, .36], fR: [.26, .085, -.34], k: [.5, 0, 1], h: [.26, 1.62, .42], e: [1, -.6, -.1], w: 1, p: -2.6},
    ashwa: {py: -.42, b: .05, fL: [.12, .085, .56], fR: [.14, .085, -.5], k: [.12, 0, 1], hL: [.02, 1.64, .58], hR: [.12, 1.42, -.06], e: [.6, -.3, -1], spin: .3},
    kickp: {py: -.02, b: -.16, hd: .1, fL: [.08, 1.1, .74], fp: -.5, hL: [.42, 1.45, -.18], hR: [.3, 1.5, .34], e: [.8, -.6, -.3]},
    silambam: {py: -.1, f: [.24, .085, 0], fL: [.2, .085, .16], k: [.35, 0, 1], h: [.07, 1.3, .36], e: [1, -.6, -.1], w: 1, p: -1.5, b: .06},
    joy: {h: [.46, 1.98, .12], e: [1, -.1, -.1], b: -.08, hd: -.15, w: .6, p: 2.9}, armsUp: {h: [.24, 2.19, .02], e: [1, .2, -.2], b: -.1, hd: -.28, eyes: .4, w: 1, p: 3.1},
    fold: {b: 1.75, hd: .3, eyes: .2, h: [.13, 1.72, .57], e: [1, 0, 0], py: -.02}, nadi: S({hR: [.04, 1.98, .33], eR: [1, -.8, .2], pR: 2.7, rR: 0, eyes: .06, hd: .02}),
    sip: S({hR: [.04, 1.98, .33], eR: [1, -.7, .1], pR: -1.7, rR: 0, hd: -.12, eyes: .6}), hug: {f: [.12, .085, 0], b: .28, hd: .15, eyes: .12, h: [.12, 1.42, .46], e: [1, -.3, 0]},
    wash: {b: .4, hd: .18, eyes: .6, h: [.05, 1.4, .42], e: [1, -.6, -.2], w: 1, p: -1.2, f: [.13, .085, 0]},
    lie: {rx: -1.5, ry: .2, h: [.3, 1.0, .03], f: [.12, .06, 0], fp: .5, fy: .35, hd: .08}, faint: {rx: -1.5, ry: .2, h: [.36, 1.04, .02], f: [.15, .06, 0], fp: .5, fy: .5, hd: .1, eyes: 0},
  };
  for (const k in O) O[k] = mk(O[k]); return O; })();
const PKEYS = Object.keys(POSES.idle);
const ROBE = 0xe2731f, ROBE2 = 0xc65a14, DIVINE_SKIN = 0x4a7fd8, HAIR = 0x1a120d;
const crownFeatherTex = (() => { const c = document.createElement("canvas"); c.width = 64; c.height = 160; const g = c.getContext('2d');
  g.strokeStyle = '#3f8a3a'; g.lineWidth = 3; g.beginPath(); g.moveTo(32, 160); g.lineTo(32, 10); g.stroke();
  for (let y = 18; y < 150; y += 5) { g.strokeStyle = y < 70 ? 'rgba(60,150,110,.9)' : 'rgba(70,160,90,.75)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(32, y); g.lineTo(32 - (y < 70 ? 26 : 16), y + 10); g.moveTo(32, y); g.lineTo(32 + (y < 70 ? 26 : 16), y + 10); g.stroke(); }
  [['#2b8a5a', 24], ['#e7b93a', 17], ['#1b5fa8', 11], ['#0d1b3d', 6]].forEach(([c2, r]) => { g.fillStyle = c2; g.beginPath(); g.ellipse(32, 44, r, r*1.25, 0, 0, Math.PI*2); g.fill(); });
  return new THREE.CanvasTexture(c); })();
const ACC_PAL = {0: [0xf29b1d, 0xf6c445, 0x4f9a30], 1: [0xf29b1d, 0xf6c445], 2: [0xff6fa8, 0xf29b1d, 0xf6c445], 3: [0xfffaf0, 0xf3ead6], 6: [0xf2922e, 0xf6c445], 7: [0x1f8a6a, 0x1d3f8f], 8: [0xff5f86, 0xc8102e], 9: [0xd3222a, 0xfbf8f2]};
const PEOPLE = [];
function makeAvatar(o){
  const f = o.gender === 'f', g = new THREE.Group(), root = new THREE.Group(), kind = {gender: f ? 'f' : 'm', style: o.style || 0, beard: !!o.beard && !f, acc: o.acc || 0, divine: !!o.divine}; g.add(root);
  const C = h => new THREE.Color(h), acc = ACC_PAL[kind.acc] || ACC_PAL[0], cloth = C(o.body), sash = C(o.sash), skin = C(o.skin);
  const pal = [skin, skin.clone().lerp(C(0x7a1f22), .62), C(0xf4f1ea), C(0x1a100b), C(HAIR), C(0xdba53a), cloth, sash, C(o.pant || 0xefe9dc), C(0xf3eee2), C(0xb81f28), C(0x5a2f18), C(acc[0]), kind.acc && acc[1] ? C(acc[1]) : sash.clone().multiplyScalar(.7), C(acc[2] || 0xf6c445), sash.clone().lerp(C(0xffffff), .35), skin.clone().lerp(C(0xf2554f), .34)];
  const robePal = pal.slice(); robePal[12] = C(ROBE); robePal[13] = C(ROBE2);
  if (kind.divine) { robePal[12] = C(ROBE); }
  const {bones, inv, at} = BODY.rig(f), sk = new THREE.Skeleton(bones, inv); root.add(bones[0]);
  const mat = BODY.material(pal), mesh = new THREE.SkinnedMesh(BODY.geo(kind, false), mat); mesh.castShadow = mesh.receiveShadow = true; root.add(mesh); mesh.bind(sk, new THREE.Matrix4());
  root.scale.setScalar(f ? 1.05 : 1.08); bones[4].scale.setScalar(BODY.HEAD);
  const hand = i => { const h = new THREE.Group(); h.position.set(0, -.065, .02); h.scale.setScalar(.9); bones[BODY.B.hand + i].add(h); return h; }, hands = [hand(0), hand(1)], head = bones[BODY.B.head], chest = bones[BODY.B.chest];
  if (o.divine) {
    const halo = new THREE.Mesh(new THREE.TorusGeometry(.21, .006, 8, 40), new THREE.MeshBasicMaterial({color: 0xffd27a, transparent: true, opacity: .85})); halo.position.set(0, .16, -.15); head.add(halo);
    const glow = new THREE.Mesh(new THREE.CircleGeometry(.21, 32), new THREE.MeshBasicMaterial({color: 0xffe2a0, transparent: true, opacity: .22, depthWrite: false, side: THREE.DoubleSide})); glow.position.set(0, .16, -.155); head.add(glow);
    if (!f) { const p = new THREE.Mesh(new THREE.PlaneGeometry(.07, .17), new THREE.MeshBasicMaterial({map: crownFeatherTex, transparent: true, alphaTest: .1, side: THREE.DoubleSide})); p.position.set(.05, .4, -.03); p.rotation.z = -.3; head.add(p);
      const fl = add(chest, new THREE.CylinderGeometry(.011, .011, .46, 8), M(0x8a5a2e), 0.12, -.08, .26, false); fl.rotation.z = 1.1; } }
  if (kind.acc === 4) { const lotus = new THREE.Group(); lotus.position.set(0, -.03, .05); hands[1].add(lotus); const geo = NATURE.build([...Array(12)].map((_, i) => { const a = i*2.4, up = i < 5, g1 = new THREE.SphereGeometry(1, 6, 5).scale(.017, .042, .009).translate(0, .035, 0).rotateX(up ? .35 : .85).rotateY(a); return NATURE.fromGeo(g1); })); add(lotus, geo, M(0xf28cb1), 0, 0, 0, false); add(lotus, new THREE.SphereGeometry(.014, 8, 6), M(0xf6c445), 0, .02, 0, false); }
  const staff = new THREE.Group(); staff.position.set(0, .62, .4); staff.visible = false; root.add(staff);
  add(staff, new THREE.CylinderGeometry(.016, .016, 1.9, 8), M(0xb08a4a), 0, 0, 0, false).rotation.z = Math.PI/2;
  [-1, 1].forEach(s => add(staff, new THREE.CylinderGeometry(.019, .019, .1, 8), M(0x6b3a1a), s*.9, 0, 0, false).rotation.z = Math.PI/2);
  const a = {g, root, head, chest, bones, at, mesh, f, legL: bones[13], legR: bones[12], armL: bones[7], armR: bones[6], eyes: [bones[5]], hand: hands[0], handL: hands[1], staff, robed: false, kind,
    pose: 'idle', cur: Object.assign({}, POSES.idle), phase: Math.random()*6, seed: Math.random()*10, blink: rand(1, 4), speed: 0, ry: 0, timed: null, v: 0, gw: 0, hi: false, look: 0};
  const shape = () => { mesh.geometry = BODY.geo(a.robed ? Object.assign({}, kind, {robe: true}) : kind, a.hi); };
  a.setRobe = on => { a.robed = on; const p = on ? robePal : pal; for (let i = 0; i < p.length; i++) mat.userData.pal[i] = p[i]; shape(); }; mat.userData.pal = mat.userData.pal.slice();
  a.setAcc = i => { if (kind.acc === i) return; kind.acc = i; const q = ACC_PAL[i] || ACC_PAL[0]; pal[12] = C(q[0]); pal[13] = i && q[1] ? C(q[1]) : sash.clone().multiplyScalar(.7); pal[14] = C(q[2] || 0xf6c445); if (!a.robed) for (const k of [12, 13, 14]) mat.userData.pal[k] = pal[k]; shape(); };
  mat.onBeforeCompile = s => { s.uniforms.isyPal = {value: mat.userData.pal}; }; a.setHi = on => { if (a.hi !== on) { a.hi = on; shape(); } };
  g.userData.av = 1; g.userData.person = a; PEOPLE.push(a); scene.add(g); return a;
}
/* two-bone limb: puts the end of the limb on its target, bends the joint towards the pole */
const LIMB = (() => { const d = new THREE.Vector3(), z = new THREE.Vector3(), x = new THREE.Vector3(), k = new THREE.Vector3(), y = new THREE.Vector3(), z2 = new THREE.Vector3(), m = new THREE.Matrix4();
  return (from, to, pole, l1, l2, back, q1, q2) => { d.copy(to).sub(from); let L = d.length(); d.multiplyScalar(1/(L || 1)); L = Math.min((l1 + l2)*.9985, Math.max(Math.abs(l1 - l2) + .02, L));
    z.copy(pole).addScaledVector(d, -pole.dot(d)); if (z.lengthSq() < 1e-6) z.set(0, 0, back ? -1 : 1).addScaledVector(d, -d.z*(back ? -1 : 1)); z.normalize();
    const c = (l1*l1 + L*L - l2*l2)/(2*l1*L), s = Math.sqrt(Math.max(0, 1 - c*c)); k.copy(d).multiplyScalar(c).addScaledVector(z, s);   // direction of the upper part
    if (back) z.negate(); y.copy(k).negate(); z.addScaledVector(y, -z.dot(y)).normalize(); x.crossVectors(y, z); m.makeBasis(x, y, z); q1.setFromRotationMatrix(m);
    y.copy(k).multiplyScalar(l1).addScaledVector(d, -L).normalize(); z2.crossVectors(x, y); m.makeBasis(x, y, z2); q2.setFromRotationMatrix(m); }; })();
const PRES = {on: false};
const _A = {f: new THREE.Vector3(), t: new THREE.Vector3(), p: new THREE.Vector3(), q1: new THREE.Quaternion(), q2: new THREE.Quaternion(), qi: new THREE.Quaternion(), qp: new THREE.Quaternion(), qh: new THREE.Quaternion(), qz: new THREE.Quaternion(), e: new THREE.Euler(), X: new THREE.Vector3(1, 0, 0), Z: new THREE.Vector3(0, 0, 1), foot: [{}, {}]};
function animAvatar(a, dt, t){
  const gp = a.g.position, cd = a.g.parent === scene ? Math.hypot(gp.x - camera.position.x, gp.y - camera.position.y, gp.z - camera.position.z) : 0;
  a.setHi(a.hi ? cd < 17 : cd < 14); a.skip = (a.skip || 0) + dt; if (cd > 32 && a.skip < .09 && !a.timed) { a.cd = cd; return; } dt = Math.min(.25, a.skip); a.skip = 0;
  const pres = PRES.on && !a.noPres && (a === player.a ? !!player.sitting : a.pose !== 'walk'), wet = pres && a.robed;
  const p = (pres && !wet ? POSES.presence : POSES[a.pose]) || POSES.idle, k = 1 - Math.exp(-dt*8), c = a.cur, {ss, mix, B, HIP} = BODY, bn = a.bones, s = _A;
  for (let i = 0; i < PKEYS.length; i++) { const n = PKEYS[i]; c[n] += (p[n] - c[n])*k; }
  // walking: the steps follow the ground that was really covered
  if (a._x !== undefined && dt > 0) { const v = Math.min(8, Math.hypot(gp.x - a._x, gp.z - a._z)/dt); a.v += ((a.pose === 'walk' ? v : 0) - a.v)*(1 - Math.exp(-dt*10)); } a._x = gp.x; a._z = gp.z;
  a.gw += ((a.pose === 'walk' && a.v > .12 ? 1 : 0) - a.gw)*(1 - Math.exp(-dt*9)); const gw = a.gw < .004 ? 0 : a.gw, run = ss(2.9, 6, a.v), v = a.v, D = mix(.95 + .36*v, 1.35 + .42*v, run), duty = mix(.62, .4, run);
  if (gw) { const st = Math.floor(a.phase/Math.PI); a.phase += v*dt/(D*.82)*Math.PI*2; a.stepped = Math.floor(a.phase/Math.PI) !== st; } else a.stepped = false;
  const sn = Math.sin(a.phase), br = Math.sin(t*1.5 + a.seed), stand = a.pose === 'idle' || a.pose === 'walk' ? 1 - gw : 0, shift = Math.sin(t*.42 + a.seed*3)*stand;
  let xR = 0, dig = 0, eat = 0; if (a.pose === 'eat') eat = Math.max(0, Math.sin(t*2.1 + a.seed)); else if (a.pose === 'dig') dig = Math.sin(t*4 + a.seed); else if (a.pose === 'feed') xR = Math.sin(t*3)*.02;
  a.root.position.y = c.ry; a.root.rotation.x = c.rx; a.root.rotation.y = c.spin;
  let b = c.b + dig*.13 + gw*(.02 + .15*run); if (b > .6) b = .6 + (b - .6)*.45; const pel = bn[0], bounce = FEEL.quiet(gp) ? .3 : 1; pel.position.set(shift*.022 + gw*Math.cos(a.phase)*.02*(1 - run), HIP + c.py*.27 + gw*(mix(-.012, -.03, run) + Math.abs(Math.sin(a.phase + mix(1.1, .1, run)))*mix(.035, .07, run)*bounce), c.pz*.5 - .06*Math.sin(Math.min(1.6, Math.max(0, c.b))));
  s.e.set(b*.42, gw*sn*mix(.1, .16, run), shift*.03 + gw*Math.cos(a.phase)*-.03); pel.quaternion.setFromEuler(s.e); s.qi.copy(pel.quaternion).invert();
  bn[1].rotation.set(b*.33, -gw*sn*.1 + c.tw*.5, -shift*.02); bn[2].rotation.set(b*.25 + br*.012, -gw*sn*mix(.12, .2, run) + c.tw*.5, -shift*.012);
  const nk = a.pose === 'neck'; a.look += ((stand && a !== player.a ? Math.sin(t*.31 + a.seed*2)*.35*ss(.1, .6, Math.sin(t*.17 + a.seed)) : 0) - a.look)*Math.min(1, dt*3);
  const hx = c.hd - gw*run*.1 + (nk ? Math.cos(t*1.3 + a.seed)*.3 : 0) - (stand ? b*.15 : 0), hy = a.look + (nk ? Math.sin(t*1.3 + a.seed)*.55 : 0) + gw*sn*.1; bn[3].rotation.set(hx*.4, hy*.4, 0); bn[4].rotation.set(hx*.6, hy*.6, 0); bn[4].position.z = .005 - c.rx*.16; bn[4].rotation.z = gw*Math.sin(a.phase)*.05*bounce;   // lying down, the big head rests on the ground instead of in it
  for (let i = 0; i < 2; i++) { const S = i ? 'L' : 'R', sg = i ? 1 : -1;
    // leg
    let fx = c['f' + S + 'o']*sg, fy = c['f' + S + 'y'], fz = c['f' + S + 'z'], fp = c.fp;
    if (gw) { let u = (a.phase/(Math.PI*2) + (i ? .5 : 0)) % 1; const half = D*duty/2; let z, y = .085, q = 0;
      if (u < duty) { const w = u/duty; z = half - w*2*half; const h = ss(.55, 1, w)*mix(.85, 1.05, run); q = h - (1 - ss(0, .16, w))*.32*(1 - run); y += Math.sin(Math.max(0, h))*.145; z += (1 - Math.cos(h))*.12; }
      else { const w = (u - duty)/(1 - duty), e = w*w*(3 - 2*w); z = -half + .05 + e*(2*half - .05); y += mix(.11, 0, w) + Math.sin(Math.PI*Math.min(1, w*1.05))*mix(.07, .27, run)*(1 - .35*w); q = mix(mix(.85, 1.15, run), -.32*(1 - run), ss(.1, .95, w)); }
      fx = mix(fx, sg*mix(.075, .05, run), gw); fz = mix(fz, z, gw); fy = mix(fy, y, gw); fp = mix(fp, q, gw); }
    fx = sg*(BODY.HO + (fx*sg - .1)*.5); fy = .085 + (fy - .085)*.42; fz *= mix(.5, .3, gw);   // from the tall figure the poses are written for to the short legs
    s.t.set(fx, fy, fz).sub(pel.position).applyQuaternion(s.qi); s.f.set(sg*BODY.HO, 0, 0); const ls = Math.min(1.3, Math.max(1, s.t.distanceTo(s.f)/((BODY.T1 + BODY.T2)*.998))); bn[B.sh + i].position.y = -BODY.T1*ls; bn[B.ft + i].position.y = -BODY.T2*ls; s.p.set(c['k' + S + 'o']*sg, c['k' + S + 'y'], c['k' + S + 'z']).applyQuaternion(s.qi);
    LIMB(s.f, s.t, s.p, BODY.T1*ls, BODY.T2*ls, false, s.q1, s.q2); bn[B.th + i].quaternion.copy(s.q1); bn[B.sh + i].quaternion.copy(s.q1).invert().multiply(s.q2);
    s.e.set(fp, sg*c.fy*(1 - gw*.7), 0, 'YXZ'); s.qh.setFromEuler(s.e); s.e.order = 'XYZ'; s.qp.copy(pel.quaternion).multiply(s.q2).invert().multiply(s.qh); if (c.ft > .01) { s.e.set(.75, 0, 0); s.qz.setFromEuler(s.e); s.qp.slerp(s.qz, c.ft); } bn[B.ft + i].quaternion.copy(s.qp);
    // arm (targets live on the chest, so they come along when the body bends)
    let ho = c['h' + S + 'o'], hy2 = c['h' + S + 'y'], hz = c['h' + S + 'z'];
    if (gw && a.pose === 'walk') { const w = (i ? sn : -sn), busy = i === 0 && a.handKind ? 1 : 0, kk = gw*(1 - busy*.8); ho = mix(ho, mix(.27, .215, run), kk); hy2 = mix(hy2, mix(.985 + .035*Math.abs(w), 1.27 + .1*w, run), kk); hz = mix(hz, mix(.05 + w*.21, .2 + w*.2, run), kk); if (busy) { hy2 = mix(hy2, 1.2, .8); hz = mix(hz, .26, .8); } }
    if (!i) { hz += xR; if (eat) { ho = mix(ho, .02, eat); hy2 = mix(hy2, 1.98, eat); hz = mix(hz, .33, eat); } }
    const sh = bn[B.ua + i].position; let ax = c.py < -.5 ? ho*.86 : ho*1.12 + (ho > .15 ? .05 : 0), ay = BODY.SHY + (hy2 - 1.585)*BODY.AK, az = hz*.8 + .075*ss(0, .2, hz);
    if (ay > .84) { const q = (ay - 1.265)/.41, rr = .445*Math.sqrt(Math.max(0, 1 - q*q)) + .05, l = Math.hypot(ax, az) || 1; if (l < rr) { ax *= rr/l; az *= rr/l; } }   // hands go around the big head, not through it
    s.t.set(ax*sg, ay - BODY.CH + br*.003, az); const as = Math.min(1.35, Math.max(1, s.t.distanceTo(sh)/((BODY.L1 + BODY.L2)*.998))); bn[B.fa + i].position.y = -BODY.L1*as; bn[B.hand + i].position.y = -BODY.L2*as; s.p.set(c['e' + S + 'o']*sg, c['e' + S + 'y'], c['e' + S + 'z']);
    LIMB(sh, s.t, s.p, BODY.L1*as, BODY.L2*as, true, s.q1, s.q2); bn[B.ua + i].quaternion.copy(s.q1); bn[B.fa + i].quaternion.copy(s.q1).invert().multiply(s.q2);
    const hw = c['w' + S]; if (hw > .01) { s.qh.setFromAxisAngle(s.Z, -sg*c['r' + S]); s.qz.setFromAxisAngle(s.X, eat && !i ? mix(c.pR, -2.6, eat) : c['p' + S]); s.qh.multiply(s.qz); s.qp.copy(s.q2).invert().multiply(s.qh); bn[B.hand + i].quaternion.identity().slerp(s.qp, hw); } else bn[B.hand + i].quaternion.identity(); }
  if (a.staff.visible && a.pose === 'silambam') a.staff.rotation.z += dt*13;
  if (a.robeAuto) { const r = inKundArea(gp); if (r !== a.robed) a.setRobe(r); }
  a.blink -= dt; let e = c.eyes; if (a.blink < 0) { e = Math.min(e, .06); if (a.blink < -.13) a.blink = rand(2, 5); } if (pres || e < .35) e = 0;   // half-closed eyes would look tired, so a calm face simply closes them
  bn[5].scale.y = Math.max(.02, e);
  let d = a.ry - a.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); a.g.rotation.y += d * (1 - Math.exp(-dt*10));
  if (!a.noGround) { const h = heightAt(gp.x, gp.z); gp.y += (h - gp.y) * Math.min(1, dt*12); }
  const top = Math.abs(c.rx) > .5 ? 1.0 : 1.88 + c.py*.3 + c.ry - .5*Math.max(0, 1 - Math.cos(Math.min(2, c.b))); for (const m of a.g.children) if (m.userData.over) m.position.y = top + m.userData.over; a.top = top;
  if (a.timed) { a.timed.t -= dt; if (a.timed.t <= 0) { const fn = a.timed.then; a.pose = a.timed.back; a.timed = null; fn && fn(); } }
}
/* soft shadows right under people: they keep everyone on the ground, also when real shadows are off or the sky is grey */
const FEET = {m: null, tick(){ if (!this.m) { this.m = new THREE.InstancedMesh(NATURE.blobGeo, NATURE.blobMat, 160); this.m.frustumCulled = false; this.m.renderOrder = 1; scene.add(this.m); this.o = new THREE.Object3D(); }
  let n = 0; for (let i = PEOPLE.length - 1; i >= 0; i--) { const a = PEOPLE[i], g = a.g; if (g.parent !== scene) { if (!g.parent && a.gone++ > 600) PEOPLE.splice(i, 1); else if (g.parent) a.gone = 0; continue; } a.gone = 0; if (!g.visible || n >= 160) continue; const q = g.position; if (Math.hypot(q.x - camera.position.x, q.z - camera.position.z) > 45) continue;
    const y = a.noGround ? q.y : Math.max(q.y, heightAt(q.x, q.z)), low = a.cur.py < -.4 ? 1.35 : .78; this.o.position.set(q.x, y + .035, q.z); this.o.rotation.y = g.rotation.y; this.o.scale.set(low, 1, low*.85); this.o.updateMatrix(); this.m.setMatrixAt(n++, this.o.matrix); }
  this.m.count = n; this.m.instanceMatrix.needsUpdate = true; }};
