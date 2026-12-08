/** The harmful spells and the states' marks as the duel draws them (journal Passe VX13): the drawings of spellShapes.ts through small squares round what moves,
 *  facing the camera, each frame from the duel's own clock. Nothing is fired and forgotten: what shows is read from the duel's state at its time, so ×2, the pause,
 *  « Skip » and a moment sought all show what the duel is. Two lights of the arena's own rig, the fighters' tint, no THREE light, no sheet. Light and matter over
 *  the scene without touching its mask; only what lies on the floor has a second square behind the fighters (the Hex's seal): the rest of a spell is drawn over them (journal Passe VX15). */
import * as THREE from 'three';
import { maskSafeBlending } from '../../atmosphere/SceneUniforms';
import { LAYER_NOREFLECT } from '../../atmosphere/ShadowAndReflection';
import type { LightRig } from '../../atmosphere/LightRig';
import type { Actor } from '../../characters/SpriteRenderer';
import type { AutoStateId } from '../../combat/auto';
import type { FighterId } from '../CombatSim';
import { strandNoise } from './eclat';
import { FRAME, MARKS_GLSL, MARK_IDS, MARK_WINDOW, SPELLS, SPELL_BASE, SPELL_OF, markTint, spellClock, type SpellId, type SpellWindow } from './spellShapes';

/** what the duel shows of its spells now (the replay's `casts` and `marks`, src/arena/autoView.ts) */
export interface SpellView {
  /** the duel's time */
  t: number;
  casts: ReadonlyArray<{ who: FighterId; action: string; from: number; land: number }>;
  marks: Record<FighterId, ReadonlyArray<{ id: AutoStateId; since: number; until: number }>>;
  /** nothing shows: a cinematic's void, the duel over */
  off: boolean;
}

export interface Spells {
  update(view: SpellView | null, fighters: Record<FighterId, Actor>, camera: THREE.Camera, few: boolean): void;
  /** what a fighter's colours are multiplied by (null: nothing) */
  tint(who: FighterId): [number, number, number] | null;
}

const VERTEX = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

