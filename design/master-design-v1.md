# The Two Lighthouses — First Slice Design Doc (v1)

Everything below is extracted from your document. Names in (parentheses) are placeholders you flagged or ones I invented — replace freely. Structure follows the storylet architecture we mapped: state vector first, then cards written against it.

---

## 1. Factions (surface read → true read)

| Faction | Surface | True |
|---|---|---|
| **The Beacon** (light tower) | Order of keepers who maintain the great lamp. Bureaucratic, audited, uniformed (blue robes, nightly scar inspections). Draynar's employer. | One organ of the island. The lamp is a lure for the *eyes*. |
| **The Chorus** (siren tower) | Rival order across the crescent. Their tower sings. Rumored heretics / rumored originals. | The other organ. A lure for the *ears*. |
| **The Fireflies** | Trapped merchant class orbiting both towers. Pilgrims, pitiable. | The island's *yield* — minds too weak to leave. Evidence of what the towers actually harvest. |
| **The Gray Wizards** | Myth used to scare children. | Real, external, and the only actors not entrained by the island. Wildcard faction. |

Core reveal (late-game, gated by `dream_thread`): the towers are not rivals — they are two halves of a lullaby. An eldritch beast sleeps beneath/as the island, sedated by the pooled attention of everyone the towers lure. The keepers don't know this: they believe their magic simply works and that fireflies are weak-minded. The fireflies aren't victims of a harvest — they're conscripted sedatives, and the keepers' contempt for them is exactly backwards. Faction conflict is real at the human level and false at the structural level. "Opposing at a glance, but nothing is that simple" — mechanized.

**The moral inversion this buys:** the player's investigation IS the threat. Every point of `dream_thread` is a mind withdrawing from the sedation pool. The hidden spine doubles as a doomsday clock — learning the truth and endangering the island are the same action. There is no clean "expose the system" ending, because the system is load-bearing.

---

## 2. State Vector (7 load-bearing qualities)

```yaml
state:
  beacon_standing:   # int 0-10. Rank/trust within the light tower.
  chorus_standing:   # int 0-10. Rank/trust within the siren tower.
                     # RULE: beacon + chorus standing can both rise —
                     # but any storylet where one faction SEES you aid
                     # the other drops the observer's standing by 2.
  scarring:          # int 0-5. Mana scarring visibility.
                     # 0 hidden, 1 knuckles, 2 arms, 3 midsection,
                     # 4 face/brow, 5 unmistakable-at-distance.
                     # Rises from casting; NEVER decreases. Gates
                     # disguise options, firefly reactions, audits.
  heat:              # int 0-5. Institutional suspicion (contraband,
                     # unregistered scars, curfew breaks). Decays 1
                     # per audit passed. At 5: arrest storylet fires.
  firefly_trust:     # int 0-5. Standing with the trapped class.
                     # They see keepers as priests; trust is earned by
                     # treating them as people.
  dream_thread:      # int 0-4. HIDDEN from player as a number; shown
                     # only through prose changes.
                     # 0 = asleep like everyone else
                     # 1 = used the stone (sleep without dreaming)
                     # 2 = noticed others dreaming wrong (Lazar's eyes)
                     # 3 = dreamed while warded — saw the island's shape
                     # 4 = knows what sleeps beneath, and what wakes it
                     # DUAL FUNCTION: this is also the island's doomsday
                     # clock. Aggregate withdrawal from the dream-pool
                     # (stone users, Lazar, the player) stirs the beast.
  coin:              # int. Currency (the ringing orbs — note these are
                     # themselves minor entrainment objects; paying
                     # large sums triggers a will-check flavor beat).
flags:
  has_stone:         # bool — carrying the opalescent sleep-stone
  peter_bond:        # bool — Peter is confidant (or liability)
  croy_met:          # bool — Croy encountered
  water_voice:       # bool — learned Elrich's harmonizing (water-walk)
  gray_witness:      # bool — witnessed a gray wizard firsthand
```

