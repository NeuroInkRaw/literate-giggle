// The Two Lighthouses - prototype engine.
// Rules implemented here are specified in design/mechanics-v0.md.
// Every number the game balances on lives in TUNING.

'use strict';

const TUNING = {
  runLengthCap: 50,
  start: {
    day: 1,
    beacon_standing: 1, chorus_standing: 0,
    scarring: 0, registered_scarring: 0,
    heat: 0, firefly_trust: 0,
    dream_thread: 0, entrainment: 6,
    coin: 12,
    axis_lucid: 0, axis_tether: 0,
  },
  startItems: { sleepstone: 5 },
  startFlags: ['has_stone', 'employed'],

  ranges: {
    beacon_standing: [0, 10], chorus_standing: [0, 10],
    scarring: [0, 5], registered_scarring: [0, 5],
    heat: [0, 5], firefly_trust: [0, 5],
    dream_thread: [0, 4], entrainment: [0, 30],
    coin: [0, 9999],
    axis_lucid: [-12, 12], axis_tether: [-12, 12],
  },

  dutyPay: 4,
  stoneCharges: 5,
  godsweedThreadEvery: 3,     // every 3rd godsweed night nudges the thread
  unlockWeightBonus: 3.0,     // `unlock:` makes a card likelier, never required
  recentSuppression: 0.25,    // a card drawn in the last 2 days is quartered
  recentWindow: 2,

  // "Where the deck breathes" (SCHEMA.md). Global reweights by state.
  moodMods: [
    { if: 'entrainment >= 8', types: ['relief', 'texture'], mult: 1.6 },
    { if: 'heat >= 3', types: ['dread', 'complication'], mult: 1.8 },
    { if: 'wf_hush_wrong_hour', types: ['dread'], mult: 1.5 },
    { if: 'dream_thread >= 3', types: ['arc'], mult: 1.4 },
  ],

  menace: {
    heat: 5,
    scarring: 5,
    entrainment: 30,
  },

  // Natural sleep sedates you in proportion to how asleep you already are
  // (§7: entrainment rises from "low dream_thread"). At thread 2+ ordinary
  // sleep stops costing anything, and the run's pressure migrates from
  // entrainment to heat. That migration is the midgame.
  naturalSleepCost: (s) => Math.max(0, 2 - s.dream_thread),
  stoneRelief: -3,
  godsweedRelief: -2,

  // --- Rate limiters (the pacing bar lives here) -------------------------
  //
  // §9.5 is explicit that when a run beats the pacing bar you tighten the
  // rate limiters rather than card availability. These are those limiters.
  // Every one of them is also a statement about the fiction.

  // Rank is unblemished attendance, not achievement: standing rises at most
  // once a day, and only on a day the Register had nothing to say about you.
  // The moment scarring outruns the tome, promotion quietly stops - which is
  // the §9.3 trade ("trust means scrutiny") arriving on its own.
  standingGainPerDay: 1,
  standingNeedsCleanRecension: true,
  standingSettleDays: 0,      // the institution moves at its own pace

  // Idle choices carry state (§8), but a day only holds so much attention -
  // and colour is gathered across weeks, not collected on a shopping trip.
  pigmentGainPerDay: 1,
  pigmentSettleDays: 2,

  // dream_thread is a staged arc (§2 gives each level a specific meaning),
  // not an accumulator. It cannot rise twice inside this many days, no
  // matter how many cards offer it. Waking up is a drift, not a purchase.
  threadSettleDays: 12,
};

const DECKS = ['shore', 'market', 'harbor', 'tower', 'haven'];
const DECK_LABELS = {
  shore: 'The shore below the cliffs',
  market: 'Shade Market and the outskirts',
  harbor: 'The harbour',
  tower: 'The Vigil',
  haven: 'Your haven',
};
const PIGMENTS = ['red', 'yellow', 'blue', 'gray', 'black', 'white'];

// ---------------------------------------------------------------------------
// Expression evaluator. No eval(); a tiny recursive-descent parser over a
// closed grammar, so card YAML can never execute anything.
// ---------------------------------------------------------------------------

