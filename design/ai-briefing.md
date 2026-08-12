# AI briefing — The Two Lighthouses

**Paste this whole file into a fresh AI conversation before asking it anything
about this game.** It is deliberately self-contained: every rule, number and
name the model needs is below, so it does not have to read the repo. If you
also have a run transcript (the prototype's *copy transcript* button), paste
that after this file.

Written for a model that has never seen the project, and for a human who wants
to understand the code without being a programmer.

---

## 0. What this file is for

Four jobs, in rough order of how often you'll want them:

1. **Weighting rules** — "runs are ending too fast, what should I change?"
   Everything tunable is in §6, with the direction each dial moves.
2. **Reading past games** — hand it a transcript and ask what the run says.
   §7 explains how to read one.
3. **New mechanics** — propose one that fits. §2 is the constitution any
   proposal has to survive; §5 is the format a new card must be written in.
4. **Understanding the code** — §8 is the codebase in plain English.

A note on authority: **Landon owns lore, names, endings and the Hard Rules.**
A model reading this should propose, not decide. Anything invented beyond what
is written here ships as a clearly-marked proposal.

---

## 1. The game in one page

A quality-based narrative game — storylets, in the Fallen London / Cultist
Simulator line. No map, no combat. Each day you draw cards from pools, pick one
option per card, and your choices move a set of numbers ("qualities") that
decide which cards you can draw next and how the story ends.

Setting: a crescent island with two unnatural lighthouses. You play Draynar, a
keeper of the light tower.

**The four factions, surface reading then true reading:**

| | They appear to be | They actually are |
|---|---|---|
| **The Beacon** / the Vigil (light tower) | An audited, uniformed order maintaining a great lamp. Your employer. | One organ of the island. The lamp is a lure for the *eyes*. |
| **The Chorus** / the Antiphon (siren tower) | Rival order across the water. Their tower sings. Rumoured heretics. | The other organ. A lure for the *ears*. |
| **The Fireflies** | A trapped merchant class orbiting both towers. Pitiable. | The island's yield — and not victims of a harvest. |
| **The Gray Wizards** | A story told to keep children out of the woods. | Real, external, and the only actors on the board not entrained. |

**The reveal** (late, gated by the hidden `dream_thread` quality): the towers
are not rivals. They are two halves of a lullaby. Something sleeps beneath the
island and is kept asleep by the pooled attention of everyone the towers draw
in. The keepers don't know. The fireflies aren't being harvested — they are
conscripted sedatives, and the keepers' contempt for them is exactly backwards.

**The moral inversion this buys:** the player's investigation *is* the threat.
Every point of `dream_thread` is one mind withdrawing from the sedation pool.
Learning the truth and endangering the island are the same action. There is no
clean "expose the system" ending, because the system is load-bearing.

**The counterweight** is painting. In a world where attention is the harvested
resource, painting is attention reclaimed — given freely to something of your
own making. It is the one act the island doesn't own, which is why inks and
canvas are contraband even though no enforcer could tell you why. The ending
*is* the painting.

---

## 2. The Hard Rules

Constitutional. A proposal that breaks one of these is wrong, however good it
sounds. Quoted from the project's `CLAUDE.md`:

1. **The Sleeper is never represented.** Never seen, described, named in-world,
   or given a body — not in prose, dreams, paintings, or endings. It exists
   only as a force inferred from effects (fog, entrainment, scarring script,
   the shared dream, sound behaving wrongly). Any content that shows it is a
   bug, not a creative choice.
2. **Scarring never decreases.** Cards may make scars *appear* to vanish
   (perceptual only — the stat and the guard's tome are unchanged, and the tome
   is always right). The stat itself only rises.
3. **Gate choices, not cards.** Deck storylets must be drawable at any state;
   lock their best options behind prerequisites instead. No dead draws.
   *(Exception in practice: cards marked `type: arc` or `once_per_run` may be
   gated at the card level, or they would repeat forever.)*
4. **No day-banded pools.** Pacing comes from state-gated prerequisites, draw
   weights, and world-flags set by a thin scheduled spine (3–5 fixed beats per
   run, maximum). Never write "day 10–20 deck" logic.
5. **Every tier opens AND closes something.** Progression is trade. Pure-gain
   rewards are design bugs.
6. **`dream_thread` is never shown as a number.** It surfaces only as prose
   drift. Entrainment is likewise hidden. *(A delta counts as a number: the
   prototype records `entrainment +1` into the transcript but never displays
   it during play.)*
7. **Ambiguity is preserved.** Comfort cards (coffee, good rest) never resolve
   whether they are kindness or sedation. The game never rules on whether the
   lullaby is mercy or prison.
8. **Names do lore work.** Name things by what the in-world namers knew, not by
   what is true. Currency = "peals".

**Voice:** concrete, sensory, no purple mysticism, no explaining. The horror is
procedural and quiet. The old-world/gothic register lives in *nouns and
institutions* — the Vigil, a Recension, a boon, the Annotation — and never in
adjectives. No "eldritch", no "unspeakable", no "cyclopean".

---

## 3. Vocabulary

Everything below marked (proposed) is unratified and can be renamed freely.

| Term | Means |
|---|---|
| **peals** | The currency. The coins ring when handled; sailors named the sound. *Ratified.* |
| **The Croon** (proposed) | The island. Old sailors' word for the crescent — they mean the shape. They are also right about the song. |
| **the Vigil** (proposed) | The Beacon's formal name for itself. They believe they are watching. |
| **the Antiphon** (proposed) | The Chorus's formal name. An antiphon is a chant sung *in answer* — they named themselves for their opposition to the Vigil and accidentally named what they are. |
| **the Recension** (proposed) | The morning audit. A recension is a revision of a text against its sources. The Vigil means the record. The island means the body. |
| **the Recensor** | The guard at the podium with the leather tome. |
| **the Register of Marks** | The tome. Bookmarked by keeper. |
| **to attest** | To declare new scars voluntarily. Costs rank, permanently. |
| **a boon** | An unwritten debt between keepers. A second currency that isn't peals. |
| **Censure** | What happens at `heat 5`. A proceeding, not an arrest. |
| **the Annotation** (proposed) | Mana scarring, as the fireflies name it. They can see it is writing; they assume it is written *on* keepers as a blessing. |
| **the Written** | A visibly scarred keeper, in firefly speech. Said with deference, which makes it worse. |
| **the Swaddle** (proposed) | The fog. Fireflies' word — they mean it feels safe. It is also what you wrap a sleeper in. |
| **the Long Room** (proposed) | The fireflies' name for the shared dream. Keepers have no word for it, having never noticed it is shared. |
| **the Hush** | Curfew. Rung, not announced. |
| **haven** | A keeper's own room — the only square footage the Vigil doesn't audit. |
| **godsweed** | A contraband weed. A third kind of sleep. Nobody explains what it does. |
| **Ranks** | Postulant (0–1) → Keeper (2–3) → Keeper Attested (4–5) → Elder of the Vigil (6–7) → the Sconce (8+). |

Named characters: **Peter** (fellow keeper, oldest friend, the run's one
reliable safety valve), **Elrich** (senior teacher, likely one of the few who
know), **Lazar** (a man whose dreams have started being his own), **Croy** (an
outsider with silver hands who reads the tower correctly), **Ludvar** (local
fighting champion).

---

## 4. State — the numbers the game runs on

Start of a run: day 1, Postulant, one sleepstone with five nights in it, twelve
peals, no marks.

| Quality | Range | Start | Player sees it? | What it does |
|---|---|---|---|---|
| `beacon_standing` | 0–10 | 1 | yes | Rank in the Vigil. Opens tower floors; higher rank means *stricter* audits. |
| `chorus_standing` | 0–10 | 0 | yes | Rank in the siren tower. **Currently inert** — no Chorus cards exist yet, by design. |
| `scarring` | 0–5 | 0 | yes | Visible mana scarring. 0 hidden → 1 knuckles → 2 forearms → 3 midsection → 4 face/brow → 5 unmistakable at distance. **Never decreases.** |
| `registered_scarring` | 0–5 | 0 | yes | What the Register says you have. Moves only when you attest. The gap between this and `scarring` is the game's core tension. |
| `heat` | 0–5 | 0 | yes | Institutional suspicion. 5 → Censure, run over. Falls by 1 for each Recension you pass cleanly — that is the *only* routine way down. |
| `firefly_trust` | 0–5 | 0 | yes | Standing with the trapped class. They see keepers as priests; trust is earned by treating them as people. |
| `dream_thread` | 0–4 | 0 | **no** | The hidden spine. 0 asleep like everyone · 1 used the stone · 2 noticed others dreaming wrong · 3 dreamed while warded · 4 knows what sleeps. Also the island's doomsday clock. |
| `entrainment` | 0–30 | 6 | **no** | How far into the sedation pool you are. 30 → the Firefly ending. Nobody starts at 0; he has lived here his whole life. |
| `coin` | — | 12 | yes | Peals. Duty pays 4/day. Room 3, cowl 10, inks 25, a stone sells for 25. |

**Flags** (on/off): `employed`, `has_stone`, `peter_bond`, `croy_met`,
`water_voice`, `gray_witness`, `marks_noted`, plus many set by individual cards.
**Items**: `sleepstone` (5 charges), `godsweed`, `cowl`, `inks`.
**Pigments**: red, yellow, blue, gray, black, white — collected, not bought.

### The two hidden axes

Endings are regions on a plane, not a list. Both axes are *computed*, not
stored — each combines an accumulator that cards nudge with pressure from the
qualities that ought to drag it:

```
lucidity = axis_lucid + 3*dream_thread - (entrainment - 3)      [-12 .. +12]
           negative = entrained,  positive = awake

tether   = axis_tether + (beacon_standing + chorus_standing)/2
                       - 2*(carrying the stone) - 2*(saw a gray)  [-12 .. +12]
           negative = pulling away,  positive = bound to the island
```

**Sanity is not a stat.** It is distance from the *centre* of the lucidity
axis: `normalcy_strain = |lucidity| / 3`. Being conspicuously awake costs you
socially exactly as much as being conspicuously entrained. This is the game's
Masquerade — the island doesn't punish you for knowing, it punishes you for
showing.

### Endings

Evaluated top to bottom; the first match wins. A hinge card can set the family
outright, and then the axes only decide the *shade* — which pigments make it
into the final painting and how it is framed.

1. `entrainment >= 30` or `lucidity <= -8` → **Firefly.** The canvas stays blank.
2. A hinge card set the family → that one.
3. `lucidity >= 4` and `tether <= -4` and `entrainment <= 5` → **Escape.**
4. `lucidity >= 4` → **Warden.**
5. `tether >= 4` → **Keeper.**
6. `dream_thread >= 3` → **Waker.**
7. otherwise → **Keeper.**

Escape checks entrainment separately because leaving requires beating your own
entrainment; fail that and an escape-shaped run resolves as Warden, which is
the right consolation — you stayed, and you know why.

The epilogue is prose only, never an image, and composes as: one paragraph for
the family, one clause per pigment held, one clause if `scarring >= 3` (the
marks find their way into the composition without his deciding it).

---

## 5. The daily loop, and how a card is written

Every day, in order:

1. **Spine beat**, if one is due (three exist in the whole run)
2. **Wake** — one card drawn from the wake pool
3. **The Recension** — the morning audit, every day you are employed
4. **Duty shift** — 4 peals, plus one card from the duty pool
5. **Free window** — two actions. Each: pick a location, draw one card from
   that location's deck. Locations: shore, market, harbour, tower, haven.
6. **Sleep** — the stone, natural sleep, or godsweed. This closes every day and
   is the recurring heartbeat decision.

### Sleep

| | needs | dream_thread | entrainment | dream card? |
|---|---|---|---|---|
| **Stone** | a charge | sets it to at least 1 | −3 | no |
| **Natural** | — | — | **+ (2 − dream_thread)** | yes, if thread ≥ 1 |
| **Godsweed** | godsweed | +1 every 3rd use | −2 | no |

Natural sleep sedates you in proportion to how asleep you already are: +2 a
night at stage 0, free at stage 2. So the run's danger *migrates* from
entrainment to heat as the keeper wakes up. That migration is the midgame, and
it costs no extra systems.

### Card format

Cards are YAML. This is a real one, annotated:

```yaml
- id: SH-004                  # XX-000. WK wake, DU duty, SH shore, MK market,
  title: Godsweed             # HB harbor, TW tower, HV haven, SL story, SP spine
  deck: shore                 # `deck:` for a location, `pool:` for wake/duty/dream/spine
  type: complication          # texture | dread | relief | complication | arc | spine
  prereqs: {}                 # empty = always drawable. Hard Rule 3.
  weight: 9                   # base draw weight; 10 is ordinary
  repeatable: true
  weight_mods:                # optional: state-driven reweighting
    - { if: "heat >= 3", mult: 2.0 }
  body_seed: >
    One of the silent fishermen has laid his catch on the sand to
    sort: sea bass, gray urchins — and a coil of godsweed, dark and
    slick, set apart from the rest like it might complain.
  state_prose:                # optional alternate seeds by state
    scarring_2: >             # key `<quality>_<n>` fires when quality >= n
      ...the version where his sleeves are already down...
  choices:
    - text: Buy it. (3 peals)
      test: coin >= 3         # deterministic. No dice anywhere in this game.
      pass: { coin: -3, item: godsweed }
      pass_flavor: He weighs it against nothing in particular and hands it over without meeting your eye.
      fail: {}
      fail_flavor: Three peals is three more than you have today. He wraps it back with the rest of the catch.
      # pass_flavor / fail_flavor: continuation prose for a TESTED choice
      # only — see §5a below. In practice, required on the fail branch.
    - text: Just watch the sorting. The colours of the catch at dawn.
      effect: { pigment: slot_red_gray, axis_nudge: center }   # ungated form
      note: designer intent, never shown to the player
```

`body_seed` is 2–4 evocative lines. An AI prose layer will eventually render
from the seed plus current state; for now the seed is displayed as-is. **Where
a seed exists in Landon's own drafts, his phrasing is kept verbatim.**

### 5a. `pass_flavor` / `fail_flavor` — required on every tested choice

A `test:` choice branches, and the branch needs its own line of continuation
prose — otherwise the only thing the player sees on a failed test is the
mechanical notes (or nothing at all). Write one short in-scene sentence per
branch, same voice as `body_seed`. The build script (`prototype/build.py`)
warns — doesn't block, but flags — on any tested choice missing `fail_flavor`,
because a silent gap here is how a whole game's worth of failed rolls ends up
reading as a system message instead of a story. This was a real bug in the
first slice: every failed test rendered the literal string "it did not go
your way," on every card, unconditionally. Fixed by giving `resolveChoice`
somewhere to look for authored text before it has to fall back to nothing.

An ungated `effect:` choice (no `test:`) can carry a single `flavor:` line
instead, for the cases where the choice text doesn't already explain what
the effect did — a pigment or item gained without warning, say. Most
untested choices don't need one; only add it where the outcome is a
surprise.

**A second, related bug also caught by playtest:** the choice buttons
themselves used to render a pre-click hint showing the raw test expression —
`"you can try, but: dream_thread >= 2"` under the button, before the player
had chosen anything. That's a Hard Rule 6 violation for the hidden stats
(the player saw the literal name `dream_thread`) and code-voiced for every
other one. It's been removed outright. If a preview is ever wanted, it has
to be authored in-world text per choice — never the test expression.

### The complete effect vocabulary

Nothing outside this list is a valid effect. The build script rejects unknown
verbs.

```
beacon_standing  chorus_standing  scarring  registered_scarring
heat  firefly_trust  dream_thread  entrainment  coin      : integer change

axis_nudge   : awake | entrained | center     (write "awake:2" for magnitude 2)
tether_nudge : bound | away                   ("away:2")
pigment      : red|yellow|blue|gray|black|white  (or slot_red_gray)
item         : <name>          item_remove : <name>
flag         : <name>          flag_clear  : <name>
unlock       : <card_id>       world_flag  : <name>
seen_by      : beacon | chorus     -- that faction saw you help the other; -2
end_run      : keeper|warden|escape|waker|firefly
register_sync: true                -- the Register is amended to match the body
coin_all     : true                -- takes everything in hand
```

Things worth knowing when writing cards:
- `unlock:` makes a card **three times likelier**, never required. It cannot
  create a dead end.
- A card drawn in the last 2 days has its weight cut to a quarter, so the same
  card doesn't come up twice running.
- `test:` is a plain expression over state: `firefly_trust >= 2`,
  `water_voice`, `dream_thread >= 3 and gray_witness`,
  `unregistered <= concealment`. Pass and fail take different effects.

---

## 6. The dials — everything you can tune

All of these live in one block called `TUNING` at the top of
`prototype/engine.js`. Changing one is a one-line edit. This is the table to
reach for when a run feels wrong.

| Dial | Now | Raising it means | Lower it if… |
|---|---|---|---|
| `runLengthCap` | 50 | runs can go longer | — |
| `dutyPay` | 4 | peals accumulate faster; contraband arrives sooner | painting becomes possible too early |
| `stoneCharges` | 5 | the stone lasts longer; the midgame crunch comes later | you want pressure sooner |
| `threadSettleDays` | 12 | waking up is slower; the endgame card arrives later | runs feel like they stall |
| `standingGainPerDay` | 1 | rank climbs faster | tier 4 arrives too early |
| `standingNeedsCleanRecension` | true | rank stops climbing once your marks outrun the tome | it feels punishing |
| `standingSettleDays` | 0 | days between promotions | — |
| `pigmentGainPerDay` / `pigmentSettleDays` | 1 / 2 | colour is gathered faster | the painting is possible too early |
| `naturalSleepCost` | `2 − thread` | ordinary sleep sedates harder | natural-sleep runs die too fast |
| `stoneRelief` / `godsweedRelief` | −3 / −2 | those sleeps clear more entrainment | — |
| `menace.heat` | 5 | Censure takes longer | — |
| `menace.scarring` | 5 | exposure takes longer | — |
| `menace.entrainment` | 30 | the Firefly ending takes longer | — |
| `recentSuppression` / `recentWindow` | 0.25 / 2 | repeats are rarer | the deck feels forgetful |
| `moodMods` | see below | — | — |
| `unlockWeightBonus` | 3.0 | unlocked cards surface harder | — |

`moodMods` is where the deck breathes: when `entrainment >= 8` calm cards get
1.6× weight, when `heat >= 3` dread and complication cards get 1.8×, and so on.
Prefer adding a mood mod over adding a card.

**Where the pacing currently sits.** Target, from the design doc: runs of 30–50
days, tier 4 in one standing around day 15, the painting possible no earlier
than day 20. Measured over 600 simulated runs of cautious play: runs end at 25
days, tier 4 at day 8, painting possible at day 16. All three are early, none
by more than a factor of two. The simulator picks fairly randomly among each
card's options, so it takes deliberately reckless choices about as often as
careful ones; a human plays slower. **The next step is hand-played runs, not
more machine tuning** — that is what a transcript is for.

---

## 7. How to read a run transcript

The prototype's *copy transcript* button produces a Markdown document with
four parts:

1. **A header** — how the run ended, on what day, with what marks and pigments.
2. **"What I wrote down while playing"** — the player's own notes, collected.
   *Read this first.* It is the only part containing information the numbers
   don't have.
3. **The run, decision by decision** — every card, every choice taken, whether
   a test passed, what changed. Hidden-stat changes appear in italics marked
   `(hidden: …)`; the player did not see those during play.
4. **The designer's ledger** — a table of all stats including the hidden ones,
   one row per day plus one per night.
5. **Cards this run never showed me** — often the most useful section. A card
   that never appears is either weighted too low or gated behind something
   unreachable.

Good questions to ask about a transcript:
- Where did the run actually turn? Name the decision.
- Which stat was ignorable? A stat that never gated anything is dead weight.
- Did any choice feel forced — one option obviously correct?
- Did the hidden stats move in a way the player's notes show they didn't feel?
  That gap is the design working or failing, and it's the whole ballgame.

---

## 8. The code, in plain English

Six files matter. None of them require you to be a programmer to follow.

**`cards/**/*.yaml` — the writing.** One file per pool or deck. This is where
cards live and where you'll spend most of your time. Plain text, editable in
any editor. Nothing else in the project contains story.

**`prototype/build.py` — the checker.** Run `python3 prototype/build.py` after
editing any card. It does two things: converts the YAML into a form the game
can read, and *validates* — it refuses to build if a card uses an effect verb
that doesn't exist, if a repeatable deck card is gated at the card level
(Hard Rule 3), or if a `day` prerequisite appears outside the spine (Hard Rule
4). It caught four rule violations while the first cards were being written.
If it prints errors, nothing was published; fix and rerun.

**`prototype/engine.js` — the rules.** All game logic, in sections:
- `TUNING` at the top: every number, §6 above.
- An expression reader that understands `heat >= 3` and `dream_thread >= 3 and
  gray_witness`. It is a small purpose-built parser rather than a general one,
  so a card can never execute arbitrary code.
- `draw()`: filters a pool to cards whose prerequisites pass, multiplies their
  weights by any applicable mods, picks one at random by weight.
- `applyEffects()`: the only place stats change. Hard Rule 2 is enforced here
  — a negative change to scarring is silently dropped, no matter what a card
  says. So are the rate limits on rank, thread and pigments.
- `epilogue()`, `transcript()`: the ending and the run write-up.

**`prototype/index.html` — the game you play.** Layout, buttons, the journal,
the note boxes, the export. Edit this for anything about how it *looks*.

**`prototype/play.html` — generated, don't edit.** The above three squashed
into one self-contained file so it runs from a URL or a download.

**`prototype/simulate.mjs` — the robot playtester.** `node
prototype/simulate.mjs 600` plays 600 runs three ways (careful, stone-heavy,
natural-sleep) and reports how long runs last, when milestones land, how runs
end, and which cards never came up. Use `--set threadSettleDays=14` to try a
dial without editing anything. It cannot tell you whether a choice was
*interesting* — only a human can — but it catches dead pools and pacing that is
off by a factor.

---

## 9. Decided vs. open

**Settled, don't relitigate:** the state vector; no dice anywhere; the audit
and the Register; the ending regions; the effect vocabulary; employment being
a flag rather than a rank threshold; the Hard Rules.

**Open, and genuinely wanted:**
- Every name marked (proposed) in §3.
- **The gray wizards' alignment** — parasites, cultists, or rival wardens
  keeping the thing asleep by harsher methods? The third gives the best
  late-game alliance dilemma. Undecided, and their in-world name depends on it.
- **How thin the knowledge circle is** — Elrich only? Head keepers of both
  towers? A pact predating the rivalry? Thinner is scarier.
- **Whether Croy becomes a second viewpoint** or stays an NPC lens.
- **Chorus content.** `chorus_standing` is live state with no cards; the siren
  tower is deliberately a rumour across the water in this slice.
- **The menace arcs.** Heat 5, scarring 5 and maximum entrainment currently end
  the run with a paragraph. Each is supposed to be an arc.
- **The night-self track.** The card format supports multi-stage arcs; none are
  written and the engine doesn't implement staging yet.

---

## 10. Asking well

**Works:**
- "Here's a transcript. What does it say about the pacing, and which single
  dial would you change first?"
- "Write three shore-deck cards. Gate the choices, not the card. Keep the
  register in the nouns."
- "Propose a mechanic for the Chorus that makes both standings meaningful
  without letting the player max both."
- "Is this card a Hard Rule violation?" — always worth asking.

**Doesn't work:**
- "Make the game more exciting." Nothing to act on.
- Anything that ends with the Sleeper being shown, described, or named. That is
  rule 1 and it is not negotiable, no matter how good the scene is.
- Asking for a card that can't be drawn until day 20. Pacing comes from state,
  not the calendar (rule 4).
- Asking a model to settle a name or an ending. It proposes; Landon ratifies.