Design note: `dream_thread` is your Dark Urge equivalent — the hidden spine. Every other quality is legible to the player; this one is felt before it's understood.

---

## 3. Storylet Cards (first 10)

Card format: id / title / prereqs / body-seed (the 2–4 evocative lines the AI renders prose from — pulled from YOUR text where it exists) / choices / effects.

---

```yaml
- id: SL-001
  title: The Morning Audit
  location: beacon_tower_gate
  prereqs: { beacon_standing: ">=1" }
  repeatable: true   # fires each work "day"
  body_seed: >
    Guard at the podium, leather tome bound in twine, bookmarks by
    keeper. Disrobe. He checks your arcanic scars against the record —
    twice over. "And the forehead to boot."
  choices:
    - text: Stand still. Let him look.
      test: scarring <= registered_scarring
      pass: { heat: -1 }
      fail: { heat: +2, unlock: SL-010 }   # "Explain the new marks"
    - text: Distract him — mention the commotion at the docks.
      test: firefly_trust >= 2   # you actually know dock gossip
      pass: { heat: 0, flag_note: guard_owes_gossip }
      fail: { heat: +1 }
    - text: (has_stone) The stone is in your robe pocket. Right now.
      effect: { heat: +3 on fail, dream_thread_protected: true }
```

```yaml
- id: SL-002
  title: Two More Nights If I'm Lucky
  location: draynar_room
  prereqs: { has_stone: true }
  repeatable: true
  body_seed: >
    Spit the opalescent stone into your palm. Body rejuvenated, hands
    painless for the first time in years. Wrap it in black cloth —
    hiding it is always the first step, they said.
  choices:
    - text: Use it again tonight.
      effect: { dream_thread: +1 (max 1 from this card), heal: full }
      note: sleeping stoned = NOT dreaming = the island can't reach you.
            Player won't know that yet. Prose only says sleep felt clean.
    - text: Stop using it. Sleep naturally.
      effect: { dream_thread_stall: true, unlock: SL-009 }  # normal dreams resume — and they're wrong now
    - text: Sell it. (firefly_trust >= 3 to find a buyer)
      effect: { coin: +heavy, has_stone: false, heat: +1 }
```

```yaml
- id: SL-003
  title: The Disc
  location: beacon_tower_interior
  prereqs: { beacon_standing: ">=1", after: SL-001 }
  repeatable: true
  body_seed: >
    Shining disc inset in the floor, matte black walls, the building's
    hum funneling into it. Deep rumble from two throats, walls humming
    back. Centuries-old shattered stained glass sliding past.
  choices:
    - text: Hold the tone with Peter.
      effect: { ascend: true }
    - text: Let your tone drift — just slightly — and listen to what
            the tower hums back.
      test: water_voice == true
      pass: { dream_thread: +1 (max 2 from this card), scarring_risk: +1 }
      fail: { disc_stalls: true, peter_bond_strain: true }
  note: this is the first card that teaches the player the towers
        RESPOND. The elevator is a conversation.
```

```yaml
- id: SL-004
  title: Shells
  location: shore_below_cliffs
  prereqs: { }   # always available; the breathing-room card
  repeatable: true
  body_seed: >
    Stairs that continue forever into the sand. Fishermen who don't
    speak — some say the fog takes your voice, keepers say sirens
    avoid quiet boats. Shells drifted here same as you. Scarring at
    your knuckles now, harder to hide.
  choices:
    - text: Pocket a shell. Talk to it, since no one else here talks.
      effect: { mood: reflective, scarring_check: reveal_to_player }
    - text: Practice your voice on the water, like the old days.
      test: water_voice
      pass: { standing_none: true, scarring: +1 on crit-fail only }
      fail: { unlock: SL-007 }   # flashback/training storylet
    - text: Help the two fishermen drag their boat past the tideline.
      effect: { firefly_trust: +1 }
  note: cheap card, no faction stakes — this is where the player
        watches their own scarring number climb. The corruption
        meter's mirror.
```

