/* ================= People: the little round-headed pilgrims =================
   One mesh per person, drawn in one go and coloured through a small palette; seven bones move it (body, head, eyes, two arms, two legs).
   Shapes are built once per kind of person (gender, outfit, accessory) and shared. The figure itself is kept very simple;
   the care goes into clothes, jewellery and flowers. Side 0 is the person's right (x < 0 when facing +z), side 1 the left. */
const BODY = (() => {
  const P = {skin: 0, lip: 1, white: 2, dark: 3, hair: 4, gold: 5, cloth: 6, sash: 7, pant: 8, cream: 9, red: 10, brown: 11, a: 12, b: 13, c: 14, light: 15, blush: 16, deep: 17, leaf: 18, orange: 19};
  const B = {body: 0, head: 1, eyes: 2, arm: 3, leg: 5}, AT = [[0, 0, 0], [0, 1.55, 0], [0, 1.51, 0], [-.36, .98, 0], [.36, .98, 0], [-.15, .44, 0], [.15, .44, 0]], PAR = [-1, 0, 1, 0, 0, 0, 0];
  const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a)/(b - a))); return t*t*(3 - 2*t); }, mix = (a, b, t) => a + (b - a)*t, PI = Math.PI, sin = Math.sin, cos = Math.cos;
  const one = b => () => [[b, 1]], bodyW = one(B.body), H = one(B.head), E1 = one(B.eyes), hemW = (x, y) => { const k = ss(.62, .2, y)*.22, l = ss(-.2, .2, x); return [[B.body, 1 - k], [B.leg, k*(1 - l)], [B.leg + 1, k*l]]; };   // the hem swings a little with the legs

  class Shape { constructor(){ this.pos = []; this.nor = []; this.idx = []; this.si = []; this.sw = []; this.pal = []; }
    // a patch of nu × nv points; wrap joins its first and last column
    surf(nu, nv, fn, pal, wfn, wrap){ const n0 = this.pos.length/3, cols = wrap ? nu : nu + 1, p = [];
      for (let j = 0; j <= nv; j++) for (let i = 0; i < cols; i++) { const q = fn(i/nu, j/nv); p.push(q[0], q[1], q[2]); const w = wfn(q[0], q[1], q[2]).filter(k => k[1] > .003); while (w.length < 4) w.push([0, 0]); this.si.push(...w.map(k => k[0])); this.sw.push(...w.map(k => k[1])); this.pal.push(pal); }
      const nn = new Float32Array(p.length), t = [];
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j*cols + i, b = j*cols + (i + 1) % cols, c = a + cols, d = b + cols; t.push(a, c, b, b, c, d); }
      for (let k = 0; k < t.length; k += 3) { const [a, b, c] = [t[k]*3, t[k + 1]*3, t[k + 2]*3], ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2], x = uy*vz - uz*vy, y = uz*vx - ux*vz, z = ux*vy - uy*vx; for (const q of [a, b, c]) { nn[q] += x; nn[q + 1] += y; nn[q + 2] += z; } this.idx.push(n0 + t[k], n0 + t[k + 1], n0 + t[k + 2]); }
      for (let k = 0; k < nn.length; k += 3) { const l = Math.hypot(nn[k], nn[k + 1], nn[k + 2]) || 1; this.nor.push(nn[k]/l, nn[k + 1]/l, nn[k + 2]/l); }
      for (const v of p) this.pos.push(v); }
    ball(x, y, z, rx, ry, rz, pal, wfn, nu = 6, nv = 4){ this.surf(nu, nv, (u, v) => { const a = u*2*PI, b = v*PI; return [x + rx*sin(b)*cos(a), y + ry*cos(b), z + rz*sin(b)*sin(a)]; }, pal, wfn, true); }
    // a tube around a closed or open line of points
    rope(fn, r, nu, nv, pal, wfn, closed){ this.surf(nv, nu, (v, u) => { const c = fn(u), d = fn(u + .004), t = new THREE.Vector3(d[0] - c[0], d[1] - c[1], d[2] - c[2]).normalize(), up = Math.abs(t.y) > .9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), s = new THREE.Vector3().crossVectors(t, up).normalize(), w = new THREE.Vector3().crossVectors(s, t), a = v*2*PI, k = typeof r === 'function' ? r(u, a) : r; return [0, 1, 2].map(i => c[i] + k*(cos(a)*s.getComponent(i) + sin(a)*w.getComponent(i))); }, pal, wfn, true); }
    // a small flower facing the way (nx, ny, nz)
    flower(x, y, z, n, r, petal, heart, wfn, m = 5, hi = true){ const N = new THREE.Vector3(...n).normalize(), U = new THREE.Vector3(0, 1, 0).cross(N); if (U.lengthSq() < .01) U.set(1, 0, 0); U.normalize(); const V = new THREE.Vector3().crossVectors(N, U), at = (a, d, h) => [x + (U.x*cos(a) + V.x*sin(a))*d + N.x*h, y + (U.y*cos(a) + V.y*sin(a))*d + N.y*h, z + (U.z*cos(a) + V.z*sin(a))*d + N.z*h];
      if (hi) this.surf(m*4, 2, (u, v) => { const a = u*2*PI, k = .62 + .38*Math.abs(cos(a*m/2)); return at(a, r*k*v, r*(.12 + .42*v*v)); }, petal, wfn, true); else this.ball(x, y, z, r*.8, r*.8, r*.8, petal, wfn, 5, 3);
      const c = at(0, 0, r*.2); this.ball(c[0], c[1], c[2], r*.3, r*.3, r*.3, heart, wfn, 5, 3); }
    geometry(){ const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.sw, 4)); g.setAttribute('isyB', new THREE.Float32BufferAttribute(this.pal, 1)); g.setIndex(this.idx); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 1.6); g.userData.shared = true; return g; } }

  const HY = 1.55, HR = .55, headP = (th, ph, r = HR) => [r*cos(ph)*sin(th), HY + r*sin(ph), r*cos(ph)*cos(th)], face = (x, y, off = 0) => { const r = HR + off; return [x, HY + y, Math.sqrt(Math.max(.0001, r*r - x*x - y*y))]; };
  // radius of the body at a height, for each cut: [height, radius], from the shoulders down
  const CUT = {saree: [[1.07, .16], [1.05, .25], [1.0, .295], [.84, .325], [.6, .39], [.38, .455], [.19, .5]], half: [[1.07, .16], [1.05, .25], [1.0, .3], [.82, .335], [.7, .4], [.42, .49], [.19, .54]], kurta: [[1.07, .16], [1.05, .25], [1.0, .3], [.85, .33], [.65, .37], [.45, .43]], shirt: [[1.07, .16], [1.05, .25], [1.0, .3], [.85, .325], [.62, .365], [.39, .4]],
    veshti: [[1.07, .16], [1.05, .24], [1.0, .29], [.85, .315], [.7, .342], [.45, .37], [.2, .4]], robe: [[1.07, .16], [1.05, .25], [1.0, .3], [.8, .345], [.5, .41], [.21, .47]], santa: [[1.07, .18], [1.04, .28], [.98, .335], [.8, .41], [.62, .44], [.42, .45], [.3, .46]]};

  function make(o, hi){   // o: gender, style, beard, acc, divine, robe, santa
    const S = new Shape(), f = o.gender === 'f', n = (a, b) => hi ? a : b, robe = o.robe, X = o.santa, st = o.style, acc = o.acc || 0;
    const cutName = X ? 'santa' : robe ? 'robe' : f ? ['saree', 'kurta', 'half'][st] || 'saree' : st === 1 ? 'veshti' : 'shirt', C = CUT[cutName], end = C[C.length - 1][0];
    const rad = y => { if (y >= C[0][0]) return C[0][1]; for (let i = 1; i < C.length; i++) if (y >= C[i][0]) { const t = (C[i - 1][0] - y)/(C[i - 1][0] - C[i][0]); return mix(C[i - 1][1], C[i][1], t); } return C[C.length - 1][1]; };
    const on = (a, y, off = 0) => { const r = rad(y) + off; return [r*cos(a), y, r*sin(a)]; };   // a = 0 at the left hand, PI/2 in front
    const front = a => Math.exp(-((Math.atan2(sin(a - PI/2), cos(a - PI/2))/.42)**2));
    // one piece of cloth around the body between two heights
    const wrap = (y0, y1, off, pal, nv, fold = () => 0, W = hemW) => S.surf(n(72, 20), n(nv, Math.ceil(nv/3)), (u, v) => { const a = u*2*PI, y = mix(y0, y1, v); return on(a, y, off + fold(a, y)); }, pal, W, true);
    const band = (y, h, off, pal, fold, W) => { wrap(y + h, y, off, pal, 1, fold, W); };
    // the lower edge of a cloth has a thickness: it turns in, so it never looks like paper
    const hem = (y, off, pal, fold = () => 0) => S.surf(n(72, 20), n(3, 1), (u, v) => { const a = u*2*PI; return on(a, y - .012*sin(v*PI), off + fold(a, y) - .05*v); }, pal, hemW, true);
    // a long cloth across the chest: high on the left shoulder, low on the right hip, with soft folds and a border
    const sash = (y0, amp, w, off, pal, edge) => { const pt = (a, k, o2) => { const y = y0 + amp*cos(a) + k*w*(1 - .3*cos(a)); return on(a, Math.min(1.055, y), off + o2 + .012*sin(k*7 + sin(a)*1.5) + .02*Math.max(0, cos(a))); };
      S.surf(n(52, 18), n(12, 3), (u, v) => pt(u*2*PI, 1 - 2*v, 0), pal, bodyW, true); if (edge) for (const k of [-1, 1]) S.surf(n(52, 18), 1, (u, v) => pt(u*2*PI, k*(1.02 - .2*v), .005), edge, bodyW, true); };
    // the loose end of a cloth: hangs from the shoulder, follows the body, ends in a border and tassels
    const tail = (a0, w, y0, y1, off, pal, edge, fringe) => { const pt = (u, y, o2) => { const a = a0 + (u - .5)*w/Math.max(.28, rad(y))*(.72 + .28*ss(y0, y1, y)); return on(a, Math.min(1.055, y), off + o2 + .011*sin(u*20 + 1) + .015*ss(y0, y1, y)); };
      S.surf(n(16, 5), n(14, 5), (u, v) => pt(u, mix(y0, y1, v), 0), pal, hemW); if (edge) for (const [y, h] of hi ? [[y1, .055], [y1 + .075, .014]] : [[y1, .055]]) S.surf(n(16, 5), 1, (u, v) => pt(u, y + h*v, .005), edge, hemW);
      if (fringe && hi) for (let i = 0; i < 9; i++) { const q = pt((i + .5)/9, y1 - .02, 0); S.ball(q[0], q[1], q[2], .008, .03, .008, edge, hemW, 5, 3); } };
    const dots = (ys, m, off, pal, fold = () => 0) => { if (hi) ys.forEach((y, j) => { for (let i = 0; i < m; i++) { const a = (i + (j % 2)*.5)/m*2*PI, q = on(a, y, off + fold(a, y)); S.ball(q[0], q[1], q[2], .0125, .0125, .0125, pal, hemW, 5, 3); } }); };
    const string = (m, r, y0, drop, pals, lift = .02, big) => { const k = hi ? 1 : .6, M_ = Math.round(m*k); for (let i = 0; i < M_; i++) { const a = i/M_*2*PI, q = lei(a, y0, drop, lift + r*.5); if (big) S.flower(q[0], q[1], q[2], [cos(a)*.7, .5, sin(a)*1.2], r*1.35/k**.5, pals[i % pals.length], pals[(i + 1) % pals.length], bodyW, 6, hi); else S.ball(q[0], q[1], q[2], r/k, r/k, r/k, pals[i % pals.length], bodyW, n(8, 5), n(6, 3)); } };
    const lei = (a, y0, drop, off) => { const y = y0 - drop*ss(-.1, 1, sin(a)); const q = on(a, y, off); q[0] *= mix(1, .82, ss(.2, 1, sin(a))); q[2] = Math.sign(q[2])*Math.sqrt(Math.max(0, (rad(y) + off)**2 - q[0]**2)); return q; };
    const crease = (a, y) => .004*sin(y*34 + a*3) + .003*sin(y*19 - a*2), soft = (a, y) => ss(1.0, .3, y)*(.012*sin(a*8 + y*3) + .007*sin(a*5 - y*4));
    const pleat = (a, y) => ss(.98, .35, y)*(front(a)*.02*sin(a*24) + (1 - front(a))*(.013*sin(a*9 + y*2) + .007*sin(a*5 - y*3)));

    /* head: the same round face as ever */
    S.surf(n(36, 16), n(26, 12), (u, v) => headP(u*2*PI, PI/2 - v*PI), P.skin, H, true);
    for (const s of [-1, 1]) { S.ball(s*.54, HY - .04, 0, .11, .11, .11, P.skin, H, n(14, 7), n(10, 5));
      S.ball(s*.19, HY - .04, .515, .055, .055, .03, P.dark, E1, n(14, 8), n(10, 5));
      S.surf(n(18, 8), 1, (u, v) => { const a = u*2*PI; return face(s*.3 + cos(a)*.07*v, -.17 + sin(a)*.062*v, .004); }, P.blush, H, true); }
    S.surf(n(16, 7), n(6, 3), (u, v) => { const a = PI + u*PI, b = v*2*PI, r = .014*Math.pow(sin(PI*(.06 + u*.88)), .4), q = face(cos(a)*(.07 + r*cos(b)), -.19 + sin(a)*(.07 + r*cos(b)), 0); q[2] += .004 + r*sin(b); return q; }, P.lip, H);
    if (f) S.ball(0, HY + .14, .53, .046, .046, .022, P.red, H, n(12, 6), n(8, 4));
    else if (!X) { for (const dy of [-.035, 0, .035]) S.surf(n(12, 4), n(4, 2), (u, v) => { const x = mix(-.16, .16, u), k = v*PI; return face(x, .2 + dy + cos(k)*.0095, .002 + sin(k)*.008); }, P.cream, H); S.ball(0, HY + .2, .515, .034, .034, .016, P.red, H, n(12, 6), n(8, 4)); }
    // hair: a smooth cap set back on the head, with fine strands and a rounded edge
    const tilt = .42, cap = (u, v, r, open) => { const a = u*2*PI, t = v*open, x = r*sin(t)*cos(a), y = r*cos(t), z = r*sin(t)*sin(a); return [x, HY + y*cos(tilt) + z*sin(tilt), -y*sin(tilt) + z*cos(tilt)]; }, strand = u => .004*sin(u*2*PI*22);
    S.surf(n(66, 20), n(14, 7), (u, v) => cap(u, v, .575 + strand(u)*v + (f ? -.012*Math.exp(-((cos(u*2*PI)/.05)**2))*(sin(u*2*PI) > 0 ? 1 : 0) : 0) - .034*ss(.9, 1, v), PI*.452), P.hair, H, true);
    if (f) { S.ball(0, HY + .05, -.1, .56, .56, .5, P.hair, H, n(28, 14), n(18, 9));
      S.surf(n(40, 12), n(14, 7), (u, v) => { const a = u*2*PI, b = v*PI, r = .23 + .006*sin(a*3 + b*9); return [r*sin(b)*cos(a), HY + .02 + r*cos(b), -.6 + r*sin(b)*sin(a)]; }, P.hair, H, true);   // the bun, wound round
      const m = n(20, 10); for (let i = 0; i < m; i++) { const a = i/m*2*PI, z = -.6 + (i % 2)*.03; S.flower(cos(a)*.232, HY + .02 + sin(a)*.232, z, [cos(a), sin(a), -.5], .05, i % 2 ? P.white : P.cream, P.gold, H, 5, hi); }
      for (const s of [-1, 1]) { S.ball(s*.56, HY - .15, .05, .026, .026, .026, P.gold, H, n(9, 5), n(6, 3)); if (hi) { S.surf(14, 5, (u, v) => { const a = u*2*PI, r = mix(.008, .042, Math.pow(v, .6)); return [s*.56 + cos(a)*r, HY - .175 - v*.045, .05 + sin(a)*r]; }, P.gold, H, true); for (let k = 0; k < 7; k++) S.ball(s*.56 + cos(k*.9)*.034, HY - .228, .05 + sin(k*.9)*.034, .009, .009, .009, k % 2 ? P.red : P.gold, H, 5, 3); } } }

    /* arms: a sleeve, a round hand; bangles for women */
    const bare = robe || (cutName === 'veshti'), short = f && !robe && st !== 1, slv = X ? P.cloth : cutName === 'half' ? P.sash : short ? P.deep : P.cloth;
    for (const i of [0, 1]) { const s = i ? 1 : -1, x = s*.36, W = one(B.arm + i), y = .98, ring = (yy, r, h, pal, k = 0) => S.surf(n(20, 9), n(6, 2), (u, v) => { const a = u*2*PI, b = v*2*PI; return [x + cos(a)*(r + h*cos(b)), yy + h*sin(b) + k*cos(a), sin(a)*(r + h*cos(b))]; }, pal, W, true);
      const tube = (y0, y1, r0, r1, pal, wr = 0) => S.surf(n(20, 9), n(14, 4), (u, v) => { const a = u*2*PI, yy = mix(y0, y1, v); return [x + cos(a)*(mix(r0, r1, v) + wr*sin(yy*70 + a*2)), yy, sin(a)*(mix(r0, r1, v) + wr*sin(yy*70 + a*2))]; }, pal, W, true);
      S.ball(x, y - .43, 0, X ? .1 : .09, X ? .1 : .09, X ? .1 : .09, X ? P.brown : P.skin, W, n(16, 8), n(12, 6)); S.ball(x - s*.01, y - .4, .07, .034, .046, .034, X ? P.brown : P.skin, W, n(9, 5), n(6, 4));
      const top = pal => S.surf(n(20, 9), n(6, 3), (u, v) => { const a = u*2*PI, t = v*PI/2; return [x + cos(a)*.087*sin(t), y + .06*cos(t), sin(a)*.087*sin(t)]; }, pal, W, true);
      if (bare) { top(P.skin); tube(y, y - .4, .085, .072, P.skin); if (!robe) ring(y - .15, .083, .009, P.gold); }
      else if (short) { S.surf(n(22, 9), n(12, 4), (u, v) => { const a = u*2*PI, yy = y + .065 - v*.25, r = .1*Math.pow(sin(PI*Math.min(.5, .04 + v*1.1)), .7) - .008*ss(.75, 1, v) + .004*sin(a*9)*ss(.3, .8, v); return [x + cos(a)*r, yy, sin(a)*r]; }, slv, W, true); ring(y - .18, .093, .012, P.gold); tube(y - .15, y - .4, .078, .068, P.skin); }
      else { top(slv); tube(y, y - (X ? .33 : .36), X ? .105 : .089, X ? .115 : .093, slv, .0035); if (X) ring(y - .345, .1, .036, P.white); else { ring(y - .355, .091, .011, P.gold); if (hi) ring(y - .32, .0925, .005, P.gold); tube(y - .34, y - .4, .074, .068, P.skin); } }
      if (f && !robe) for (const [dy, c] of hi ? [[0, P.gold], [.026, i ? P.red : P.leaf], [.05, P.gold]] : [[.02, P.gold]]) ring(y - .375 + dy + (st === 1 ? .0 : 0) - (st === 1 ? .025 : 0), .083, .0105, c); }

    /* legs and feet */
    const legPal = X ? P.cloth : robe ? P.a : f ? (st === 1 ? P.sash : P.cloth) : st === 1 ? P.cream : P.pant;
    for (const i of [0, 1]) { const s = i ? 1 : -1, x = s*.15, W = one(B.leg + i), wide = !X && !robe && f && st === 1;
      S.surf(n(22, 9), n(12, 4), (u, v) => { const a = u*2*PI, y = .44 - v*.42, r = (wide ? mix(.13, .125, v) - .035*ss(.8, 1, v) : mix(.12, .108, v)) + .004*sin(y*60 + a*2); return [x + cos(a)*r, y, sin(a)*r]; }, legPal, W, true);
      if (X) { S.surf(n(18, 9), n(12, 6), (u, v) => { const a = u*2*PI, b = v*PI; return [x + .125*sin(b)*cos(a), Math.max(-.0, .075 + .1*cos(b)), .05 + .2*sin(b)*sin(a)]; }, P.dark, W, true); S.surf(n(18, 9), 3, (u, v) => { const a = u*2*PI; return [x + cos(a)*.128, .24 - v*.16, sin(a)*.128]; }, P.dark, W, true); S.surf(n(20, 9), n(6, 3), (u, v) => { const a = u*2*PI, b = v*2*PI; return [x + cos(a)*(.125 + .03*cos(b)), .25 + .034*sin(b), sin(a)*(.125 + .03*cos(b))]; }, P.white, W, true); }
      else { S.ball(x, .012 + .054, .05, .11, .066, .165, P.skin, W, n(18, 9), n(12, 6)); if (!robe && (f ? st === 1 : st !== 1)) S.surf(n(20, 9), n(5, 2), (u, v) => { const a = u*2*PI, b = v*2*PI; return [x + cos(a)*(.108 + .01*cos(b)), .075 + .012*sin(b), sin(a)*(.108 + .01*cos(b))]; }, f ? P.gold : P.pant, W, true); } }

    /* clothes */
    if (X) { wrap(1.07, end, 0, P.cloth, 20, soft); S.surf(n(56, 20), n(10, 4), (u, v) => { const a = u*2*PI, b = v*2*PI, k = .045 + .004*sin(a*19 + b*2); return [cos(a)*(.46 + k*cos(b)), .31 + k*1.2*sin(b), sin(a)*(.46 + k*cos(b))]; }, P.white, hemW, true);
      S.surf(n(9, 4), n(20, 7), (u, v) => { const y = mix(1.0, .34, v), b = u*PI, x = cos(b)*.05, r = rad(y) + .004 + .026*sin(b) + .003*sin(v*60); return [x, y, Math.sqrt(r*r - x*x)]; }, P.white, bodyW);
      band(.6, .085, .014, P.dark); for (const [w, h, c, z] of [[.085, .065, P.gold, .035], [.05, .035, P.dark, .045]]) S.surf(6, 4, (u, v) => { const a = u*2*PI, k = Math.pow(Math.abs(cos(a))**6 + Math.abs(sin(a))**6, -1/6)*v; return [cos(a)*k*w, .642 + sin(a)*k*h, .44 + z]; }, c, bodyW, true);
      S.rope(u => { const a = u*2*PI; return [cos(a)*.27, 1.035, sin(a)*.28]; }, (u, a) => .06 + .005*sin(u*110 + a*2), n(40, 14), n(10, 5), P.white, bodyW);
      // his beard: a big soft cloud, a moustache and brows
      const puff = (x, y, z, r, k = 1) => S.ball(x, HY + y, z, r, r*k, r*.8, P.white, H, n(12, 6), n(9, 4)); for (const [m, ph, w, r, d] of [[9, -.52, 1.32, .12, -.02], [7, -.82, 1.05, .15, .01], [5, -1.12, .8, .16, .03]]) for (let i = 0; i < m; i++) { const q = headP((i/(m - 1)*2 - 1)*w, ph + .28*Math.abs(i/(m - 1)*2 - 1)**3, HR + d); puff(q[0], q[1] - HY, q[2], r*(1 - .15*Math.abs(i/(m - 1)*2 - 1))); }
      for (const s of [-1, 1]) { S.surf(n(12, 6), n(14, 6), (u, v) => { const a = u*2*PI, x = s*(.0 + .2*v), r = .05*Math.pow(sin(PI*Math.min(1, v*.86 + .12)), .7), q = face(x, -.135 - .03*sin(v*PI) + .035*v*v, .02); return [q[0], q[1] + cos(a)*r, q[2] + sin(a)*r*.8]; }, P.white, H, true); S.surf(n(10, 5), n(6, 3), (u, v) => { const a = u*2*PI, x = s*mix(.12, .28, v), r = .022*sin(PI*(.12 + v*.76)), q = face(x, .085 + .025*sin(v*PI), .008); return [q[0], q[1] + cos(a)*r, q[2] + sin(a)*r]; }, P.white, H, true); }
      S.ball(0, HY - .1, .55, .05, .046, .04, P.blush, H, n(12, 6), n(8, 4)); }
    else if (robe) { wrap(1.07, end, 0, P.a, 22, soft); hem(end, 0, P.a, soft); sash(.82, .2, .1, .03, P.b, 0); }
    else if (cutName === 'saree') { wrap(1.07, .8, 0, P.deep, 9, crease, bodyW); wrap(.84, end, .008, P.cloth, 22, pleat); hem(end, .008, P.gold, pleat); band(end, .075, .012, P.gold, pleat); band(end + .095, .014, .012, P.gold, pleat); dots([.42, .56, .7], 13, .012, P.gold, pleat);
      sash(.82, .2, .105, .03, P.sash, P.gold); tail(-.95, .36, 1.05, .42, .03, P.sash, P.gold, true); }
    else if (cutName === 'half') { wrap(1.07, .74, 0, P.sash, 10, crease, bodyW); const fl = (a, y) => ss(.86, .3, y)*.022*sin(a*16); wrap(.84, end, .008, P.cloth, 20, fl); hem(end, .008, P.gold, fl); band(end, .1, .012, P.gold, fl); band(end + .125, .018, .012, P.red, fl); band(end + .165, .012, .012, P.gold, fl); band(.8, .045, .016, P.gold, () => 0); dots([.52, .66], 16, .012, P.gold, fl);
      sash(.86, .17, .085, .03, P.light, P.gold); tail(-.95, .22, 1.05, .56, .03, P.light, P.gold, true); }
    else if (cutName === 'kurta') { wrap(1.07, end, 0, P.cloth, 20, (a, y) => crease(a, y) + soft(a, y)); hem(end, 0, P.gold, soft); band(end, .05, .006, P.gold, soft); band(end + .068, .012, .006, P.gold, soft); dots([.62, .76], 12, .004, P.sash, soft);
      if (hi) for (let i = 0; i < 4; i++) { const q = on(PI/2, .88 - i*.05, .008); S.ball(q[0], q[1], q[2], .012, .012, .008, P.gold, bodyW, 6, 4); }
      // the dupatta: a soft loop in front, both ends down the back
      const pt = (a, k, o2) => { const fr = ss(-.1, 1, sin(a)), y = 1.02 - .12*fr + k*mix(.035, .06, fr); return on(a, Math.min(1.055, y), .034 + o2 + .012*sin(k*6 + a*2)); }; S.surf(n(52, 18), n(12, 3), (u, v) => pt(u*2*PI, 1 - 2*v, 0), P.sash, bodyW, true); S.surf(n(52, 18), 1, (u, v) => pt(u*2*PI, -1 + .22*v, .005), P.gold, bodyW, true); for (const a of [-1.05, -2.09]) tail(a, .17, 1.04, .5, .035, P.sash, P.gold, true); }
    else if (cutName === 'veshti') { wrap(1.07, .62, 0, P.skin, 12, () => 0, bodyW); wrap(.7, end, .01, P.cream, 20, pleat); hem(end, .01, P.cloth, pleat); band(end, .05, .014, P.cloth, pleat); band(end + .062, .01, .014, P.gold, pleat); band(.665, .055, .018, P.cream, (a, y) => .005*sin(y*90 + a));
      S.surf(n(8, 3), n(18, 6), (u, v) => { const y = mix(.68, end + .01, v), x = .1 + (u - .5)*.09; const r = rad(y) + .034 + .008*sin(u*12); return [x, y, Math.sqrt(r*r - x*x)]; }, P.cloth, hemW); sash(.84, .19, .075, .05, P.sash, P.gold); tail(.95, .15, 1.05, .6, .062, P.sash, P.gold, true); tail(-.95, .15, 1.05, .6, .055, P.sash, P.gold, true); if (acc !== 5) string(34, .017, 1.03, .13, [P.brown], .004); }
    else { wrap(1.07, end, 0, P.cloth, 20, (a, y) => crease(a, y) + soft(a, y)); hem(end, 0, P.cloth, soft); band(end + .012, .014, .005, P.gold, soft); band(end + .04, .007, .005, P.gold, soft);
      if (st === 2) { const cr = .24; S.surf(n(52, 20), n(14, 5), (u, v) => { const a = PI/2 + cr + u*(2*PI - 2*cr), y = mix(1.055, .6, v); return on(a, y, .03 + crease(a, y)*.6 - .012*ss(.04, 0, Math.min(u, 1 - u))); }, P.sash, bodyW); for (const s of [-1, 1]) { S.surf(1, n(14, 5), (u, v) => on(PI/2 + s*(cr + .012 + u*.05), mix(1.05, .6, v), .034), P.gold, bodyW); if (hi) for (let i = 0; i < 4; i++) { const q = on(PI/2 + s*(cr + .13), .92 - i*.08, .036); S.ball(q[0], q[1], q[2], .014, .014, .009, P.gold, bodyW, 7, 4); } S.surf(n(8, 3), 2, (u, v) => on(PI/2 + s*(.62 + u*.3), .76 - v*.03, .038), P.gold, bodyW); } }
      else { sash(.82, .2, .085, .032, P.sash, P.gold); tail(.95, .19, 1.05, .52, .042, P.sash, P.gold, true); if (hi) for (let i = 0; i < 3; i++) { const q = on(PI/2 + .22, .74 - i*.06, .008); S.ball(q[0], q[1], q[2], .012, .012, .008, P.gold, bodyW, 6, 4); } } }
    if (f && !robe && !acc) string(40, .012, 1.03, .1, [P.gold], .012);

    /* garlands, beads, shawl, flowers, feather, hat */
    if (acc === 1) string(22, .046, 1.0, .26, [P.a, P.b], .05, true); else if (acc === 3) string(30, .032, 1.0, .25, [P.white, P.cream], .05, true); else if (acc === 8) string(20, .048, 1.0, .25, [P.red, P.a], .05, true);
    if (hi && (acc === 1 || acc === 3 || acc === 8)) { for (let i = 0; i < 12; i++) { const a = (i + .5)/12*2*PI, q = lei(a, 1.0, .26, .045); S.ball(q[0], q[1] - .035, q[2], .02, .03, .01, P.leaf, bodyW, 6, 4); } const q = lei(PI/2, 1.0, .26, .07); for (let i = 0; i < 3; i++) S.flower(q[0], q[1] - .05 - i*.05, q[2] + .01, [0, 0, 1], .052 - i*.009, acc === 3 ? P.white : i % 2 ? P.a : P.b, P.gold, bodyW, 6, true); }
    if (acc === 5) { string(44, .026, 1.02, .24, [P.brown], .03); const q = lei(PI/2, 1.02, .24, .055); S.ball(q[0], q[1] - .045, q[2], .04, .045, .035, P.brown, bodyW, 9, 7); S.ball(q[0], q[1] - .088, q[2], .018, .012, .018, P.gold, bodyW, 7, 4); if (hi) for (let i = 0; i < 6; i++) S.ball(q[0] + (i - 2.5)*.008, q[1] - .125, q[2], .005, .035, .005, P.red, bodyW, 4, 3); }
    else if (acc === 6) { S.rope(u => { const a = u*2*PI; return [cos(a)*.34, 1.03 - .05*ss(0, 1, sin(a)), sin(a)*.36]; }, (u, a) => .062 + .01*sin(a*4 + u*30), n(44, 16), n(18, 6), P.a, bodyW); for (const [a, y] of [[1.02, .42], [2.12, .52]]) tail(a, .2, 1.02, y, .06, P.a, P.b, true); }
    else if (acc === 2) { const m = n(16, 11); for (let i = 0; i < m; i++) { const a = i/m*2*PI, y = .3 + .16*cos(a), r = Math.sqrt(.61*.61 - y*y); S.flower(sin(a)*r, HY + y, cos(a)*r, [sin(a), .35, cos(a)], .088, [P.a, P.white, P.b, P.c][i % 4], P.gold, H, 5 + i % 2, hi); if (hi) { const b = a + PI/m, y2 = .3 + .16*cos(b), r2 = Math.sqrt(.59*.59 - y2*y2); S.ball(sin(b)*r2, HY + y2 - .04, cos(b)*r2, .03, .045, .03, P.leaf, H, 6, 4); } } }
    else if (acc === 7 && !robe) { const q = (v, x) => [.24 + v*.3 + x*.9, HY + .4 + v*.6 - x*.45, -.14 - v*.16]; S.surf(6, n(16, 7), (u, v) => q(v, (v < .25 ? .008 : .008 + .1*Math.pow(sin(PI*Math.min(1, (v - .25)/.77)), .7))*(u*2 - 1)), P.a, H); if (hi) for (let i = 0; i < 18; i++) { const s = i % 2 ? 1 : -1, v = .32 + (i >> 1)*.075; S.surf(1, 3, (u, w) => q(Math.min(1.05, v + w*.1), s*(.01 + w*(.05 + .075*sin(PI*Math.min(1, (v - .2)/.75)))) + (u - .5)*.01), i % 4 < 2 ? P.leaf : P.a, H); }
      for (const [r, c, z] of [[.068, P.gold, .012], [.048, P.b, .024], [.026, P.dark, .036]]) { const p = q(.72, 0); S.surf(14, 2, (u, v) => { const a = u*2*PI; return [p[0] + cos(a)*r*v*.85, p[1] + sin(a)*r*v*1.15, p[2] + z*(1 - .4*v*v)]; }, c, H, true); } }
    else if (acc === 9 && !robe) { // a soft red hat with a woolly brim, its tip fallen to one side
      const rim = (a, r = .59) => { const y = .23 + .17*cos(a), q = Math.sqrt(r*r - y*y); return [sin(a)*q, HY + y, cos(a)*q]; }, mid = v => [.46*v*v, HY + .24 + .86*v - .42*v*v*v, -.06 - .16*v*v];
      S.surf(n(30, 13), n(16, 7), (u, v) => { const a = u*2*PI, c = mid(v), q = rim(a), r = .56*Math.pow(1 - v, .8) + .03, k = ss(0, .28, v), w = .012*sin(v*26 + a)*v; return [mix(q[0], c[0] + sin(a)*r + w, k), mix(q[1], c[1] + cos(a)*.1*(1 - v), k), mix(q[2], c[2] + cos(a)*r, k)]; }, P.a, H, true);
      S.surf(n(48, 16), n(10, 5), (u, v) => { const a = u*2*PI, b = v*2*PI, q = rim(a, .6), k = .078 + .007*sin(a*23 + b*2); return [q[0] + sin(a)*cos(b)*k, q[1] + sin(b)*k*1.1, q[2] + cos(a)*cos(b)*k]; }, P.b, H, true); const t = mid(1); S.ball(t[0] + .03, t[1] - .03, t[2], .125, .12, .125, P.b, H, n(16, 7), n(12, 5)); }
    if (o.divine) { const c = (a, v) => { const y = .36 - .1*cos(a), r = Math.sqrt(.6*.6 - y*y)*(1 + .05*v), up = v*(.2 + .1*Math.pow(Math.max(0, cos(a)), 4) + .035*cos(a*8)); return [sin(a)*r, HY + y + up, cos(a)*r - .02]; }; S.surf(n(48, 20), n(8, 3), (u, v) => c(u*2*PI, v), P.gold, H, true);
      S.surf(n(24, 10), n(14, 6), (u, v) => { const a = u*2*PI, r = .4*Math.pow(1 - v, .75) + .004 + .012*sin(a*10)*(1 - v); return [cos(a)*r, HY + .5 + v*.42, -.03 + sin(a)*r]; }, P.gold, H, true); S.ball(0, HY + .95, -.03, .045, .05, .045, P.red, H, 9, 6);
      [[-.32, P.leaf], [0, P.red], [.32, P.leaf]].forEach(([a, k]) => { const q = c(a, .45); S.ball(q[0]*1.02, q[1], q[2]*1.02, .045, .055, .025, k, H, 10, 7); }); if (hi) for (let i = 0; i < 26; i++) { const q = c(i/26*2*PI, .06); S.ball(q[0]*1.02, q[1], q[2]*1.02, .017, .017, .017, P.white, H, 6, 4); } string(40, .024, 1.02, .2, [P.gold], .03); }
    return S.geometry(); }
  const cache = {}; const geo = (o, hi) => { const k = [o.gender, o.style, o.beard ? 1 : 0, o.acc || 0, o.divine ? 1 : 0, o.robe ? 1 : 0, o.santa ? 1 : 0, hi ? 1 : 0].join(); return cache[k] || (cache[k] = make(o, hi)); };
  const inv = AT.map(p => new THREE.Matrix4().makeTranslation(-p[0], -p[1], -p[2]));
  const rig = () => { const bones = []; AT.forEach((p, i) => { const b = new THREE.Bone(), q = PAR[i] < 0 ? [0, 0, 0] : AT[PAR[i]]; b.position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); if (PAR[i] >= 0) bones[PAR[i]].add(b); bones.push(b); }); return {bones, inv}; };
  const key = () => 'person' + REAL.q;
  const material = pal => { const m = new THREE.MeshLambertMaterial({color: 0xffffff, side: THREE.DoubleSide, skinning: true, defines: {ISY_K: KIND.person}}); m.userData.pal = pal; m.onBeforeCompile = s => { s.uniforms.isyPal = {value: m.userData.pal}; }; m.customProgramCacheKey = key; return m; };
  return {P, B, geo, rig, material, ss, mix};
})();

