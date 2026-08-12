# CLAUDE.md — The Two Lighthouses (working title)

Agent instructions. Read this fully before touching any file. The authoritative
design doc is `design/master-design-v1.md`; this file is the compressed
constitution — where they conflict, ask the human (Landon).

## What this project is
A quality-based narrative game (storylet architecture, Fallen London / Cultist
Simulator lineage) set on a crescent island with two unnatural lighthouses.
Solo developer. AI renders prose at runtime from card body_seeds; the human
authors cards, state, and structure.

## Hard rules (never violate, never "improve")
1. **The Sleeper is never represented.** The eldritch power beneath the island
   is never seen, described, named in-world, or given a body — not in prose,
   dreams, paintings, or endings. It exists only as a force inferred from
   effects (fog, entrainment, scarring script, the shared dream, sound
   behaving wrongly). Any content that shows it is a bug, not a creative choice.
2. **Scarring never decreases.** Cards may make scars *appear* to vanish
   (perceptual only — the stat and the guard's tome are unchanged, and the tome
   is always right). The stat itself only rises.
3. **Gate choices, not cards.** Deck storylets must be drawable at any state;
   lock their best options behind prereqs instead. No dead draws.
4. **No day-banded pools.** Pacing = state-gated prereqs + draw weights +
   world-flags set by a thin scheduled spine (3–5 fixed beats per run, max).
   Never write "day 10–20 deck" logic.
5. **Every tier opens AND closes something.** Progression is trade
   (see tier tables, design doc §9.3). Pure-gain rewards are design bugs.
6. **dream_thread is never shown as a number.** It surfaces only as prose
   drift (state_prose blocks). Entrainment is likewise hidden.
7. **Ambiguity is preserved.** Comfort cards (coffee, good rest) never resolve
   whether they are kindness or sedation. The game never rules on whether the
   lullaby is mercy or prison.
8. **Names do lore work.** New names follow the method in §9.4: name things by
   what the in-world namers knew, not what's true. Currency = "peals".

## Core state (see design/master-design-v1.md §2 for full spec)
`beacon_standing, chorus_standing, scarring(0-5), heat(0-5), firefly_trust,
dream_thread(0-4, hidden), coin` + flags. Sanity is NOT a stat — it is the
hidden entrained↔awake axis; social "normalness" checks measure distance from
its center. Endings are regions on a 2-axis plane (entrained↔awake ×
bound↔pulling-away), composed with the pigment/painting epilogue engine (§8).

## Card schema
See `cards/SCHEMA.md`. All cards are YAML. Every card needs: id, title, pool
or deck, prereqs, weight, body_seed (2–4 evocative lines — prefer the human's
own phrasing from the draft where it exists), choices with effects. Arc cards
also need: track + stage (strict sequence).

## Daily loop (fixed skeleton)
wake(1 draw) → audit(SL-001 while employed) → shift(1 draw, duty pool) →
free window(2 actions; pick location → weighted draw from that deck) →
sleep(stone | natural | godsweed).

## Pacing bar (tune against, don't hardcode)
Run length 30–50 days. Tier 4 in one standing ~day 15. First forced
direction-to-fail choice ~day 25. Painting possible (3+ pigments) no earlier
than day 20.

## Voice
Body_seeds: concrete, sensory, no purple mysticism, no explaining. The horror
is procedural and quiet. When a seed exists in the human's draft, keep his
imagery (sound as physical force, the coin bowl, the mirror, the shells).

## Division of labor
Agents draft cards, fill decks, build the prototype, and run balance passes.
The human ratifies lore, names, endings, and any change to the Hard Rules.
When a task requires inventing lore beyond the design doc, propose in a
comment block — do not silently canonize.