```yaml
- id: SL-005
  title: The Fireflies' Pilgrimage
  location: outskirts_market
  prereqs: { }
  repeatable: true
  body_seed: >
    Merchants who must stay close. They make their pilgrimage daily to
    the tower's skirts, sell their wares, and cannot leave. They call
    keepers priests. You are not priests.
  choices:
    - text: Let them believe it. Bless a cart. (as a Beacon keeper)
      effect: { firefly_trust: +1, beacon_standing: +1, dream_thread_dissonance: note }
    - text: Tell one the truth — you're workers, nothing more.
      test: firefly_trust >= 2
      pass: { firefly_trust: +2, unlock: SL-011_faithbreak }
      fail: { firefly_trust: -2 }   # you broke something they needed
    - text: Ask why they can't leave. Really ask.
      effect: { dream_thread: +1 if dream_thread >= 1, else nothing }
      note: the answer only lands if you've already slept clean.
```

```yaml
- id: SL-006
  title: Croy's Table
  location: shade_market_bar
  prereqs: { croy_met: false }
  once: true
  body_seed: >
    Rafters shedding dust, a mob forming around a cracked table. Silver
    hands, silver rings, a shot glass raised to silence the room.
    "Someone's paying this tab no matter who wins nor loses."
  choices:
    - text: Bet on the stranger with the silver hands.
      effect: { coin: +stake, croy_met: true, mob_heat_scene: true }
    - text: Bet on Ludvar, the local champion.
      effect: { coin: -stake, firefly_trust: +1, croy_met: true }
    - text: Watch his hands instead of the game.
      test: heat >= 1   # you know what hiding looks like
      pass: { croy_met: true, flag: croy_knows_you_saw }
  note: Croy is your second playable/POV thread — outsider who reads
        the tower as "trying to build much more than a lighthouse."
        He's the player's skeptic-lens NPC until then.
```

```yaml
- id: SL-007
  title: Feel the Tone (Elrich)
  location: harbor   # CONFIRMED: Elrich is alive, senior teacher
                     # inside the Beacon. Harbor lesson is present-day.
                     # He is also the natural candidate for "one of the
                     # few who know" — his pedagogy (focus, find, trust)
                     # is literally training keepers to feed the lullaby
                     # without telling them what they're feeding.
  prereqs: { water_voice: false }
  once: true
  body_seed: >
    "Focus, find, and trust." Bare feet on cold water, lungs full of
    salt and pipeweed. The water isn't steady like rock — fluctuate
    with it. Splash, splash, solid.
  choices:
    - text: Match the water's pitch.
      effect: { water_voice: true, scarring: +1 }
    - text: Refuse the strain. Your body's marked enough.
      effect: { water_voice: false, scarring: 0, elrich_disappointed: true }
  note: THE thematic choice in miniature — every power costs
        visibility. This card teaches the game's central trade.
```

```yaml
- id: SL-008
  title: The Gray Rider
  location: market_district
  prereqs: { random_or_scheduled: day 3+ }
  once: true
  body_seed: >
    A grasshopper the size of the square. Visible waves of sound
    pummel the crowd unconscious. A gray figure walks down invisible
    steps into the alchemist's shop and is gone in a breath. Your
    friends said gray wizards were a story to keep you from the woods.
  choices:
    - text: Stay conscious — hum against the wave.
      test: water_voice
      pass: { gray_witness: true, dream_thread: +1, scarring: +1 }
      fail: { unconscious: true, coin: -pickpocketed }
    - text: Drop. Play dead with the rest.
      effect: { gray_witness: partial, safe: true }
    - text: Follow it. (after it leaves)
      test: heat <= 2   # only if you can afford to be seen running
      pass: { unlock: SL-012_alchemist_aftermath }
  note: the gray wizards use YOUR magic system (sound-as-force) but
        unbound by tower registration. They are what keepers could be
        off the leash. Don't explain this in prose — let it sit.
```

