/** The choreographies of the duel's cinematics (journal Passe VX24): one per skill that plays one, so that no two ultimates move the same way. The operator's words,
 *  09/12/2026: « re-travailler les animations de competences ultimes avec peut etre des choregraphies de mouvements/motions inspire de notre reference de jeu Tactics
 *  Wanderer mais l'idee est que les combattants soient dynamiques lors de l'execution ». What was learnt from watching that trailer, nothing of it taken: the one about
 *  to strike flares first, leaves the floor, crosses the one it strikes to stand on the other side, strikes more than once from more than one angle, and the one struck
 *  is thrown into the air and comes down hard.
 *  Pure data and arithmetic (no three, no page): src/arena/cineDirector.ts plays them on the approved sheets' own frames (no new image), the tests walk them in Node.
 *  The reduced motion plays none of them (CI-8 « La version calme »): the calm cinematic stays what it was.
 *
 *  A clock of its own, `k`, the same for every length: 0 to 1 the gather, 1 to 2 the dash (the blow lands at 2), 2 to 3 the blow held, 3 to 4 the follow-through.
 *  A place is a mark of the stage and metres toward the one struck from it: S where the striker starts, C where its blow reaches from, T where the other stands. The
 *  same choreography plays in an ultra's void and on the arena's sand, whose marks differ. */

export type MoveId = 'percee' | 'plongeon' | 'tempete' | 'enclume' | 'jugement' | 'toupie' | 'nord' | 'bourrade' | 'fendre' | 'souffle' | 'faucher' | 'briser' | 'assommer';

/** the choreography of each skill that plays a cinematic: the five ultimates, the eight supers (the five of journal Passe SU2 last) */
export const MOVE_OF: Record<string, MoveId> = {
  t4: 'percee', n_grace: 'plongeon', q_last: 'tempete', m_ironfall: 'enclume', m_smite: 'jugement',
  t3: 'toupie', m_cleave: 'nord', m_wild: 'bourrade',
  b_rend: 'fendre', b_wind: 'souffle', b_hobble: 'faucher', b_crack: 'briser', b_daze: 'assommer',
};

/** how a move reaches a key from the one before it */
export type Ease = 'lin' | 'in' | 'out' | 'io';
export type At = readonly ['S' | 'C' | 'T', number];
/** a place at a moment: `y` off the floor, `z` toward the camera; `ex` along the floor, `ey` in height (by default a rise slows and a fall quickens) */
export interface Key { k: number; at: At; y?: number; z?: number; ex?: Ease; ey?: Ease }
/** a pose held from a moment on: a frame of the fighter's own sheet; `back` turned the other way; `trail` its copies following it */
export interface Cel { k: number; f: string; back?: boolean; trail?: boolean }
/** what happens once around the blow: a `glint` on a body about to move, `dust` where a body leaves or meets the floor, a `cut` of a flurry on the one struck (no damage
 *  of its own: the blow's number stays the duel's), a `quake` of the camera */
export interface Cue { k: number; do: 'glint' | 'dust' | 'cut' | 'quake'; on: 'A' | 'B' }

export interface Move {
  /** the beats it needs (s on the cinematic's clock) and the pace of its slow motion, over its tier's own: a little quicker, since there is more to see move */
  beats: { gather: number; dash: number; stop: number; follow: number; slow: number };
  /** the striker, then the one struck */
  a: { keys: Key[]; cels: Cel[] };
  b: { keys: Key[]; cels: Cel[] };
  cues: Cue[];
}

const S = (off = 0): At => ['S', off], C = (off = 0): At => ['C', off], T = (off = 0): At => ['T', off];

/** how far a super leaves the one struck behind its mark: the arena's own knock-back, from which it eases them home */
export const SUPER_KNOCK = 0.7;

