# Release 2: Vastra dressing stall (spend farm coins), Naga Shrine, Kalabhairava Sthanam.
# Usage: python3 release2.py in.html out.html   (apply after feedback.py)
import json, os, sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src).read()
def rep(old, new, n=1):
    global s
    assert s.count(old) == n, (s.count(old), old[:90]); s = s.replace(old, new)

# ---- the Vastra stall joins the other stalls (same build, volunteer, sign and marker) ----
rep("  {id:'soil', x:-5.7, z:38, face:{x:0, z:38}, url:'https://consciousplanet.org/en/save-soil', name:'Save Soil', btn:'Learn about Save Soil', roof:0x2f7d3a, signColor:'#2f6b2a', volG:'m'},\n];",
    "  {id:'soil', x:-5.7, z:38, face:{x:0, z:38}, url:'https://consciousplanet.org/en/save-soil', name:'Save Soil', btn:'Learn about Save Soil', roof:0x2f7d3a, signColor:'#2f6b2a', volG:'m'},\n"
    "  {id:'vastra', x:-5.1, z:21.2, face:{x:0, z:25}, url:'', name:'Vastra · Clothes', btn:'Change clothes', roof:0x7a1f3d, signColor:'#6b1a35', volG:'f'},\n];")
rep("    else if (nearStall) { name = tr(nearStall.name);",
    "    else if (nearStall && nearStall.id === 'vastra') { name = tr(nearStall.name); info = tr('Spend the coins you earn at the Save Soil farm on new clothes and garlands'); primary = B_('👗 Change clothes', 'openDress'); sec = [B_('Namaskar', 'namaskar')]; }\n"
    "    else if (nearStall) { name = tr(nearStall.name);")

# ---- new accessories and outfit colours ----
rep("const ACCS = ['None', 'Marigold garland', 'Flower crown', 'Jasmine garland', 'Lotus'];", "const ACCS = ['None', 'Marigold garland', 'Flower crown', 'Jasmine garland', 'Lotus', 'Rudraksha mala', 'Saffron shawl', 'Peacock feather', 'Rose garland'];")
rep("const ACC_ICON = ['—', '🌼', '🌸', '🤍', '🪷'];", "const ACC_ICON = ['—', '🌼', '🌸', '🤍', '🪷', '📿', '🧣', '🪶', '🌹'];")
rep("  } else if (acc === 4) {", """  } else if (acc === 5 || acc === 8) {
    const lei = new THREE.Group(); lei.position.set(0, 1.04, .05); lei.rotation.x = Math.PI/2 - .35; root.add(lei);
    const ms = acc === 5 ? [M(0x5a2e16), M(0x6e3a1c)] : [M(0xc8102e), M(0xff6f91)], n = acc === 5 ? 30 : 18, r = .3, fr = acc === 5 ? .033 : .055;
    for (let i = 0; i < n; i++) { const an = i/n*Math.PI*2; add(lei, new THREE.SphereGeometry(fr, 7, 5), ms[i%2], Math.cos(an)*r, Math.sin(an)*r*1.12 + (Math.sin(an) > 0 ? .05 : 0), 0, false); }
    if (acc === 5) add(lei, new THREE.SphereGeometry(.06, 8, 6), M(0x4a2410), 0, -r*1.12 - .07, 0, false);
  } else if (acc === 6) {
    const sh = new THREE.Group(); sh.position.set(0, 1.06, 0); root.add(sh); const sm = M(0xf2922e), sm2 = M(0xd9701e);
    const t = add(sh, new THREE.TorusGeometry(.36, .075, 8, 22), sm, 0, 0, .02, false); t.rotation.x = Math.PI/2 - .25; t.scale.set(1, 1.18, 1);
    const tail = add(sh, new THREE.BoxGeometry(.2, .62, .05), sm2, -.18, -.33, .3, false); tail.rotation.z = .12;
    add(sh, new THREE.BoxGeometry(.2, .05, .052), M(0xf6c445), -.2, -.62, .3, false);
  } else if (acc === 7) {
    const f = new THREE.Group(); f.position.set(.22, .42, -.12); f.rotation.set(-.35, 0, -.45); head.add(f);
    add(f, new THREE.CylinderGeometry(.012, .012, .62, 5), M(0xe8e0c8), 0, .25, 0, false);
    const vane = add(f, new THREE.SphereGeometry(.12, 10, 8), M(0x1f8a6a), 0, .5, 0, false); vane.scale.set(.75, 1.5, .25);
    const eye = add(f, new THREE.SphereGeometry(.06, 10, 8), M(0x1d3f8f), 0, .55, .02, false); eye.scale.set(.8, 1.1, .4);
    add(f, new THREE.SphereGeometry(.03, 8, 6), M(0x0b1a3a), 0, .56, .04, false);
  } else if (acc === 4) {""")
