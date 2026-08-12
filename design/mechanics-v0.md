# Mechanics v0 — the rulings layer

Status: **agent proposal, unratified.** This file exists to close the gaps
between `design/master-design-v1.md` (which specifies *what things mean*) and
runnable code (which needs *numbers and closed vocabularies*). Every ruling
below is a default chosen to be defensible and easy to change — not a claim
about what the game should ultimately be. Landon overrides freely; the
prototype reads its constants from one block (`prototype/engine.js`, `TUNING`)
so overriding is a one-line edit.

Where this file contradicts the design doc, the design doc wins and this file
is a bug. Where the design doc is silent, this file is the operative rule.

---

## 0. Vocabulary register

Landon's direction: Lovecraftian / old-world / Masquerade-adjacent register.
Interpreted as a rule, because "gothic" applied carelessly becomes exactly the
purple mysticism CLAUDE.md forbids:

> **The register lives in nouns, titles, and institutions — never in adjectives.**
> The Vigil holds a Recension; a keeper carries a boon; scars are an
> Annotation. But the prose describing them stays concrete and sensory. No
> "eldritch," no "unspeakable," no "cyclopean." The horror is procedural and
> quiet (CLAUDE.md, Voice).

Practical consequence: existing `body_seed`s keep Landon's phrasing verbatim.
The vocabulary shift is carried by what things are *called*, which is where
§9.4 says lore work belongs anyway. See `design/naming-proposals-v1.md`.

---

## 1. State vector (implemented)

Two qualities existed in `CLAUDE.md` and §7 but never got a definition in §2.
They are defined here. Two more are new and marked.

| Quality | Range | Start | Visible | Notes |
|---|---|---|---|---|
| `beacon_standing` | 0–10 | 1 | yes | rank only; employment is a flag |
| `chorus_standing` | 0–10 | 0 | yes | **inert in this slice** — see §9 |
| `scarring` | 0–5 | 0 | yes | never decreases (Hard Rule 2) |
| `registered_scarring` | 0–5 | 0 | yes | **NEW.** What the Register says. See §4 |
| `heat` | 0–5 | 0 | yes | 5 → Censure arc |
| `firefly_trust` | 0–5 | 0 | yes | |
| `dream_thread` | 0–4 | 0 | **no** | prose drift only (Hard Rule 6); staged, see §6 |
| `entrainment` | 0–30 | 6 | **no** | **DEFINED HERE.** 30 → Firefly ending |
| `coin` | int | 12 | yes | peals |
| `axis_lucid` | −12…+12 | 0 | **no** | accumulator, see §2 |
| `axis_tether` | −12…+12 | 0 | **no** | accumulator, see §2 |

Flags: `employed` (true), `has_stone` (true, 5 charges), `peter_bond`, `croy_met`, `water_voice`,
`gray_witness`, plus card-set flags. Items: `sleepstone` (charged), `godsweed`,
`cowl`, `inks`.

Pigments: `red, yellow, blue, gray, black, white`, each 0+.

**Starting position:** Day 1, Postulant of the Vigil, one sleepstone with five
nights in it, twelve peals, no marks. Entrainment starts at 6 of 30 rather than
0 — he has lived here his whole life, and nobody starts clean.

