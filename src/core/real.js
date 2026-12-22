/* ================= Real light: how every surface in the world answers to sun, sky, lamps and rain =================
   The hex colours in the game stay as they are (display colours). The lit shaders below turn them into linear light,
   add up sun + sky + lamps, apply a film-like response and write display colours again. Unlit things (signs, name labels,
   glows, the sky) never pass through here and keep their exact colours; fog is mixed in afterwards, in display colours.
   Uniform values that are plain objects/arrays are shared by reference between all materials (three.js clones only its own types). */
const REAL = {
  a: {x: 0, y: .2, z: 0, w: 1},          // time, wind 0–1, wet ground 0–1, detail 0 (low) / 1 (medium) / 2 (high)
  s: {x: 0, y: 1, z: 0, w: 1},           // direction to the sun or moon, daylight 0–1
  k: {x: 1.75, y: .7, z: 1.15},                 // strength of sun, sky and lamps
  p: {x: 0, y: 0, z: 0, w: 0},           // the player (grass bends away)
  tex: [null],
};
REAL.tex[0] = (() => {   // tileable relief: RG = slope, B = fine height, A = broad patches (also used for clouds)
  const N = 256, px = new Uint8Array(N*N*4), lat = {};
  const grid = (n, seed) => { const k = n + '_' + seed; if (lat[k]) return lat[k]; let s = seed*7919 + n; const g = new Float32Array(n*n); for (let i = 0; i < n*n; i++) { s = (s*16807 + 11) % 2147483647; g[i] = s/2147483647; } return lat[k] = g; };
  const val = (x, y, n, seed) => { const g = grid(n, seed), fx = x*n, fy = y*n, i = fx|0, j = fy|0, u = fx - i, w = fy - j, su = u*u*(3 - 2*u), sw = w*w*(3 - 2*w), at = (a, b) => g[(b % n)*n + a % n];
    return (at(i, j)*(1 - su) + at(i + 1, j)*su)*(1 - sw) + (at(i, j + 1)*(1 - su) + at(i + 1, j + 1)*su)*sw; };
  const H = new Float32Array(N*N), P = new Float32Array(N*N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x/N, v = y/N, k = y*N + x;
    H[k] = val(u, v, 16, 1)*.34 + val(u, v, 37, 2)*.28 + val(u, v, 79, 3)*.22 + val(u, v, 128, 4)*.16;
    P[k] = val(u, v, 4, 5)*.48 + val(u, v, 9, 6)*.27 + val(u, v, 19, 7)*.15 + val(u, v, 43, 8)*.1; }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = y*N + x, h = H[k], c = v => Math.max(0, Math.min(255, v*255));
    px[k*4] = c(.5 + (H[y*N + (x + 1) % N] - h)*2.2); px[k*4 + 1] = c(.5 + (H[((y + 1) % N)*N + x] - h)*2.2); px[k*4 + 2] = c((h - .2)*1.65); px[k*4 + 3] = c((P[k] - .18)*1.56); }
  const t = new THREE.DataTexture(px, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; })();
