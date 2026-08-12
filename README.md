# The Two Lighthouses (working title)

Quality-based narrative game. Solo dev + AI agents.
Start here -> CLAUDE.md (agent constitution), then design/master-design-v1.md.

    design/     the ratified design doc (single source of truth)
    cards/      YAML card pools + SCHEMA.md
    tasks/      agent-sized backlog
    playtest/   paper playtest protocol
    prototype/  the playable loop

Owner: Landon. Agents propose; Landon ratifies lore, names, endings,
and Hard Rule changes.

## Playing the prototype

Open `prototype/index.html` in a browser. No server, no build step, no
dependencies. The debug panel (bottom left) shows the hidden stats and is off
by default — the point is feeling the hidden spine, not reading it.

## Working on it

    python3 prototype/build.py         # cards/**/*.yaml -> prototype/cards.js
    node prototype/simulate.mjs 600    # 600 runs per policy vs the pacing bar

The YAML in `cards/` is the source of truth. `prototype/cards.js` is generated
and committed so the game opens without tooling — **run build.py after editing
any card.** build.py also validates: unknown effect verbs, gated repeatable
deck cards (Hard Rule 3), and `day` prereqs outside the spine (Hard Rule 4) all
fail the build.

## Two documents that are proposals, not canon

- `design/mechanics-v0.md` — the numbers and closed vocabularies the design doc
  deliberately left open. Read §8b first; it is the pacing bar with measurements.
- `design/naming-proposals-v1.md` — island, towers, ranks, rituals. Named by
  §9.4's method. Cards use them provisionally; renaming is find-and-replace.