export const MOVES: Record<MoveId, Move> = {
  // the Thrust: drawn back, then straight THROUGH the other; a held beat back to back, and the one struck is thrown up behind
  percee: {
    beats: { gather: 0.85, dash: 0.3, stop: 0.24, follow: 0.95, slow: 0.55 },
    a: {
      keys: [{ k: 0, at: S() }, { k: 0.55, at: S(-0.45), ex: 'out' }, { k: 1, at: S(-0.45) }, { k: 1.55, at: C(-0.4), ex: 'in' }, { k: 2, at: T(1.9), ex: 'lin' }, { k: 3, at: T(1.9) }, { k: 3.5, at: T(2.15), ex: 'out' }, { k: 4, at: T(2.15) }],
      cels: [{ k: 0, f: 'charge.0' }, { k: 0.55, f: 'chargeHi.0' }, { k: 1, f: 'skillOff.0', trail: true }, { k: 1.3, f: 'skillOff.1', trail: true }, { k: 2, f: 'skillOff.2' }, { k: 3, f: 'skillOff.3' }, { k: 3.5, f: 'ready.0', back: true }],
    },
    b: {
      keys: [{ k: 0, at: T() }, { k: 3, at: T() }, { k: 3.45, at: T(-0.55), y: 1.9, ex: 'lin' }, { k: 3.85, at: T(-1.0), ex: 'lin' }, { k: 4, at: T(-1.05), ex: 'out' }],
      cels: [{ k: 0, f: 'ready.0' }, { k: 0.6, f: 'block.0' }, { k: 2, f: 'hit.0' }, { k: 3.15, f: 'hit.1' }, { k: 3.85, f: 'ko.1' }],
    },
    cues: [{ k: 0.55, do: 'glint', on: 'A' }, { k: 1, do: 'dust', on: 'A' }, { k: 1.82, do: 'cut', on: 'B' }, { k: 3, do: 'quake', on: 'B' }, { k: 3.85, do: 'dust', on: 'B' }],
  },
  // the Finishing Blow: up high, a moment hung there, then down on the other, and a hop back
  plongeon: {
    beats: { gather: 0.95, dash: 0.28, stop: 0.2, follow: 0.9, slow: 0.55 },
    a: {
      keys: [{ k: 0, at: S() }, { k: 0.4, at: S() }, { k: 0.85, at: S(1.3), y: 2.7, ex: 'lin' }, { k: 1.25, at: S(1.5), y: 2.85, ex: 'out' }, { k: 2, at: C(), ex: 'in' }, { k: 3.15, at: C() }, { k: 3.55, at: C(-0.85), y: 1.0, ex: 'lin' }, { k: 3.95, at: C(-1.7), ex: 'lin' }, { k: 4, at: C(-1.7) }],
      cels: [{ k: 0, f: 'charge.0' }, { k: 0.4, f: 'heavy.1' }, { k: 1.25, f: 'strike.0', trail: true }, { k: 1.65, f: 'strike.1', trail: true }, { k: 2, f: 'heavy.2' }, { k: 2.6, f: 'heavy.3' }, { k: 3.15, f: 'dodge.0' }, { k: 3.95, f: 'ready.0' }],
    },
    b: {
      keys: [{ k: 0, at: T() }, { k: 3, at: T() }, { k: 3.35, at: T(0.4), y: 0.9, ex: 'lin' }, { k: 3.7, at: T(0.75), ex: 'lin' }, { k: 4, at: T(0.8), ex: 'out' }],
      cels: [{ k: 0, f: 'ready.0' }, { k: 1, f: 'block.0' }, { k: 2, f: 'hit.1' }, { k: 3, f: 'hit.0' }, { k: 3.7, f: 'ko.1' }],
    },
    cues: [{ k: 0.2, do: 'glint', on: 'A' }, { k: 0.42, do: 'dust', on: 'A' }, { k: 2, do: 'dust', on: 'B' }, { k: 2, do: 'quake', on: 'B' }, { k: 3.7, do: 'dust', on: 'B' }],
  },
  // the Last Stand: up from one knee, three crossings one way and the other, the last blow from the front lifts the other high
  tempete: {
    beats: { gather: 0.86, dash: 0.76, stop: 0.2, follow: 0.92, slow: 0.57 },
    a: {
      keys: [{ k: 0, at: S(-0.2) }, { k: 1, at: S(-0.2) }, { k: 1.2, at: T(1.5), ex: 'in' }, { k: 1.28, at: T(1.5) }, { k: 1.45, at: T(-1.7), y: 0.45, ex: 'lin' }, { k: 1.52, at: T(-1.7), y: 0.45 }, { k: 1.7, at: T(1.3), y: 1.15, ex: 'lin' }, { k: 1.76, at: T(1.3), y: 1.15 }, { k: 2, at: C(), ex: 'in' }, { k: 3, at: C() }, { k: 3.3, at: C(0.35), y: 1.0, ex: 'out' }, { k: 3.75, at: C(0.35) }, { k: 4, at: C(0.35) }],
      cels: [{ k: 0, f: 'ko.1' }, { k: 0.45, f: 'recover.0' }, { k: 0.72, f: 'chargeHi.0' }, { k: 1, f: 'skillOff.1', trail: true }, { k: 1.28, f: 'strike.1', back: true, trail: true }, { k: 1.52, f: 'skillOff.2', trail: true }, { k: 1.76, f: 'heavy.1', back: true, trail: true }, { k: 1.93, f: 'skillOff.2' }, { k: 3, f: 'strike.0' }, { k: 3.45, f: 'skillOff.3' }, { k: 3.8, f: 'ready.0' }],
    },
    b: {
      keys: [{ k: 0, at: T() }, { k: 1.12, at: T() }, { k: 1.2, at: T(0.22), ex: 'out' }, { k: 1.4, at: T(-0.22), ex: 'lin' }, { k: 1.65, at: T(0.18), y: 0.2, ex: 'lin' }, { k: 2, at: T(), ex: 'lin' }, { k: 3, at: T() }, { k: 3.5, at: T(0.85), y: 2.2, ex: 'lin' }, { k: 3.95, at: T(1.7), ex: 'lin' }, { k: 4, at: T(1.7) }],
      cels: [{ k: 0, f: 'ready.0' }, { k: 1.14, f: 'hit.1' }, { k: 1.38, f: 'hit.0' }, { k: 1.63, f: 'hit.1' }, { k: 1.9, f: 'hit.0' }, { k: 3.2, f: 'hit.1' }, { k: 3.5, f: 'hit.0' }, { k: 3.95, f: 'ko.1' }],
    },
    cues: [{ k: 0.72, do: 'glint', on: 'A' }, { k: 1, do: 'dust', on: 'A' }, { k: 1.13, do: 'cut', on: 'B' }, { k: 1.37, do: 'cut', on: 'B' }, { k: 1.62, do: 'cut', on: 'B' }, { k: 1.9, do: 'cut', on: 'B' }, { k: 2, do: 'quake', on: 'B' }, { k: 3.95, do: 'dust', on: 'B' }],
  },
  // Iron Fall: a crouch, a leap high over the other, and the whole weight straight down
  enclume: {
    beats: { gather: 1.0, dash: 0.26, stop: 0.26, follow: 0.85, slow: 0.55 },
    a: {
      keys: [{ k: 0, at: S() }, { k: 0.42, at: S() }, { k: 0.95, at: C(-0.7), y: 3.0, ex: 'io' }, { k: 1.35, at: C(0.05), y: 3.3, ex: 'out' }, { k: 2, at: C(0.15), ex: 'in' }, { k: 4, at: C(0.15) }],
      cels: [{ k: 0, f: 'recover.0' }, { k: 0.22, f: 'heavy.0' }, { k: 0.42, f: 'skillOff.1' }, { k: 1.35, f: 'heavy.1', trail: true }, { k: 2, f: 'heavy.2' }, { k: 2.7, f: 'heavy.3' }, { k: 3.65, f: 'ready.0' }],
    },
    b: {
      keys: [{ k: 0, at: T() }, { k: 3, at: T() }, { k: 3.4, at: T(0.8), y: 1.5, ex: 'lin' }, { k: 3.85, at: T(1.55), ex: 'lin' }, { k: 4, at: T(1.65), ex: 'out' }],
      cels: [{ k: 0, f: 'ready.0' }, { k: 0.8, f: 'block.0' }, { k: 2, f: 'hit.1' }, { k: 3, f: 'hit.0' }, { k: 3.85, f: 'ko.1' }],
    },
    cues: [{ k: 0.22, do: 'glint', on: 'A' }, { k: 0.44, do: 'dust', on: 'A' }, { k: 2, do: 'dust', on: 'A' }, { k: 2, do: 'dust', on: 'B' }, { k: 2, do: 'quake', on: 'B' }, { k: 3.85, do: 'dust', on: 'B' }, { k: 3.85, do: 'quake', on: 'B' }],
  },
  // Smite: the striker rises in prayer and the other is taken off its feet by the light, struck there, and let fall
  jugement: {
    beats: { gather: 0.98, dash: 0.34, stop: 0.22, follow: 0.9, slow: 0.57 },
    a: {
      keys: [{ k: 0, at: S() }, { k: 0.25, at: S() }, { k: 1, at: S(0.3), y: 1.6, ex: 'io', ey: 'io' }, { k: 1.45, at: S(0.3), y: 1.75 }, { k: 2, at: C(-0.2), y: 0.95, ex: 'in', ey: 'in' }, { k: 3.1, at: C(-0.2), y: 0.95 }, { k: 4, at: S(0.9), ex: 'io', ey: 'io' }],
      cels: [{ k: 0, f: 'skillSup.0' }, { k: 0.45, f: 'skillSup.1' }, { k: 1.45, f: 'skillOff.1', trail: true }, { k: 2, f: 'skillOff.2' }, { k: 3, f: 'skillOff.3' }, { k: 3.8, f: 'ready.0' }],
    },
    b: {
      keys: [{ k: 0, at: T() }, { k: 0.45, at: T() }, { k: 1.25, at: T(), y: 1.15, ey: 'io' }, { k: 2, at: T(), y: 1.3 }, { k: 3.05, at: T(), y: 1.3 }, { k: 3.28, at: T(0.05), ey: 'in' }, { k: 3.52, at: T(0.45), y: 0.4, ex: 'lin' }, { k: 3.76, at: T(0.75), ex: 'lin' }, { k: 4, at: T(0.75) }],
      cels: [{ k: 0, f: 'ready.0' }, { k: 0.5, f: 'hit.0' }, { k: 2, f: 'hit.1' }, { k: 3.05, f: 'hit.0' }, { k: 3.28, f: 'ko.1' }],
    },
    cues: [{ k: 0.45, do: 'glint', on: 'A' }, { k: 0.47, do: 'dust', on: 'B' }, { k: 1, do: 'glint', on: 'B' }, { k: 3.28, do: 'quake', on: 'B' }, { k: 3.28, do: 'dust', on: 'B' }],
  },
  // the Whirlwind (a super): into the other, then round it, in front and behind, turning as it goes
  toupie: {
    beats: { gather: 0.48, dash: 0.28, stop: 0.08, follow: 0.92, slow: 0.68 },
    a: {
      keys: [{ k: 0, at: S() }, { k: 0.5, at: S(-0.3), ex: 'out' }, { k: 1, at: S(-0.3) }, { k: 2, at: C(), ex: 'in' }, { k: 3, at: C() }, { k: 3.2, at: T(), y: 0.35, z: 0.8, ex: 'lin' }, { k: 3.4, at: T(1.2), z: 0.1, ex: 'lin' }, { k: 3.6, at: T(0.2), y: 0.45, z: -0.8, ex: 'lin' }, { k: 3.85, at: C(), ex: 'lin' }, { k: 4, at: C() }],
      cels: [{ k: 0, f: 'skillOff.0' }, { k: 1, f: 'skillOff.1', trail: true }, { k: 2, f: 'skillOff.2', trail: true }, { k: 3.1, f: 'strike.1', back: true, trail: true }, { k: 3.22, f: 'skillOff.1', trail: true }, { k: 3.34, f: 'strike.2', back: true, trail: true }, { k: 3.46, f: 'skillOff.2', back: true, trail: true }, { k: 3.58, f: 'strike.1', trail: true }, { k: 3.7, f: 'skillOff.1', back: true, trail: true }, { k: 3.8, f: 'skillOff.2', trail: true }, { k: 3.9, f: 'ready.0' }],
    },
    b: {
      keys: [{ k: 0, at: T() }, { k: 2, at: T() }, { k: 3, at: T(0.15), ex: 'out' }, { k: 3.35, at: T(0.25), y: 0.4, ex: 'lin' }, { k: 3.65, at: T(0.45), ex: 'lin' }, { k: 4, at: T(SUPER_KNOCK), ex: 'out' }],
      cels: [{ k: 0, f: 'ready.0' }, { k: 2, f: 'hit.0' }, { k: 3.2, f: 'hit.1' }, { k: 3.45, f: 'hit.0' }, { k: 3.7, f: 'hit.1' }, { k: 3.8, f: 'recover.0' }, { k: 3.94, f: 'ready.0' }],
    },
    cues: [{ k: 1, do: 'dust', on: 'A' }, { k: 3.4, do: 'dust', on: 'B' }],
  },
  // the Northern Cleave (a super): crouched low, a long leap, and the sweep as it lands
  nord: {
    beats: { gather: 0.55, dash: 0.36, stop: 0.12, follow: 0.7, slow: 0.65 },
    a: {
      keys: [{ k: 0, at: S() }, { k: 0.7, at: S(-0.5), ex: 'out' }, { k: 1, at: S(-0.5) }, { k: 1.55, at: C(-1.1), y: 1.8, ex: 'lin' }, { k: 2, at: C(), ex: 'lin' }, { k: 4, at: C() }],
      cels: [{ k: 0, f: 'recover.0' }, { k: 0.4, f: 'heavy.0' }, { k: 1, f: 'skillOff.1', trail: true }, { k: 1.6, f: 'heavy.1', trail: true }, { k: 2, f: 'heavy.2' }, { k: 3.15, f: 'heavy.3' }, { k: 3.6, f: 'ready.0' }],
    },
    b: {
      keys: [{ k: 0, at: T() }, { k: 3, at: T() }, { k: 3.35, at: T(0.65), y: 0.55, ex: 'lin' }, { k: 3.65, at: T(1.0), ex: 'lin' }, { k: 4, at: T(SUPER_KNOCK), ex: 'io' }],
      cels: [{ k: 0, f: 'ready.0' }, { k: 1.3, f: 'block.0' }, { k: 2, f: 'hit.0' }, { k: 3.35, f: 'hit.1' }, { k: 3.6, f: 'recover.0' }, { k: 3.9, f: 'ready.0' }],
    },
    cues: [{ k: 1, do: 'dust', on: 'A' }, { k: 2, do: 'dust', on: 'A' }, { k: 2, do: 'quake', on: 'B' }, { k: 3.65, do: 'dust', on: 'B' }],
  },
  // the Wild blow (a super): two hops on the spot, two bounds that go anywhere, and in from above
  bourrade: {
    beats: { gather: 0.58, dash: 0.55, stop: 0.08, follow: 0.65, slow: 0.65 },
    a: {
      keys: [{ k: 0, at: S() }, { k: 0.2, at: S(0.1), y: 0.45, ex: 'lin' }, { k: 0.42, at: S(0.15), ex: 'lin' }, { k: 0.68, at: S(-0.3), y: 0.65, ex: 'lin' }, { k: 0.95, at: S(-0.4), ex: 'lin' }, { k: 1.25, at: C(-1.2), y: 1.0, ex: 'lin' }, { k: 1.5, at: C(-1.5), ex: 'lin' }, { k: 1.76, at: C(-0.45), y: 1.25, ex: 'lin' }, { k: 2, at: C(), ex: 'lin' }, { k: 3, at: C() }, { k: 3.28, at: C(-0.5), y: 0.5, ex: 'lin' }, { k: 3.55, at: C(), ex: 'lin' }, { k: 4, at: C() }],
      cels: [{ k: 0, f: 'strike.0' }, { k: 0.2, f: 'skillOff.1' }, { k: 0.42, f: 'heavy.0' }, { k: 0.68, f: 'skillOff.1', back: true }, { k: 0.95, f: 'heavy.0' }, { k: 1.05, f: 'strike.0', trail: true }, { k: 1.28, f: 'skillOff.0', back: true, trail: true }, { k: 1.5, f: 'heavy.0' }, { k: 1.56, f: 'strike.0', trail: true }, { k: 1.9, f: 'skillOff.2', trail: true }, { k: 2, f: 'skillOff.2' }, { k: 3, f: 'strike.2' }, { k: 3.28, f: 'skillOff.1' }, { k: 3.55, f: 'skillOff.3' }, { k: 3.8, f: 'ready.0' }],
    },
    b: {
      keys: [{ k: 0, at: T() }, { k: 3, at: T() }, { k: 3.3, at: T(0.5), y: 0.35, ex: 'lin' }, { k: 3.6, at: T(SUPER_KNOCK), ex: 'lin' }, { k: 4, at: T(SUPER_KNOCK) }],
      cels: [{ k: 0, f: 'ready.0' }, { k: 1.4, f: 'block.0' }, { k: 2, f: 'hit.0' }, { k: 3.3, f: 'hit.1' }, { k: 3.6, f: 'recover.0' }, { k: 3.92, f: 'ready.0' }],
    },
    cues: [{ k: 0.42, do: 'dust', on: 'A' }, { k: 0.95, do: 'dust', on: 'A' }, { k: 1.5, do: 'dust', on: 'A' }, { k: 2, do: 'quake', on: 'B' }],
  },
  // Rend Armour (a super): drawn back, a leap from the camera's side, and the blade down on the shoulder; the plates fly and the other is driven to a knee
  fendre: {
    beats: { gather: 0.52, dash: 0.34, stop: 0.1, follow: 0.8, slow: 0.66 },
    a: {
      keys: [{ k: 0, at: S() }, { k: 0.6, at: S(-0.35), ex: 'out' }, { k: 1, at: S(-0.35) }, { k: 1.3, at: C(-1.8), y: 2.9, z: 0.5, ex: 'lin' }, { k: 1.7, at: C(-0.8), y: 2.4, z: 0.2, ex: 'lin' }, { k: 2, at: C(), ex: 'in' }, { k: 3, at: C() }, { k: 4, at: C() }],
      cels: [{ k: 0, f: 'charge.0' }, { k: 0.6, f: 'chargeHi.0' }, { k: 1, f: 'skillOff.1', trail: true }, { k: 1.45, f: 'heavy.1', trail: true }, { k: 2, f: 'heavy.2' }, { k: 2.7, f: 'heavy.3' }, { k: 3.5, f: 'ready.0' }],
    },
    b: {
      keys: [{ k: 0, at: T() }, { k: 2, at: T() }, { k: 2.2, at: T(0.15), y: 0.2, ex: 'out' }, { k: 2.5, at: T(0.35), y: 0.55, ex: 'lin' }, { k: 3, at: T(0.5), ex: 'in' }, { k: 3.5, at: T(0.6), ex: 'lin' }, { k: 4, at: T(SUPER_KNOCK), ex: 'out' }],
      cels: [{ k: 0, f: 'ready.0' }, { k: 1.2, f: 'block.0' }, { k: 2, f: 'hit.0' }, { k: 2.3, f: 'hit.1' }, { k: 3.6, f: 'recover.0' }, { k: 3.9, f: 'ready.0' }],
    },
    cues: [{ k: 0.6, do: 'glint', on: 'A' }, { k: 1, do: 'dust', on: 'A' }, { k: 2, do: 'cut', on: 'B' }, { k: 2.12, do: 'cut', on: 'B' }, { k: 2, do: 'quake', on: 'B' }, { k: 3, do: 'dust', on: 'B' }],
  },
  // the Winding Blow (a super): a low rush and a drive into the ribs; the other folds over, is lifted off its feet and pushed back
  souffle: {
    beats: { gather: 0.45, dash: 0.3, stop: 0.1, follow: 0.85, slow: 0.66 },
    a: {
      keys: [{ k: 0, at: S() }, { k: 0.5, at: S(-0.2), ex: 'out' }, { k: 1, at: S(-0.2) }, { k: 1.6, at: C(-0.9), ex: 'in' }, { k: 2, at: C(0.1), ex: 'lin' }, { k: 2.6, at: C(0.1) }, { k: 3.2, at: C(-0.2), ex: 'out' }, { k: 4, at: C() }],
      cels: [{ k: 0, f: 'skillOff.0' }, { k: 0.5, f: 'skillOff.1', trail: true }, { k: 1, f: 'heavy.0', trail: true }, { k: 1.6, f: 'strike.1', trail: true }, { k: 2, f: 'strike.2' }, { k: 2.6, f: 'skillOff.3' }, { k: 3.5, f: 'ready.0' }],
    },
    b: {
      keys: [{ k: 0, at: T() }, { k: 1.7, at: T() }, { k: 2, at: T(0.05), ex: 'out' }, { k: 2.5, at: T(0.3), y: 0.4, ex: 'lin' }, { k: 3, at: T(0.5), ex: 'in' }, { k: 4, at: T(SUPER_KNOCK), ex: 'out' }],
      cels: [{ k: 0, f: 'ready.0' }, { k: 1.3, f: 'block.0' }, { k: 2, f: 'hit.1' }, { k: 2.6, f: 'hit.0' }, { k: 3.6, f: 'recover.0' }, { k: 3.9, f: 'ready.0' }],
    },
    cues: [{ k: 0.5, do: 'glint', on: 'A' }, { k: 1, do: 'dust', on: 'A' }, { k: 2, do: 'quake', on: 'B' }, { k: 2.5, do: 'dust', on: 'B' }],
  },
  // the Hamstring (a super): a slide low through the other's legs and out behind it; the other's feet go from under it, and the striker walks back
  faucher: {
    beats: { gather: 0.5, dash: 0.32, stop: 0.08, follow: 0.85, slow: 0.66 },
    a: {
      keys: [{ k: 0, at: S() }, { k: 0.7, at: S(-0.4), ex: 'out' }, { k: 1, at: S(-0.4) }, { k: 1.5, at: C(-1.2), ex: 'in' }, { k: 2, at: T(0.6), ex: 'lin' }, { k: 2.5, at: T(1.0), ex: 'out' }, { k: 3.2, at: T(1.0) }, { k: 3.6, at: C(0.4), ex: 'io' }, { k: 4, at: C() }],
      cels: [{ k: 0, f: 'skillOff.0' }, { k: 0.7, f: 'skillOff.1', trail: true }, { k: 1.5, f: 'skillOff.2', trail: true }, { k: 1.85, f: 'heavy.1', trail: true }, { k: 2, f: 'skillOff.3', back: true }, { k: 3.2, f: 'ready.0' }],
    },
    b: {
      keys: [{ k: 0, at: T() }, { k: 2, at: T() }, { k: 2.15, at: T(0.15), y: 0.45, ex: 'out' }, { k: 2.6, at: T(0.3), ex: 'in' }, { k: 3, at: T(0.3) }, { k: 3.5, at: T(0.55), ex: 'lin' }, { k: 4, at: T(SUPER_KNOCK), ex: 'out' }],
      cels: [{ k: 0, f: 'ready.0' }, { k: 1.3, f: 'block.0' }, { k: 2, f: 'hit.0' }, { k: 2.15, f: 'hit.1' }, { k: 2.5, f: 'ko.1' }, { k: 3.4, f: 'recover.0' }, { k: 3.7, f: 'ready.0' }],
    },
    cues: [{ k: 0.7, do: 'glint', on: 'A' }, { k: 1.5, do: 'dust', on: 'A' }, { k: 2, do: 'cut', on: 'B' }, { k: 2.6, do: 'dust', on: 'B' }, { k: 2.6, do: 'quake', on: 'B' }],
  },
  // the Guardbreaker (a super): a hop, the weapon raised in both hands, and brought down on the guard, which bursts; the other's arms are thrown wide and it is driven back
  briser: {
    beats: { gather: 0.6, dash: 0.3, stop: 0.12, follow: 0.8, slow: 0.66 },
    a: {
      keys: [{ k: 0, at: S() }, { k: 0.6, at: S(0.2), y: 0.35, ex: 'lin' }, { k: 1, at: S(0.4), y: 1.0, ex: 'out' }, { k: 1.5, at: C(-0.8), y: 1.5, ex: 'lin' }, { k: 2, at: C(), ex: 'in' }, { k: 3, at: C() }, { k: 4, at: C() }],
      cels: [{ k: 0, f: 'charge.0' }, { k: 0.6, f: 'skillOff.0' }, { k: 1, f: 'heavy.0', trail: true }, { k: 1.5, f: 'heavy.1', trail: true }, { k: 2, f: 'heavy.2' }, { k: 2.6, f: 'heavy.3' }, { k: 3.7, f: 'ready.0' }],
    },
    b: {
      keys: [{ k: 0, at: T() }, { k: 1.9, at: T() }, { k: 2, at: T(0.1), ex: 'out' }, { k: 2.12, at: T(-0.05), ex: 'lin' }, { k: 2.25, at: T(0.1), ex: 'lin' }, { k: 2.5, at: T(0.4), y: 0.5, ex: 'lin' }, { k: 3.2, at: T(0.55), ex: 'in' }, { k: 4, at: T(SUPER_KNOCK), ex: 'out' }],
      cels: [{ k: 0, f: 'ready.0' }, { k: 0.8, f: 'block.0' }, { k: 2, f: 'hit.1' }, { k: 2.6, f: 'hit.0' }, { k: 3.7, f: 'recover.0' }, { k: 3.95, f: 'ready.0' }],
    },
    cues: [{ k: 0.6, do: 'glint', on: 'A' }, { k: 0.35, do: 'dust', on: 'A' }, { k: 2, do: 'cut', on: 'B' }, { k: 2.1, do: 'cut', on: 'B' }, { k: 2, do: 'quake', on: 'B' }, { k: 2.6, do: 'dust', on: 'B' }],
  },
  // the Concussion (a super): a turn that comes in from the camera's side and the pommel to the head; the other sways, stunned, held, then driven back
  assommer: {
    beats: { gather: 0.55, dash: 0.3, stop: 0.14, follow: 0.85, slow: 0.66 },
    a: {
      keys: [{ k: 0, at: S() }, { k: 0.5, at: S(-0.3), ex: 'out' }, { k: 1, at: S(-0.3) }, { k: 1.5, at: C(-0.8), y: 1.1, z: 0.4, ex: 'lin' }, { k: 2, at: C(-0.05), ex: 'in' }, { k: 3, at: C() }, { k: 4, at: C() }],
      cels: [{ k: 0, f: 'skillOff.0' }, { k: 0.5, f: 'chargeHi.0' }, { k: 1, f: 'skillOff.1', trail: true }, { k: 1.4, f: 'skillOff.2', back: true, trail: true }, { k: 1.75, f: 'strike.1', trail: true }, { k: 2, f: 'strike.2' }, { k: 3, f: 'skillOff.3' }, { k: 3.7, f: 'ready.0' }],
    },
    b: {
      keys: [{ k: 0, at: T() }, { k: 2, at: T() }, { k: 2.1, at: T(0.12), ex: 'out' }, { k: 2.5, at: T(-0.1), ex: 'io' }, { k: 2.9, at: T(0.1), ex: 'io' }, { k: 3.3, at: T(0.35), y: 0.4, ex: 'lin' }, { k: 3.6, at: T(0.55), ex: 'in' }, { k: 4, at: T(SUPER_KNOCK), ex: 'out' }],
      cels: [{ k: 0, f: 'ready.0' }, { k: 1.3, f: 'block.0' }, { k: 2, f: 'hit.1' }, { k: 2.5, f: 'hit.0' }, { k: 2.9, f: 'hit.1' }, { k: 3.2, f: 'hit.0' }, { k: 3.7, f: 'recover.0' }, { k: 3.95, f: 'ready.0' }],
    },
    cues: [{ k: 0.5, do: 'glint', on: 'A' }, { k: 1, do: 'dust', on: 'A' }, { k: 2, do: 'cut', on: 'B' }, { k: 2, do: 'quake', on: 'B' }, { k: 2.6, do: 'glint', on: 'B' }, { k: 3.4, do: 'dust', on: 'B' }],
  },
};

