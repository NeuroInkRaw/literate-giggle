#!/usr/bin/env python3
"""Compile cards/**/*.yaml into prototype/cards.js.

The YAML in /cards is the human-authored source of truth. This script is the
only thing allowed to write cards.js. Run it after editing any card:

    python3 prototype/build.py

cards.js is committed so the prototype opens with no build step and no server.
"""

import datetime
import hashlib
import json
import pathlib
import sys

try:
    import yaml
except ImportError:
    sys.exit("PyYAML required:  pip install pyyaml")

ROOT = pathlib.Path(__file__).resolve().parent.parent
CARDS = ROOT / "cards"
OUT = ROOT / "prototype" / "cards.js"

VALID_EFFECTS = {
    "beacon_standing", "chorus_standing", "scarring", "registered_scarring",
    "heat", "firefly_trust", "dream_thread", "entrainment", "coin",
    "axis_nudge", "tether_nudge", "pigment", "item", "item_remove",
    "flag", "flag_clear", "unlock", "world_flag", "seen_by", "end_run",
    "register_sync", "coin_all",
}


def load():
    cards, problems = [], []
    for path in sorted(CARDS.rglob("*.yaml")):
        try:
            data = yaml.safe_load(path.read_text()) or []
        except yaml.YAMLError as exc:
            problems.append(f"{path.relative_to(ROOT)}: {exc}")
            continue
        if not isinstance(data, list):
            problems.append(f"{path.relative_to(ROOT)}: expected a YAML list")
            continue
        for card in data:
            card["source"] = str(path.relative_to(ROOT))
            # SCHEMA.md says once_per_run; §3 of the design doc says once.
            if card.pop("once", None):
                card["once_per_run"] = True
            card.setdefault("prereqs", {})
            card.setdefault("weight", 10)
            card.setdefault("choices", [])
            cards.append(card)
    return cards, problems


def validate(cards):
    """Structural checks plus the Hard Rules that are mechanically checkable.

    Returns (problems, warnings). Problems fail the build; warnings print but
    don't block it - `fail_flavor` coverage is a warning because a missing one
    degrades gracefully to silence, not to the wrong text, so it isn't worth
    blocking on. It used to degrade to a hardcoded "it did not go your way" on
    every single failed test in the game, which was the actual bug.
    """
    problems, warnings = [], []
    ids = {}
    for c in cards:
        cid = c.get("id")
        if not cid:
            problems.append(f"{c['source']}: card with no id")
            continue
        if cid in ids:
            problems.append(f"duplicate id {cid} ({c['source']} and {ids[cid]})")
        ids[cid] = c["source"]

        if not c.get("body_seed"):
            problems.append(f"{cid}: no body_seed")
        if not c["choices"]:
            problems.append(f"{cid}: no choices")

        for ch in c["choices"]:
            if "text" not in ch:
                problems.append(f"{cid}: choice with no text")
            if "test" in ch and "pass" not in ch:
                problems.append(f"{cid}: tested choice with no pass branch")
            if "test" in ch and "effect" in ch:
                problems.append(f"{cid}: choice has both test and effect")
            if "test" not in ch and "effect" not in ch:
                problems.append(f"{cid}: untested choice with no effect")
            if "test" in ch and not ch.get("fail_flavor") and cid != "SL-001":
                # SL-001 exempt: the podium has its own two-line fallback
                # ("He finds it." / "He finds nothing.") baked into the UI,
                # since it's the one place a stock line still fits the scene.
                warnings.append(f"{cid}: tested choice with no fail_flavor "
                                 f"({ch.get('text', '?')[:40]!r})")
            for branch in ("pass", "fail", "effect"):
                for key in (ch.get(branch) or {}):
                    if key not in VALID_EFFECTS:
                        problems.append(
                            f"{cid}: unknown effect '{key}' "
                            f"(see design/mechanics-v0.md §10)")

        # Hard Rule 3: deck storylets must be drawable at any state.
        # Arc and once_per_run cards are exempt - they advance by state
        # check (SCHEMA.md) and would otherwise repeat forever.
        exempt = c.get("type") == "arc" or c.get("once_per_run")
        if c.get("deck") and c["prereqs"] and not exempt:
            problems.append(
                f"{cid}: repeatable deck card is gated at the card level "
                f"(Hard Rule 3 - gate the choice instead)")

        # Hard Rule 4: no day-banded pools. day is legal only on the spine.
        gated_on_day = "day" in c["prereqs"] or "day" in str(
            c["prereqs"].get("expr", ""))
        if gated_on_day and c.get("pool") not in ("spine", "wake"):
            problems.append(f"{cid}: 'day' prereq outside the spine (Hard Rule 4)")
        if gated_on_day and c.get("pool") == "wake" and not c.get("once_per_run"):
            problems.append(f"{cid}: repeating wake card with a 'day' prereq")

    return problems, warnings