/* ---------- poses: angles of legs and arms, the height of the body and its lean ---------- */
const POSES = {
  idle:        {leg:0,    splay:0,   armX:0,    armOut:.1,  rootY:0,    tilt:0,   head:0,   eyes:1},
  walk:        {leg:0,    splay:0,   armX:0,    armOut:.1,  rootY:0,    tilt:.04, head:0,   eyes:1},
  sit:         {leg:-1.45,splay:.6,  armX:-.7,  armOut:.3,  rootY:-.34, tilt:0,   head:.06, eyes:.12},
  namaskar:    {leg:0,    splay:0,   armX:-1.2, armOut:-.8, rootY:0,    tilt:.1,  head:.2,  eyes:.35},
  presence:    {leg:-1.45,splay:.6,  armX:-.7,  armOut:.3,  rootY:-.34, tilt:.04, head:.16, eyes:0},
  sitNamaskar: {leg:-1.45,splay:.6,  armX:-1.2, armOut:-.8, rootY:-.34, tilt:.08, head:.15, eyes:.12},
  bow:         {leg:0,    splay:0,   armX:-1.2, armOut:-.8, rootY:-.04, tilt:.45, head:.25, eyes:.3},
  dandam:      {leg:0,    splay:.06, armX:-2.95,armOut:-.15,rootY:.42,  tilt:1.5708, head:-.15, eyes:.1},
  dip:         {leg:-.5,  splay:.2,  armX:-1.2, armOut:-.8, rootY:-1.35,tilt:.15, head:.1,  eyes:.1},
  eat:         {leg:-1.45,splay:.6,  armX:-.7,  armOut:.3,  rootY:-.34, tilt:.12, head:.18, eyes:.6, aR:-.35},
  dig:         {leg:-.15, splay:.25, armX:-1.0, armOut:-.3, rootY:-.06, tilt:.35, head:.15, eyes:.8},
  feed:        {leg:0,    splay:.1,  armX:-.15, armOut:.1,  rootY:-.04, tilt:.3,  head:.3,  eyes:.7, aR:-1.15},
  gaja:        {leg:-.35, splay:.35, armX:-.55, armOut:-.55,rootY:-.1,  tilt:.6,  head:-.35,eyes:1, lL:-.3, lR:.5},
  simha:       {leg:-.5,  splay:.45, armX:-1.5, armOut:.45, rootY:-.14, tilt:.35, head:-.35,eyes:1, lL:-.2, lR:.4},
  ashwa:       {leg:-.3,  splay:.55, armX:-.6,  armOut:.2,  rootY:-.13, tilt:.05, head:0,   eyes:1, aL:-2.0, aR:-.5, spin:.45},
  kickp:       {leg:0,    splay:.05, armX:-.4,  armOut:.5,  rootY:.05,  tilt:-.18,head:.1,  eyes:1, lL:-1.7, aL:-.8, aR:.8},
  silambam:    {leg:-.25, splay:.35, armX:-1.25,armOut:-.35,rootY:-.12, tilt:.08, head:0,   eyes:1},
  joy:         {leg:0,    splay:.1,  armX:-2.7, armOut:.45, rootY:.04,  tilt:-.05,head:-.15,eyes:1},
  armsUp:      {leg:0,    splay:0,   armX:-2.95,armOut:.12, rootY:.03,  tilt:-.12,head:-.3, eyes:.4},
  fold:        {leg:0,    splay:0,   armX:-.25, armOut:.05, rootY:-.05, tilt:1.15,head:.35, eyes:.2},
  neck:        {leg:-1.45,splay:.6,  armX:-.7,  armOut:.3,  rootY:-.34, tilt:0,   head:0,   eyes:.08},
  nadi:        {leg:-1.45,splay:.6,  armX:-.7,  armOut:.3,  rootY:-.34, tilt:0,   head:.05, eyes:.08, aR:-1.75, oR:-1.0},
  nada:        {leg:-1.45,splay:.6,  armX:-.7,  armOut:.3,  rootY:-.34, tilt:0,   head:.04, eyes:.05},
  sip:         {leg:-1.45,splay:.6,  armX:-.7,  armOut:.3,  rootY:-.34, tilt:-.05,head:-.2, eyes:.6, aR:-1.5, oR:-.55},
  hug:         {leg:-.1,  splay:.12, armX:-1.4, armOut:-.42,rootY:-.06, tilt:.25, head:.2,  eyes:.15},
  wash:        {leg:0,    splay:.08, armX:-1.25,armOut:-.45,rootY:-.03, tilt:.22, head:.25, eyes:.6},
};
const PX_KEYS = ['lL', 'lR', 'aL', 'aR', 'spin', 'oL', 'oR'];
Object.values(POSES).forEach(p => PX_KEYS.forEach(k => { if (p[k] === undefined) p[k] = 0; }));
Object.assign(POSES, {lie: Object.assign({}, POSES.idle, {splay: .12, armOut: .45, rootY: .16, tilt: -1.45, head: -.1})}); POSES.faint = Object.assign({}, POSES.lie, {eyes: 0, armOut: .7, splay: .2, head: .25});
const ROBE = 0xe2731f, ROBE2 = 0xc65a14, DIVINE_SKIN = 0x4a7fd8, HAIR = 0x1a120d;
const crownFeatherTex = (() => { const c = document.createElement("canvas"); c.width = 64; c.height = 160; const g = c.getContext('2d');
  g.strokeStyle = '#3f8a3a'; g.lineWidth = 3; g.beginPath(); g.moveTo(32, 160); g.lineTo(32, 10); g.stroke();
  for (let y = 18; y < 150; y += 5) { g.strokeStyle = y < 70 ? 'rgba(60,150,110,.9)' : 'rgba(70,160,90,.75)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(32, y); g.lineTo(32 - (y < 70 ? 26 : 16), y + 10); g.moveTo(32, y); g.lineTo(32 + (y < 70 ? 26 : 16), y + 10); g.stroke(); }
  [['#2b8a5a', 24], ['#e7b93a', 17], ['#1b5fa8', 11], ['#0d1b3d', 6]].forEach(([c2, r]) => { g.fillStyle = c2; g.beginPath(); g.ellipse(32, 44, r, r*1.25, 0, 0, Math.PI*2); g.fill(); });
  return new THREE.CanvasTexture(c); })();
const ACC_PAL = {0: [0xf29b1d, 0xf6c445, 0x4f9a30], 1: [0xf29b1d, 0xf6c445], 2: [0xff6fa8, 0xf29b1d, 0xf6c445], 3: [0xfffaf0, 0xf3ead6], 6: [0xf2922e, 0xf6c445], 7: [0x1f8a6a, 0x1d3f8f], 8: [0xff5f86, 0xc8102e], 9: [0xd3222a, 0xfbf8f2]};
const PEOPLE = [];
function makeAvatar(o){
  const f = o.gender === 'f', g = new THREE.Group(), root = new THREE.Group(), kind = {gender: f ? 'f' : 'm', style: o.style || 0, beard: !!o.beard && !f, acc: o.acc || 0, divine: !!o.divine, santa: !!o.santa}; g.add(root);
  const C = h => new THREE.Color(h), acc = ACC_PAL[kind.acc] || ACC_PAL[0], cloth = C(o.body), sash = C(o.sash), skin = C(o.skin);
  const pal = [skin, C(0x4a2216), C(0xfdfaf4), C(0x1b120c), C(o.hair || HAIR), C(0xe1b13c), cloth, sash, C(o.pant || 0xefe9dc), C(0xf5f0e4), C(0xc8322a), C(0x5a3018), C(acc[0]), C(acc[1] || acc[0]), C(acc[2] || 0xf6c445), sash.clone().lerp(C(0xffffff), .35), skin.clone().lerp(C(0xe0705a), .62), cloth.clone().multiplyScalar(.72), C(0x4f9a30), C(0xf29b1d)];
  const robePal = pal.slice(); robePal[12] = C(ROBE); robePal[13] = C(ROBE2);
  const {bones, inv} = BODY.rig(), sk = new THREE.Skeleton(bones, inv); root.add(bones[0]);
  const mat = BODY.material(pal.slice()), mesh = new THREE.SkinnedMesh(BODY.geo(kind, false), mat); mesh.castShadow = mesh.receiveShadow = true; root.add(mesh); mesh.bind(sk, new THREE.Matrix4());
  const {B} = BODY, head = bones[B.head], armR = bones[B.arm], armL = bones[B.arm + 1], hands = [armR, armL].map(p => { const h = new THREE.Group(); h.position.set(0, -.47, .04); p.add(h); return h; });
  if (o.divine) {
    const halo = new THREE.Mesh(new THREE.TorusGeometry(.78, .025, 8, 48), new THREE.MeshBasicMaterial({color: 0xffd27a, transparent: true, opacity: .85})); halo.position.set(0, .05, -.35); head.add(halo);
    const glow = new THREE.Mesh(new THREE.CircleGeometry(.78, 32), new THREE.MeshBasicMaterial({color: 0xffe2a0, transparent: true, opacity: .22, depthWrite: false})); glow.position.set(0, .05, -.37); head.add(glow);
    if (!f) { const p = new THREE.Mesh(new THREE.PlaneGeometry(.32, .8), new THREE.MeshBasicMaterial({map: crownFeatherTex, transparent: true, alphaTest: .1, side: THREE.DoubleSide})); p.position.set(.16, .95, -.12); p.rotation.set(-.2, 0, -.35); head.add(p);
      const fl = add(root, new THREE.CylinderGeometry(.025, .025, .8, 10), M(0x8a5a2e), .22, .78, .36, false); fl.rotation.z = 1.1; [-1, 0, 1].forEach(s => add(fl, new THREE.TorusGeometry(.028, .008, 5, 12), M(0xe1b13c), 0, s*.3, 0, false).rotation.x = Math.PI/2); } }
  let lotus = null; const lotusSync = () => { if (kind.acc === 4 && !lotus) { lotus = new THREE.Group(); lotus.position.set(0, -.04, .1); hands[1].add(lotus); const petal = (r, t, m, d) => [...Array(m)].map((_, i) => new THREE.SphereGeometry(1, 8, 6).scale(.032*r, .085*r, .014*r).translate(0, .07*r, 0).rotateX(t).rotateY((i + d)/m*6.2832));
      add(lotus, NATURE.merge(petal(1, .95, 9, 0)), M(0xf28cb1), 0, 0, 0, false); add(lotus, NATURE.merge(petal(.92, .5, 7, .5)), M(0xfbd0e0), 0, .01, 0, false); add(lotus, new THREE.CylinderGeometry(.03, .018, .04, 10), M(0xf6c445), 0, .05, 0, false); } if (lotus) lotus.visible = kind.acc === 4; }; lotusSync();
  const staff = new THREE.Group(); staff.position.set(0, .98, .42); staff.visible = false; root.add(staff);
  add(staff, new THREE.CylinderGeometry(.028, .028, 1.9, 8), M(0xb08a4a), 0, 0, 0, false).rotation.z = Math.PI/2;
  [-1, 1].forEach(s => add(staff, new THREE.CylinderGeometry(.034, .034, .12, 8), M(0x6b3a1a), s*.9, 0, 0, false).rotation.z = Math.PI/2);
  const a = {g, root, head, bones, mesh, f, legL: bones[B.leg + 1], legR: bones[B.leg], armL, armR, eyes: [bones[B.eyes]], hand: hands[0], handL: hands[1], staff, robed: false, kind,
    pose: 'idle', cur: Object.assign({}, POSES.idle), phase: Math.random()*6, seed: Math.random()*10, blink: rand(1, 4), speed: 0, ry: 0, timed: null, v: 0, gw: 0, hi: false};
  const shape = () => { mesh.geometry = BODY.geo(a.robed ? Object.assign({}, kind, {robe: true}) : kind, a.hi); }, paint = () => { const p = a.robed ? robePal : pal; for (let i = 0; i < p.length; i++) mat.userData.pal[i] = p[i]; };
  a.setRobe = on => { a.robed = on; paint(); shape(); };
  a.setAcc = i => { if (kind.acc === i) return; kind.acc = i; const q = ACC_PAL[i] || ACC_PAL[0]; pal[12] = C(q[0]); pal[13] = C(q[1] || q[0]); pal[14] = C(q[2] || 0xf6c445); paint(); shape(); lotusSync(); };
  a.setHi = on => { if (a.hi !== on) { a.hi = on; shape(); } };
  g.userData.av = 1; g.userData.person = a; PEOPLE.push(a); scene.add(g); return a;
}
const _hv = new THREE.Vector3();
/* hands held in front of the chest (namaskar, bowing, hugging…) stay outside the body: the shoulders lean forward just enough */
function keepHandsOut(a, k){
  for (const arm of [a.armL, a.armR]) {
    _hv.set(0, -.47, .04).applyEuler(arm.rotation);
    const hx = arm.position.x + _hv.x, hy = arm.position.y + _hv.y, hz = _hv.z; let push = 0;
    if (hz > .08 && hy > .3 && hy < 1.25) { const r = .41 + Math.min(1, Math.max(0, (1.05 - hy) / .86)) * .17; if (Math.abs(hx) < r) push = Math.max(0, Math.sqrt(r*r - hx*hx) - hz); }
    arm.position.z += (Math.min(push, .32) - arm.position.z) * k;
  }
}
const PRES = {on: false};
function animAvatar(a, dt, t){
  const gp = a.g.position, cd = a.g.parent === scene ? Math.hypot(gp.x - camera.position.x, gp.y - camera.position.y, gp.z - camera.position.z) : 0;
  a.setHi(a.hi ? cd < 17 : cd < 14); a.skip = (a.skip || 0) + dt; if (cd > 32 && a.skip < .09 && !a.timed) return; dt = Math.min(.25, a.skip); a.skip = 0;
  const pres = PRES.on && !a.noPres && (a === player.a ? !!player.sitting : a.pose !== 'walk'), wet = pres && a.robed;
  const p = (pres && !wet ? POSES.presence : POSES[a.pose]) || POSES.idle, k = 1 - Math.exp(-dt*9), c = a.cur;
  for (const key in p) c[key] = (c[key] || 0) + (p[key] - (c[key] || 0)) * k;
  // the steps follow the ground that was really covered
  if (a._x !== undefined && dt > 0) { const v = Math.min(8, Math.hypot(gp.x - a._x, gp.z - a._z)/dt); a.v += ((a.pose === 'walk' ? v : 0) - a.v)*(1 - Math.exp(-dt*10)); } a._x = gp.x; a._z = gp.z;
  a.gw += ((a.pose === 'walk' && a.v > .12 ? 1 : 0) - a.gw)*(1 - Math.exp(-dt*10)); const gw = a.gw < .004 ? 0 : a.gw; a.stepped = false;
  if (gw) { const st = Math.floor(a.phase/Math.PI); a.phase += dt*Math.min(a.v*5, 4 + a.v*2.2); a.stepped = Math.floor(a.phase/Math.PI) !== st; }
  const swing = Math.sin(a.phase)*gw, bounce = FEEL.quiet(gp) ? .5 : 1; let xR = 0, xL = 0, xT = 0;
  if (a.pose === 'eat') { xR = -Math.max(0, Math.sin(t*2.4 + a.seed))*1.1; }
  else if (a.pose === 'dig') { const s = Math.sin(t*5 + a.seed); xR = xL = -s*.65; xT = s*.12; }
  else if (a.pose === 'feed') { xR = Math.sin(t*3)*.08; }
  else if (a.pose === 'silambam') { xR = Math.sin(t*14)*.18; xL = -xR; }
  // L is the left side (x > 0), so its outward turn is positive
  a.legL.rotation.set(c.leg + c.lL + swing*.7, 0, c.splay); a.legR.rotation.set(c.leg + c.lR - swing*.7, 0, -c.splay);
  a.armL.rotation.set(c.armX + c.aL + xL - swing*.55, 0, c.armOut + c.oL); a.armR.rotation.set(c.armX + c.aR + xR + swing*.55, 0, -(c.armOut + c.oR));
  keepHandsOut(a, k);
  a.root.position.y = c.rootY + gw*Math.abs(Math.cos(a.phase))*.06*bounce + (1 - gw)*Math.sin(t*1.7 + a.seed)*.012;
  a.root.rotation.x = c.tilt + xT; a.root.rotation.y = c.spin; a.root.rotation.z = gw*Math.sin(a.phase)*.025*bounce;
  const nk = a.pose === 'neck'; a.head.rotation.x = c.head + (nk ? Math.cos(t*1.3 + a.seed)*.28 : 0);
  a.head.rotation.y = nk ? Math.sin(t*1.3 + a.seed)*.55 : a.head.rotation.y * Math.max(0, 1 - dt*5);
  if (a.staff.visible && a.pose === 'silambam') a.staff.rotation.z += dt*13;
  if (a.robeAuto) { const r = inKundArea(gp); if (r !== a.robed) a.setRobe(r); }
  a.blink -= dt; let e = c.eyes; if (a.blink < 0) { e = Math.min(e, .1); if (a.blink < -.12) a.blink = rand(2,5); } if (pres) e = 0;
  a.eyes[0].scale.y = Math.max(.12, e);
  let d = a.ry - a.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); a.g.rotation.y += d * (1 - Math.exp(-dt*10));
  if (!a.noGround) { const h = heightAt(gp.x, gp.z); gp.y += (h - gp.y) * Math.min(1, dt*12); }
  const top = Math.abs(c.tilt) > 1.2 ? 1.1 : 2.14 + c.rootY - .5*Math.max(0, c.tilt - .15); for (const m of a.g.children) if (m.userData.over) m.position.y = top + m.userData.over; a.top = top;
  if (a.timed) { a.timed.t -= dt; if (a.timed.t <= 0) { const fn = a.timed.then; a.pose = a.timed.back; a.timed = null; fn && fn(); } }
}
/* soft shadows right under people: they keep everyone on the ground, also when real shadows are off or the sky is grey */
const FEET = {m: null, tick(){ if (!this.m) { this.m = new THREE.InstancedMesh(NATURE.blobGeo, NATURE.blobMat, 160); this.m.frustumCulled = false; this.m.renderOrder = 1; scene.add(this.m); this.o = new THREE.Object3D(); }
  let n = 0; for (let i = PEOPLE.length - 1; i >= 0; i--) { const a = PEOPLE[i], g = a.g; if (g.parent !== scene) { if (!g.parent && a.gone++ > 600) PEOPLE.splice(i, 1); else if (g.parent) a.gone = 0; continue; } a.gone = 0; if (!g.visible || n >= 160) continue; const q = g.position; if (Math.hypot(q.x - camera.position.x, q.z - camera.position.z) > 45) continue;
    const y = a.noGround ? q.y : Math.max(q.y, heightAt(q.x, q.z)), low = a.cur.rootY < -.25 ? 1.35 : .78; this.o.position.set(q.x, y + .035, q.z); this.o.rotation.y = g.rotation.y; this.o.scale.set(low, 1, low*.85); this.o.updateMatrix(); this.m.setMatrixAt(n++, this.o.matrix); }
  this.m.count = n; this.m.instanceMatrix.needsUpdate = true; }};
