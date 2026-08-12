// Headless run harness. Loads the same engine the browser loads and plays it
// against the pacing bar in CLAUDE.md ("Pacing bar") and §9.5.
//
//   node prototype/simulate.mjs [runs]
//
// playtest/protocol.md requires at minimum one stone-heavy and one natural
// -sleep line, because they diverge on thread and must both function. Both
// policies are run here. The natural line takes the stone once on night one
// and never again: §2 defines dream_thread 1 as "used the stone", so a keeper
// who never touches it has no route off stage 0 and is not what the protocol
// means. That is SL-002's "stop using it" branch, played out. This does not replace hand-play - a machine cannot
// notice "I had no meaningful choice" - but it catches dead pools, unreachable
// cards, and pacing that is off by a factor.

import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ctx = vm.createContext({ window: {}, console, Math, Object, Array, JSON });
for (const f of ['cards.js', 'engine.js']) {
  vm.runInContext(fs.readFileSync(path.join(HERE, f), 'utf8'), ctx, { filename: f });
}
const E = vm.runInContext(`({
  newState, draw, cardById, eligible, resolveChoice, evaluate, scopeOf,
  sleepOptions, doSleep, shouldDream, pendingSpine, epilogue, endingFamily,
  advanceDay,
  lucidity, tether, unregistered, concealment, normalcyStrain,
  TUNING, DECKS, PIGMENTS
})`, ctx);

const pick = (a) => a[Math.floor(Math.random() * a.length)];

// The branch a choice will actually take, so a policy can look before leaping.
function branchOf(S, ch) {
  if (ch.test === undefined) return ch.effect || {};
  return (E.evaluate(ch.test, E.scopeOf(S)) ? ch.pass : ch.fail) || {};
}

// "Careful" is not optimal play - it is a nervous keeper who does not want to
// be noticed. Random play is the floor; this is roughly the ceiling a first-
// time player reaches without knowing the tables.
function chooseCareful(S, choices) {
  const safe = choices.filter((ch) => {
    const fx = branchOf(S, ch);
    if (S.heat >= 3 && (fx.heat || 0) > 0) return false;
    if (S.entrainment >= 22 && (fx.entrainment || 0) > 0) return false;
    if (S.scarring >= 3 && (fx.scarring || 0) > 0) return false;
    return true;
  });
  return pick(safe.length ? safe : choices);
}

function playCard(S, card, ctxObj, policy) {
  const ch = policy === 'careful'
    ? chooseCareful(S, card.choices) : pick(card.choices);
  E.resolveChoice(S, card, ch, ctxObj || {});
}

