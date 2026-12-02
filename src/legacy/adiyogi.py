# Replace the ellipsoid Adiyogi with a sculpted bust. Usage: python3 adiyogi.py in.html out.html
import sys
s = open(sys.argv[1]).read()
a = s.index("  ell(g, metal, 0, 0, -1, 17, 7.5, 7.5, 40);\n")
end_marker = "const mala = add(g, new THREE.TorusGeometry(4.2, .12, 6, 48, Math.PI), deep, 0, 7.6, 2.1); mala.rotation.set(Math.PI*1.12, 0, 0);\n"
b = s.index(end_marker) + len(end_marker)
assert s.count(end_marker) == 1 and b - a < 6000
s = s[:a] + open('/tmp/claude-0/ds/adiyogi.js').read() + s[b:]
open(sys.argv[2], 'w').write(s); print('ok', len(s))
