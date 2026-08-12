# Agent Backlog — sized for one agent session each

## Done (first slice)

T1. WK-001..007 drafted to full schema.                     cards/wake/pool.yaml
T2. Harbor deck filled (SL-007, HB-001..003).               cards/harbor/deck.yaml
T3. Duty pool filled (DU-001..004).                         cards/duty/pool.yaml
T7. Prototype built per prototype/SPEC.md.                  prototype/
T8. SL-001..013 extracted from design §3 into deck files as full YAML,
    with the ad-hoc effect keys normalized (mechanics-v0 §10).
T10. Naming pass proposed.                     design/naming-proposals-v1.md

Per-decision notes + run transcript export + design/ai-briefing.md
    (a self-contained primer for handing a run to another model).
T14. Fail-branch flavor text (pass_flavor/fail_flavor) authored for all 47
     tested choices across every card, replacing a hardcoded generic phrase
     that was rendering on every failed test in the game. Found via a real
     playtest transcript. build.py now warns (non-fatal) if a new tested
     choice ships without fail_flavor.
T16. Fixed a Hard Rule 6 violation found via playtest: choice buttons
     rendered a pre-click hint showing the raw test expression
     ("you can try, but: dream_thread >= 2") - visible before the player
     even chose, on every tested choice on every card outside the
     recension. Removed outright; no replacement hint shipped.
T17. Generalized flavor text to ungated `effect:` choices (single `flavor:`
     field, vs. pass_flavor/fail_flavor's pair) for cases where the effect
     isn't obvious from the choice text - e.g. WK-003's fog walk yielding a
     white pigment with no warning. Not retrofitted everywhere; most
     untested choices are already self-explanatory from their own text.
T15. Outside-perspective content (HB-004, MK-002, SH-003) — sailor/outsider
     rumor texture, shipped as an UNRATIFIED lore proposal per CLAUDE.md
     division of labor. See design/naming-proposals-v1.md "New proposal:
     outside perspective." Needs Landon's read on the two proposed outside
     names for the island before any card states one outright.

Also delivered, not on the original list:
- design/mechanics-v0.md — the rulings layer (state ranges, ending regions,
  audit rules, sleep table, closed effect vocabulary, rate limiters).
- prototype/simulate.mjs — headless run harness measuring the pacing bar.
- Two new decks the loop needed: market and haven.

## Open

T4. Festival content: 3-4 festival-flagged deck cards + the world_flag
    reweight table. Note the engine already reweights on world_flags
    (TUNING.moodMods); a festival needs only cards and one mods entry.
T5. Skirmish beat: the night-of card + 2 aftermath cards (one per tower's
    framing of who was at fault).
T6. Night-self track: no stages exist yet. The `track`/`stage` fields are in
    SCHEMA.md and unimplemented in the engine — stage 1-2 plus engine support,
    then stage 5 for Landon signoff.
T9. Tier tables for chorus_standing, firefly_trust, heat (mirror §9.3 format;
    every tier opens AND closes). beacon_standing and scarring exist.
T11. Hand-play two runs per playtest/protocol.md — one stone-heavy, one
     natural — and tune the pacing bar against them. mechanics-v0 §8b has the
     machine numbers; three rows sit inside a factor of two of the bar and
     want a human read before any further tuning.
T12. Chorus content. `chorus_standing` is live state with no cards, by design
     (§4 keeps the Antiphon a rumour until slice 2).
T13. Menace arcs. heat 5 / scarring 5 / entrainment max currently end the run
     with an epilogue paragraph; §7 wants arcs.

Rules for all tasks: read CLAUDE.md first. Never violate Hard Rules.
Lore inventions ship as comment-block proposals, not canon.
Run `python3 prototype/build.py` after touching any card; it enforces the
mechanically checkable Hard Rules.