/** when each beat of a cinematic starts on its clock (s) */
export interface Times { gather: number; dash: number; stop: number; follow: number; out: number }
/** where the cinematic's clock stands on the choreography's: 0 to 1 the gather, 1 to 2 the dash, 2 to 3 the blow held, 3 to 4 the follow-through */
export function kOf(t: number, at: Times): number {
  const part = (a: number, b: number): number => (b > a ? Math.max(0, Math.min(1, (t - a) / (b - a))) : t >= b ? 1 : 0);
  return t < at.dash ? part(at.gather, at.dash) : t < at.stop ? 1 + part(at.dash, at.stop) : t < at.follow ? 2 + part(at.stop, at.follow) : 3 + part(at.follow, at.out);
}
/** the moment of the cinematic's clock a `k` stands for (what plays once, at its time) */
export function tOf(k: number, at: Times): number {
  const span = [at.gather, at.dash, at.stop, at.follow, at.out], i = Math.max(0, Math.min(3, Math.floor(k)));
  return span[i] + (span[i + 1] - span[i]) * Math.max(0, Math.min(1, k - i));
}

/** the reduced motion's version of a super plays no choreography and has no black to hide the arena's hand-back, so each fighter is on guard (`ready.0`) a little before
 *  it (journal Passe VX32), as the choreographies end: the striker once its follow-through is over, the one struck once it has recovered (`last`, the time of the action's
 *  last blow on the cinematic's clock: a flurry's later blows are not cut short) */