```yaml
- id: SL-009
  title: Lazar's Eyes
  location: dream
  prereqs: { dream_thread: ">=2" }
  once: true
  body_seed: >
    Lazar's eyes in the dream are no longer pitch black. They have
    color in them. Why do his eyes have color? Why is Lazar dreaming?
  choices:
    - text: Ask him.
      effect: { dream_thread: +1, wake: heat +1 }   # you cried out
    - text: Look at what Lazar is looking at.
      test: gray_witness == true
      pass: { dream_thread: +2, unlock: SL-013_the_shape }
      fail: { dream_thread: +1 }
    - text: Force yourself awake.
      effect: { has_stone_craving: true }
  note: first card of the hidden spine surfacing. Everyone on the
        island dreams the SAME dream — the towers' broadcast. Lazar
        dreaming his own dream means something is off its leash.
```

```yaml
- id: SL-010
  title: The Room Nearest the Light
  location: shade_market_inn
  prereqs: { croy_met: true OR coin: ">=heavy" }
  once: true
  body_seed: >
    "Closest room you'll get to the lighthouse without being damn near
    inside it." Orbs dropped one by one into the blue bowl — harmonic
    ringing that envelops thought. Ships rocking, women singing, waves
    crashing. Memories from dreams you haven't had.
  choices:
    - text: Let the ringing take you. Listen all the way down.
      effect: { dream_thread: +1, coin: -all_in_hand, entrainment_scene: true }
    - text: Break eye contact with the bowl. Pay and go up.
      test: dream_thread >= 1
      pass: { room: true }   # clean sleepers can resist
      fail: { forced_entrainment: true, dream_thread: +1 anyway }
    - text: Ask the innkeeper why the bowl sings.
      effect: { innkeeper_thread: open, firefly_trust: +1 }
  note: the currency itself entrains. The economy is part of the
        organism. This card makes the player distrust their own coin.
```

---

## 4. Rules of Thumb (from the earlier architecture, applied)

- **First slice = these 10 + ~10 more filler/connector cards.** Targets one region (Beacon side of the crescent). Chorus tower stays a rumor across the water until slice 2 — cheaper, and mirrors the fog.
- **`dream_thread` never appears in UI.** It surfaces only as prose drift: dreams described differently, the bowl's ringing described differently, fireflies described differently. The player should *suspect* a hidden stat before confirming it.
- **Scarring is the anti-build.** Every magic use is stronger with it and every social option narrows with it. That's your one-mechanic-breaks-the-cap exception, inverted: power is free, *concealment* is the scarce resource.
- **AI prose layer** renders from `body_seed` + current state. Your voice lives in the seeds — note that ~70% of the seeds above are near-verbatim your lines. You are already writing at the granularity this format needs. The "not a writer" concern doesn't survive contact with the card format.

## 5. The Sleeper (locked lore, v1.1)