function tokenize(src) {
  const out = [];
  const re = /\s*(>=|<=|==|!=|[<>()+\-*/]|[A-Za-z_][A-Za-z0-9_]*|\d+)/y;
  let i = 0;
  while (i < src.length) {
    re.lastIndex = i;
    const m = re.exec(src);
    if (!m) {
      if (!src.slice(i).trim()) break;
      throw new Error(`bad token in "${src}" at ${i}`);
    }
    out.push(m[1]);
    i = re.lastIndex;
  }
  return out;
}

function parseExpr(tokens, scope) {
  let pos = 0;
  const peek = () => tokens[pos];
  const eat = (t) => { if (tokens[pos] === t) { pos++; return true; } return false; };

  function primary() {
    if (eat('(')) {
      const v = or();
      if (!eat(')')) throw new Error('expected )');
      return v;
    }
    const t = tokens[pos++];
    if (t === undefined) throw new Error('unexpected end of expression');
    if (/^\d+$/.test(t)) return Number(t);
    if (t === 'true') return 1;
    if (t === 'false') return 0;
    const v = scope[t];
    return v === undefined ? 0 : (typeof v === 'boolean' ? (v ? 1 : 0) : v);
  }
  function unary() {
    if (eat('-')) return -unary();
    return primary();
  }
  function mul() {
    let v = unary();
    for (;;) {
      if (eat('*')) v *= unary();
      else if (eat('/')) v = Math.floor(v / unary());
      else return v;
    }
  }
  function add() {
    let v = mul();
    for (;;) {
      if (eat('+')) v += mul();
      else if (eat('-')) v -= mul();
      else return v;
    }
  }
  function cmp() {
    const l = add();
    const op = peek();
    if (['>=', '<=', '==', '!=', '>', '<'].includes(op)) {
      pos++;
      const r = add();
      switch (op) {
        case '>=': return l >= r ? 1 : 0;
        case '<=': return l <= r ? 1 : 0;
        case '==': return l === r ? 1 : 0;
        case '!=': return l !== r ? 1 : 0;
        case '>': return l > r ? 1 : 0;
        case '<': return l < r ? 1 : 0;
      }
    }
    return l;
  }
  function not() {
    if (eat('not')) return not() ? 0 : 1;
    return cmp();
  }
  function and() {
    let v = not();
    while (eat('and')) { const r = not(); v = (v && r) ? 1 : 0; }
    return v;
  }
  function or() {
    let v = and();
    while (eat('or')) { const r = and(); v = (v || r) ? 1 : 0; }
    return v;
  }

  const value = or();
  if (pos !== tokens.length) throw new Error(`trailing tokens in expression`);
  return value;
}

function evaluate(expr, scope) {
  if (expr === undefined || expr === null || expr === '') return true;
  if (typeof expr === 'boolean') return expr;
  try {
    return !!parseExpr(tokenize(String(expr)), scope);
  } catch (err) {
    console.error('expression failed:', expr, err.message);
    return false;
  }
}

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

function newState() {
  const s = Object.assign({}, TUNING.start);
  s.flags = {};
  s.items = Object.assign({}, TUNING.startItems);
  s.worldFlags = {};
  s.pigments = {};
  s.seen = {};          // card id -> times resolved
  s.lastSeen = {};      // card id -> day
  s.unlocked = {};
  s.godsweedNights = 0;
  s.lastThreadRise = -99;
  s.lastStandingRise = -99;
  s.lastPigmentGain = -99;
  s.standingGainedToday = 0;
  s.pigmentGainedToday = 0;
  s.recensionClean = true;   // day 1 opens clean
  s.ended = null;
  s.log = [];
  TUNING.startFlags.forEach((f) => { s.flags[f] = true; });
  return s;
}

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

function lucidity(s) {
  return clamp(s.axis_lucid + 3 * s.dream_thread - (s.entrainment - 3), -12, 12);
}
function tether(s) {
  return clamp(
    s.axis_tether
      + Math.floor((s.beacon_standing + s.chorus_standing) / 2)
      - (s.flags.has_stone ? 2 : 0)
      - (s.flags.gray_witness ? 2 : 0),
    -12, 12);
}
function normalcyStrain(s) { return Math.floor(Math.abs(lucidity(s)) / 3); }
function unregistered(s) { return s.scarring - s.registered_scarring; }
function concealment(s) {
  return Math.max(0,
    1
    + (s.beacon_standing >= 4 ? 1 : 0)
    + (s.items.cowl ? 1 : 0)
    - normalcyStrain(s)
    - (s.flags.marks_noted ? 1 : 0));
}