def build_stamp(content):
    """Date plus a hash of the bundle itself.

    Deliberately not the git commit: a commit stamp can never describe its own
    commit, and the question this answers is "is the file in my browser the
    same file that is in the repo?" - which is a content question.
    """
    digest = hashlib.sha256(content.encode()).hexdigest()[:8]
    return f"{datetime.date.today().isoformat()} · {digest}"


def bundle():
    """Inline cards.js and engine.js into index.html -> play.html.

    One file with no relative dependencies, so it plays from anywhere: a
    githack/Pages URL, a download, an email attachment, a phone. index.html
    stays the editable source; play.html is generated and committed.
    """
    html = (ROOT / "prototype" / "index.html").read_text()
    for name in ("cards.js", "engine.js"):
        js = (ROOT / "prototype" / name).read_text()
        # A literal </script> inside a string would close the tag early.
        js = js.replace("</script", r"<\/script")
        tag = f'<script src="{name}"></script>'
        if tag not in html:
            raise SystemExit(f"index.html no longer has {tag}")
        html = html.replace(tag, f"<script>\n{js}\n</script>")
    html = html.replace(
        "<title>The Two Lighthouses — prototype</title>",
        "<title>The Two Lighthouses — prototype</title>\n"
        "<!-- GENERATED by prototype/build.py from index.html + cards.js +\n"
        "     engine.js. Do not edit; edit those and rebuild. -->")

    # Stamp the build into the footer. Without this there is no way to tell a
    # freshly downloaded play.html from one cached by a browser or a CDN, and
    # "is this actually the new build?" is otherwise unanswerable by looking.
    html = html.replace(">dev build (index.html)<",
                        f">build {build_stamp(html)}<")
    out = ROOT / "prototype" / "play.html"
    out.write_text(html)
    return out, len(html)


def main():
    cards, problems = load()
    more_problems, warnings = validate(cards)
    problems += more_problems
    if problems:
        print("Card problems:", file=sys.stderr)
        for p in problems:
            print("  -", p, file=sys.stderr)
        sys.exit(1)
    if warnings:
        print(f"{len(warnings)} warning(s):", file=sys.stderr)
        for w in warnings:
            print("  -", w, file=sys.stderr)

    OUT.write_text(
        "// GENERATED by prototype/build.py - do not edit.\n"
        "// Source of truth is the YAML in /cards.\n"
        "window.CARDS = " + json.dumps(cards, indent=1) + ";\n")
    bundled, size = bundle()
    by_group = {}
    for c in cards:
        by_group.setdefault(c.get("pool") or c.get("deck") or "?", []).append(c)
    print(f"wrote {OUT.relative_to(ROOT)}: {len(cards)} cards")
    for g in sorted(by_group):
        print(f"  {g:8} {len(by_group[g])}")
    print(f"wrote {bundled.relative_to(ROOT)}: {size // 1024} KB, self-contained")


if __name__ == "__main__":
    main()