**Employment is a flag, not a rank threshold.** `beacon_standing` 0 is
Postulant (§9.3's tier 0–1), still inside the Vigil. This matters mechanically:
if being demoted to 0 removed the Recension and the duty pool, it would remove
every route back up *and* the game's only routine heat decay, making rank 0 an
absorbing state that ends every run in Censure. Losing the station is a thing a
card must do on purpose.

---

## 2. The two axes

`CLAUDE.md` says endings are regions on a plane (entrained↔awake ×
bound↔pulling-away) and that sanity is not a stat but the hidden axis. Both
axes are therefore **derived reads**, not raw stats — each combines an
accumulator (moved by `axis_nudge` / `tether_nudge` effects) with pressure from
the qualities that ought to drag it.

```
lucidity = clamp(axis_lucid + 3*dream_thread - (entrainment - 3), -12, +12)
tether   = clamp(axis_tether + floor((beacon_standing + chorus_standing)/2)
                             - 2*(has_stone) - 2*(gray_witness), -12, +12)
```

Negative lucidity = entrained. Positive = awake. Negative tether = pulling
away. Positive = bound.

**Normalcy checks** measure distance from the *center* of the lucidity axis,
exactly as CLAUDE.md specifies — being conspicuously awake is as socially
expensive as being conspicuously entrained:

```
normalcy_strain = floor(abs(lucidity) / 3)     # 0-4
```

Cards that test social passing subtract `normalcy_strain` from the acting
quality. This is the mechanical form of the Masquerade: the island does not
punish you for knowing, it punishes you for *showing*.

---

## 3. Resolution: deterministic, not dice

**Ruling: all `test:` clauses are deterministic threshold checks.** No dice
anywhere in the game.

Reason: `playtest/protocol.md` requires the game be hand-playable before code,
and blind card draw already supplies all the variance the loop needs. Dice on
top of a weighted draw make paper runs unreproducible and make the pacing bar
untunable. `crit-fail` (SL-004, SL-007) is dropped; where the source used it,
the effect is folded into the fail branch or attached to a state condition.

A test is an expression over state: `firefly_trust >= 2`, `water_voice`,
`scarring - registered_scarring <= 1`. Pass/fail selects the branch. If a
choice has no `test`, it always succeeds and uses `effect`.

---

## 4. The Recension (morning audit) and the Register

The audit is the load-bearing daily ritual and §3's SL-001 tests
`scarring <= registered_scarring` against a quality that was never defined.
Defined here.

`registered_scarring` is what the Register of Marks records. It moves **only**
when the keeper declares — never automatically, never downward.

Each morning while `employed`, SL-001 fires before anything else:

- **`scarring == registered_scarring`** → clean pass. `heat -1`. This is the
  decay channel §2 promises ("decays 1 per audit passed").
- **`scarring > registered_scarring`** → the discrepancy is on your body and
  you choose:
  - **Declare the new marks.** `registered_scarring = scarring`,
    `beacon_standing -1`, `heat -1`. Honest, and it costs rank forever.
  - **Conceal.** Passes if `scarring - registered_scarring <= concealment`,
    where `concealment = max(0, 1 + (beacon_standing >= 4) + (item:cowl)
    - normalcy_strain - marks_noted)`. Pass: `heat -1`. Fail: `heat +1`, and
    the discrepancy is now *noted* — `flag: marks_noted`, which permanently
    costs 1 concealment. Failure is +1 rather than +2 so that an over-marked
    keeper has about a week to buy a cowl, earn the rank, or attest, instead
    of reaching Censure in three mornings with no play in between.
  - **Distract** (needs `firefly_trust >= 2`): pass `heat +0` and you owe the
    Recensor a boon; fail `heat +1`.
  - **Carrying the stone** (`has_stone`): a fourth option, `heat +3` on fail.

Consequence worth stating plainly: concealment capacity is 1 by default, so the
*second* unregistered mark is where the run starts to hurt. That is the
intended shape — §4 of the design doc calls concealment the scarce resource.

---

## 5. Coin (peals)

Prose amounts in §3 resolve to integers:

| Word | peals |
|---|---|
| `small` | 3 |
| `stake` | 6 |
| `moderate` | 10 |
| `heavy` | 25 |
| `all_in_hand` | current balance |

Income: duty shift pays 4/day while employed. Losing employment removes it.
Start: 12. A stone sells for 25 (`heavy`); the room nearest the light costs 3
(and everything in your hand, if you listen to the bowl).

---

## 6. Sleep resolution — the daily heartbeat

Every day closes on one of three choices. This is where `dream_thread` and
`entrainment` actually move, and the three options must genuinely diverge
(`playtest/protocol.md` demands a stone run and a natural run that both work).

| | requires | dream_thread | entrainment | dream draw |
|---|---|---|---|---|
| **Stone** | `sleepstone` w/ charge | `max(dt, 1)` — once only | −3 | suppressed |
| **Natural** | — | unchanged | `+max(0, 2 − dream_thread)` | yes, if eligible |
| **Godsweed** | `godsweed` (consumed) | +1 on the 3rd use and each 3rd after | −2 | suppressed |

Natural sleep costs entrainment **in proportion to how asleep you already are**
(§7 lists "low dream_thread" as a source). At stage 0 it is +2 a night; at
stage 2 it is free. The run's danger therefore migrates from entrainment to
heat as the keeper wakes up, which is the midgame's whole shape and costs no
extra systems.

The sleepstone holds **5 charges**. Below 3 it prompts Landon's own line — *two
more nights if I'm lucky*. When it empties, natural sleep is the only free
option and entrainment starts climbing; that is the run's midgame pressure and
it arrives around day 6–10 without a single day-banded prereq (Hard Rule 4
respected).

Godsweed deliberately does not explain itself. Its counter is hidden, it is
neither stone nor natural, and the prose never rules on what it did — Hard
Rule 7.

**Dream cards** draw only on natural sleep, only when `dream_thread >= 1`,
weight-filtered like any pool. They are not a free-window deck.

### dream_thread is staged, not accumulated

§2 gives each level a specific narrative meaning, so it is an arc track, not a
counter. Two rules enforce that: a rise is always exactly +1 no matter what a
card offers, and no rise may happen within `threadSettleDays` (12) of the last
one. Stage 1 is the stone (§2), and taking the stone starts the clock like any
other rise. Waking up is a drift you cannot buy.

---

## 7. Menace arcs → run end (v0 stubs)

Full arcs are unwritten (`tasks/backlog.md`). For the thin slice each menace
threshold ends the run and routes into the painting engine:

| Trigger | Outcome | Axis handling |
|---|---|---|
| `heat >= 5` | **Censure** — taken from the gate, tried against the tomes | tether forced to +8 (the Vigil keeps you) |
| `scarring >= 5` | **Exposure** — unmistakable at distance | as-is |
| `entrainment >= 12` | **Firefly** — overrides everything | — |
| `day > 50` | natural end | as-is |
| `end_run` effect | hinge ending (SL-013) | branch sets family |

---

## 8. Ending regions

**Ruling on the contradiction:** `ending_branch` (set by hinge cards like
SL-013) selects the *family*; the axes select it when no flag is set; and the
axes always select the *shade* — which pigments make it into the composition
and how the picture is framed. Flag beats axis, axis fills the silence.

Evaluated in order:

1. `entrainment >= 12` or `lucidity <= -8` → **Firefly.** The canvas stays blank.
2. `ending_branch` set → that family.
3. `lucidity >= 4` and `tether <= -4` and `entrainment <= 5` → **Escape.**
4. `lucidity >= 4` → **Warden.**
5. `tether >= 4` → **Keeper.**
6. `dream_thread >= 3` → **Waker.**
7. otherwise → **Keeper.**

Escape checks entrainment separately because §7 says leaving requires beating
your own entrainment; fail that gate and an escape-shaped run resolves as
Warden, which is the right consolation — you stayed, and you know why.

**The painting** composes as: one base paragraph per family + one clause per
pigment held + one clause for `scarring >= 3` (the marks find their way in).
Never rendered as an image; prose only (§8). The Sleeper appears in no
painting — at most a direction the composition leans (Hard Rule 1).

---

## 8b. Rate limiters (the pacing bar, in one place)

§9.5 says that when a run beats the pacing bar you tighten the rate limiters,
not card availability. These are the limiters, all in `TUNING`:

| Constant | Value | What it says about the world |
|---|---|---|
| `standingGainPerDay` | 1 | there is one day per day |
| `standingNeedsCleanRecension` | true | rank is unblemished attendance; the day scarring outruns the tome, promotion quietly stops |
| `threadSettleDays` | 12 | waking up is a drift, not a purchase |
| `pigmentGainPerDay` / `pigmentSettleDays` | 1 / 2 | colour is gathered over weeks |
| `naturalSleepCost` | `2 − dream_thread` | sleep sedates the sleeping |

**Measured against the bar** (600 runs per policy, `node prototype/simulate.mjs`,
"careful" policy — a nervous keeper who avoids a stat only once it is already
near its threshold):

| Bar | Target | Measured | |
|---|---|---|---|
| run length | 30–50 days | 25 median | short |
| tier 4 in one standing | ~day 15 | day 8, reached by 33% | early |
| painting possible (3 pigments + inks) | no earlier than day 20 | day 16, reached by 54% | early |
| first menace pressure (heat 3) | — | day 10 | |

All three sit inside a factor of two of the bar and none of them is off by an
order of magnitude, which is as far as a machine can honestly take this. The
simulator picks uniformly at random among a card's choices once its safety
filter passes, so it takes deliberately reckless options ("trim it badly on
purpose") about as often as cautious ones; hand-play will run longer and slower
on all three rows. `playtest/protocol.md` is the next step, not more sweeping —
and §9.5 is explicit that the numbers get tuned against a hand-played run.

---

## 9. Scope notes for this slice

- **`chorus_standing` is inert.** §4 keeps the Chorus a rumour across the water
  until slice 2. The quality exists, feeds `tether`, and has no cards. This is
  deliberate, not an omission.
- **`seen_by`** is a new choice-level field implementing §2's crossover rule
  ("any storylet where one faction SEES you aid the other drops the observer's
  standing by 2"). It had no expressible form in the schema. Now:
  `seen_by: beacon` on a choice means the Vigil witnessed it.
- **Pigment sources** are spread across five decks so 3+ pigments by ~day 20 is
  reachable but not automatic. Yellow requires the haven craft card (HV-003) —
  it is *made, not found*, per §8.
- **`day` as a prereq** is permitted **only** on spine cards and `once_per_run`
  wake beats, never on a deck. Hard Rule 4 forbids day-banded *pools*; it does
  not forbid the thin scheduled spine it explicitly endorses. WK-007 keeps its
  `day >= 10`.

---

## 10. Effect vocabulary (closed)

Anything not on this list is not an effect. The ~40 ad-hoc keys in §3 normalize
as shown in the table below it.

```
beacon_standing chorus_standing scarring registered_scarring
heat firefly_trust dream_thread entrainment coin      : int delta
axis_nudge   : awake | entrained | center   (magnitude n)
tether_nudge : bound | away                 (magnitude n)
pigment      : red|yellow|blue|gray|black|white
item         : <name>        item_remove : <name>
flag         : <name>        flag_clear  : <name>
unlock       : <card_id>     world_flag  : <name>
seen_by      : beacon | chorus
end_run      : keeper|warden|escape|waker|firefly
```

Normalizations applied when porting §3 into `cards/`:

| Source | Becomes |
|---|---|
| `heal: full` | dropped (flavor; the stone's relief is in the prose) |
| `ascend: true` | `flag: reached_disc` |
| `mob_heat_scene`, `entrainment_scene` | `entrainment: +2` |
| `forced_entrainment` | `entrainment: +3` |
| `dream_thread_stall` | `flag: stone_refused` |
| `dream_thread_protected` | `flag: stone_on_person` |
| `dream_thread_locked` | `end_run: keeper` |
| `dream_thread_dissonance`, `mood`, `scarring_check` | dropped (prose cues) |
| `read_own_record` | `flag: read_own_record`, `registered_scarring` revealed |
| `thread: +1` | `dream_thread: +1` |
| `map_flag`, `flag_note`, `innkeeper_thread` | `flag: <name>` |
| `unlock_tomorrow` | `unlock` (next-day gating is a prereq's job) |
| `standing_none` | dropped (no-op was the point) |
| `pigment_red_or_gray` | `pigment: red` before noon, `gray` after |
| `coin: +stake` etc. | integers per §5 |
| `scarring: +1 on crit-fail only` | dropped with the dice (§3) |
| `heat_risk: severe if seen` | `heat: +3` on the fail branch |
| `peter_bond_strain` | `flag_clear: peter_bond` |
| `elrich_disappointed` | `flag: elrich_disappointed` |
| `room: true` | `flag: took_the_room` |
| `has_stone_craving` | `flag: craving` (raises stone-card weight) |