// Flat name -> value view that card expressions read from.
function scopeOf(s, extra) {
  const sc = {
    day: s.day,
    beacon_standing: s.beacon_standing, chorus_standing: s.chorus_standing,
    scarring: s.scarring, registered_scarring: s.registered_scarring,
    heat: s.heat, firefly_trust: s.firefly_trust,
    dream_thread: s.dream_thread, entrainment: s.entrainment, coin: s.coin,
    lucidity: lucidity(s), tether: tether(s),
    normalcy_strain: normalcyStrain(s),
    unregistered: unregistered(s), concealment: concealment(s),
    stone_charges: s.items.sleepstone || 0,
    pigment_total: PIGMENTS.reduce((n, p) => n + (s.pigments[p] || 0), 0),
  };
  PIGMENTS.forEach((p) => { sc['pigment_' + p] = s.pigments[p] || 0; });
  Object.keys(s.flags).forEach((f) => { sc[f] = s.flags[f] ? 1 : 0; });
  Object.keys(s.items).forEach((i) => { sc['item_' + i] = s.items[i] ? 1 : 0; });
  Object.keys(s.worldFlags).forEach((w) => { sc['wf_' + w] = 1; });
  Object.keys(s.seen).forEach((id) => {
    sc['seen_' + id.replace(/-/g, '_')] = s.seen[id];
  });
  return Object.assign(sc, extra || {});
}

// ---------------------------------------------------------------------------
// Prereqs: the map sugar from the design doc, compiled to expressions.
// ---------------------------------------------------------------------------

function prereqExpr(prereqs) {
  if (!prereqs) return '';
  const parts = [];
  for (const [k, v] of Object.entries(prereqs)) {
    if (k === 'expr') { parts.push(`(${v})`); continue; }
    if (v === true) { parts.push(k); continue; }
    if (v === false) { parts.push(`not ${k}`); continue; }
    if (typeof v === 'number') { parts.push(`${k} == ${v}`); continue; }
    const m = String(v).match(/^\s*(>=|<=|==|!=|>|<)?\s*(-?\d+)\s*$/);
    if (m) parts.push(`${k} ${m[1] || '=='} ${m[2]}`);
    else parts.push(`(${v})`);
  }
  return parts.join(' and ');
}

// ---------------------------------------------------------------------------
// Drawing
// ---------------------------------------------------------------------------

function cardsIn(group) {
  return window.CARDS.filter((c) => (c.pool || c.deck) === group);
}

function eligible(s, card) {
  if (s.seen[card.id] && (card.once_per_run || card.repeatable === false)) return false;
  return evaluate(prereqExpr(card.prereqs), scopeOf(s));
}

function weightOf(s, card) {
  let w = card.weight === undefined ? 10 : card.weight;
  if (w <= 0) return 0;
  const sc = scopeOf(s);
  (card.weight_mods || []).forEach((m) => {
    if (evaluate(m.if, sc)) w *= (m.mult === undefined ? 1 : m.mult);
  });
  TUNING.moodMods.forEach((m) => {
    if (m.types.includes(card.type) && evaluate(m.if, sc)) w *= m.mult;
  });
  if (s.unlocked[card.id]) w *= TUNING.unlockWeightBonus;
  if (s.lastSeen[card.id] !== undefined
      && s.day - s.lastSeen[card.id] <= TUNING.recentWindow) {
    w *= TUNING.recentSuppression;
  }
  return w;
}

function draw(s, group) {
  const pool = cardsIn(group)
    .filter((c) => eligible(s, c))
    .map((c) => ({ card: c, w: weightOf(s, c) }))
    .filter((e) => e.w > 0);
  if (!pool.length) return null;
  const total = pool.reduce((n, e) => n + e.w, 0);
  let roll = Math.random() * total;
  for (const e of pool) {
    roll -= e.w;
    if (roll <= 0) return e.card;
  }
  return pool[pool.length - 1].card;
}

function cardById(id) { return window.CARDS.find((c) => c.id === id) || null; }

// ---------------------------------------------------------------------------
// Prose variant selection (Hard Rule 6: the hidden stats surface only here)
// ---------------------------------------------------------------------------