rep("const SHAWL = [", "CLOTHES.f.push(...[[0xd9a441,0x7a1f3d],[0x1f6f8b,0xd9a441],[0xf4efe6,0xf2922e]].map(([body, sash]) => ({body, sash})));\n"
    "CLOTHES.m.push(...[[0xd9a441,0x7a1f3d],[0x1f6f8b,0xd9a441],[0x2a2a2a,0xf2922e]].map(([body, sash]) => ({body, sash})));\nconst SHAWL = [")
rep("num(L[4], 0, 11)", "num(L[4], 0, 14)")
# premium items are locked in the start screen editor until bought at the Vastra stall
rep("function renderAcc(){ $('#accSeg').innerHTML = ACCS.map((n, i) => `<button type=\"button\" class=\"acc-b\" data-v=\"${i}\">${ACC_ICON[i]} ${tr(n)}</button>`).join(''); segSel('#accSeg', save.acc || 0); }",
    "function renderAcc(){ $('#accSeg').innerHTML = ACCS.map((n, i) => `<button type=\"button\" class=\"acc-b${owns('acc', i) ? '' : ' locked'}\" data-v=\"${i}\">${ACC_ICON[i]} ${tr(n)}${owns('acc', i) ? '' : ' 🔒'}</button>`).join(''); segSel('#accSeg', save.acc || 0); }")
rep("style=\"background:linear-gradient(135deg,${hex(c.body)} 55%,${hex(c.sash)} 55%)\"></button>`).join('');\n}",
    "style=\"background:linear-gradient(135deg,${hex(c.body)} 55%,${hex(c.sash)} 55%)\">${owns('cloth', i) ? '' : '🔒'}</button>`).join('');\n}")
rep("$('#accSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) {", "$('#accSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !owns('acc', +b.dataset.v)) { toast(tr('Unlock it at the Vastra stall with farm coins 👗')); return; } if (b) {")
rep("$('#clothSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) {", "$('#clothSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !owns('cloth', +b.dataset.v)) { toast(tr('Unlock it at the Vastra stall with farm coins 👗')); return; } if (b) {")
rep("const ACC_ICON =", "const PRICE = {acc: {1: 5, 2: 10, 3: 8, 4: 10, 5: 15, 6: 25, 7: 20, 8: 12}, cloth: {12: 20, 13: 25, 14: 30}, div: {f: 100, m: 100}};\nconst owns = (k, i) => !PRICE[k][i] || (Array.isArray(save.owned) && save.owned.includes(k + i));\nconst ACC_ICON =")

# ---- two new consecrated spaces: zones, places to stand, tabs ----
rep("function zoneOf(p){\n  if (inDome(p)) return 'dhyana';", "function zoneOf(p){\n  if (inDome(p)) return 'dhyana';\n  if (Math.hypot(p.x - NAGA.x, p.z - NAGA.z) < 5.5) return 'naga';\n  if (Math.hypot(p.x - KBH.x, p.z - KBH.z) < 6.5) return 'kalabhairava';")
rep("const ZONES = {\n", "const NAGA = {x: 36, z: -6}, KBH = {x: -30, z: -6};\nconst ZONES = {\n  naga:     {name:'Naga Shrine', info:'In front of the Suryakund. Flowers and incense can be offered at any time of the day.'},\n  kalabhairava: {name:'Kalabhairava Sthanam', info:'Kalabhairava, the guardian of this sacred space. Arati at 6:30 AM, 12 PM and 6 PM.'},\n")
rep("      default:         primary = B_('Namaskar', 'namaskar'); sec = [B_('Sit', 'sitHere')];",
    "      case 'naga':     primary = B_('Offer flowers', 'nagaFlower'); sec = [B_('Namaskar', 'namaskar'), B_('Sit', 'sitHere')]; break;\n"
    "      case 'kalabhairava': primary = B_('Light a lamp', 'kbLamp'); sec = [B_('Namaskar', 'namaskar'), B_('Sit', 'sitHere')]; break;\n"
    "      default:         primary = B_('Namaskar', 'namaskar'); sec = [B_('Sit', 'sitHere')];")
