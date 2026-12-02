/* ================= a proper Indian pilgrim bus (used at the ashram stop and at the Velliangiri base camp) ================= */
// a function declaration, so it is hoisted and the Velliangiri code that runs earlier can call it
function makeBus(g){
  const body = M(0xf2a93b), cream = M(0xf6efe0), red = M(0xc0392b), green = M(0x2f7d3a), dark = M(0x1f1f24), chrome = STEEL;
  const glass = new THREE.MeshStandardMaterial({color: 0x2c4a6a, metalness: .6, roughness: .15});
  const L = 7.6, W = 2.5;
  // body: orange lower half, cream upper half, a red and a green stripe, rounded roof edges
  add(g, new THREE.BoxGeometry(W, 1.05, L), body, 0, .98, 0); add(g, new THREE.BoxGeometry(W - .02, 1.02, L - .1), cream, 0, 2.0, 0);
  add(g, new THREE.BoxGeometry(W + .03, .12, L + .03), red, 0, 1.52, 0, false); add(g, new THREE.BoxGeometry(W + .03, .06, L + .03), green, 0, 1.36, 0, false);
  add(g, new THREE.BoxGeometry(W - .2, .14, L - .2), cream, 0, 2.56, 0);
  [-1, 1].forEach(s => { const r = add(g, new THREE.CylinderGeometry(.12, .12, L - .2, 10), cream, s*(W/2 - .12), 2.48, 0, false); r.rotation.x = Math.PI/2; });
  add(g, new THREE.BoxGeometry(W + .04, .28, L + .04), dark, 0, .44, 0);   // skirt
  // side windows with pillars (both sides), a door on the left near the front
  [-1, 1].forEach(s => { add(g, new THREE.BoxGeometry(.03, .66, 5.9), glass, s*(W/2 + .005), 2.06, -.55, false);
    for (let i = 0; i <= 7; i++) add(g, new THREE.BoxGeometry(.04, .7, .09), cream, s*(W/2 + .02), 2.06, -3.5 + i*.84, false); });
  add(g, new THREE.BoxGeometry(.05, 1.75, .9), M(0xd98a2b), -(W/2 + .01), 1.3, 3.0, false); add(g, new THREE.BoxGeometry(.06, .6, .7), glass, -(W/2 + .02), 1.85, 3.0, false);
  add(g, new THREE.BoxGeometry(.5, .14, .9), dark, -(W/2 + .2), .3, 3.0, false);   // step
  // front: windscreen, destination board, grille, headlights, bumper, mirrors, a marigold garland
  { const ws = add(g, new THREE.BoxGeometry(W - .3, .8, .04), glass, 0, 2.05, L/2 + .01, false); ws.rotation.x = -.06; }
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 80; const c = cv.getContext('2d'); c.fillStyle = '#141414'; c.fillRect(0, 0, 512, 80);
  c.fillStyle = '#ffb02e'; c.font = 'bold 46px "Segoe UI", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('VELLIANGIRI', 256, 42);
  [L/2 + .02, -(L/2 + .02)].forEach((z, i) => { const b = new THREE.Mesh(new THREE.PlaneGeometry(1.9, .3), new THREE.MeshBasicMaterial({map: new THREE.CanvasTexture(cv)})); b.position.set(0, 2.6, z); if (i) b.rotation.y = Math.PI; g.add(b); });
  add(g, new THREE.BoxGeometry(1.1, .38, .05), dark, 0, 1.0, L/2 + .01, false); for (let i = 0; i < 4; i++) add(g, new THREE.BoxGeometry(1.0, .03, .06), chrome, 0, .88 + i*.08, L/2 + .02, false);
  const hl = new THREE.MeshBasicMaterial({color: 0xfff4c8}); [-.88, .88].forEach(x => { const h = add(g, new THREE.CylinderGeometry(.13, .13, .06, 14), hl, x, 1.0, L/2 + .02, false); h.rotation.x = Math.PI/2; add(g, new THREE.BoxGeometry(.16, .08, .04), M(0xff9a2a), x, .78, L/2 + .02, false); });
  [-.9, .9].forEach(x => add(g, new THREE.BoxGeometry(.22, .14, .04), new THREE.MeshBasicMaterial({color: 0xd32f2f}), x, 1.0, -(L/2 + .02), false));
  add(g, new THREE.BoxGeometry(W + .1, .2, .2), dark, 0, .5, L/2 + .08); add(g, new THREE.BoxGeometry(W + .1, .2, .2), dark, 0, .5, -(L/2 + .08));
  [-1, 1].forEach(s => { add(g, new THREE.BoxGeometry(.5, .04, .04), dark, s*(W/2 + .22), 2.25, L/2 - .2, false); add(g, new THREE.BoxGeometry(.06, .3, .18), dark, s*(W/2 + .46), 2.1, L/2 - .2, false); });
  for (let i = 0; i < 9; i++) { const a = i/8*Math.PI, f = add(g, new THREE.SphereGeometry(.07, 8, 6), M(i % 2 ? 0xf2922e : 0xffc83d), Math.cos(a)*1.0, 1.42 - Math.sin(a)*.22, L/2 + .08, false); }
  add(g, new THREE.BoxGeometry(.5, .12, .02), M(0xfdfdfd), 0, .5, L/2 + .19, false);   // number plate
  // wheels with hubcaps and arches
  [[2.5, 1], [-2.3, 1]].forEach(([z]) => [-1, 1].forEach(s => { const w = add(g, new THREE.CylinderGeometry(.48, .48, .34, 18), M(0x1c1c1c), s*(W/2 - .1), .48, z); w.rotation.z = Math.PI/2;
    const h = add(g, new THREE.CylinderGeometry(.22, .22, .36, 12), chrome, s*(W/2 - .08), .48, z, false); h.rotation.z = Math.PI/2; add(g, new THREE.BoxGeometry(.1, .12, 1.2), dark, s*(W/2 + .02), 1.02, z, false); }));
  // luggage rack with bags and a rolled mat
  [-1, 1].forEach(s => add(g, new THREE.BoxGeometry(.04, .04, 4.4), chrome, s*.95, 2.78, -.4, false)); for (let i = 0; i < 5; i++) add(g, new THREE.BoxGeometry(.04, .2, .04), chrome, -.95 + (i % 2)*1.9, 2.68, -2.4 + i, false);
  [[-.4, -1.6, 0x2f6fd0, .55], [.35, -1.4, 0xc0392b, .45], [-.3, -.6, 0x6b8a3a, .4], [.4, -.2, 0xf2c14e, .5]].forEach(([x, z, col, s]) => add(g, new THREE.BoxGeometry(s, .34, s*.8), M(col), x, 2.8, z, false));
  { const m = add(g, new THREE.CylinderGeometry(.14, .14, 1.6, 10), M(0x8a5a32), 0, 2.78, .8, false); m.rotation.z = Math.PI/2; }
  return g;
}
(() => {
  // a place button for the bus (right after the kitchen in the bottom bar)
  TABS.splice(5, 0, {label: 'Velliangiri Yatra', x: BUSSTOP.x - 3, z: BUSSTOP.z + 4, yaw: -Math.PI/4, pitch: .2, dist: 10}); renderTabs();
})();