const NAMED_PROSE = {
  entrainment_high: (s) => s.entrainment >= 7,
  entrainment_low: (s) => s.entrainment <= 2,
  stone_low: (s) => (s.items.sleepstone || 0) <= 2,
  clean: (s) => unregistered(s) === 0,
  marks_noted: (s) => !!s.flags.marks_noted,
};

function proseFor(s, card) {
  let text = card.body_seed;
  const variants = card.state_prose || {};
  for (const [key, alt] of Object.entries(variants)) {
    let hit = false;
    if (NAMED_PROSE[key]) hit = NAMED_PROSE[key](s);
    else {
      const m = key.match(/^(.*)_(\d+)$/);
      if (m) {
        const v = scopeOf(s)[m[1]];
        hit = v !== undefined && v >= Number(m[2]);
      } else {
        hit = !!scopeOf(s)[key];
      }
    }
    if (hit) text = alt;   // later matching keys win: most specific last
  }
  return text;
}

// ---------------------------------------------------------------------------
// Effects
// ---------------------------------------------------------------------------

const NUMERIC = ['beacon_standing', 'chorus_standing', 'scarring',
  'registered_scarring', 'heat', 'firefly_trust', 'dream_thread',
  'entrainment', 'coin'];

function asList(v) { return Array.isArray(v) ? v : [v]; }

// Hard Rule 6: dream_thread is never shown to the player as a number - and a
// delta is a number. Effect notes for these keys are recorded for the run
// transcript and the debug panel, and never rendered in play.
const HIDDEN_KEYS = ['dream_thread', 'entrainment'];

function applyEffects(s, fx, ctx) {
  if (!fx) return [];
  const notes = [];
  const say = (t, hidden) => notes.push({ t, hidden: !!hidden });
  const bump = (k, n) => {
    if (!n) return;
    const [lo, hi] = TUNING.ranges[k] || [-999, 999];
    const before = s[k];
    // Hard Rule 2: scarring never decreases. Enforced here, not by trust.
    if (k === 'scarring' && n < 0) return;

    if (k === 'dream_thread' && n > 0) {
      if (s.day - s.lastThreadRise < TUNING.threadSettleDays) return;
      n = 1;                                  // one stage at a time, ever
      s.lastThreadRise = s.day;
    }
    if (k === 'beacon_standing' && n > 0) {
      if (s.standingGainedToday >= TUNING.standingGainPerDay) return;
      if (s.day - s.lastStandingRise < TUNING.standingSettleDays) return;
      if (TUNING.standingNeedsCleanRecension
          && s.flags.employed && !s.recensionClean) return;
      n = Math.min(n, TUNING.standingGainPerDay - s.standingGainedToday);
      s.standingGainedToday += n;
      s.lastStandingRise = s.day;
    }

    s[k] = clamp(before + n, lo, hi);
    if (s[k] !== before) {
      say(`${k} ${s[k] > before ? '+' : ''}${s[k] - before}`, HIDDEN_KEYS.includes(k));
    }
  };

  for (const [key, val] of Object.entries(fx)) {
    if (NUMERIC.includes(key)) { bump(key, val); continue; }
    switch (key) {
      case 'register_sync':
        if (val) { s.registered_scarring = s.scarring; say('register amended'); }
        break;
      case 'coin_all':
        if (val && s.coin) { say(`coin -${s.coin}`); s.coin = 0; }
        break;
      case 'axis_nudge': {
        const [dir, n] = String(val).split(':');
        const mag = Number(n || 1);
        if (dir === 'awake') s.axis_lucid = clamp(s.axis_lucid + mag, -12, 12);
        else if (dir === 'entrained') s.axis_lucid = clamp(s.axis_lucid - mag, -12, 12);
        else if (dir === 'center') {
          s.axis_lucid += s.axis_lucid > 0 ? -Math.min(mag, s.axis_lucid)
            : Math.min(mag, -s.axis_lucid);
        }
        break;
      }
      case 'tether_nudge': {
        const [dir, n] = String(val).split(':');
        const mag = Number(n || 1);
        s.axis_tether = clamp(s.axis_tether + (dir === 'bound' ? mag : -mag), -12, 12);
        break;
      }
      case 'pigment': {
        let names = asList(val);
        // §3 normalization: red in the first free action, gray in the second.
        names = names.map((p) => (p === 'slot_red_gray'
          ? (ctx && ctx.slot === 2 ? 'gray' : 'red') : p));
        names.forEach((p) => {
          if (s.pigmentGainedToday >= TUNING.pigmentGainPerDay) return;
          if (s.day - s.lastPigmentGain < TUNING.pigmentSettleDays) return;
          s.pigments[p] = (s.pigments[p] || 0) + 1;
          s.pigmentGainedToday += 1;
          s.lastPigmentGain = s.day;
          say(`${p} pigment`);
        });
        break;
      }
      case 'item':
        asList(val).forEach((i) => {
          s.items[i] = i === 'sleepstone' ? TUNING.stoneCharges : true;
          say(`gained ${i}`);
        });
        break;
      case 'item_remove':
        asList(val).forEach((i) => { delete s.items[i]; say(`lost ${i}`); });
        break;
      case 'flag':
        asList(val).forEach((f) => { s.flags[f] = true; });
        break;
      case 'flag_clear':
        asList(val).forEach((f) => { delete s.flags[f]; });
        break;
      case 'unlock':
        asList(val).forEach((id) => { s.unlocked[id] = true; });
        break;
      case 'world_flag':
        asList(val).forEach((w) => { s.worldFlags[w] = true; });
        break;
      case 'seen_by':
        // §2: the observing faction sees you aid the other side.
        bump(val === 'chorus' ? 'chorus_standing' : 'beacon_standing', -2);
        say('you were seen');
        break;
      case 'end_run':
        s.ended = { family: val, cause: 'choice' };
        break;
      default:
        console.warn('unknown effect', key);
    }
  }
  return notes;
}