rep("  {label:'Gaushala', x:GS.x-10, z:GS.z, yaw:-Math.PI/2, pitch:.3, dist:9},\n];",
    "  {label:'Gaushala', x:GS.x-10, z:GS.z, yaw:-Math.PI/2, pitch:.3, dist:9},\n  {label:'Naga Shrine', x:NAGA.x + 2.6, z:NAGA.z + 3.6, yaw:.62, pitch:.2, dist:7.5},\n  {label:'Kalabhairava', x:KBH.x + 5.4, z:KBH.z + 2.6, yaw:1.14, pitch:.18, dist:8},\n];")

# ---- the tour guide knows the two new places ----
rep("const TOUR_ORDER = ['entrance', 'mom', 'nandi', 'dhyanalinga', 'bhairavi', 'suryakund', 'chandrakund',",
    "const TOUR_ORDER = ['entrance', 'mom', 'nandi', 'dhyanalinga', 'bhairavi', 'kalabhairava', 'suryakund', 'naga', 'chandrakund',")
rep("const ZSTOP = {entrance: 'entrance',", "const ZSTOP = {naga: 'naga', kalabhairava: 'kalabhairava', entrance: 'entrance',")
rep("  const m = {entrance: 'Entrance', nandi: 'Nandi',", "  const m = {naga: 'Naga Shrine', kalabhairava: 'Kalabhairava', entrance: 'Entrance', nandi: 'Nandi',")

# ---- v30: everything special is bought; clothes on the Vastra stall; the Kalabhairava chant ----
rep("$('#genderSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const v = b.dataset.v;",
    "$('#genderSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const v = b.dataset.v; if (v[0] === 'g' && !owns('div', v.slice(-1))) { toast(tr('Unlock it at the Vastra stall with farm coins 👗')); return; }")
rep("const syncSeg = () => { renderClothes(); renderAcc();", "const syncSeg = () => { renderClothes(); renderAcc(); lockDiv();")
rep("const PLACE_TRACKS = {bhairavi: BH_URL,", "const PLACE_TRACKS = {kalabhairava: '/kalabhairava/chant.m4a', bhairavi: BH_URL,")
rep("  } else {\n    for (let i=0;i<5;i++){ const x = -1.1 + i*.55; add(g, new THREE.CylinderGeometry(.16, .12, .24, 12), M(0x8a4a2a), x, 1.08, .3);",
    "  } else if (st.id === 'vastra') { buildVastra(st, g);\n  } else {\n    for (let i=0;i<5;i++){ const x = -1.1 + i*.55; add(g, new THREE.CylinderGeometry(.16, .12, .24, 12), M(0x8a4a2a), x, 1.08, .3);")
rep("st.flag.rotation.y = Math.sin(t*2.5 + st.z)*.35; });", "st.flag.rotation.y = Math.sin(t*2.5 + st.z)*.35; if (st.sway) st.sway(t); });")
rep("/* ---------- stalls linking to real Isha websites ---------- */", open('/tmp/claude-0/ds/r2_vastra.js').read() + "\n/* ---------- stalls linking to real Isha websites ---------- */")

I18N_FILE = '/tmp/claude-0/ds/i18n_r2.json'
I18N = open(I18N_FILE).read() if os.path.exists(I18N_FILE) else '{}'
LOGIC = open('/tmp/claude-0/ds/r2_logic.js').read().replace('__I18N__', I18N)
rep("\n})();\n</script>", "\n" + LOGIC + "\n})();\n</script>")
rep("</style>", open('/tmp/claude-0/ds/r2.css').read() + "</style>")
rep('<div id="infoBox" hidden>', open('/tmp/claude-0/ds/r2_dress.html').read() + '<div id="infoBox" hidden>')
open(dst, 'w').write(s)
print('ok')
