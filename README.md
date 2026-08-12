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

`prototype/play.html` is a single self-contained file — all cards, engine and
UI inlined, no server, no build step, no dependencies, nothing beside it. Three
ways to play it:

1. **Download and open it.** On the GitHub page for `prototype/play.html`,
   click the download (⤓) button, then open the file. Double-clicking works;
   so does dragging it into a browser tab.
2. **GitHub Pages** (nicest URL, one-time setup). Repo Settings → Pages →
   Source: *Deploy from a branch* → pick the branch → `/ (root)` → Save. After
   a minute it serves at
   `https://neuroinkraw.github.io/literate-giggle/prototype/play.html`.
3. **A raw-HTML proxy**, no setup: take the file's `raw.githubusercontent.com`
   URL and swap the host for `raw.githack.com`. GitHub itself always serves
   `.html` as plain text, which is why the raw URL alone shows you source code
   instead of a game.

   Mind the ref: this branch name contains a slash, so the raw path is
   ambiguous and needs a `refs/heads/` prefix —
   `.../literate-giggle/refs/heads/claude/simple-game-creation-rpjkac/prototype/play.html`
   returns the file where the same path without the prefix 404s. Once this is
   merged to `main` the prefix stops mattering.

`prototype/index.html` is the same game with the scripts kept in separate
files; it is the version to edit, and it only works locally.

The debug panel (bottom left) shows the hidden stats and is off by default —
the point is feeling the hidden spine, not reading it.

## Working on it

    python3 prototype/build.py         # cards -> cards.js, and index -> play.html
    node prototype/simulate.mjs 600    # 600 runs per policy vs the pacing bar

The YAML in `cards/` is the source of truth, and `prototype/index.html` is the
UI's. `prototype/cards.js` and `prototype/play.html` are both generated and
committed so the game opens without tooling — **run build.py after editing any
card or the UI**, or the downloadable file will be stale. build.py also validates: unknown effect verbs, gated repeatable
deck cards (Hard Rule 3), and `day` prereqs outside the spine (Hard Rule 4) all
fail the build.

## Taking a run somewhere else

The footer shows a build stamp (`build <date> · <hash>`). If you are unsure
whether your browser is showing the current file, compare it against the stamp
in the repo's `prototype/play.html` — browsers and CDNs both cache this file
happily.

While playing, every decision can carry a note — the `+ note` link under any
resolved card, or just press `N` after choosing. Notes are optional and saved
into the transcript.

At any point (and at the end of a run) **copy transcript** puts the whole run on
the clipboard: every decision, every test that passed or failed, your notes, a
hidden-stat ledger for balance work, and the list of cards that never came up.
**download transcript** saves the same thing as a Markdown file.

`design/ai-briefing.md` is the companion piece — a self-contained primer to
paste into a fresh AI conversation before a transcript. It carries the Hard
Rules, the full state vector, the card format, every tuning dial and what
direction it moves, and a plain-English tour of the code. It is written so the
model never has to read this repo.

## Two documents that are proposals, not canon

- `design/mechanics-v0.md` — the numbers and closed vocabularies the design doc
  deliberately left open. Read §8b first; it is the pacing bar with measurements.
- `design/naming-proposals-v1.md` — island, towers, ranks, rituals. Named by
  §9.4's method. Cards use them provisionally; renaming is find-and-replace.