// ---------------------------------------------------------------------------
// The run log. Every decision the player makes gets one entry, with room for
// a note they write afterwards. This is what the end-of-run transcript is
// built from - see `transcript()`.
// ---------------------------------------------------------------------------

function ledgerRow(s) {
  return {
    day: s.day,
    standing: s.beacon_standing, heat: s.heat,
    scarring: s.scarring, registered: s.registered_scarring,
    trust: s.firefly_trust, coin: s.coin,
    thread: s.dream_thread, entrainment: s.entrainment,
    lucidity: lucidity(s), tether: tether(s),
  };
}

function logBeat(s, beat) {
  const entry = Object.assign({ note: '', notes: [], hidden: [] }, beat, {
    day: s.day, after: ledgerRow(s),
  });
  s.log.push(entry);
  return entry;
}

function resolveChoice(s, card, choice, ctx) {
  let branch, passed = null;
  if (choice.test !== undefined) {
    passed = evaluate(choice.test, scopeOf(s));
    branch = passed ? choice.pass : choice.fail;
  } else {
    branch = choice.effect;
  }
  // Authored continuation prose. For a tested branch this is what stands in
  // for a generic "it did not go your way" - the card says what happened, in
  // scene, rather than the engine grading the attempt. An untested choice can
  // still carry one `flavor:` line when its effect isn't obvious from the
  // choice text alone - e.g. why walking slowly through fog leaves you with
  // a pigment, which a bare "pigment: white" note doesn't explain on its own.
  const flavor = choice.test !== undefined
    ? (passed ? choice.pass_flavor : choice.fail_flavor)
    : choice.flavor;

  const notes = applyEffects(s, branch, ctx);
  s.seen[card.id] = (s.seen[card.id] || 0) + 1;
  s.lastSeen[card.id] = s.day;
  // The Register's verdict gates today's promotion (TUNING.standingNeedsClean).
  if (card.id === 'SL-001') s.recensionClean = passed !== false;
  checkMenace(s);
  const entry = logBeat(s, {
    phase: (ctx && ctx.phase) || card.pool || card.deck || '?',
    id: card.id,
    title: card.title,
    choice: String(choice.text).replace(/\s+/g, ' ').trim(),
    test: choice.test,
    passed,
    flavor,
    notes: notes.filter((n) => !n.hidden).map((n) => n.t),
    hidden: notes.filter((n) => n.hidden).map((n) => n.t),
  });
  return { passed, notes, flavor, entry };
}

