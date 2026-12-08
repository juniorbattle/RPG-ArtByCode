// La tenue des protections dans un VRAI duel de l'arène, sans rien changer au jeu (essai, journal Passe VX17) : une page d'arène (DEV) importe ce module,
// qui pose ses carrés dans la scène et lit ce que le duel sait à chaque image (la protection de chacun, depuis quand, les coups qu'elle encaisse).
//   const { installTenue } = await import('/art-lab/vfx/tenue-duel.mjs'); const tenue = installTenue(window.__arena); ... A.update(1/60); tenue.step();
import * as THREE from 'three';
import { maskSafeBlending } from '../../src/atmosphere/SceneUniforms.ts';
import { LAYER_NOREFLECT } from '../../src/atmosphere/ShadowAndReflection.ts';
import { PIXEL_WORLD } from '../../src/characters/SpriteRenderer.ts';
import { looksOf } from '../../src/combat/skillbook.ts';
import { HEAD, MAIN, VERTEX, strandNoise } from '../../src/arena/fx/eclat.ts';
import { FX_EXPOSURE } from '../../src/arena/fx/FxEngine.ts';
import { ECLAT_STYLE } from '../../src/arena/fx/eclatShapes.ts';
import { GUARDS, GUARD_BODY, GUARD_FRAME, GUARD_OF, GUARD_SECONDS } from '../../src/arena/fx/guardShapes.ts';
import { TENUE, TENUE_HEAD, teinte } from './tenue.mjs';

const MORE = /* glsl */ `
uniform vec3 uInk;
float hash21(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void paint(vec3 c, float a) { a = sat(a); gCol = c * a + gCol * (1.0 - a); gA = a + gA * (1.0 - a); }
`;
const CHAR_SCALE = 1.42;   // ArenaApp's
const SEATS = ['ren', 'marek'];
const FALL = 0.4;