function runOnce(policy) {
  const S = E.newState();
  const marks = { tier4: null, pigments3: null, heat3: null, unregistered2: null };
  const drawn = new Set();

  const note = () => {
    if (!marks.tier4 && Math.max(S.beacon_standing, S.chorus_standing) >= 4) marks.tier4 = S.day;
    const held = E.PIGMENTS.filter((p) => S.pigments[p]).length;
    if (!marks.pigments3 && held >= 3 && S.items.inks) marks.pigments3 = S.day;
    if (!marks.heat3 && S.heat >= 3) marks.heat3 = S.day;
    if (!marks.unregistered2 && E.unregistered(S) >= 2) marks.unregistered2 = S.day;
  };

  while (!S.ended && S.day <= E.TUNING.runLengthCap) {
    const spine = E.pendingSpine(S);
    if (spine.length) { drawn.add(spine[0].id); playCard(S, spine[0], {}, policy); }

    for (const group of ['wake']) {
      const c = E.draw(S, group);
      if (c) { drawn.add(c.id); playCard(S, c, {}, policy); }
    }
    if (S.flags.employed && !S.ended) {
      const rec = E.cardById('SL-001');
      if (E.eligible(S, rec)) {
        const usable = rec.choices.filter((ch) => {
          if (ch.test === 'unregistered == 0') return E.unregistered(S) === 0;
          if (ch.test === 'unregistered >= 1') return E.unregistered(S) >= 1;
          if (ch.test === 'unregistered <= concealment') return E.unregistered(S) >= 1;
          if (String(ch.test).includes('stone_on_person')) return !!S.flags.stone_on_person;
          return true;
        });
        // A careful keeper conceals while he can and attests when he can't.
        let ch = pick(usable);
        if (policy === 'careful') {
          const byText = (frag) => usable.find((c) => c.text.startsWith(frag));
          if (E.unregistered(S) === 0) ch = byText('Stand still') || ch;
          else if (E.unregistered(S) <= E.concealment(S)) ch = byText('Keep your arms') || ch;
          else ch = byText('Attest') || byText('Keep your arms') || ch;
        }
        drawn.add(rec.id);
        E.resolveChoice(S, rec, ch, {});
      }
      S.coin += E.TUNING.dutyPay;
      const d = E.draw(S, 'duty');
      if (d) { drawn.add(d.id); playCard(S, d, {}, policy); }
    }
    for (const slot of [1, 2]) {
      if (S.ended) break;
      const c = E.draw(S, pick(E.DECKS));
      if (c) { drawn.add(c.id); playCard(S, c, { slot }, policy); }
    }
    note();
    if (S.ended) break;

    const opts = E.sleepOptions(S).filter((o) => o.enabled);
    let key = 'natural';
    if (policy === 'natural' && S.day === 1) key = 'stone';
    if (policy === 'stone' || policy === 'careful') {
      key = (opts.find((o) => o.key === 'stone') || opts.find((o) => o.key === 'godsweed')
        || { key: 'natural' }).key;
    }
    E.doSleep(S, key);
    if (E.shouldDream(S, key) && !S.ended) {
      const c = E.draw(S, 'dream');
      if (c) { drawn.add(c.id); playCard(S, c, {}, policy); }
    }
    note();
    E.advanceDay(S);
  }
  if (!S.ended) S.ended = { family: null, cause: 'time' };
  return { S, marks, drawn, ending: E.epilogue(S).family, cause: S.ended.cause };
}

// --set k=v,k=v overrides TUNING for this invocation, so the pacing bar can be
// swept without editing the engine:
//   node prototype/simulate.mjs 400 --set threadSettleDays=12,standingSettleDays=4
const setArg = process.argv.find((a) => a.startsWith('--set='))
  || (process.argv.includes('--set') ? '--set=' + process.argv[process.argv.indexOf('--set') + 1] : '');
if (setArg) {
  setArg.slice('--set='.length).split(',').filter(Boolean).forEach((kv) => {
    const [k, v] = kv.split('=');
    if (!(k in E.TUNING)) throw new Error(`no TUNING key "${k}"`);
    E.TUNING[k] = Number(v);
  });
}

const N = Number(process.argv[2] || 300);
const seenEver = new Set();
const report = {};

for (const policy of ['careful', 'stone', 'natural']) {
  const rows = Array.from({ length: N }, () => runOnce(policy));
  rows.forEach((r) => r.drawn.forEach((id) => seenEver.add(id)));
  const med = (f) => {
    const v = rows.map(f).filter((x) => x !== null && x !== undefined).sort((a, b) => a - b);
    return v.length ? v[Math.floor(v.length / 2)] : null;
  };
  const rate = (f) => (100 * rows.filter(f).length / rows.length).toFixed(0) + '%';
  const endings = {};
  rows.forEach((r) => { endings[r.ending] = (endings[r.ending] || 0) + 1; });
  const causes = {};
  rows.forEach((r) => { causes[r.cause] = (causes[r.cause] || 0) + 1; });

  report[policy] = {
    'median run length (days)': med((r) => r.S.day - 1),
    'median day at tier 4': med((r) => r.marks.tier4),
    'reached tier 4': rate((r) => r.marks.tier4),
    'median day painting possible': med((r) => r.marks.pigments3),
    'painting became possible': rate((r) => r.marks.pigments3),
    'median day heat hits 3': med((r) => r.marks.heat3),
    'median final standing': med((r) => r.S.beacon_standing),
    endings, causes,
  };
}

console.log(JSON.stringify(report, null, 2));

const never = ctx.window.CARDS.map((c) => c.id).filter((id) => !seenEver.has(id));
console.log('\nnever drawn in ' + (N * 2) + ' runs:', never.length ? never.join(', ') : 'none');

console.log('\npacing bar (CLAUDE.md): run 30-50 days · tier 4 ~day 15 ·'
  + ' 3 pigments no earlier than day 20');