// Called once per day boundary by both the browser loop and simulate.mjs.
function advanceDay(s) {
  s.day += 1;
  s.standingGainedToday = 0;
  s.pigmentGainedToday = 0;
  // No Recension when you are off the rolls, so nothing blocks recovery.
  s.recensionClean = !s.flags.employed;
  if (!s.ended && s.day > TUNING.runLengthCap) {
    s.ended = { family: null, cause: 'time' };
  }
}

// ---------------------------------------------------------------------------
// Menace and endings (mechanics-v0 §7-8)
// ---------------------------------------------------------------------------

function checkMenace(s) {
  if (s.ended) return;
  if (s.entrainment >= TUNING.menace.entrainment) {
    s.ended = { family: 'firefly', cause: 'entrainment' };
  } else if (s.heat >= TUNING.menace.heat) {
    s.axis_tether = 8;
    s.ended = { family: null, cause: 'censure' };
  } else if (s.scarring >= TUNING.menace.scarring) {
    s.ended = { family: null, cause: 'exposure' };
  }
}

function endingFamily(s) {
  const l = lucidity(s), t = tether(s);
  if (s.entrainment >= TUNING.menace.entrainment || l <= -8) return 'firefly';
  if (s.ended && s.ended.family) return s.ended.family;
  if (l >= 4 && t <= -4 && s.entrainment <= 5) return 'escape';
  if (l >= 4) return 'warden';
  if (t >= 4) return 'keeper';
  if (s.dream_thread >= 3) return 'waker';
  return 'keeper';
}

const ENDING_BASE = {
  keeper: `He paints the daydream exactly as he has always described it: the
    red of a sun going down behind a shape he does not put in, a ship coming
    in, and a family waiting on the shore for someone whose face he never
    quite settles. He is pleased with it. He hangs it where he can see it from
    the bed, and he sleeps well, and the Recension is at seven.`,
  warden: `He paints the Vigil as it actually stands - the beautiful
    monstrosity, the proportions right for the first time, the light rendered
    honestly as a thing that is aimed. Then he turns it to the wall and leaves
    it turned to the wall, and keeps his own count, in his own hand, of who on
    this island is sleeping without dreaming.`,
  escape: `The first painting made outside the Swaddle: the crescent seen from
    the sea, small, and behind it nothing but weather. The colours do not
    behave the way they behaved at home - they sit where he puts them and stay
    there, and hold no charge, and he has to learn each one again from the
    beginning like a man relearning a hand after an injury. It takes months.
    That is the point.`,
  waker: `He paints, and the painting leans. He does not decide it. The
    composition arranges itself around a weight that is not in the frame, and
    the geometric marks find their way into the linework of the water without
    passing through anything he would call a decision. When it is finished he
    understands that he has written something down, and that it is legible, and
    that he is not the one it is addressed to.`,
  firefly: `The canvas stays blank. It is stretched, and primed, and standing
    where the light is best. He means to start it. He has meant to start it for
    a long while now and he is not troubled by the delay - there is the rota,
    and the Recension at seven, and the fog comes in most afternoons and it is
    restful, and there will be time. He is quite happy. He does not leave.`,
};

const PIGMENT_CLAUSES = {
  red: 'The reds are all sunsets he actually sat through, and they are the best thing in it.',
  yellow: 'The yellow he boiled himself, over three evenings, and it is the only colour on the canvas that no one on this island sold him.',
  blue: 'There is a blue in it that is the disc\'s blue, and anyone who has ridden the tower would know it at a glance.',
  gray: 'A gray runs under everything, mixed too thin, the colour of a figure walking down steps that were not there.',
  black: 'The black is his own. It came off his own arm, and it goes on smoothly, and it does exactly what he asks of it, which he does not think about.',
  white: 'Most of the surface is the Swaddle - white laid over white, which took the longest and cost the most and looks, to anyone else, like nothing at all.',
};