export function installTenue(A, { body = 1, calm = false } = {}) {
  const plane = new THREE.PlaneGeometry(GUARD_FRAME.size, GUARD_FRAME.size);
  const squares = new Map();
  const squaresOf = (shape, seat) => {
    const key = `${shape}:${seat}`;
    if (!squares.has(key)) {
      const def = GUARDS[shape], colour = (hex) => ({ value: new THREE.Color(hex) });
      squares.set(key, [false, true].map((back) => {
        const mat = new THREE.ShaderMaterial({
          vertexShader: VERTEX, fragmentShader: HEAD + MORE + ECLAT_STYLE + GUARD_BODY + TENUE_HEAD + TENUE[shape] + MAIN,
          uniforms: {
            uTime: { value: 0 }, uFlip: { value: 1 }, uExposure: FX_EXPOSURE, uFew: { value: calm ? 1 : 0 }, uPass: { value: back ? -1 : 1 }, uZero: { value: 0 },
            uGround: { value: (-2 * GUARD_FRAME.y) / GUARD_FRAME.size },
            uHot: colour(def.colours.hot), uVif: colour(def.colours.vif), uVif2: colour(def.colours.vif2), uDeep: colour(def.colours.deep), uInk: colour(0x0d0c22),
            uNoise: { value: strandNoise() },
            uLive: { value: 1 }, uAge: { value: 0 }, uLeft: { value: 9 }, uHit: { value: 99 }, uEnd: { value: -1 }, uBody: { value: body }, uWarn: { value: 2 },
          },
          transparent: true, depthWrite: false, depthTest: back, side: THREE.DoubleSide, toneMapped: false, fog: false, ...maskSafeBlending('normal', true),
        });
        const mesh = new THREE.Mesh(plane, mat);
        mesh.frustumCulled = false;
        mesh.renderOrder = back ? 74 : 76;
        mesh.layers.set(LAYER_NOREFLECT);
        mesh.visible = false;
        A.scene.add(mesh);
        return { mesh, mat };
      }));
    }
    return squares.get(key);
  };
  const lamp = () => {
    const src = A.lights.add({ pos: [0, -5, 0], color: [1, 1, 1], intensity: 0, radius: 6, kind: 'steady', priority: 11 }, 'fx', 0);
    src.scale = src.targetScale = 0;
    return src;
  };
  const lamps = { ren: lamp(), marek: lamp() };
  const held = { ren: null, marek: null };
  const tints = { ren: null, marek: null };
  const log = [];

  const heard = A.onDuelEvents;
  A.onDuelEvents = (evs, t) => {
    heard?.(evs, t);
    for (const e of evs) {
      const blow = e.type === 'impact' ? e.to : e.type === 'parry' ? e.who : null;
      const h = blow && held[blow];
      if (h && h.ended === null && (e.type === 'parry' || e.result !== 'dodged' || h.evade)) { h.hit = t; log.push({ t, who: blow, ev: 'hit' }); }
      if (e.type === 'strip' && held[e.who]) held[e.who].torn = true;
    }
  };
  const tintOf = A.combatFx.tint.bind(A.combatFx);
  A.combatFx.tint = (who) => {
    const a = tintOf(who), b = tints[who];
    return b ? (a ? a.map((v, i) => v * b[i]) : b) : a;
  };

  function step(dt = 1 / 60) {
    const t = A.auto.t;
    for (const seat of SEATS) {
      const ward = A.auto.s[seat].ward, since = ward ? ward.until - ward.dur : null;
      let h = held[seat];
      if (ward && (!h || Math.abs(h.since - since) > 0.001)) {
        const shape = GUARD_OF[looksOf(ward.id)];
        h = held[seat] = shape ? { shape, since, until: ward.until, hit: -99, ended: null, off: null, evade: A.auto.fighters[seat].skills.find((x) => x.id === ward.id)?.role === 'evade' } : null;
        if (h) log.push({ t, who: seat, ev: 'ward', id: ward.id, shape, dur: ward.dur });
      }
      if (h && !ward && h.ended === null) { h.ended = t; log.push({ t, who: seat, ev: 'end', torn: !!h.torn }); }
      if (h && h.ended !== null && t - h.ended > FALL) h = held[seat] = null;
      for (const [key, list] of squares) if (key.endsWith(`:${seat}`) && (!h || key !== `${h.shape}:${seat}`)) for (const q of list) q.mesh.visible = false;
      tints[seat] = null;
      lamps[seat].scale = lamps[seat].targetScale = 0;
      if (!h) continue;
      const age = t - h.since, left = h.until - t, hit = t - h.hit, end = h.ended === null ? -1 : t - h.ended;
      const at = A.fighters[seat].pos, other = A.fighters[seat === 'ren' ? 'marek' : 'ren'].pos, flip = other.x < at.x ? 1 : -1;
      const behind = (A.sheets?.behind(seat, A.fighters[seat].anim) ?? 0) * PIXEL_WORLD * CHAR_SCALE;
      h.off = h.off === null ? behind : h.off + (behind - h.off) * Math.min(1, dt * 14);
      const x0 = at.x + flip * h.off, show = age > 0.9 && !A.auto.over;
      for (const { mesh, mat } of squaresOf(h.shape, seat)) {
        mesh.position.set(x0, at.y + GUARD_FRAME.y, at.z + (mat.depthTest ? -0.35 : 0.4));
        mesh.quaternion.copy(A.camera.quaternion);
        const u = mat.uniforms;
        u.uTime.value = age / GUARD_SECONDS; u.uFlip.value = flip; u.uAge.value = age; u.uLeft.value = left; u.uHit.value = hit; u.uEnd.value = end;
        u.uWarn.value = Math.min(2, (h.until - h.since) * 0.3);
        mesh.visible = show;
      }
      if (!show) continue;
      const flare = hit < 0.6 ? Math.exp(-hit * 7.5) : 0;
      const on = Math.min(1, Math.max(0, (age - 0.95) / 0.5)) * (end < 0 ? 1 : Math.max(0, 1 - end / 0.35));
      tints[seat] = teinte(h.shape, on, flare);
      const [x, y, r, g, b] = GUARDS[h.shape].react(0.4, false).light, l = lamps[seat];
      l.pos.set(x0 + (flip * x * GUARD_FRAME.size) / 2, at.y + GUARD_FRAME.y + (y * GUARD_FRAME.size) / 2, 0.7);
      l.color.setRGB(r, g, b);
      l.intensity = (calm ? 2.5 : 4.5) * flare + 0.7 * on;   // une lueur tenue très faible, un éclair au coup
      l.radius = 5;
      l.scale = l.targetScale = 1;
    }
  }
  // les programmes des protections apportées, dessinés une fois avant le duel (un premier dessin en plein duel donne une image noire à la capture)
  for (const seat of SEATS) for (const a of A.auto.fighters[seat].skills) { const shape = GUARD_OF[looksOf(a.id)]; if (shape) for (const q of squaresOf(shape, seat)) { q.mesh.visible = true; q.mesh.position.set(0, -3, 0); } }
  A.render();
  for (const list of squares.values()) for (const q of list) q.mesh.visible = false;

  return { step, log, held, squares };
}