export function calmGuard(t: number, at: Times, last: number): { striker: boolean; struck: boolean } {
  return { striker: t >= Math.max(at.follow + 0.3, last + 0.2), struck: t >= Math.max(at.out, last + 0.06) };
}

const eased = (w: number, e: Ease): number => (e === 'in' ? w * w : e === 'out' ? 1 - (1 - w) * (1 - w) : e === 'io' ? w * w * (3 - 2 * w) : w);

/** the marks of a stage, in metres toward the one struck */
export type Marks = Record<'S' | 'C' | 'T', number>;
export interface Body { u: number; y: number; z: number; f: string; back: boolean; trail: boolean }

/** one fighter at a moment of a choreography */
export function bodyAt(track: Move['a'], k: number, marks: Marks): Body {
  const keys = track.keys, u = (x: Key): number => marks[x.at[0]] + x.at[1];
  let i = 0;
  while (i < keys.length - 1 && keys[i + 1].k <= k) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)], w = b.k > a.k ? Math.max(0, Math.min(1, (k - a.k) / (b.k - a.k))) : 0;
  const ya = a.y ?? 0, yb = b.y ?? 0, x = eased(w, b.ex ?? 'io'), h = eased(w, b.ey ?? (yb > ya ? 'out' : yb < ya ? 'in' : 'lin'));
  let cel = track.cels[0];
  for (const c of track.cels) if (c.k <= k) cel = c;
  return { u: u(a) + (u(b) - u(a)) * x, y: ya + (yb - ya) * h, z: (a.z ?? 0) + ((b.z ?? 0) - (a.z ?? 0)) * x, f: cel.f, back: !!cel.back, trail: !!cel.trail };
}