function epilogue(s) {
  const fam = endingFamily(s);
  const parts = [];
  if (s.ended && s.ended.cause === 'censure') {
    parts.push(`They take him at the gate, in front of the queue, without
      raising a voice. The proceeding is against the tomes and the tomes are
      always right. It is not a trial and nobody calls it one.`);
  }
  if (s.ended && s.ended.cause === 'exposure') {
    parts.push(`There is no version of the cowl that works any more. The
      Annotation is readable at the length of the square, and the Vigil has a
      protocol for keepers who can no longer pass, and the protocol is quiet
      and well-practised and begins with a form.`);
  }
  parts.push(ENDING_BASE[fam]);
  if (fam !== 'firefly') {
    PIGMENTS.forEach((p) => {
      if (s.pigments[p]) parts.push(PIGMENT_CLAUSES[p]);
    });
    const held = PIGMENTS.filter((p) => s.pigments[p]).length;
    if (held === 0) {
      parts.push(`He paints it in the two colours he had, which were not
        enough, and he knows they were not enough.`);
    }
    if (s.scarring >= 3) {
      parts.push(`Whatever else is in the composition, the same six or seven
        shapes are in it too, in the same order, and he did not put them there
        on purpose.`);
    }
  }
  return { family: fam, text: parts.map((t) => t.replace(/\s+/g, ' ').trim()) };
}

// ---------------------------------------------------------------------------
// Sleep (mechanics-v0 §6)
// ---------------------------------------------------------------------------

function sleepOptions(s) {
  const opts = [];
  const charges = s.items.sleepstone || 0;
  opts.push({
    key: 'stone',
    label: charges > 0
      ? `Take the stone. (${charges} night${charges === 1 ? '' : 's'} left in it)`
      : 'Take the stone. (nothing left in it)',
    enabled: charges > 0 && !!s.flags.has_stone,
  });
  opts.push({ key: 'natural', label: 'Sleep the way everyone sleeps.', enabled: true });
  opts.push({
    key: 'godsweed',
    label: 'Burn the godsweed and lie down in the smoke.',
    enabled: !!s.items.godsweed,
  });
  return opts;
}

function doSleep(s, key) {
  const notes = [];
  const hidden = [];
  const soak = (fx) => applyEffects(s, fx, null)
    .forEach((n) => (n.hidden ? hidden : notes).push(n.t));

  if (key === 'stone') {
    s.items.sleepstone -= 1;
    if (s.items.sleepstone <= 0) {
      delete s.items.sleepstone;
      delete s.flags.has_stone;
      notes.push('the stone is spent');
    }
    // §2: dream_thread 1 IS "used the stone". It sets the stage directly, but
    // must still start the settle clock or stage 2 opens the very next day.
    if (s.dream_thread < 1) {
      s.dream_thread = 1; s.lastThreadRise = s.day; hidden.push('dream_thread +1');
    }
    soak({ entrainment: TUNING.stoneRelief });
    notes.push('you did not dream');
  } else if (key === 'godsweed') {
    delete s.items.godsweed;
    s.godsweedNights += 1;
    soak({ entrainment: TUNING.godsweedRelief });
    if (s.godsweedNights % TUNING.godsweedThreadEvery === 0) {
      soak({ dream_thread: 1 });
    }
    notes.push('smoke, and then nothing you can account for');
  } else {
    soak({ entrainment: TUNING.naturalSleepCost(s) });
  }
  checkMenace(s);
  const label = { stone: 'the stone', godsweed: 'godsweed', natural: 'natural sleep' }[key];
  const entry = logBeat(s, {
    phase: 'sleep', id: '-', title: 'Sleep', choice: label,
    passed: null, notes, hidden,
  });
  return { notes, entry };
}

function shouldDream(s, key) {
  return key === 'natural' && s.dream_thread >= 1;
}

// ---------------------------------------------------------------------------
// Transcript. A run, written out for reading afterwards and for pasting into
// an AI alongside design/ai-briefing.md. Markdown, deliberately plain.
// ---------------------------------------------------------------------------

