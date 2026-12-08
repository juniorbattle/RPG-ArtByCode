// Le socle des effets du banc : le repère, les outils de dessin, la composition, le matériau. Un effet (couperet.mjs, gabarit.mjs) n'écrit
// que sa forme et son temps. Il exporte :
//   NAME      son nom            DURATION  sa durée en secondes        LAYERS  les noms de ses huit couches
//   PALETTE   { hot, vif, vif2, deep, ink, smoke, smokeLit, bg }
//   STAGE     le placement et les contrôles :
//               on       'foe' (posé sur celui que Ren frappe) | 'ren' (porté par Ren, le coup vient de l'adversaire)
//               x, y, z  décalage depuis les pieds de ce combattant, en unités du monde ; x (défaut 0) vers celui qui agit
//               size     le côté du carré de l'effet, en unités du monde
//               pose     l'instant du duel où figer l'arène : 'renSkill' (Ren touche), 'guard' (Ren pare), 'ward' (Ren se protège),
//                        'dodge', 'renCharge', 'start'... Sans elle, les deux combattants en garde d'ouverture
//               key      l'instant (0 à 1) des planches « couches » et « contrôle » (défaut 0,27) : le moment le plus parlant
//               focus    [x, y] du gros plan ; moments : les trois instants pris dans l'arène
//               depth    vrai : dans l'arène, un second plan derrière les combattants (le shader lit uPass : 1 devant, -1 derrière)
//   react(t)  facultatif : { lights, tint }, ce que l'effet fait à l'arène à l'instant t (README § 5, magie.mjs)
//   GLSL      ses constantes, ses fonctions et `void drawFx(vec2 p, float t, int L, float px)`
// Le repère : p dans [-1, 1]², y vers le haut, le point d'impact en (0, 0), celui qui frappe à GAUCHE (le socle retourne l'image au besoin) ;
// t va de 0 à 1 ; L est la couche montrée (1 à 8) ; px la taille d'un pixel dans le repère. On dessine avec paint() et light().
// Les cotes de l'arène : un combattant mesure 1,95 unité, environ 4 unités séparent les deux ; 1 dans le repère de l'effet vaut size / 2 unités.
// Le sol, aux pieds du combattant, est à p.y = uGround ; sa tête à uGround + 3,9 / size.
// L'arène dessine l'effet par-dessus tout, combattants compris : ce qui se dresse « devant » quelqu'un cache ses mains.
// Une erreur de compilation GLSL cite une ligne du shader assemblé (socle, puis l'effet) ; un avertissement « X.... » cite au contraire le HLSL
// que Windows en tire : chercher alors la cause dans les pow() et les divisions.

const VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const HEAD = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform float uTime;       // 0..1 sur la durée de l'effet
uniform float uLayer;      // 1..8 : les couches montrées (la planche de construction)
uniform float uGray;       // 1 : niveaux de gris, les lumières baissées (la forme doit se lire seule)
uniform float uZoom;       // > 1 : gros plan autour de uFocus
uniform vec2 uFocus;
uniform float uGrain;      // 0 : pleine définition ; sinon la taille d'un « pixel » de l'effet
uniform float uFlip;       // 1 : l'attaquant à gauche ; -1 : à droite
uniform float uExposure;   // sur les lumières seulement, jamais sur l'encre ni la fumée
uniform float uLab;        // 1 : fond peint et sortie sRGB (le banc) ; 0 : prémultiplié linéaire (la scène du jeu)
uniform vec3 uBg;
uniform float uGround;     // la hauteur du sol dans le repère (d'après STAGE)
uniform vec3 uHot, uVif, uVif2, uDeep, uInk, uSmoke, uSmokeLit;

#define TAU 6.28318530718

float hash11(float n) { return fract(sin(n * 127.1 + 311.7) * 43758.5453); }
float hash21(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 s = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1, 0)), s.x), mix(hash21(i + vec2(0, 1)), hash21(i + vec2(1, 1)), s.x), s.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 R = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 3; i++) { v += a * vnoise(p); p = R * p * 2.07 + vec2(7.3, 2.9); a *= 0.5; }
  return v / 0.875;
}
// un bruit déplacé par un autre bruit : les volutes au lieu des taches rondes
float warped(vec2 p, float drift) {
  vec2 q = vec2(fbm(p + vec2(drift * 0.7, 1.4)), fbm(p + vec2(5.2, drift * 0.5 + 8.3)));
  return fbm(p + 1.8 * q);
}
float sat(float x) { return clamp(x, 0.0, 1.0); }
float easeOut(float x, float k) { return 1.0 - pow(1.0 - sat(x), k); }
float angleOf(vec2 d) { return dot(d, d) < 1e-10 ? 0.0 : atan(d.y, d.x); }
vec2 rot(vec2 p, float a) { float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }
// distance à un trait dont la largeur varie de wa à wb : négative dedans
float taper(vec2 p, vec2 a, vec2 b, float wa, float wb) {
  vec2 pa = p - a, ba = b - a;
  float h = sat(dot(pa, ba) / max(dot(ba, ba), 1e-6));
  return length(pa - ba * h) - mix(wa, wb, h);
}