/** the charge's own frames are Ren's alone: on a rival's sheet, the stance that starts its skill */
export const frameFor = (seat: 'ren' | 'marek', f: string): string => (seat !== 'ren' && f.startsWith('charge') ? 'skillOff.0' : f);

/** what a camera must hold: a fighter's half-width, its height above its feet, a little floor under them */
const HALF = 1.15, TALL = 3.4, FLOOR = 0.5;
export interface Frame { tx: number; ty: number; dist: number }

/** an ultra's framing round two bodies (x on the stage): both seen whole, never nearer than `base.dist`, its eye never under `base.ty` (CI-1's note: a global view,
 *  a slight zoom only) */
export function frameBoth(a: { x: number; y: number }, b: { x: number; y: number }, base: { dist: number; ty: number }, fov: number, aspect: number): Frame {
  const left = Math.min(a.x, b.x) - HALF, right = Math.max(a.x, b.x) + HALF, top = Math.max(a.y, b.y) + TALL;
  const ty = Math.max(base.ty, (top - FLOOR) / 2), half = Math.tan((fov / 2) * Math.PI / 180);
  return { tx: (left + right) / 2, ty, dist: Math.max(base.dist, (right - left) / 2 / (half * aspect), Math.max(top - ty, ty + FLOOR) / half) };
}

/** the framing at a moment of a choreography: `frameBoth` averaged over a fifth of a second either side, so the camera leans into a leap before it comes and never
 *  jerks. `dir` is the way the striker faces along the stage (+1 to the right) */
export function frameMove(t: number, at: Times, move: Move, marks: Marks, dir: number, base: { dist: number; ty: number }, fov: number, aspect: number): Frame {
  let tx = 0, ty = 0, dist = 0;
  for (let i = -4; i <= 4; i++) {
    const k = kOf(t + i * 0.045, at), a = bodyAt(move.a, k, marks), b = bodyAt(move.b, k, marks);
    const f = frameBoth({ x: dir * a.u, y: a.y }, { x: dir * b.u, y: b.y }, base, fov, aspect);
    tx += f.tx / 9; ty += f.ty / 9; dist += f.dist / 9;
  }
  return { tx, ty, dist };
}
