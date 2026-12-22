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
REAL.q = 1;   // the quality level is built into the shaders: lighter levels get shorter programs, not just skipped steps
THREE.Material.prototype.customProgramCacheKey = function(){ return this.onBeforeCompile.toString() + REAL.q; };
THREE.Material.prototype.defines = null;   // lets every material take defines, and keep them when cloned
{ const cp = THREE.MeshLambertMaterial.prototype.copy; THREE.MeshLambertMaterial.prototype.copy = function(m){ cp.call(this, m); if (m.defines) this.defines = Object.assign({}, m.defines); return this; }; }
/* what a surface is made of: material.defines = {ISY_K: n} */
const KIND = {plain: 0, grass: 1, earth: 2, paving: 3, brick: 4, leaf: 5, cloth: 6, skin: 7, blade: 8, rock: 9, hair: 10, bark: 11, range: 12, person: 13};
const FIELD = {mask: [null], c: {x: 0, y: 0, z: 14, w: 1}};
(() => {
  const uni = {isyA: {value: REAL.a}, isyS: {value: REAL.s}, isyK: {value: REAL.k}, isyP: {value: REAL.p}, isyT: {value: REAL.tex}, isyM: {value: FIELD.mask}, isyC: {value: FIELD.c}};
  const HEAD = `
#ifndef ISY_K
#define ISY_K 0
#endif
uniform vec4 isyA, isyS, isyP; uniform vec3 isyK;
`, TONE = `
vec3 isyLin(vec3 c){ return c*(c*(c*.305306011 + .682171111) + .012522878); }
vec3 isyLight(vec3 c){ float m = max(max(c.r, c.g), max(c.b, 1e-4)); return c*c/m; }
vec3 isyOut(vec3 c){ c = max(c, 0.)*.74; float l = dot(c, vec3(.2126, .7152, .0722)); c = max(mix(vec3(l), c, 1.12), 0.);
  c = clamp(c*(2.51*c + .03)/(c*(2.43*c + .59) + .14), 0., 1.); vec3 a = sqrt(c), b = sqrt(a); return .585122381*a + .783140355*b - .368262736*sqrt(b); }
`;
  // wind for leaves and grass, applied in object space before instancing
  const SWAY = `
#if ISY_K == 5 || ISY_K == 8
  { vec3 wp = modelMatrix[3].xyz;
  #ifdef USE_INSTANCING
    wp += isyIM[3].xyz;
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
varying vec3 vIsyN, vIsyV, vIsyO, vIsyG, vIsyL; varying float vUvIsy;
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
uniform vec4 isyC; uniform sampler2D isyM[1]; uniform sampler2D isyT[1];
#if ISY_K == 13
attribute float isyB; uniform vec3 isyPal[20]; varying vec4 vPal;
#endif
void main(){
  #if ISY_K == 13
    { int k = int(isyB + .5); vPal = vec4(isyPal[k], isyB < 1.5 || (isyB > 15.5 && isyB < 16.5) ? 0. : isyB < 3.5 ? 1. : isyB < 4.5 ? 2. : isyB < 5.5 ? 3. : 4.); }
  #endif
  #ifdef USE_INSTANCING
    mat4 isyIM = instanceMatrix;
  #endif
  #include <uv_vertex>
  #include <uv2_vertex>
  #include <color_vertex>
  #include <beginnormal_vertex>
  #include <morphnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
${THREE.ShaderChunk.defaultnormal_vertex}
  #include <begin_vertex>
  #if ISY_K == 8
    vIsyG = vec3(1.);
    #ifdef ISY_FIELD
    { vec2 h = instanceMatrix[3].xz*2.*isyC.z, wp = mod(h - isyC.xy + isyC.z, 2.*isyC.z) + isyC.xy - isyC.z; float dd = length(wp - isyC.xy)/isyC.z;
      vec4 mk = texture2D(isyM[0], (wp - vec2(-110., -95.))/220.); vec4 bt = texture2D(isyT[0], vec2(wp.x, -wp.y)*.017), ct = texture2D(isyT[0], vec2(wp.x, -wp.y)*.071 + .37);
      float tall = smoothstep(.35, .75, mk.r)*(1. - smoothstep(.72, 1., dd))*(.17 + .26*smoothstep(.35, .8, ct.a))*step(abs(wp.x), 109.)*step(abs(wp.y - 15.), 109.);
      isyIM[3].xz = wp; isyIM[0].xyz *= .6 + tall*1.6; isyIM[2].xyz *= .6 + tall*1.6; isyIM[1].xyz *= tall; if (tall < .02) isyIM[3].y = -50.;
      vIsyG = mix(vec3(.62, .74, .5), vec3(1.16, 1.08, .74), smoothstep(.2, .8, bt.a*.6 + ct.a*.4)); }
    #endif
  #endif
  // surface coordinates in metres that travel with the object, so the grain never swims on moving things
  vUvIsy = position.y;
  mat4 im = modelMatrix;
  #ifdef USE_INSTANCING
    im = modelMatrix*isyIM;
  #endif
  vIsyO = transformed*vec3(length(im[0].xyz), length(im[1].xyz), length(im[2].xyz)); 
  #if ISY_K != 8
  vIsyG = objectNormal;
  #endif
  ${SWAY}
  #include <morphtarget_vertex>
  #include <skinning_vertex>
${THREE.ShaderChunk.project_vertex.replace(/instanceMatrix/g, 'isyIM')}
  #include <logdepthbuf_vertex>
  #include <clipping_planes_vertex>
${THREE.ShaderChunk.worldpos_vertex.replace(/instanceMatrix/g, 'isyIM')}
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
varying vec3 vIsyN, vIsyV, vIsyO, vIsyG, vIsyL; varying float vUvIsy;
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
uniform sampler2D isyT[1]; uniform sampler2D isyM[1];
#if ISY_Q > 1 || ISY_K == 5
#define ISYB(u) texture2D(isyT[0], u)
#else
#define ISYB(u) vec4(.5)   // the broad second sample is for High only
#endif
#if ISY_K == 13
varying vec4 vPal;
#endif
void main(){
  #include <clipping_planes_fragment>
  vec4 diffuseColor = vec4( diffuse, opacity );
  #if ISY_K == 13
    diffuseColor.rgb = vPal.rgb;
  #endif
  vec3 totalEmissiveRadiance = isyLin(emissive);
  #include <logdepthbuf_fragment>
  #include <map_fragment>
  #include <color_fragment>
  #include <alphamap_fragment>
  #include <alphatest_fragment>
  #include <emissivemap_fragment>
  vec3 N = normalize(vIsyN), V = normalize(vIsyV), G = abs(vIsyG); float face = 1.;
  #if defined( DOUBLE_SIDED ) && ISY_K != 5 && ISY_K != 8
    face = gl_FrontFacing ? 1. : -1.; N *= face;
  #endif
  vec3 alb = isyLin(diffuseColor.rgb); float gloss = .12, spec = .035, thin = 0., ao = 1.;
  #if ISY_K == 8
    alb *= vIsyG*mix(.34, 1.12, smoothstep(0., .8, vUvIsy)); ao = .45 + .55*vUvIsy;
  #endif
  #if ISY_Q == 0 && ISY_K == 5   // light through the leaves, without the detail textures
    thin = .6; alb *= 1.15;
  #endif
  float far = 1. - smoothstep(16., 46., length(vIsyV));
  vec2 q = G.y >= G.x && G.y >= G.z ? vIsyO.xz : G.x > G.z ? vIsyO.zy : vIsyO.xy;
  #if ISY_Q > 1
    vec3 T = normalize(cross(N, abs(N.y) < .9 ? vec3(0., 1., 0.) : vec3(1., 0., 0.))), Bt = cross(N, T);
    #define ISYN(e) N = normalize(e)
  #else   // the bump is small: fixed directions and no second normalise look the same
    const vec3 T = vec3(1., 0., 0.), Bt = vec3(0., .8, .6);
    #define ISYN(e) N = e
  #endif
  #if ISY_Q > 0
  {
    #if ISY_K == 1
      vec4 d = texture2D(isyT[0], q*.23), b = ISYB(q*.017), c = texture2D(isyT[0], q*.071 + .37);
      alb *= mix(vec3(.3, .37, .29), vec3(.68, .6, .46), smoothstep(.2, .8, b.a*.6 + c.a*.4)); alb = mix(alb, alb*vec3(1.35, 1.02, .62), smoothstep(.62, .86, c.a)*.55);
      alb *= .72 + .56*d.b;
      { vec2 wm = (vec2(vIsyO.x, -vIsyO.y) - vec2(-110., -95.))/220.; if (wm.x > 0. && wm.x < 1. && wm.y > 0. && wm.y < 1.) { vec4 mk = texture2D(isyM[0], wm); float e = smoothstep(.3, .8, mk.g + (d.b - .5)*.75 + (c.a - .5)*.5)*step(.01, mk.g); alb = mix(alb, vec3(.34, .165, .085)*(.6 + .6*d.b), e*.92); } }
      ISYN(N + (T*(d.r - .5) + Bt*(d.g - .5))*1.1*far); gloss = .05;
    #elif ISY_K == 2
      vec4 d = texture2D(isyT[0], q*.31), b = ISYB(q*.045);
      alb *= .66 + .5*d.b + .28*b.a; ISYN(N + (T*(d.r - .5) + Bt*(d.g - .5))*1.5*far); gloss = .06;
    #elif ISY_K == 3
      vec2 sq = q/vec2(1.24, .82); sq.x += .5*mod(floor(sq.y), 2.); vec2 fr = fract(sq), e = min(fr, 1. - fr)*vec2(1.24, .82); float gap = 1. - smoothstep(.006, .024, min(e.x, e.y)), id = fract(sin(dot(floor(sq), vec2(12.99, 78.23)))*4375.5);
      vec4 d = texture2D(isyT[0], q*.4 + id), b = ISYB(q*.05);
      alb *= (.74 + .22*id + .22*d.b)*(.82 + .3*b.a)*mix(1., .5, gap*far); alb = mix(alb, alb*vec3(1.04, .97, .86), id); ISYN(N + (T*(d.r - .5) + Bt*(d.g - .5))*.7*far); gloss = .22 + .2*d.b;
    #elif ISY_K == 5
      vec4 b = ISYB(q*.13 + diffuse.g); thin = .5; alb *= .72 + .5*b.a; gloss = .3; spec = .04;
    #elif ISY_K == 8
      thin = .5; gloss = .25;
    #elif ISY_K == 6
      vec4 d = texture2D(isyT[0], q*2.6), b = ISYB(q*.7);
      alb *= .86 + .2*d.b + .08*b.a; ISYN(N + (T*(d.r - .5) + Bt*(d.g - .5))*.42*far); gloss = .08; spec = .02;
    #elif ISY_K == 13
      if (vPal.w > 3.5) { vec4 d = texture2D(isyT[0], q*3.1); alb *= .84 + .24*d.b; ISYN(N + (T*(d.r - .5) + Bt*(d.g - .5))*.4*far); gloss = .08; spec = .02; }
      else if (vPal.w > 2.5) { gloss = .75; spec = .35; } else if (vPal.w > 1.5) { gloss = .5; spec = .05; } else if (vPal.w > .5) { gloss = .8; spec = .05; }
      else { gloss = .36; spec = .028; thin = .1; }
    #elif ISY_K == 7
      vec4 d = texture2D(isyT[0], q*3.1); alb *= .95 + .1*d.b; gloss = .38; spec = .028; thin = .12;
    #elif ISY_K == 10
      gloss = .5; spec = .07;
    #elif ISY_K == 12
      vec4 d = texture2D(isyT[0], vIsyO.xz*.012 + vIsyO.y*.006), b = texture2D(isyT[0], vIsyO.xz*.0037 + vIsyO.y*.009);
      alb *= .35 + .75*d.b + .7*b.a; ISYN(N + (T*(d.r - .5) + Bt*(d.g - .5))*2.6 + (T*(b.r - .5) + Bt*(b.g - .5))*2.);
    #elif ISY_K == 11
      vec4 d = texture2D(isyT[0], q*vec2(1.5, .22)), b = ISYB(q*vec2(.5, .12) + .3);
      alb *= .5 + .62*d.b + .24*b.a; ISYN(N + (T*(d.r - .5)*1.6 + Bt*(d.g - .5)*.5)*1.5*far); gloss = .06;
    #elif ISY_K == 9
      vec4 d = texture2D(isyT[0], q*.5), b = ISYB(q*.11);
      alb *= .5 + .5*d.b + .5*b.a; ISYN(N + (T*(d.r - .5) + Bt*(d.g - .5) + (T*(b.r - .5) + Bt*(b.g - .5))*1.6)*1.7*far); gloss = .12;
    #else
      vec4 d = texture2D(isyT[0], q*.55), b = ISYB(q*.09);
      alb *= .9 + .09*d.b + .13*b.a; ISYN(N + (T*(d.r - .5) + Bt*(d.g - .5))*.26*far); gloss = .16 + .16*d.b;
    #endif
    #if ISY_K == 4 && ISY_Q > 1 && defined( USE_MAP )
      { float px = 1.4/512.; float h0 = texelColor.g, hx = texture2D(map, vUv + vec2(px, 0.)).g, hy = texture2D(map, vUv + vec2(0., px)).g; ISYN(N + (T*(h0 - hx) + Bt*(h0 - hy))*1.7*far); }
    #endif
  }
  #endif
  vec3 up = viewMatrix[1].xyz; float ny = dot(N, up);
  #if ISY_K == 1 || ISY_K == 2 || ISY_K == 3
    { float pud = isyA.z*smoothstep(.75, .98, ny); alb *= 1. - .38*pud; gloss = mix(gloss, .82, pud); spec = mix(spec, .05, pud); }
  #endif
  vec3 sunC = vec3(0.), hs = vec3(0.), skyC = vec3(0.); float sh = 1.;
  #if ISY_K == 5 || ISY_K == 8   // leaves and grass: one shadow sample is plenty
    #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
      { vec3 sc = vDirectionalShadowCoord[ 0 ].xyz/vDirectionalShadowCoord[ 0 ].w; if (sc.x > 0. && sc.x < 1. && sc.y > 0. && sc.y < 1. && sc.z < 1.) sh = texture2DCompare( directionalShadowMap[ 0 ], sc.xy, sc.z - .002 ); }
    #endif
  #elif ISY_Q < 2
    #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
      if (receiveShadow) { vec3 sc = vDirectionalShadowCoord[ 0 ].xyz/vDirectionalShadowCoord[ 0 ].w; sc.z += directionalLightShadows[ 0 ].shadowBias; vec2 o = vec2(.75)/directionalLightShadows[ 0 ].shadowMapSize;
        if (sc.x > 0. && sc.x < 1. && sc.y > 0. && sc.y < 1. && sc.z < 1.) sh = .25*(texture2DCompare( directionalShadowMap[ 0 ], sc.xy + vec2(-o.x*.4, -o.y), sc.z ) + texture2DCompare( directionalShadowMap[ 0 ], sc.xy + vec2(o.x, -o.y*.4), sc.z ) + texture2DCompare( directionalShadowMap[ 0 ], sc.xy + vec2(o.x*.4, o.y), sc.z ) + texture2DCompare( directionalShadowMap[ 0 ], sc.xy + vec2(-o.x, o.y*.4), sc.z )); }
    #endif
  #else
    sh = getShadowMask();
  #endif
  #if ISY_K == 5
    sh = .38 + .62*sh; alb *= mix(.62, 1.12, smoothstep(-.7, .8, ny));
  #elif ISY_K == 8
    sh = .12 + .88*sh;
  #endif
  #if ISY_Q > 1 || !( ISY_K == 1 || ISY_K == 5 || ISY_K == 6 || ISY_K == 8 || ISY_K == 9 || ISY_K == 11 || ISY_K == 12 )
    #define ISYR   // lighter levels: matt surfaces reflect nothing you would notice
  #endif
  float nv = saturate(dot(N, V)), fres = 0.;
  #if ISY_K == 5 || ISY_K == 8
    nv = max(abs(dot(N, V)), .4);
  #endif
  #ifdef ISYR
  { float f1 = 1. - nv, f2 = f1*f1; fres = spec + (1. - spec)*f2*f2*f1*gloss; }
  #endif
  #if NUM_DIR_LIGHTS > 0
  { DirectionalLight directionalLight; float nl; vec3 lc;
    #pragma unroll_loop_start
    for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
      directionalLight = directionalLights[ i ]; nl = dot( N, directionalLight.direction ); lc = isyLight( directionalLight.color )*isyK.x*sh;
      sunC += lc*( max( nl, 0. ) + thin*( .35*max( -nl, 0. ) + .22 ) );
      #if ISY_Q > 1 || ISY_K == 13 || ISY_K == 7 || ISY_K == 10
      { float pw = exp2(1. + gloss*8.); hs += lc*pow( saturate( dot( N, normalize( directionalLight.direction + V ) ) ), pw )*( pw + 2. )*.125*max( nl, 0. ); }
      #endif
    }
    #pragma unroll_loop_end
  }
  #endif
  #if NUM_HEMI_LIGHTS > 0
  { vec3 hs0 = isyLight( hemisphereLights[ 0 ].skyColor ), hg = isyLight( hemisphereLights[ 0 ].groundColor );
    skyC = mix( hg*( .7 + .5*sh*isyS.w ), hs0, smoothstep( -1., 1., ny ) )*isyK.y; 
    #ifdef ISYR
    float ry = 2.*dot( N, V )*ny - dot( V, up );
    #endif
    #ifdef ISYR
    hs += mix( hg*.8, hs0*1.15, smoothstep( -.25, .35, ry ) )*isyK.y*( .3 + .7*gloss );
    #endif
  }
  #endif
  vec3 outgoingLight = alb*( sunC + skyC*ao + isyLight( vIsyL + 1e-5 )*isyK.z ) + hs*fres + totalEmissiveRadiance;
  gl_FragColor = vec4( isyOut( outgoingLight ), diffuseColor.a );
  #if ISY_K == 12 && defined( USE_FOG )
    gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor*vec3(.9, .96, 1.04), min( .62, .5 + .5*smoothstep( fogNear, fogFar, fogDepth ) )*( fogFar < 200. ? 1.6 : 1. ) );
  #else
  #include <fog_fragment>
  #endif
  #include <premultiplied_alpha_fragment>
  #include <dithering_fragment>
}`;
  const L = THREE.ShaderLib; Object.assign(L.lambert.uniforms, uni);
  REAL.setQ = q => { REAL.q = q; { const t = REAL.tex[0]; t.anisotropy = q > 1 ? 4 : 1; t.minFilter = q > 1 ? THREE.LinearMipmapLinearFilter : THREE.LinearMipmapNearestFilter; t.needsUpdate = true; } const d = `#define ISY_Q ${q}\n`; L.lambert.vertexShader = d + LV; L.lambert.fragmentShader = d + LF; }; REAL.setQ(1);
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

/* ================= Nature kit: leaves, crowns, palm fronds, bark, rocks, grass, flowers, water ================= */
const NATURE = (() => {
  const lods = [];   // {mesh, g: [low, medium, high]}
  let seed = 11; const rnd = () => (seed = (seed*16807) % 2147483647)/2147483647, rr = (a, b) => a + (b - a)*rnd();
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const tex = c => { const t = new THREE.CanvasTexture(c); t.anisotropy = 2; return t; };
  // a spray of leaves; the corner stays solid so the inner core of a crown can share the picture
  const spray = (n, len, wid) => { const [c, g] = canvas(256, 256); g.clearRect(0, 0, 256, 256);
    for (let i = 0; i < n; i++) { const a = rr(0, 6.28), r = Math.sqrt(rnd())*92, l = rr(.7, 1.15)*len, w = l*wid*rr(.8, 1.2), v = Math.round(rr(120, 235)*(.72 + .28*i/n)); g.save(); g.translate(128 + Math.cos(a)*r*.86, 128 + Math.sin(a)*r*.86); g.rotate(a + rr(-.9, .9));
      g.fillStyle = `rgb(${v},${v},${Math.round(v*.86)})`; g.beginPath(); g.moveTo(-l/2, 0); g.quadraticCurveTo(0, -w, l/2, 0); g.quadraticCurveTo(0, w, -l/2, 0); g.fill(); g.strokeStyle = 'rgba(40,50,30,.35)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-l/2, 0); g.lineTo(l/2, 0); g.stroke(); g.restore(); }
    g.fillStyle = 'rgb(120,122,104)'; g.fillRect(0, 0, 22, 22); return tex(c); };
  const leafTex = spray(105, 46, .3), mangoTex = spray(80, 62, .17);
  const frondTex = (() => { const [c, g] = canvas(128, 512); for (let y = 500; y > 10; y -= 5.2) { const k = y/512, l = 60*Math.sin(Math.PI*Math.min(1, .16 + k*.84))**.6; for (const s of [-1, 1]) { const v = Math.round(rr(150, 240)); g.strokeStyle = `rgb(${v},${v},${Math.round(v*.8)})`; g.lineWidth = rr(3, 4.6); g.beginPath(); g.moveTo(64, y); g.quadraticCurveTo(64 + s*l*.5, y - 12, 64 + s*l*rr(.86, 1), y - rr(26, 40)); g.stroke(); } }
    g.strokeStyle = 'rgb(205,205,150)'; g.lineWidth = 5; g.beginPath(); g.moveTo(64, 512); g.lineTo(64, 14); g.stroke(); return tex(c); })();
  const build = parts => { const pos = [], nor = [], uv = [], idx = []; for (const p of parts) { const n = pos.length/3; pos.push(...p.pos); nor.push(...p.nor); uv.push(...p.uv); for (const i of p.idx) idx.push(i + n); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g; };
  const fromGeo = (geo, fuv) => { const p = geo.attributes.position, q = geo.attributes.normal, u = geo.attributes.uv, P = {pos: [], nor: [], uv: [], idx: []}; for (let i = 0; i < p.count; i++) { P.pos.push(p.getX(i), p.getY(i), p.getZ(i)); P.nor.push(q.getX(i), q.getY(i), q.getZ(i)); if (fuv) P.uv.push(...fuv); else P.uv.push(u.getX(i), u.getY(i)); }
    if (geo.index) for (let i = 0; i < geo.index.count; i++) P.idx.push(geo.index.getX(i)); else for (let i = 0; i < p.count; i++) P.idx.push(i); return P; };
  const merge = list => build(list.map(g => fromGeo(g)));
  // smooth, slightly irregular ball (a crown's shaded inside, a rock, a bush)
  const lump = (detail, amp, sd) => { const g = new THREE.IcosahedronGeometry(1, detail), p = g.attributes.position, v = new THREE.Vector3(), w = q => Math.sin(q.x*2.7 + sd)*Math.cos(q.z*2.3 - sd*1.7)*.6 + Math.sin(q.y*4.1 + sd*2 + q.x*2)*.4;
    const n = []; const at = q => q.clone().normalize().multiplyScalar(1 + amp*w(q)); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const a = at(v), t = Math.abs(v.y) < .9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0), e1 = t.clone().cross(v).normalize(), e2 = v.clone().cross(e1);
      const b = at(v.clone().addScaledVector(e1, .05)), c = at(v.clone().addScaledVector(e2, .05)), nn = b.sub(a).cross(c.sub(a)).normalize(); p.setXYZ(i, a.x, a.y, a.z); n.push(nn.x, nn.y, nn.z); }
    g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); return g; };
  // a leafy crown of radius 1 around the origin: n leaf sprays on a rounded, lumpy shell over a dark core
  const crown = (n, card, o = {}) => { const parts = [], flat = o.flat || .8, v = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler(), Z = new THREE.Vector3(0, 0, 1);
    { const c = lump(n < 1 ? 1 : 1, .16, o.sd || 1), P = fromGeo(c, [.04, .96]), k = n < 1 ? 1 : .78; for (let i = 0; i < P.pos.length; i += 3) { P.pos[i] *= k; P.pos[i + 1] *= k*flat; P.pos[i + 2] *= k; } parts.push(P); }
    for (let i = 0; i < n; i++) { const y = 1 - (i + .5)/n*1.72, r = Math.sqrt(Math.max(0, 1 - y*y)), a = i*2.39996; v.set(Math.cos(a)*r, y, Math.sin(a)*r); const R = rr(.8, 1.06)*(1 + .14*Math.sin(a*3 + y*5)), s = card*rr(.8, 1.25);
      q.setFromUnitVectors(Z, v); e.set(rr(-.7, .7), rr(-.7, .7), rr(0, 6.28)); q.multiply(new THREE.Quaternion().setFromEuler(e)); const P = {pos: [], nor: [], uv: [0, 0, 1, 0, 1, 1, 0, 1].map((u, k) => .07 + u*.86), idx: [0, 1, 2, 0, 2, 3]};
      for (const [x, yy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const c = new THREE.Vector3(x*s, yy*s, 0).applyQuaternion(q), nn = new THREE.Vector3(v.x*R + c.x*.6, v.y*R + c.y*.6 + .12, v.z*R + c.z*.6).normalize(); P.pos.push(v.x*R + c.x, (v.y*R)*flat + c.y, v.z*R + c.z); P.nor.push(nn.x, nn.y, nn.z); } parts.push(P); }
    return build(parts); };
  const crowns = {}; const crownSet = (o = {}) => { const k = JSON.stringify(o); return crowns[k] || (crowns[k] = [crown(0, .4, o), crown(o.m || 28, (o.c || .5)*1.2, o), crown(o.h || 110, (o.c || .5)*.8, o)]); };
  const frond = seg => { const P = {pos: [], nor: [], uv: [], idx: []}; for (let i = 0; i <= seg; i++) { const t = i/seg, z = Math.sin(t*1.45)*.98, y = .16*Math.sin(t*3.1) - t*t*.42, w = .24; for (const s of [-1, 0, 1]) { P.pos.push(s*w, y - Math.abs(s)*.09*(1 - t*.4), z); const n = new THREE.Vector3(s*.42, 1, .3*t).normalize(); P.nor.push(n.x, n.y, n.z); P.uv.push(.5 + s*.5, t); } }
    for (let i = 0; i < seg; i++) for (let j = 0; j < 2; j++) { const a = i*3 + j; P.idx.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); } return build([P]); };
  // materials: leaf pictures are grey, the green comes from the material or the instance
  const leafMat = (c, map, o) => new THREE.MeshLambertMaterial(Object.assign({color: c, map: map || leafTex, alphaTest: .42, side: THREE.DoubleSide, defines: {ISY_K: KIND.leaf}}, o || {}));
  const depth = {}; const shade = (m, map) => { const k = map.uuid; m.customDepthMaterial = depth[k] || (depth[k] = new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map, alphaTest: .42})); return m; };
  const lod = (mesh, set) => { lods.push({mesh, g: set}); mesh.geometry = set[Math.min(2, REAL.a.w)]; return mesh; };
  const trunk = (r0, r1, h, seg = 9, branches = 0) => { const g = new THREE.CylinderGeometry(r1, r0, h, seg, 5); g.translate(0, h/2, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i)/h, a = Math.atan2(p.getZ(i), p.getX(i)), f = 1 + Math.max(0, .22 - y)*3.4*(1 + .45*Math.sin(a*5)) + .06*Math.sin(a*3 + y*9); p.setX(i, p.getX(i)*f + Math.sin(y*2.6)*.05*h*.25); p.setZ(i, p.getZ(i)*f); } g.computeVertexNormals();
    const L = [g]; for (let i = 0; i < branches; i++) { const a = i/branches*6.28 + .4, len = h*.55, b = new THREE.CylinderGeometry(r1*.28, r1*.62, len, 6); b.translate(0, len/2, 0); b.rotateX(.75); b.rotateY(a); b.translate(Math.sin(2.3)*.05*h*.25, h*.86, 0); L.push(b); } return merge(L); };
  const rocks = [lump(1, .3, 2), lump(2, .32, 5), lump(2, .3, 9)];
  const flower = (() => { const P = {pos: [0, .02, 0], nor: [0, 1, 0], uv: [0, 0], idx: []}; for (let i = 0; i < 15; i++) { const a = i/15*6.283, r = i % 3 ? 1 : .4; P.pos.push(Math.cos(a)*r, i % 3 ? .3 : .08, Math.sin(a)*r); P.nor.push(Math.cos(a)*.3, .95, Math.sin(a)*.3); P.uv.push(0, 0); P.idx.push(0, 1 + (i + 1) % 15, 1 + i); } return build([P]); })();
  const blobTex = (() => { const [c, g] = canvas(64, 64), r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(12,14,10,.62)'); r.addColorStop(.45, 'rgba(12,14,10,.36)'); r.addColorStop(1, 'rgba(12,14,10,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const blobMat = new THREE.MeshBasicMaterial({map: blobTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4}), blobGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI/2);

  /* grass: one patch of blades that follows the player. Every blade keeps its place in the world: the shader only decides
     which ones are near enough to be drawn, and a map of paths and buildings keeps them where grass really grows. */
  const F = Object.assign(FIELD, {mesh: null, SIZE: 512, X0: -110, Z0: -95, W: 220});
  { const t = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; F.mask[0] = t; }
  const clump = (n, segs) => { const P = {pos: [], nor: [], uv: [], idx: []}; for (let b = 0; b < n; b++) { const a = b/n*6.28 + rr(-.5, .5), r = rr(.02, .2), cx = Math.cos(a)*r, cz = Math.sin(a)*r, f = rr(0, 6.28), h = rr(.55, 1), w = rr(.016, .028), lean = rr(.08, .3), dx = Math.cos(f), dz = Math.sin(f), base = P.pos.length/3;
      for (let s = 0; s <= segs; s++) { const t = s/segs, ww = w*(1 - t*.85), l = lean*t*t, y = h*(t - .12*t*t); const pts = s === segs ? [0] : [-1, 1]; for (const k of pts) { P.pos.push(cx - dz*ww*k + dx*l, y, cz + dx*ww*k + dz*l); P.nor.push(-dx*.35, .9, -dz*.35); P.uv.push(rnd(), t); } }
      for (let s = 0; s < segs; s++) { const q = base + s*2; if (s < segs - 1) P.idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); else P.idx.push(q, q + 1, q + 2); } } return build([P]); };
  F.make = scene => { const N = 9000, geo = clump(6, 2), im = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({color: 0x86a552, side: THREE.DoubleSide, defines: {ISY_K: KIND.blade, ISY_FIELD: 1}}), N), d = new THREE.Object3D();
    for (let i = 0; i < N; i++) { d.position.set(rnd(), 0, rnd()); d.rotation.set(0, rr(0, 6.28), 0); d.scale.setScalar(rr(.7, 1.25)); d.scale.y *= rr(.8, 1.3); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }
    im.frustumCulled = false; im.castShadow = false; im.receiveShadow = true; im.renderOrder = -1; F.mesh = im; scene.add(im); F.level(REAL.a.w); };
  F.level = l => { if (!F.mesh) return; F.mesh.count = [1100, 3200, 9000][l]; F.c.z = [8, 11, 16][l]; };
  const level = l => { for (const o of lods) o.mesh.geometry = o.g[Math.min(2, l)]; F.level(l); };

  /* water: moving ripples, the sky's colour mirrored at low angles, the bottom showing when you look straight down */
  const waterMat = (color, deep) => new THREE.ShaderMaterial({transparent: true, uniforms: {isyA: {value: REAL.a}, isyS: {value: REAL.s}, isyP: {value: REAL.p}, isyT: {value: REAL.tex}, top: {value: null}, mid: {value: null}, sunC: {value: null}, amb: {value: null}, base: {value: new THREE.Color(color)}, deep: {value: new THREE.Color(deep)}, par: {value: null}},
    vertexShader: 'varying vec3 w; void main(){ vec4 p = modelMatrix*vec4(position, 1.); w = p.xyz; gl_Position = projectionMatrix*viewMatrix*p; }',
    fragmentShader: `uniform vec4 isyA, isyS, isyP, par; uniform vec3 top, mid, sunC, amb, base, deep; uniform sampler2D isyT[1]; varying vec3 w;
    void main(){ float t = isyA.x; vec2 p = w.xz; vec4 a = texture2D(isyT[0], p*.045 + vec2(t*.011, t*.008)), b = texture2D(isyT[0], p*.062 - vec2(t*.012, -t*.009));
      vec2 g = (a.rg + b.rg - 1.)*.2 + vec2(cos(p.x*2.1 + p.y*1.3 + t*1.5 + a.a*4.)*.022 + cos(p.x*4.7 - p.y*2.9 + t*2.3 + b.a*5.)*.016, cos(p.y*2.6 - p.x*.9 + t*1.2 + b.a*4.)*.022 + cos(p.y*5.3 + p.x*2.2 - t*2.)*.014); vec2 q = p - isyP.xz; float r = length(q) + .001, near = 1. - smoothstep(-1.3, -.6, isyP.y); g += q/r*sin(r*9. - t*5.)*exp(-r*1.1)*.16*near;
      vec3 N = normalize(vec3(-g.x, 1., -g.y)), V = normalize(cameraPosition - w), R = reflect(-V, N); float nv = max(dot(N, V), 0.), f = .04 + .96*pow(1. - nv, 4.2);
      float light = clamp(amb.g*1.05, .12, 1.); vec3 body = mix(deep, base, .45 + .55*nv)*light; float ca = pow(1. - abs(a.a - b.a), 26.); body += base*ca*.3*light;
      vec3 sky = mix(mid, top, 1. - exp(-max(R.y, 0.)*3.2)); vec3 c = mix(body, sky, f); c += sunC*par.x*pow(max(dot(R, isyS.xyz), 0.), 260.)*1.4;
      gl_FragColor = vec4(c, mix(.72, .97, max(f, .25 + .4*(1. - nv)))); }`});
  return {lod, level, crownSet, frond, leafMat, shade, trunk, rocks, lump, flower, leafTex, mangoTex, frondTex, blobMat, blobGeo, merge, build, fromGeo, F, waterMat, rnd};
})();