// une aiguille : queue fine, ventre près de la tête, pointue aux deux bouts (des bouts ronds font « allumettes »)
float needle(vec2 p, vec2 a, vec2 b, float w) {
  vec2 pa = p - a, ba = b - a;
  float h = sat(dot(pa, ba) / max(dot(ba, ba), 1e-6));
  return length(pa - ba * h) - w * 1.8 * pow(max(h, 1e-4), 0.8) * pow(max(1.0 - h, 0.0), 0.35);
}
float smin(float a, float b, float k) { float h = sat(0.5 + 0.5 * (b - a) / k); return mix(b, a, h) - k * h * (1.0 - h); }

// composition prémultipliée : « over » pour la matière (elle cache), l'addition pour la lumière (elle ne cache rien)
vec3 gCol = vec3(0.0);
float gA = 0.0;
void paint(vec3 c, float a) { a = sat(a); gCol = c * a + gCol * (1.0 - a); gA = a + gA * (1.0 - a); }
void light(vec3 c, float k) { gCol += c * max(k, 0.0) * uExposure * (uGray > 0.5 ? 0.35 : 1.0); }
`;

const MAIN = /* glsl */ `
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  p = p / max(uZoom, 1.0) + uFocus;
  if (uGrain > 0.0) p = (floor(p / uGrain) + 0.5) * uGrain;
  p.x *= uFlip;
  float px = max(fwidth(vUv.x) * 2.0 / max(uZoom, 1.0), uGrain);   // la taille d'un pixel dans le repère
  drawFx(p, uTime, int(uLayer + 0.5), px);

  vec3 col = gCol;
  float a = gA;
  if (uLab > 0.5) {
    col += uBg * (1.0 - a);
    col = col / (1.0 + max(col - 0.8, 0.0) * 0.55);
    if (uGray > 0.5) col = vec3(dot(col, vec3(0.2126, 0.7152, 0.0722)));
    gl_FragColor = vec4(pow(max(col, 0.0), vec3(1.0 / 2.2)), 1.0);
  } else {
    gl_FragColor = vec4(col, a);
  }
}`;

/** Le matériau et son quad. `blending` : ce que le jeu impose à ses effets (maskSafeBlending), ou rien sur le banc. */
export function create(THREE, fx, { size = fx.STAGE.size, lab = true, blending = {} } = {}) {
  const P = fx.PALETTE;
  const colour = (hex) => ({ value: new THREE.Color(hex) });
  const material = new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: HEAD + fx.GLSL + MAIN, transparent: !lab, depthWrite: false, depthTest: false, ...blending,
    uniforms: {
      uTime: { value: 0.3 }, uLayer: { value: fx.LAYERS.length }, uGray: { value: 0 }, uZoom: { value: 1 }, uFocus: { value: new THREE.Vector2() },
      uGrain: { value: 0 }, uFlip: { value: 1 }, uExposure: { value: 1 }, uLab: { value: lab ? 1 : 0 }, uBg: colour(P.bg),
      uGround: { value: (-2 * fx.STAGE.y) / fx.STAGE.size },
      uHot: colour(P.hot), uVif: colour(P.vif), uVif2: colour(P.vif2), uDeep: colour(P.deep), uInk: colour(P.ink), uSmoke: colour(P.smoke), uSmokeLit: colour(P.smokeLit),
    },
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 30;
  const set = ({ time, layer, gray, zoom, focus, grain, flip, exposure, bg, dust } = {}) => {
    const U = material.uniforms;
    if (time !== undefined) U.uTime.value = time;
    if (layer !== undefined) U.uLayer.value = layer;
    if (gray !== undefined) U.uGray.value = gray ? 1 : 0;
    if (zoom !== undefined) U.uZoom.value = zoom;
    if (focus !== undefined) U.uFocus.value.set(focus[0], focus[1]);
    if (grain !== undefined) U.uGrain.value = grain;
    if (flip !== undefined) U.uFlip.value = flip;
    if (exposure !== undefined) U.uExposure.value = exposure;
    if (bg !== undefined) U.uBg.value.set(bg);
    if (dust !== undefined) { U.uSmoke.value.set(dust[0]); U.uSmokeLit.value.set(dust[1]); }   // la poussière prend la couleur du sol et de l'heure
  };
  return { mesh, material, set };
}