function transcript(s, opts) {
  const o = Object.assign({ hidden: true }, opts || {});
  const L = [];
  const ep = s.ended ? epilogue(s) : null;
  const lastDay = s.ended ? s.day - 1 : s.day;
  const held = PIGMENTS.filter((p) => s.pigments[p]);

  L.push('# The Two Lighthouses — run transcript');
  L.push('');
  L.push(s.ended
    ? `Ended day ${lastDay} · **${ep.family}** · cause: ${s.ended.cause} · ${rankOf(s)}`
    : `In progress — day ${s.day} · ${rankOf(s)}`);
  L.push(`Marks: ${SCAR_BODY[s.scarring]} (registered: ${SCAR_BODY[s.registered_scarring]})`
    + ` · Pigments: ${held.length ? held.join(', ') : 'none'} · ${s.coin} peals`);
  L.push(`Generated ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`);
  L.push('');
  L.push('> Paste this after `design/ai-briefing.md` when asking another model');
  L.push('> to read the run. The briefing explains every stat and constant.');
  L.push('');

  const withNotes = s.log.filter((e) => e.note && e.note.trim());
  if (withNotes.length) {
    L.push('## What I wrote down while playing');
    L.push('');
    withNotes.forEach((e) => {
      L.push(`- **Day ${e.day}, ${e.title}** — chose *${e.choice}*`);
      L.push(`  > ${e.note.trim().replace(/\n+/g, '\n  > ')}`);
    });
    L.push('');
  }

  L.push('## The run, decision by decision');
  L.push('');
  let day = null;
  s.log.forEach((e) => {
    if (e.day !== day) { day = e.day; L.push(`### Day ${day}`); L.push(''); }
    const head = e.id === '-' ? e.title : `${e.title} \`${e.id}\``;
    L.push(`**${e.phase}** — ${head}`);
    L.push(`- chose: ${e.choice}`);
    if (e.test !== undefined && e.passed !== null) {
      L.push(`- test \`${e.test}\` → ${e.passed ? 'passed' : 'FAILED'}`);
    }
    if (e.flavor) L.push(`  > ${e.flavor}`);
    if (e.notes.length) L.push(`- ${e.notes.join(', ')}`);
    if (o.hidden && e.hidden.length) L.push(`- *(hidden: ${e.hidden.join(', ')})*`);
    if (e.note && e.note.trim()) L.push(`- **note:** ${e.note.trim()}`);
    L.push('');
  });

  if (o.hidden) {
    L.push('## Designer\'s ledger');
    L.push('');
    L.push('Hidden stats per decision. Reading this while playing spoils the');
    L.push('thing the game is doing — it is here for balance work.');
    L.push('');
    L.push('| day | phase | stand | heat | scar/reg | trust | coin | thread | entrain | lucid | tether |');
    L.push('|--:|---|--:|--:|:-:|--:|--:|--:|--:|--:|--:|');
    let seenDay = null;
    s.log.forEach((e) => {
      const a = e.after;
      if (a.day === seenDay && e.phase !== 'sleep') return;   // one row a day, plus sleep
      seenDay = a.day;
      L.push(`| ${a.day} | ${e.phase} | ${a.standing} | ${a.heat} |`
        + ` ${a.scarring}/${a.registered} | ${a.trust} | ${a.coin} |`
        + ` ${a.thread} | ${a.entrainment} | ${a.lucidity} | ${a.tether} |`);
    });
    L.push('');
  }

  if (ep) {
    L.push('## Ending');
    L.push('');
    L.push(`**${ep.family}** (${s.ended.cause})`);
    L.push('');
    ep.text.forEach((p) => { L.push(p); L.push(''); });
  }

  L.push('## Cards this run never showed me');
  L.push('');
  const unseen = window.CARDS.filter((c) => !s.seen[c.id])
    .map((c) => `${c.id} ${c.title}`);
  L.push(unseen.length ? unseen.join(' · ') : 'none — every card came up.');
  L.push('');
  return L.join('\n');
}

// ---------------------------------------------------------------------------
// Spine
// ---------------------------------------------------------------------------

function pendingSpine(s) {
  return cardsIn('spine').filter((c) =>
    c.id !== 'SL-001' && !s.seen[c.id] && eligible(s, c));
}

// design/naming-proposals-v1.md. Rank 0 is still inside the Vigil - being off
// the rolls is a station you lose, not a number you fall below.
const RANKS = [
  [8, 'the Sconce'], [6, 'Elder of the Vigil'], [4, 'Keeper Attested'],
  [2, 'Keeper'], [0, 'Postulant'],
];
function rankOf(s) {
  if (!s.flags.employed) return 'Struck from the rolls';
  return (RANKS.find(([n]) => s.beacon_standing >= n) || RANKS[RANKS.length - 1])[1];
}

const SCAR_BODY = ['hidden', 'knuckles', 'forearms', 'midsection',
  'face and brow', 'unmistakable at distance'];