/** the bench's tools (art-lab/vfx/lib.mjs) under their own names, the noise read from the image the duel's effects share */
const HEAD = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform float uTime, uTo, uExposure, uGround;
uniform vec2 uMin, uMax;
uniform sampler2D uNoise;
const float uGray = 0.0;
#define TAU 6.28318530718
float hash11(float n) { return fract(sin(n * 127.1 + 311.7) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  return textureLod(uNoise, (i + f * f * (3.0 - 2.0 * f) + 0.5) / 256.0, 0.0).r;
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 R = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 3; i++) { v += a * vnoise(p); p = R * p * 2.07 + vec2(7.3, 2.9); a *= 0.5; }
  return v / 0.875;
}
float warped(vec2 p, float drift) {
  vec2 q = vec2(fbm(p + vec2(drift * 0.7, 1.4)), fbm(p + vec2(5.2, drift * 0.5 + 8.3)));
  return fbm(p + 1.8 * q);
}
float sat(float x) { return clamp(x, 0.0, 1.0); }
float easeOut(float x, float k) { return 1.0 - pow(1.0 - sat(x), k); }
float angleOf(vec2 d) { return dot(d, d) < 1e-10 ? 0.0 : atan(d.y, d.x); }
vec2 rot(vec2 p, float a) { float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }
float taper(vec2 p, vec2 a, vec2 b, float wa, float wb) {
  vec2 pa = p - a, ba = b - a;
  float h = sat(dot(pa, ba) / max(dot(ba, ba), 1e-6));
  return length(pa - ba * h) - mix(wa, wb, h);
}
float needle(vec2 p, vec2 a, vec2 b, float w) {
  vec2 pa = p - a, ba = b - a;
  float h = sat(dot(pa, ba) / max(dot(ba, ba), 1e-6));
  return length(pa - ba * h) - w * 1.8 * pow(max(h, 1e-4), 0.8) * pow(max(1.0 - h, 0.0), 0.35);
}
float smin(float a, float b, float k) { float h = sat(0.5 + 0.5 * (b - a) / k); return mix(b, a, h) - k * h * (1.0 - h); }
vec3 gCol = vec3(0.0);
float gA = 0.0;
void paint(vec3 c, float a) { a = sat(a); gCol = c * a + gCol * (1.0 - a); gA = a + gA * (1.0 - a); }
void light(vec3 c, float k) { gCol += c * max(k, 0.0) * uExposure; }
`;

/** the square's end: what reaches an edge dies before it, so no square shows */
const END = /* glsl */ `
  vec2 inside = min(vUv, 1.0 - vUv) * abs(uMax - uMin);
  float edge = smoothstep(0.0, 0.028, min(inside.x, inside.y));
  gCol *= edge; gA *= edge;
  if (gA < 0.004 && dot(gCol, gCol) < 1e-6) discard;
  gl_FragColor = vec4(gCol, gA);
}`;

const SPELL_MAIN = /* glsl */ `
void main() {
  vec2 p = mix(uMin, uMax, vUv);
  float px = max(abs(fwidth(p.y)), 1e-4);
  drawFx(p, uTime, int(uTo + 0.5), px);
` + END;

const MARK_MAIN = /* glsl */ `
void main() {
  vec2 p = mix(uMin, uMax, vUv);
  float px = max(abs(fwidth(p.y)), 1e-4);
  drawMark(MARK, p, uAge, uK, px);   // un programme par état : les cinq autres ne sont pas compilés
` + END;

const PLANE = new THREE.PlaneGeometry(1, 1);

function material(fragment: string, back: boolean, pass: -1 | 0 | 1, exposure: { value: number }, defines: Record<string, number>, extra: Record<string, THREE.IUniform>): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: VERTEX, fragmentShader: fragment, defines,
    uniforms: {
      uTime: { value: 0 }, uTo: { value: 8 }, uPass: { value: pass }, uShift: { value: 0 }, uFew: { value: 0 }, uExposure: exposure,
      uGround: { value: FRAME.ground }, uMin: { value: new THREE.Vector2(-1, -1) }, uMax: { value: new THREE.Vector2(1, 1) }, uNoise: { value: strandNoise() }, ...extra,
    },
    transparent: true, depthWrite: false, depthTest: back, side: THREE.DoubleSide, toneMapped: false, fog: false, ...maskSafeBlending('normal', true),
  });
}

interface Square { mesh: THREE.Mesh; mat: THREE.ShaderMaterial }
interface CastSquare extends Square { win: SpellWindow }

/** `brought`: the skills the duel's fighters bring; the spells among them are made ready under the loading screen */
export function createSpells(scene: THREE.Scene, lights: LightRig, exposure: { value: number }, brought: readonly string[]): Spells {
  const root = new THREE.Group();
  root.name = 'Spells';
  scene.add(root);
  const square = (mat: THREE.ShaderMaterial, order: number): Square => {
    const mesh = new THREE.Mesh(PLANE, mat);
    mesh.frustumCulled = false;
    mesh.renderOrder = order;
    mesh.layers.set(LAYER_NOREFLECT);
    root.add(mesh);
    return { mesh, mat };
  };
  // a spell's squares, by who casts it; a state's mark, by who it weighs on
  const spellSquares = new Map<string, CastSquare[]>(), markSquares = new Map<string, Square>();
  const squaresOf = (spell: SpellId, who: FighterId): CastSquare[] => {
    const key = `${spell}:${who}`;
    let list = spellSquares.get(key);
    if (!list) {
      const def = SPELLS[spell], fragment = HEAD + SPELL_BASE + def.glsl + SPELL_MAIN;
      list = def.windows.flatMap((win) => (win.back ? [false, true] : [false]).map((back) => ({ ...square(material(fragment, back, back ? -1 : win.back ? 1 : 0, exposure, { WIN_FROM: win.from, WIN_TO: win.to }, {}), back ? 75 : 79), win })));
      spellSquares.set(key, list);
    }
    return list;
  };
  const markOf = (id: AutoStateId, who: FighterId): Square => {
    const key = `${id}:${who}`;
    let m = markSquares.get(key);
    if (!m) { m = square(material(HEAD + SPELL_BASE + MARKS_GLSL + MARK_MAIN, false, 1, exposure, { MARK: MARK_IDS.indexOf(id) }, { uAge: { value: 0 }, uK: { value: 0 } }), 78); markSquares.set(key, m); }
    return m;
  };
  const lamps = [0, 1].map(() => {
    const src = lights.add({ pos: [0, -5, 0], color: [1, 1, 1], intensity: 0, radius: 6, kind: 'steady', priority: 11 }, 'fx', 0);
    src.scale = src.targetScale = 0;
    return src;
  });
  const tints: Record<FighterId, [number, number, number] | null> = { ren: null, marek: null };
  const mul = (who: FighterId, c: [number, number, number]): void => {
    if (c[0] === 1 && c[1] === 1 && c[2] === 1) return;
    const was = tints[who] ?? [1, 1, 1];
    tints[who] = [was[0] * c[0], was[1] * c[1], was[2] * c[2]];
  };
  /** lays a square over a span of the frame: `at` the target's place on the floor, `dir` toward where the spell goes (+1 to the right) */
  const lay = (q: Square, camera: THREE.Camera, atX: number, dir: number, x: readonly [number, number], y: readonly [number, number], z: number): void => {
    const left = dir > 0 ? x[0] : x[1], right = dir > 0 ? x[1] : x[0];
    const wx = (u: number) => atX + dir * (u - FRAME.xt) * FRAME.unit;
    q.mesh.position.set((wx(left) + wx(right)) / 2, FRAME.mid + ((y[0] + y[1]) / 2) * FRAME.unit, z);
    q.mesh.scale.set(Math.abs(wx(right) - wx(left)), (y[1] - y[0]) * FRAME.unit, 1);
    q.mesh.quaternion.copy(camera.quaternion);
    (q.mat.uniforms.uMin.value as THREE.Vector2).set(left, y[0]);
    (q.mat.uniforms.uMax.value as THREE.Vector2).set(right, y[1]);
    q.mesh.visible = true;
  };

  // drawn once under the loading screen (the boot's frame renders before the first step): ANGLE finishes a program at its first draw
  // a mark can come from a weapon as from a skill: all six
  for (const id of brought) if (SPELL_OF[id]) for (const q of squaresOf(SPELL_OF[id], 'ren')) q.mesh.position.set(0, -3, 0);
  for (const id of MARK_IDS) markOf(id, 'marek').mesh.position.set(0, -3, 0);

  return {
    update(view, fighters, camera, few) {
      for (const list of spellSquares.values()) for (const q of list) q.mesh.visible = false;
      for (const q of markSquares.values()) q.mesh.visible = false;
      for (const l of lamps) l.scale = l.targetScale = 0;
      tints.ren = tints.marek = null;
      if (!view || view.off) return;
      let lamp = 0;
      for (const c of view.casts) {
        const spell = SPELL_OF[c.action];
        if (!spell) continue;
        const def = SPELLS[spell], s = spellClock(c, def, view.t);
        if (s < 0) continue;
        const other: FighterId = c.who === 'ren' ? 'marek' : 'ren';
        const from = fighters[c.who].pos.x, to = fighters[other].pos.x, dir = to >= from ? 1 : -1;
        // the caster stands where it stands: how far from its place in the frame
        const shift = FRAME.xt - Math.abs(to - from) / FRAME.unit - FRAME.xc;
        for (const q of squaresOf(spell, c.who)) {
          const w = q.win;
          if (s < w.s[0] || s > w.s[1]) continue;
          const x: [number, number] = w.at === 'target' ? [FRAME.xt + w.x[0], FRAME.xt + w.x[1]]
            : w.at === 'caster' ? [FRAME.xc + shift + w.x[0], FRAME.xc + shift + w.x[1]] : [FRAME.xc + shift + w.x[0], FRAME.xt + w.x[1]];
          lay(q, camera, to, dir, x, [FRAME.ground + w.y[0], FRAME.ground + w.y[1]], q.mat.depthTest ? -0.35 : 0.45);
          const U = q.mat.uniforms;
          U.uTime.value = s / def.duration; U.uTo.value = w.to; U.uShift.value = shift; U.uFew.value = few ? 1 : 0;
        }
        const r = def.react(s, few);
        mul(c.who, r.caster); mul(other, r.target);
        for (const [x, y, red, green, blue, intensity, radius] of r.lights) {
          const l = lamps[lamp++];
          if (!l) break;
          // a light between the two follows them: the frame's span stretched to where they stand
          const k = (FRAME.xt - x) / (FRAME.xt - FRAME.xc);
          l.pos.set(to + dir * (x + shift * k - FRAME.xt) * FRAME.unit, FRAME.mid + y * FRAME.unit, 0.7);
          l.color.setRGB(red, green, blue); l.intensity = few ? intensity * 0.6 : intensity; l.radius = radius; l.scale = l.targetScale = 1;
        }
      }
      for (const who of ['ren', 'marek'] as FighterId[]) {
        for (const m of view.marks[who]) {
          const age = view.t - m.since - MARK_WINDOW.delay, left = m.until - view.t;
          const k = Math.min(1, Math.max(0, age / MARK_WINDOW.rise)) * Math.min(1, Math.max(0, left / MARK_WINDOW.fall));
          if (k <= 0) continue;
          const q = markOf(m.id, who);
          lay(q, camera, fighters[who].pos.x, who === 'marek' ? 1 : -1, [FRAME.xt + MARK_WINDOW.x[0], FRAME.xt + MARK_WINDOW.x[1]], [FRAME.ground + MARK_WINDOW.y[0], FRAME.ground + MARK_WINDOW.y[1]], 0.42);
          q.mat.uniforms.uAge.value = age; q.mat.uniforms.uK.value = k; q.mat.uniforms.uFew.value = few ? 1 : 0;
          const c = markTint(m.id, age, k, few);
          if (c) mul(who, c);
        }
      }
    },
    tint: (who) => tints[who],
  };
}
