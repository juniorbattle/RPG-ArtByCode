# tools/auto-pa/ — the bench of the combat consolidé (journal Passes CC1 to CC9)

Kept as the **record of the bench**, not as a live tool.

- `bench.mjs` loads the game through Vite and swaps, by exact string replacement, parts of `src/combat/auto.ts` and `autoData.ts` for the rules of the action points (`pa-plugin.mjs`), then measures
  duels, the planner and the reference on whole games. The PA part of the plugin is **superseded**: since lot L1 (journal Passe CC10) the points are the game's own rules, and the strings the plugin
  swaps are no longer in the source, so the plugin fails by design against the current tree (a swap that finds nothing stops it).
- What is still useful, and to rebase on the game's own code at the lot that builds it: the reactions (lot L2), the critical hit and the riposte stance (lot L3), the bench's decisions in
  `briefs/combat-atb-pa.md`. `probe-pool.mjs` and `probe-rival.mjs` read the pool's and a rival's bouts from the bench's build.
- The game's own proofs of the points are `tests/combat-pa.test.mjs`; the laboratory is `tools/auto-lab.mjs` (`fit` for the race).
