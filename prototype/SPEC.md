# Prototype Spec (single-file React artifact or small web app)

Goal: make the loop playable, not pretty. Text UI.

- State: full vector from CLAUDE.md incl. hidden entrainment + axis.
- Loop: wake draw -> audit -> duty draw -> 2 free actions (location pick ->
  weighted qualifying draw) -> sleep choice (stone/natural/godsweed if held).
- Cards: load from the YAML in /cards (hardcode ~15 to start: WK-003,
  WK-007, SL-001..010 subset, SH-004).
- Draws: filter by prereqs, apply weight_mods, weighted random.
- Prose: render body_seed + matching state_prose variant. (AI prose layer
  comes later; static text is fine for feel.)
- Menace: heat/scarring/entrainment tick rules; end run at any menace arc
  or day 50; print ending region from the 2-axis position + pigment list.
- Debug panel (toggle): show hidden stats. OFF by default — the point is
  feeling the hidden spine, not reading it.