- An eldritch power sleeps beneath/around the crescent. Pooled attention keeps it under. Waking it is catastrophic — or at minimum, unknowable.
- **REPRESENTATION RULE (hard constraint):** the sleeper is never seen, described, or given a body — not in prose, not in dreams, not at endgame. It exists in the narrative only as a force, like gravity: something you infer from what bends around it. Its entire presence is evidence — the fog, the entrainment, the scarring script, the shared dream, sound behaving wrong near the water. Any card that would "show" it is a design bug.
- **Nobody at the working level knows.** Keepers believe their magic works on merit; fireflies are "weak minds." Knowledge tier: possibly head keepers + Elrich. Decide how thin that circle is — thinner is scarier.
- **Mana re-read:** all island magic is entrainment because all island mana is drawn through the sleeper. Mana scarring = its script surfacing on the body (geometric black lines, spirals — "corrupted markings"). This is why scarring never heals: you're being annotated. Don't state this in prose; let scar-shape descriptions rhyme with dream imagery.
- **Sleep-stone re-read:** stone users don't feed the dream-pool. That's the real reason it's contraband — even if the mid-level authorities enforcing the ban don't know why the rule exists. (Rules outliving their whys: your Chesterton's Fence instinct, in-world.)
- **Lazar re-read:** a mind dreaming its *own* dream inside the broadcast is a hole in the blanket. Colored eyes = unsanctioned interiority.
- **Gray wizards, open question:** do they draw from the sleeper remotely (parasites), want to wake it (cultists), or want to keep it asleep by their own harsher methods (rival wardens)? All three are viable; "rival wardens" gives the best late-game alliance dilemma.

```yaml
- id: SL-013
  title: The Shape Beneath
  location: dream
  prereqs: { dream_thread: ">=3", gray_witness: true }
  once: true
  body_seed: >
    The dream everyone shares, understood from outside it for the first
    time. Not a thing seen — a direction everything leans. The fog
    curves. The coin rings toward it. Your scars are sentences and you
    finally feel what they are addressed to. The two lights are not
    warnings. They are a song, and now you know it is a lullaby, and
    you know what lullabies are for.
  choices:
    - text: Look away. Forget. Go back to work.
      effect: { dream_thread_locked: true, ending_branch: keeper }
    - text: Tell Elrich what you saw.
      effect: { unlock: elrich_confession_arc }
    - text: Tell no one. Start counting the stone users.
      effect: { ending_branch: warden_or_waker, heat_risk: ongoing }
  note: endgame gate. All three choices are defensible — that's the
        point. The game never rules on whether the lullaby is mercy
        or prison.
```

## 6. Remaining open calls

1. Island name, currency name, shop names.
2. Whether Croy becomes a second POV or stays an NPC lens.
3. How thin the knowledge circle is (Elrich only? head keepers of both towers? a pact between them that predates the rivalry?).
4. Gray wizard alignment: parasites, cultists, or rival wardens.

---

## 7. Run Structure, Menace, and the Tower

**Daily loop (the skeleton every card slots into):**
wake → audit (SL-001) → shift duty → free window (shore / markets / harbor / tower floors) → sleep choice (stone or natural). The sleep choice closes every day; it is the game's recurring heartbeat decision.

**Menace tracks (arcs, not game-overs):**
- `heat 5` → arrest arc. Interrogation against the scar-tomes; what the tower does with keepers who lie.
- `scarring 5` → exposure arc. Unhideable in public; the island's protocol for keepers who can no longer pass.
- `entrainment` (hidden, rises from bowl scenes, lamp proximity, low dream_thread) → the firefly arc. You don't die. You stop being able to leave, and the prose gets calmer about it.
- Escape mirror-arc: leaving requires beating your own entrainment; costs something permanent.

**Beacon strata (altitude = secrecy = age):**
ground: spiked gate, audit podium → disc chamber (black walls, junior keepers' bedrolls) → kitchens/stores (firefly tribute) → **archive floor** (generations of scar-tomes — a centuries-long record of annotated bodies; primary investigation site) → Elrich's teaching floor → 2–3 **dead floors** (sealed eras: scaffolding, shattered stained glass, the short doors) → lamp chamber (restricted) → above the lamp: floors with no sanctioned reason to exist.

---

## 8. The Painting (epilogue engine)

**Thesis:** in a world where attention is the harvested resource, painting is attention *reclaimed* — given freely to something of your own making. It is the one act the island doesn't own. This is why inks and canvases are contraband, even though no enforcer could say why: unsanctioned attention is unsanctioned. The hero's drive to create is the game's counterweight to the lullaby, and the ending IS the painting.

**Mechanic — pigments as collected state:**
Pigments are earned inside cards, not bought. Draynar's own line is the template: *"I don't know if I have enough yellow for that, I'll have to make some before I come home."*
```yaml
pigments:
  red:    # sunsets witnessed from the window/shore (idle choices)
  yellow: # made, not found — requires a free-window craft action
  blue:   # the disc's reflection; tower service
  gray:   # gray_witness == true
  black:  # his own scar-ink; using it has a cost and a meaning
  white:  # the fog — only obtainable at the waterline, entrainment risk
```
Idle/"flavor" choices now carry state: watching the sunset instead of working isn't wasted — it's paint.

**The epilogue composes the final painting from ending branch + pigments + flags.** Never show it; render it in prose (the one image the game earns the right to describe closely).

- **Keeper ending** (SL-013: look away): he paints the daydream exactly — red sunset, ship coming in, a family waiting on the shore. Sincere, warm, and quietly devastating once the player realizes it may be the island's dream, not his.
- **Warden ending** (tell no one): he paints the lighthouse as it truly is — the beautiful monstrosity — and hangs it where only he will see it. Truth held privately; the watch kept.
- **Escape ending**: the first painting made outside the fog, the island seen from the sea. The colors behave differently out here. He has to relearn them. That's the point.
- **Confession/waker branch**: he paints, and the painting *leans*. The geometric marks find their way into the composition without his deciding it. What the scars spell, spelled.
- **Firefly ending** (entrainment maxed): the canvas stays blank. He means to paint. He always means to. Cruelest ending in the game and it costs zero art assets.

**Representation rule still holds:** the sleeper never appears in any painting. At most, a direction the composition leans.

---

## 9. Working Templates (one worked example per task)

### 9.1 Wake card — "The Guard Didn't Come" (relief-coat type)

```yaml
- id: WK-007
  title: The Guard Didn't Come
  pool: wake
  type: state_gated_relief          # dread wearing relief's coat
  prereqs: { heat: ">=2", day: ">=10" }
  once_per_run: true
  body_seed: >
    Peter's knock, the walk, the gate. The podium stands empty. No
    tome, no twine, no bored voice. Other keepers file past it like
    it's furniture. Peter shrugs — "Day off, lucky us."
  choices:
    - text: Lucky us. Walk in.
      effect: { heat: 0 change, flag: audit_gap_ignored }
    - text: Ask the gatehouse where he is.
      effect: { flag: asked_about_guard, unlock_tomorrow: WK-008_new_guard }
    - text: Use the gap. The podium's tome drawer is right there.
      test: heat >= 3            # only the desperate think of this
      pass: { read_own_record: true, thread: +1, heat_risk: severe if seen }
  note: >
    The routine only stops when something upstream changed. Never
    explain what. Tomorrow either the same guard returns and says
    nothing, or a new guard is there and knows the record too well.
```

**Why it's good:** it weaponizes an established ritual by *removing* it, which costs zero new systems. The third choice only occurs to a player under pressure — desperation unlocking options is characterization through mechanics.
**Day 1:** can't fire (prereqs). Correct — on day 1 the audit hasn't become load-bearing yet, so its absence would mean nothing.
**Day 40:** the player has passed 35+ audits; the empty podium is louder than any threat card. Relief and alarm in the same beat, and the tome-drawer option turns a breather into the riskiest temptation of the run.

---

### 9.2 Location-deck storylet — "Godsweed" (shore deck)

```yaml
- id: SH-004
  title: Godsweed
  deck: shore
  prereqs: { }                       # always drawable; choices gate instead
  repeatable: true
  body_seed: >
    One of the silent fishermen has laid his catch on the sand to
    sort: sea bass, gray urchins — and a coil of godsweed, dark and
    slick, set apart from the rest like it might complain.
  choices:
    - text: Buy it. (coin: -small)
      effect: { item: godsweed }
      note: godsweed uses — Elrich's pipe is "oddly shaped" for a
            reason; gifting it opens his floor a tier early. Or dried
            and burned at night it muffles the broadcast: sleep counts
            as neither stone nor natural. A third sleep type, found
            not bought, no one tells you what it does.
    - text: Ask him where it grows.
      test: firefly_trust >= 3       # the mute fishermen SPEAK to
                                     # almost no one; this is the payoff
      pass: { map_flag: weed_shallows, firefly_trust: +1 }
      fail: { nothing — he looks through you }
    - text: Just watch the sorting. The colors of the catch at dawn.
      effect: { pigment_red_or_gray: +1 by time of day, axis: nudge_center }
  note: >
    Deck cards should be USABLE at any state but DEEPEN with state.
    Never lock the whole card; lock the best choice.
```

**Why it's good:** three choices, three different economies (item, social, painting) — every player type finds a handle. The card demonstrates the master rule for deck content: gate the *choice*, not the card, so nothing draws as a dead card.
**Day 1:** the player buys weird kelp or watches the sunrise. Low stakes, world texture, maybe their first pigment. The "ask" option fails silently and teaches that the mute fishermen are a wall.
**Day 40:** godsweed is a strategic resource — a third sleep type when the stone is gone and natural sleep means nightmares, or the bribe that opens Elrich early while `elrich_watching` is set. Same card, transformed entirely by what the player now knows and needs.

---

### 9.3 Quality tier table (skeleton — do one of these per quality, one page total)

**beacon_standing** (opens the tower; altitude = trust)
| Tier | Title-ish | Opens | Closes |
|---|---|---|---|
| 0–1 | Probationer | Gate, disc chamber, bedrolls | — |
| 2–3 | Keeper | Duty rotation choice; kitchens; Peter confides | Shore mornings (schedule tightens) |
| 4–5 | Keeper, trusted | **Archive floor** (with croy_met or asked_about_guard); Elrich's floor | Audit gets *stricter* — trust means scrutiny |
| 6–7 | Senior | Dead floors (escorted); lamp chamber (duty only) | Leaving the island quietly — you're known now |
| 8+ | Inner | Above-the-lamp floors; the knowledge circle's attention | Most escape-branch storylets |

**scarring** (the anti-build: power free, concealment scarce)
| Level | Body | Opens | Closes |
|---|---|---|---|
| 0 | clean | Mainland-passing options, anonymity | Strongest castings |
| 1 | knuckles | — | Bare-handed market haggling reads differently |
| 2 | arms | Fireflies begin treating you as holy (+trust gain rate) | Swimming, bathhouse, rolled sleeves |
| 3 | midsection | Scar-ink harvestable (black pigment, forgery) | Physician, intimacy-adjacent cards |
| 4 | face/brow | Fireflies *defer* — doors open unasked | Passing as commoner ANYWHERE; disguise card mandatory daily |
| 5 | unmistakable | The island's script readable on you — some cards read HIM | Every off-island ending except one |

**Why it's good:** every tier both opens and closes something — progression is trade, never pure gain, which is your inversion doctrine applied everywhere. The table is also secretly your pacing spreadsheet: tier prereqs are the speedrun-proof rate limiters.
**Day 1:** the table is invisible scaffolding; the player just notices doors.
**Day 40:** the player has internalized it and plans against it — "I need standing 4 before scarring hits 4 or the audit math stops working" is midgame strategy emerging from two small tables.

---

### 9.4 Naming pass — method + worked example

Method: name things by **what the namers knew**, not what's true. Keepers, fireflies, sailors, and the knowledge circle would each name the same thing differently — pick whose word stuck, and the name does lore work for free.

Worked example, the currency: the orbs ring harmonically when handled → sailors and merchants would name the *sound* → **"peals."** ("Three peals for the room.") Now every transaction in dialogue quietly restates that the economy sings — the entrainment theme embedded in the word for money, and no one in-world finds it ominous. That's the standard: a good name is the truth hiding in plain speech.

Island candidates by the same method (your call): **Lurelight** (sailor-word, warns and beckons at once), **The Croon** (what old sailors call the crescent — they mean the shape; they're also right about the song), **Hush Harbor** (fireflies' word — they mean it feels peaceful). Shops in Shade Market per your note: The Dimmed Lamp, Undershade Provisions, The Borrowed Light.

**Day 1 vs 40:** names are the only content the player rereads hundreds of times. "Peals" is charming on day 1 and sinister on day 40 with zero additional writing — the recontextualization engine again, running on vocabulary.

---

### 9.5 The one-line quality bar (write this last, tune first)

Paper playtest target: a run should last **30–50 days**, hit tier 4 in ONE standing by ~day 15, force the first direction-to-fail-in choice by ~day 25, and make the painting possible (3+ pigments) no earlier than day 20. If your hand-played run beats those numbers, tighten tier prereqs — not card availability.
