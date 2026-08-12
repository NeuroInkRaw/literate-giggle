# Card Schema

All cards are YAML list entries in their pool/deck file. One file per pool.

```yaml
- id: XX-000            # WK=wake, DU=duty, SH=shore, MK=markets,
                        # HB=harbor, TW=tower, AR=arc, SP=spine
  title: Short Name
  pool: wake            # OR deck: shore|markets|harbor|tower
  type: texture | dread | relief | complication | arc | spine
  prereqs: { }          # quality tests; empty = always drawable
  weight: 10            # base draw weight
  weight_mods:          # optional; state-driven reweighting
    - { if: "heat >= 3", mult: 2.0 }
  repeatable: true|false
  once_per_run: true    # optional
  track: night_self     # arc cards only
  stage: 2              # arc cards only — strict sequence, one stage
                        # in pool at a time
  body_seed: >
    2–4 evocative lines. The AI prose layer renders from this + state.
  state_prose:          # optional per-state render variants
    dream_thread_2: "..."
  choices:
    - text: What the player reads
      test: quality >= n          # optional gate or skill-test
      pass: { effects }
      pass_flavor: >              # optional, tested choices only. One line
        of in-scene continuation prose, rendered like body_seed. This is
        what the player sees when a test passes — write it so it never
        needs a bare "success" to feel complete.
      fail: { effects }
      fail_flavor: >              # same, for the fail branch. This is what
        stands in for a flat pass/fail verdict — required in practice for
        any choice whose failure isn't already obvious from the effects,
        since the engine's only fallback is silence.
      effect: { effects }         # ungated form
      flavor: >                   # optional, ungated choices only. One line,
        used when `effect` does something the choice text doesn't already
        make obvious (a pigment, an item, a flag) — not needed when the
        text already explains itself.
      note: designer intent, never rendered
```

`pass_flavor` / `fail_flavor` are for a `test:` choice, one per branch.
`flavor` is for an ungated `effect:` choice, singular — there's only one
branch to explain. Never author both forms on the same choice.

Every tested choice needs `fail_flavor` in practice (`build.py` warns if it's
missing); an ungated choice only needs `flavor` when the effect is a surprise
— most `effect:` choices are already self-explanatory from their own text and
don't need one.

**Never write a choice-level hint that shows the test expression itself** (a
past bug rendered `dream_thread >= 2` under the button before the player had
even chosen — a Hard Rule 6 violation for the hidden stats, and code-voiced
for every other one). A preview, if ever wanted, must be authored in-world
text per choice, never the literal test.

## Effect vocabulary
`beacon_standing, chorus_standing, scarring, heat, firefly_trust,
dream_thread, coin, entrainment(hidden), axis_nudge(center|awake|entrained),
pigment_<color>, item:<name>, flag:<name>, unlock:<card_id>,
world_flag:<name>` — propose new verbs in a comment, don't invent silently.

## Rules that live at the schema level
- Deck cards: gate choices, not the card (no dead draws).
- Wake pool target mix: ~60% texture/relief, ~40% state-gated.
- Whole-pool target mix: ~70% cheap repeatable, 20% arc, 10% hinge.
- Arc cards advance by state check, never by day count.
- `weight_mods` is where "the deck breathes" — entrainment clusters calm
  cards, heat clusters guard cards. Prefer mods over new cards.