/* what a surface is made of: material.defines = {ISY_K: n} */
const KIND = {plain: 0, grass: 1, earth: 2, paving: 3, brick: 4, leaf: 5, cloth: 6, skin: 7, blade: 8, rock: 9, hair: 10, metal: 11};
(() => {
  const uni = {isyA: {value: REAL.a}, isyS: {value: REAL.s}, isyK: {value: REAL.k}, isyP: {value: REAL.p}, isyT: {value: REAL.tex}};
  const HEAD = `
#ifndef ISY_K
#define ISY_K 0
#endif
uniform vec4 isyA, isyS, isyP; uniform vec3 isyK;
`, TONE = `
vec3 isyLin(vec3 c){ return c*(c*(c*.305306011 + .682171111) + .012522878); }
vec3 isyLight(vec3 c){ float m = max(max(c.r, c.g), max(c.b, 1e-4)); return c*c/m; }
vec3 isyOut(vec3 c){ c = max(c, 0.)*.74; float l = dot(c, vec3(.2126, .7152, .0722)); c = max(mix(vec3(l), c, 1.12), 0.);
  c = clamp(c*(2.51*c + .03)/(c*(2.43*c + .59) + .14), 0., 1.); return pow(c, vec3(.4545)); }
`;
  // wind for leaves and grass, applied in object space before instancing
  const SWAY = `
#if ISY_K == 5 || ISY_K == 8
  { vec3 wp = modelMatrix[3].xyz;
  #ifdef USE_INSTANCING
    wp += instanceMatrix[3].xyz;
  #endif
  #if ISY_K == 8
    float bend = position.y*position.y;
    float gust = sin(isyA.x*1.7 + wp.x*.35 + wp.z*.21) + .5*sin(isyA.x*3.9 + wp.x*1.3 - wp.z*.9);
    transformed.xz += vec2(.9, .45)*gust*bend*(.18 + isyA.y*.9);
    vec2 away = wp.xz - isyP.xz; float ad = length(away) + .001; transformed.xz += away/ad*max(0., 1. - ad/.75)*position.y*.9; transformed.y *= 1. - .45*max(0., 1. - ad/.6);
  #else
    float ph = wp.x*.23 + wp.z*.31; transformed += vec3(.05, .025, .04)*(sin(isyA.x*1.4 + ph + position.y*.7) + .6*sin(isyA.x*3.1 + ph*2. + position.x*1.9 + position.z*1.3))*(.35 + isyA.y*1.6);
  #endif
  }
#endif
`;
  const LV = `#define LAMBERT
varying vec3 vIsyN, vIsyV, vIsyO, vIsyG, vIsyL;
#include <common>
#include <uv_pars_vertex>
#include <uv2_pars_vertex>
#include <bsdfs>
#include <lights_pars_begin>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
${HEAD}
void main(){
  #include <uv_vertex>
  #include <uv2_vertex>
  #include <color_vertex>
  #include <beginnormal_vertex>
  #include <morphnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <defaultnormal_vertex>
  #include <begin_vertex>
  // surface coordinates in metres that travel with the object, so the grain never swims on moving things
  mat4 im = modelMatrix;
  #ifdef USE_INSTANCING
    im = modelMatrix*instanceMatrix;
  #endif
  vIsyO = transformed*vec3(length(im[0].xyz), length(im[1].xyz), length(im[2].xyz)); vIsyG = objectNormal;
  ${SWAY}
  #include <morphtarget_vertex>
  #include <skinning_vertex>
  #include <project_vertex>
  #include <logdepthbuf_vertex>
  #include <clipping_planes_vertex>
  #include <worldpos_vertex>
  vIsyN = normalize(transformedNormal); vIsyV = -mvPosition.xyz; vIsyL = vec3(0.);
  #if NUM_POINT_LIGHTS > 0
  { GeometricContext geometry; geometry.position = mvPosition.xyz; geometry.normal = vIsyN; geometry.viewDir = normalize(vIsyV); IncidentLight dl; PointLight pointLight; float nl;
    #pragma unroll_loop_start
    for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
      pointLight = pointLights[ i ];
      getPointDirectLightIrradiance( pointLight, geometry, dl ); nl = dot( vIsyN, dl.direction );
      #ifdef DOUBLE_SIDED
        nl = max( nl, -.6*nl );
      #endif
      vIsyL += dl.color*max( nl*.85 + .15, 0. );
    }
    #pragma unroll_loop_end
  }
  #endif
  #include <shadowmap_vertex>
  #include <fog_vertex>
}`;
  const LF = `uniform vec3 diffuse; uniform vec3 emissive; uniform float opacity;
varying vec3 vIsyN, vIsyV, vIsyO, vIsyG, vIsyL;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <uv2_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <fog_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
${HEAD}${TONE}
uniform sampler2D isyT[1];
void main(){
  #include <clipping_planes_fragment>
  vec4 diffuseColor = vec4( diffuse, opacity );
  vec3 totalEmissiveRadiance = isyLin(emissive);
  #include <logdepthbuf_fragment>
  #include <map_fragment>
  #include <color_fragment>
  #include <alphamap_fragment>
  #include <alphatest_fragment>
  #include <emissivemap_fragment>
  vec3 N = normalize(vIsyN), V = normalize(vIsyV), G = abs(vIsyG); float face = 1.;
  #ifdef DOUBLE_SIDED
    face = gl_FrontFacing ? 1. : -1.; N *= face;
  #endif
  vec3 alb = isyLin(diffuseColor.rgb); float gloss = .12, spec = .035, thin = 0., ao = 1.;
  float far = 1. - smoothstep(16., 46., length(vIsyV));
  vec2 q = G.y >= G.x && G.y >= G.z ? vIsyO.xz : G.x > G.z ? vIsyO.zy : vIsyO.xy;
  vec3 T = normalize(cross(N, abs(N.y) < .9 ? vec3(0., 1., 0.) : vec3(1., 0., 0.))), Bt = cross(N, T);
  if (isyA.w > .5) {
    #if ISY_K == 1
      vec4 d = texture2D(isyT[0], q*.23), b = texture2D(isyT[0], q*.017), c = texture2D(isyT[0], q*.071 + .37);
      alb *= mix(vec3(.4, .52, .36), vec3(.86, .82, .6), smoothstep(.2, .8, b.a*.6 + c.a*.4)); alb = mix(alb, alb*vec3(1.35, 1.02, .62), smoothstep(.62, .86, c.a)*.55);
      alb *= .72 + .56*d.b; N = normalize(N + (T*(d.r - .5) + Bt*(d.g - .5))*1.1*far); gloss = .05;
    #elif ISY_K == 2
      vec4 d = texture2D(isyT[0], q*.31), b = texture2D(isyT[0], q*.045);
      alb *= .66 + .5*d.b + .28*b.a; N = normalize(N + (T*(d.r - .5) + Bt*(d.g - .5))*1.5*far); gloss = .06;
    #elif ISY_K == 3
      vec2 sq = q/vec2(1.24, .82); sq.x += .5*mod(floor(sq.y), 2.); vec2 fr = fract(sq), e = min(fr, 1. - fr)*vec2(1.24, .82); float gap = 1. - smoothstep(.006, .024, min(e.x, e.y)), id = fract(sin(dot(floor(sq), vec2(12.99, 78.23)))*4375.5);
      vec4 d = texture2D(isyT[0], q*.4 + id), b = texture2D(isyT[0], q*.05);
      alb *= (.74 + .22*id + .22*d.b)*(.82 + .3*b.a)*mix(1., .5, gap*far); alb = mix(alb, alb*vec3(1.04, .97, .86), id); N = normalize(N + (T*(d.r - .5) + Bt*(d.g - .5))*.7*far); gloss = .22 + .2*d.b;
    #elif ISY_K == 5
      vec4 b = texture2D(isyT[0], q*.13 + diffuse.g); thin = .5; alb *= .72 + .5*b.a; gloss = .3; spec = .04;
    #elif ISY_K == 8
      thin = .62; gloss = .28;
    #elif ISY_K == 6
      vec4 d = texture2D(isyT[0], q*2.6), b = texture2D(isyT[0], q*.7);
      alb *= .86 + .2*d.b + .08*b.a; N = normalize(N + (T*(d.r - .5) + Bt*(d.g - .5))*.42*far); gloss = .08; spec = .02;
    #elif ISY_K == 7
      vec4 d = texture2D(isyT[0], q*3.1); alb *= .95 + .1*d.b; gloss = .38; spec = .028; thin = .12;
    #elif ISY_K == 10
      gloss = .5; spec = .07;
    #elif ISY_K == 9
      vec4 d = texture2D(isyT[0], q*.5), b = texture2D(isyT[0], q*.11);
      alb *= .5 + .5*d.b + .5*b.a; N = normalize(N + (T*(d.r - .5) + Bt*(d.g - .5) + (T*(b.r - .5) + Bt*(b.g - .5))*1.6)*1.7*far); gloss = .12;
    #else
      vec4 d = texture2D(isyT[0], q*.55), b = texture2D(isyT[0], q*.09);
      alb *= .9 + .09*d.b + .13*b.a; N = normalize(N + (T*(d.r - .5) + Bt*(d.g - .5))*.26*far); gloss = .16 + .16*d.b;
    #endif
    #if ISY_K == 4 && defined( USE_MAP )
      { float px = 1.4/512.; float h0 = texelColor.g, hx = texture2D(map, vUv + vec2(px, 0.)).g, hy = texture2D(map, vUv + vec2(0., px)).g; N = normalize(N + (T*(h0 - hx) + Bt*(h0 - hy))*1.7*far); }
    #endif
  }
  vec3 up = normalize((viewMatrix*vec4(0., 1., 0., 0.)).xyz); float ny = dot(N, up);
  #if ISY_K == 1 || ISY_K == 2 || ISY_K == 3
    { float pud = isyA.z*smoothstep(.75, .98, ny); alb *= 1. - .38*pud; gloss = mix(gloss, .82, pud); spec = mix(spec, .05, pud); }
  #endif
  vec3 sunC = vec3(0.), hs = vec3(0.), skyC = vec3(0.); float sh = getShadowMask();
  float pw = exp2(1. + gloss*8.), nv = saturate(dot(N, V)), fres = spec + (1. - spec)*pow(1. - nv, 5.)*gloss;
  #if NUM_DIR_LIGHTS > 0
  { DirectionalLight directionalLight; float nl; vec3 lc;
    #pragma unroll_loop_start
    for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
      directionalLight = directionalLights[ i ]; nl = dot( N, directionalLight.direction ); lc = isyLight( directionalLight.color )*isyK.x*sh;
      sunC += lc*( max( nl, 0. ) + thin*( .35*max( -nl, 0. ) + .22 ) );
      hs += lc*pow( saturate( dot( N, normalize( directionalLight.direction + V ) ) ), pw )*( pw + 2. )*.125*max( nl, 0. );
    }
    #pragma unroll_loop_end
  }
  #endif
  #if NUM_HEMI_LIGHTS > 0
  { vec3 hs0 = isyLight( hemisphereLights[ 0 ].skyColor ), hg = isyLight( hemisphereLights[ 0 ].groundColor );
    skyC = mix( hg*( .7 + .5*sh*isyS.w ), hs0, smoothstep( -1., 1., ny ) )*isyK.y; vec3 r = reflect( -V, N ); 
    hs += mix( hg*.8, hs0*1.15, smoothstep( -.25, .35, dot( r, up ) ) )*isyK.y*( .3 + .7*gloss ); }
  #endif
  vec3 outgoingLight = alb*( sunC + skyC*ao + isyLight( vIsyL + 1e-5 )*isyK.z ) + hs*fres + totalEmissiveRadiance;
  gl_FragColor = vec4( isyOut( outgoingLight ), diffuseColor.a );
  #include <fog_fragment>
  #include <premultiplied_alpha_fragment>
  #include <dithering_fragment>
}`;
  const L = THREE.ShaderLib; L.lambert.vertexShader = LV; L.lambert.fragmentShader = LF; Object.assign(L.lambert.uniforms, uni);
  // phong and standard keep three.js' own lighting; only the way in and out changes
  const LIGHTIN = `#if NUM_DIR_LIGHTS > 0
#define ISYDIR
#endif`;
  for (const id of ['phong', 'physical']) { const S = L[id]; let f = S.fragmentShader; Object.assign(S.uniforms, uni);
    f = f.replace('void main() {', LIGHTIN + HEAD + TONE + 'void main() {');
    f = f.replace('vec3 totalEmissiveRadiance = emissive;', 'vec3 totalEmissiveRadiance = isyLin(emissive);');
    f = f.replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\n diffuseColor.rgb = isyLin(diffuseColor.rgb);');
    f = f.replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin
      .replace('getDirectionalDirectLightIrradiance( directionalLight, geometry, directLight );', 'getDirectionalDirectLightIrradiance( directionalLight, geometry, directLight ); directLight.color = isyLight( directLight.color )*isyK.x;')
      .replace('getPointDirectLightIrradiance( pointLight, geometry, directLight );', 'getPointDirectLightIrradiance( pointLight, geometry, directLight ); directLight.color = isyLight( directLight.color + 1e-6 )*isyK.z;')
      .replace(/irradiance \+= getHemisphereLightIrradiance\( hemisphereLights\[ i \], geometry \);/, 'irradiance += isyLight( getHemisphereLightIrradiance( hemisphereLights[ i ], geometry ) )*isyK.y' + (id === 'physical' ? '\n#ifdef USE_ENVMAP\n*.35\n#endif\n' : '') + ';'));
    f = f.replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb = isyOut( gl_FragColor.rgb );').replace('#include <encodings_fragment>', '');
    S.fragmentShader = f; }
})();
/* shared material for a colour made of something particular */
const kindCache = {};
const MK_ = (c, kind, o) => { const k = kind + '_' + c + (o ? JSON.stringify(o) : ''); return kindCache[k] || (kindCache[k] = new THREE.MeshLambertMaterial(Object.assign({color: c, defines: {ISY_K: KIND[kind]}}, o || {}))); };
const asKind = (m, kind) => { m.defines = Object.assign(m.defines || {}, {ISY_K: KIND[kind]}); m.needsUpdate = true; return m; };
