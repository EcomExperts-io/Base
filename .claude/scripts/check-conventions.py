#!/usr/bin/env python3
"""Mechanical checks for the conventions in .claude/rules that a grep can decide.

Usage
-----
  check-conventions.py --files <paths...>   report on these working-tree files; blocks only with --block
  check-conventions.py --staged             pre-commit: added files block, modified files warn
  check-conventions.py --changed            working tree vs HEAD (the Stop hook): new files block
  check-conventions.py --all                every tracked theme file, report only; also sweeps docs/ for orphan pages
  --block   with --files, --changed or --all, exit 1 on blocking findings; the banner reads BLOCKED only when the run
            exits 1, and NOT BLOCKED HERE, BLOCKS AT COMMIT otherwise
  --quiet   print nothing when there is nothing to say

Notes:
- A finding blocks only with error severity in a NEW file; modified files are reported, never gated (older code predates the rules).
- NEW means the same in every mode: the file does not exist on the base branch. The base is the merge-base of HEAD and the
  trunk (origin's default branch, else development, develop, main, master or staging); with no trunk found, it is HEAD.
- A store adds its own pattern checks in .claude/this-store/checks.json, a list of
  {"id", "files", "pattern", "severity", "why", "rule"}: `files` is a glob or a list of globs, `pattern` a regular
  expression, `rule` the .claude/rules/this-store-*.md it serves. They report as `store:<id>` under the same blocking
  rule as the built-in ones; an entry that cannot be used is named and fails a blocking run.
- Two checks catch a 500 on every route that Theme Check does not: a `range` with fewer than three steps, and a `t:`
  key left in a template value.
"""

import fnmatch
import glob
import json
import os
import re
import subprocess
import sys

THEME_DIRS = ("sections/", "snippets/", "assets/", "layout/", "templates/",
              "locales/", "config/", "blocks/")

# Files whose job is to hold the merchant's raw values; hex is not a finding there. snippets/css-variables.liquid is
# deliberately not here: a literal hex in it is a brand colour no merchant setting controls.
TOKEN_FILES = {"config/settings_schema.json", "config/settings_data.json"}

# ---------------------------------------------------------------------------
# rule definitions — id, severity, one-line reason, and the rule file it serves
# ---------------------------------------------------------------------------
RULES = {
    "css-max-width-query": ("error", "mobile-first: media queries are `min-width` only", "css-standards.md"),
    "css-raw-hex":         ("warn",  "use a `var(--color-*)` token, not a raw hex", "css-standards.md"),
    "css-color-triplet":   ("error", "a `--color-*` token is a real colour: `var(--color-text)` bare, `color-mix(in srgb, var(--color-text) 20%, transparent)` for alpha — not `rgb(var(…))` / `rgba(var(…), a)`, which now paints nothing", "css-standards.md"),
    "legacy-foundation-class": ("warn", "a class the theme no longer defines: `palette-{{ scheme }}` for `color-{{ scheme }}`, `container` for `page-width`, `section-spacing` plus the `--section-padding-*` properties for `section-{{ section.id }}-padding`; `gradient` is gone", "css-in-markup.md"),
    "css-important":       ("warn",  "`!important` needs a comment on the same or previous line saying why", "css-standards.md"),
    "js-domcontentloaded": ("error", "wrap the logic in a custom element; no `DOMContentLoaded`", "javascript-standards.md"),
    "js-focusout-closes": ("error", "a panel that closes when focus leaves it must stay open when focus moves to an element around it: a press on a label's words focuses the page's `<main>`, and closing then swallows the click; add `&& !next.contains(this)`", "javascript-standards.md"),
    "js-jquery":           ("error", "jQuery is never added to this codebase", "rules-of-engagement.md"),
    "liquid-stylesheet-tag": ("error", "sections load CSS with `asset_url | stylesheet_tag` and JS as type=\"module\", not `{% stylesheet %}` / `{% javascript %}`", "sections.md"),
    "liquid-script-not-module": ("warn", "section and snippet scripts load as `type=\"module\"`", "sections.md"),
    "liquid-output-in-string": ("error", "an output tag inside a Liquid string literal is a parse error — every route 500s", "liquid.md"),
    "liquid-raw-in-comment": ("error", "`{% raw %}` inside `{% comment %}` unbalances the comment — every route 500s", "liquid.md"),
    "schema-range-steps":  ("error", "a `range` needs at least 3 steps between min and max or the theme upload fails", "schemas.md"),
    "template-t-key":      ("error", "Shopify does not resolve `t:` in template values — the key path renders to the customer", "templates.md"),
    "css-noscript-display": ("error", "a rule gives a `<noscript>` element a `display` outside `@media (scripting: none)`: with scripts on, a `<noscript>` holds its markup as text, and the page prints it", "javascript-standards.md"),
    "section-asset-shared": ("error", "a `section-*` asset is loaded by more than one section; rename to `component-*` or confirm the sections are one feature", "naming-conventions.md"),
    # --- upload-time and editor-time traps Theme Check does not report ---
    "css-duplicate-block": ("warn", "this run of lines repeats an earlier block in the same file; the later copy silently wins — delete it", "css-standards.md"),
    "schema-t-key-missing": ("error", "a `t:` key in the schema has no entry in locales/en.default.schema.json — the theme editor shows a missing-translation label", "localization.md"),
    "liquid-t-key-missing": ("error", "a `| t` key has no entry in locales/en.default.json — the key path renders as visible text", "localization.md"),
    "locale-key-unused": ("error", "a locale key is referenced nowhere in the theme — delete it, or use it", "locales.md"),
    "schema-picker-setting-twice": ("error", "only one `product` and one `link_list` setting in a section's own settings uploads; put the second picker in a block", "schemas.md"),
    "schema-visible-if-resource": ("error", "Shopify rejects `visible_if` on an `article_list` or `blog` setting at upload; Theme Check passes it", "schemas.md"),
    # --- how much a section or block exposes (schemas.md, "How much to expose")
    "schema-font-below-theme": ("error", "fonts are picked once in theme settings; a section or block never carries a `font_picker`", "schemas.md"),
    "schema-free-colour": ("error", "a section or block takes its colours from `color_scheme`; a free `color` setting lets a merchant leave the design", "schemas.md"),
    "schema-design-setting": ("error", "part of the design, not a setting: radius, shadow, border width, letter spacing, font family or weight, text case, or a font size as a free number (offer a named size instead)", "schemas.md"),
    "schema-settings-count": ("warn", "more settings than the guide (15 in a section, 6 in a block): move parts into blocks, hide groups with `visible_if`, or put each one through the five questions again", "schemas.md"),
    "schema-section-block": ("error", "a block defined inside a section: it cannot be reused or nested, and it cannot sit beside a theme block; give it a file in blocks/ (underscore prefix if it belongs to this section only)", "blocks.md"),
    "schema-accepts-any-block": ("warn", "`@theme` lets a merchant add every block of the theme here; name the blocks this section was designed and tested with, or say in a Liquid comment why any block fits", "blocks.md"),
    "schema-setting-unused": ("error", "a setting no Liquid in the theme reads: the merchant changes it and nothing happens — wire it up or delete it, with its value in any template", "schemas.md"),
    "shipped-comment-names-tooling": ("error", "a comment in a shipped file names `.claude/` or links to a web address: the merchant gets neither file nor page, and a reviewer reads a link as an outside dependency", "assets.md"),
    "docs-orphan-page": ("warn", "a docs page describes a section or snippet that no longer exists — delete or rewrite it", "living-documents.md"),
    "template-setting-unknown": ("warn", "a template sets a key its section or block schema does not define — Shopify drops it silently on upload", "templates.md"),
    # --- what a review reports on every change. Errors still block only in a file the change adds.
    "css-hardcoded-length": ("warn", "px/rem values are set on a namespaced custom property first, then used (`--x-gap: 16px;` … `gap: var(--x-gap)`)", "css-standards.md"),
    "css-physical-property": ("warn", "use the logical property (`padding-inline`, `margin-block-start`, `inset-inline-end`, `text-align: start`) for RTL", "css-standards.md"),
    "a11y-css-order": ("error", "`order` makes visual order differ from DOM and tab order (WCAG 2.4.3); reorder the markup instead", "accessibility.md"),
    "a11y-nowrap": ("warn", "`white-space: nowrap` on text can overflow at 200% zoom or in a longer locale (WCAG 1.4.10); let it wrap or justify why", "accessibility.md"),
    "a11y-focus-outline-none": ("error", "a `:focus` rule removes the outline and replaces it with nothing (WCAG 2.4.7); style `:focus-visible` with a visible outline", "accessibility.md"),
    "a11y-motion-no-reduced-motion": ("warn", "an infinite animation with no `prefers-reduced-motion: reduce` override in the file (WCAG 2.3.3)", "accessibility.md"),
    "a11y-div-as-button": ("error", "a click handler on a div, span, li or href-less `<a>`: not focusable, not keyboard-operable — use `<button type=\"button\">`", "accessibility.md"),
    "a11y-img-no-alt": ("error", "an `<img>` with no `alt` attribute at all; `alt=\"\"` when decorative, the merchant value escaped otherwise", "accessibility.md"),
    "security-unescaped-metafield-attr": ("error", "a metafield output inside a quoted attribute without `| escape` can inject markup", "accessibility.md"),
    # --- commerce first: the cart engine owns every cart mutation.
    "js-raw-cart-request": ("error", "a request to /cart/add, /cart/change or /cart/clear outside assets/cart.js bypasses the queue, the section render and `cart:change`; use `window.Cart.add/change`", "javascript-standards.md"),
    "js-raw-cart-update": ("warn", "a request to /cart/update outside assets/cart.js: allowed for a form that then calls `Cart.refresh()` (the discount form), wrong anywhere else", "javascript-standards.md"),
}

# A locale file that cannot be read or parsed switches the key checks off
# rather than reporting every key as missing.
LOCALE_SCHEMA = "locales/en.default.schema.json"
LOCALE_RUNTIME = "locales/en.default.json"

# A repeated stylesheet block is only worth reporting at a size no two rules
# reach by coincidence: 40 is well over any legitimate repeat of a short reset.
DUP_RUN = 40

SEVERITY_ORDER = {"error": 0, "warn": 1}

# Translation keys are checked across the whole theme, so a missing or unused key blocks wherever it is: an old
# file is no excuse for a label that shows its key path, and a key nothing reads is dead weight in every language.
ALWAYS_BLOCK = {"locale-key-unused", "liquid-t-key-missing", "schema-t-key-missing", "css-noscript-display",
                "shipped-comment-names-tooling"}


class Finding:
    __slots__ = ("path", "line", "rule", "detail")

    def __init__(self, path, line, rule, detail=""):
        self.path, self.line, self.rule, self.detail = path, line, rule, detail

    @property
    def severity(self):
        return RULES[self.rule][0]


def line_of(text, pos):
    return text.count("\n", 0, pos) + 1


def git(*args):
    return subprocess.run(["git", *args], capture_output=True, text=True, check=True).stdout


def repo_root():
    return git("rev-parse", "--show-toplevel").strip()


TRUNKS = ("development", "develop", "main", "master", "staging")
_BASE = []


def base_ref():
    """The commit a file must be absent from to count as new: merge-base of HEAD and the trunk, else HEAD."""
    if _BASE:
        return _BASE[0]
    run = lambda *a: subprocess.run(["git", *a], capture_output=True, text=True)
    refs = run("for-each-ref", "--format=%(refname)", "refs/remotes/origin", "refs/heads").stdout.split()
    head = run("symbolic-ref", "-q", "refs/remotes/origin/HEAD").stdout.strip()
    ordered = ([head] if head else []) + [
        r for prefix in ("refs/remotes/origin/", "refs/heads/") for t in TRUNKS
        for r in refs if r.lower() == prefix + t]
    base = "HEAD"
    for ref in ordered:
        mb = run("merge-base", "HEAD", ref)
        if mb.returncode == 0 and mb.stdout.strip():
            base = mb.stdout.strip()
            break
    _BASE.append(base)
    return base


def is_new(path):
    """True when the path does not exist on the base branch."""
    return subprocess.run(["git", "cat-file", "-e", f"{base_ref()}:{path}"], capture_output=True).returncode != 0


def is_theme_file(path):
    return path.startswith(THEME_DIRS)


def read(path):
    try:
        return open(path, encoding="utf-8", errors="replace").read()
    except OSError:
        return None


# ---------------------------------------------------------------------------
# CSS — runs on .css files and on the CSS blocks inside .liquid files
# ---------------------------------------------------------------------------
def blank_css_comments(text):
    """Replace every `/* … */` body with spaces, keeping newlines, so a comment about an avoided pattern is not
    reported as a use of it. Blanking keeps every byte offset, so `line_of` and the CSS-in-Liquid `offset` stay exact."""
    return re.sub(r"/\*.*?\*/", lambda m: re.sub(r"[^\n]", " ", m.group(0)), text, flags=re.S)


COLOR_TRIPLET_RE = re.compile(r"\brgba?\(\s*var\(\s*--color-")


STORE_CHECKS = ".claude/this-store/checks.json"
STORE_RULE_PREFIX = "this-store-"


class Finding:
    __slots__ = ("path", "line", "rule", "detail")

    def __init__(self, path, line, rule, detail=""):
        self.path, self.line, self.rule, self.detail = path, line, rule, detail

    @property
    def severity(self):
        return RULES[self.rule][0]


def line_of(text, pos):
    return text.count("\n", 0, pos) + 1


def git(*args):
    return subprocess.run(["git", *args], capture_output=True, text=True, check=True).stdout


def repo_root():
    return git("rev-parse", "--show-toplevel").strip()


TRUNKS = ("development", "develop", "main", "master", "staging")
_BASE = []


def base_ref():
    """The commit a file must be absent from to count as new: merge-base of HEAD and the trunk, else HEAD."""
    if _BASE:
        return _BASE[0]
    run = lambda *a: subprocess.run(["git", *a], capture_output=True, text=True)
    refs = run("for-each-ref", "--format=%(refname)", "refs/remotes/origin", "refs/heads").stdout.split()
    head = run("symbolic-ref", "-q", "refs/remotes/origin/HEAD").stdout.strip()
    ordered = ([head] if head else []) + [
        r for prefix in ("refs/remotes/origin/", "refs/heads/") for t in TRUNKS
        for r in refs if r.lower() == prefix + t]
    base = "HEAD"
    for ref in ordered:
        mb = run("merge-base", "HEAD", ref)
        if mb.returncode == 0 and mb.stdout.strip():
            base = mb.stdout.strip()
            break
    _BASE.append(base)
    return base


def is_new(path):
    """True when the path does not exist on the base branch."""
    return subprocess.run(["git", "cat-file", "-e", f"{base_ref()}:{path}"], capture_output=True).returncode != 0


def is_theme_file(path):
    return path.startswith(THEME_DIRS)


def read(path):
    try:
        return open(path, encoding="utf-8", errors="replace").read()
    except OSError:
        return None


# ---------------------------------------------------------------------------
# the store's own checks — pattern checks a store adds without editing this script
# ---------------------------------------------------------------------------
def load_store_checks(path=STORE_CHECKS, rules_dir=".claude/rules"):
    """Returns (checks, problems). A usable entry is registered in RULES as `store:<id>`; an unusable one is
    described in `problems` and skipped, so one bad line never switches the others off."""
    raw = read(path)
    if raw is None:
        return [], []
    try:
        entries = json.loads(raw)
    except ValueError as e:
        return [], [f"{path}: not valid JSON — {e}"]
    if not isinstance(entries, list):
        return [], [f"{path}: must be a list of checks"]
    checks, problems, seen = [], [], set()
    for i, e in enumerate(entries, 1):
        where = f"{path}: entry {i}"
        if not isinstance(e, dict):
            problems.append(f"{where}: must be an object")
            continue
        cid = str(e.get("id", "")).strip()
        where = f"{where} (`{cid}`)" if cid else where
        globs = e.get("files")
        globs = [globs] if isinstance(globs, str) else globs
        why = str(e.get("why", "")).strip()
        rule = str(e.get("rule", "")).strip()
        if not re.fullmatch(r"[a-z0-9][a-z0-9-]*", cid):
            problems.append(f"{where}: `id` must be lowercase words joined by hyphens")
        elif cid in seen:
            problems.append(f"{where}: `id` is used twice")
        elif not (isinstance(globs, list) and globs and all(isinstance(g, str) and g for g in globs)):
            problems.append(f"{where}: `files` must be a glob or a list of globs, such as \"sections/*.liquid\"")
        elif e.get("severity") not in SEVERITY_ORDER:
            problems.append(f"{where}: `severity` must be \"error\" or \"warn\"")
        elif not why:
            problems.append(f"{where}: `why` is empty — one line saying what breaks")
        elif not (rule.startswith(STORE_RULE_PREFIX) and rule.endswith(".md") and os.path.isfile(os.path.join(rules_dir, rule))):
            problems.append(f"{where}: `rule` must name an existing {rules_dir}/{STORE_RULE_PREFIX}*.md")
        else:
            try:
                rx = re.compile(str(e.get("pattern", "")), re.M)
            except re.error as err:
                problems.append(f"{where}: `pattern` is not a valid regular expression — {err}")
                continue
            if not rx.pattern or rx.search(""):
                problems.append(f"{where}: `pattern` is empty or matches nothing-at-all, so it would flag every file")
                continue
            seen.add(cid)
            RULES[f"store:{cid}"] = (e["severity"], why, rule)
            checks.append((f"store:{cid}", globs, rx))
    return checks, problems


def scan_store_checks(path, text, checks, findings):
    for rule_id, globs, rx in checks:
        if not any(fnmatch.fnmatch(path, g) for g in globs):
            continue
        for m in rx.finditer(text):
            findings.append(Finding(path, line_of(text, m.start()), rule_id))


def scan_docs_orphans(deleted, findings, sweep=False):
    """A docs page for a section or snippet that no longer exists: docs/sections/x.md needs sections/x.liquid.
    Reported for the files this change deletes, or for every orphan on a sweep. index.md is the folder's overview
    page, not a page for a file, so it needs no source."""
    for kind in ("sections", "snippets"):
        for page in sorted(glob.glob(f"docs/{kind}/*.md")):
            if os.path.basename(page) == "index.md":
                continue
            src = f"{kind}/{os.path.basename(page)[:-3]}.liquid"
            if os.path.exists(src):
                continue
            if sweep or src in deleted:
                findings.append(Finding(page, 1, "docs-orphan-page", f"{src} does not exist"))


def scan_color_triplets(path, text, findings, offset=0):
    """`rgb(var(--color-…))` and `rgba(var(--color-…), a)`: the form the tokens needed while they held comma-separated
    channels. They hold real colours now, so the wrapper makes the declaration invalid and nothing paints.
    ONE finding per file with a count; `text` has its comments blanked by the caller."""
    lines = [offset + line_of(text, m.start()) for m in COLOR_TRIPLET_RE.finditer(text)]
    if lines:
        shown = ", ".join(str(n) for n in lines[:5])
        more = f" … and {len(lines) - 5} more" if len(lines) > 5 else ""
        findings.append(Finding(path, lines[0], "css-color-triplet", f"{len(lines)} use(s), line(s) {shown}{more}"))


def scan_css(path, text, findings, offset=0, hex_check=True, triplet_check=True):
    raw_lines = text.split("\n")
    text = blank_css_comments(text)

    # A Liquid file runs this once over the whole file instead, so a `style` attribute is covered too.
    if triplet_check:
        scan_color_triplets(path, text, findings, offset)

    for m in re.finditer(r"@media[^{]*max-width", text):
        findings.append(Finding(path, offset + line_of(text, m.start()), "css-max-width-query"))

    if hex_check:
        # Only a hex in a property VALUE counts — `#product-grid` is an id selector.
        for m in re.finditer(r":[^;{}\n]*?(#[0-9a-fA-F]{3,8})\b", text):
            snippet = text[max(0, m.start() - 40):m.end()]
            if "url(" in snippet:
                continue
            findings.append(Finding(path, offset + line_of(text, m.start(1)), "css-raw-hex", m.group(1)))

    # The `!important` itself is looked for in the blanked text, so one inside
    # a comment is not a finding. The comment that excuses it is looked for in
    # the ORIGINAL lines: after blanking there is no `/*` left anywhere.
    lines = text.split("\n")
    for i, ln in enumerate(lines):
        if "!important" in ln:
            raw, prev = raw_lines[i], (raw_lines[i - 1] if i else "")
            if "/*" not in raw and "/*" not in prev and "//" not in raw:
                findings.append(Finding(path, offset + i + 1, "css-important"))

    scan_css_duplicates(path, raw_lines, findings, offset)
    scan_css_declarations(path, text, findings, offset)


LENGTH_RE = re.compile(r"(?<![\w.-])(\d*\.?\d+)(px|rem)\b")
DECL_RE = re.compile(r"(?<![\w-])([a-zA-Z-]+)\s*:\s*([^;{}]+);")
PHYSICAL_RE = re.compile(
    r"^(?:(?:margin|padding)-(?:top|bottom|left|right)|border-(?:top|bottom|left|right)(?:-(?:width|color|style))?"
    r"|top|bottom|left|right)$")
BLOCK_RE = re.compile(r"([^{}]+)\{([^{}]*)\}")


def scan_css_declarations(path, text, findings, offset=0):
    """Declaration-level CSS findings. Lengths and physical properties are ONE finding per file with a count,
    the way the review policy asks a reviewer to report them."""
    hard, phys = [], []
    for m in DECL_RE.finditer(text):
        prop, value = m.group(1).lower(), m.group(2).strip()
        line = offset + line_of(text, m.start())
        if prop.startswith("--") or prop in ("content",):
            continue
        # Lengths: anything over 2px. Hairlines, 1px borders and a 2px
        # outline-offset are universal values, not design tokens.
        lengths = [(float(n), u) for n, u in LENGTH_RE.findall(value)]
        if any(u == "rem" or n > 2 for n, u in lengths):
            hard.append((line, f"{prop}: {value}"))
        if prop == "order":
            findings.append(Finding(path, line, "a11y-css-order", f"{prop}: {value}"))
        elif prop == "white-space" and "nowrap" in value:
            findings.append(Finding(path, line, "a11y-nowrap"))
        elif PHYSICAL_RE.match(prop):
            phys.append((line, f"{prop}: {value}"))
        elif prop == "text-align" and re.match(r"(left|right)\b", value):
            phys.append((line, f"{prop}: {value}"))
        elif prop in ("margin", "padding"):
            # A one-value shorthand is symmetric and RTL-safe. Two or more
            # values set sides by physical position.
            parts = [p for p in value.split() if p != "!important"]
            if len(parts) >= 2:
                phys.append((line, f"{prop}: {value}"))
    for items, rule in ((hard, "css-hardcoded-length"), (phys, "css-physical-property")):
        if items:
            shown = "; ".join(v for _, v in items[:3])
            more = f" … and {len(items) - 3} more" if len(items) > 3 else ""
            findings.append(Finding(path, items[0][0], rule, f"{len(items)} declaration(s): {shown}{more}"))

    for m in BLOCK_RE.finditer(text):
        selector, body = m.group(1), m.group(2)
        if ":focus" not in selector or "focus-visible)" in selector:
            continue
        outlines = [v.strip() for v in re.findall(r"(?<![\w-])outline\s*:\s*([^;]+)", body)]
        if outlines and all(v in ("none", "0") for v in outlines) and "box-shadow" not in body:
            findings.append(Finding(path, offset + line_of(text, m.start(2)), "a11y-focus-outline-none",
                                    selector.strip().splitlines()[-1].strip()[:60]))

    m = re.search(r"animation[^;{}]*\binfinite\b", text)
    if m and "prefers-reduced-motion" not in text:
        findings.append(Finding(path, offset + line_of(text, m.start()), "a11y-motion-no-reduced-motion"))


def scan_css_duplicates(path, lines, findings, offset=0):
    """A run of DUP_RUN lines that already appeared earlier in the file: an edit to the first copy is silently
    overridden by the second. Whole-line comparison after stripping indentation; a window needs ten distinct non-blank
    lines so closing braces and blank lines never count."""
    stripped = [ln.strip() for ln in lines]
    seen = {}
    i = 0
    while i + DUP_RUN <= len(stripped):
        window = tuple(stripped[i:i + DUP_RUN])
        if len({w for w in window if w}) < 10:
            i += 1
            continue
        first = seen.setdefault(window, i)
        if first + DUP_RUN <= i:
            j = i + DUP_RUN
            while j < len(stripped) and first + (j - i) < i and stripped[j] == stripped[first + (j - i)]:
                j += 1
            findings.append(Finding(path, offset + i + 1, "css-duplicate-block",
                                    f"{j - i} lines repeat lines {offset + first + 1}–{offset + first + (j - i)}"))
            i = j
            continue
        i += 1


# ---------------------------------------------------------------------------
# Liquid
# ---------------------------------------------------------------------------
STYLE_BLOCK_RE = re.compile(
    r"(\{%-?\s*style(?:sheet)?\s*-?%\}|<style[^>]*>)(.*?)(\{%-?\s*endstyle(?:sheet)?\s*-?%\}|</style>)", re.S)
SCHEMA_RE = re.compile(r"\{%-?\s*schema\s*-?%\}(.*?)\{%-?\s*endschema\s*-?%\}", re.S)
COMMENT_RE = re.compile(r"\{%-?\s*comment\s*-?%\}(.*?)\{%-?\s*endcomment\s*-?%\}", re.S)
# `'{{ amount }}'` inside a tag: a string literal that contains an output tag.
OUTPUT_IN_STRING_RE = re.compile(r"\{%-?[^%]*?(['\"])[^'\"\n]*\{\{[^'\"\n]*\1", re.S)
SCRIPT_TAG_RE = re.compile(r"<script\b[^>]*\basset_url\b[^>]*>", re.I)


def parse_json_tolerant(raw):
    """Shopify tolerates trailing commas and /* */ comments; strict json does not."""
    raw = re.sub(r"/\*.*?\*/", "", raw, flags=re.S)
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        pass
    try:
        return json.loads(re.sub(r",(\s*[}\]])", r"\1", raw))
    except json.JSONDecodeError:
        return None


_LOCALES = {}


def locale(path):
    """The parsed locale file, or None when it is absent or unparsable."""
    if path not in _LOCALES:
        text = read(path)
        _LOCALES[path] = parse_json_tolerant(text) if text else None
    return _LOCALES[path]


def key_exists(tree, key):
    node = tree
    for part in key.split("."):
        if not isinstance(node, dict) or part not in node:
            return False
        node = node[part]
    return True


def scan_schema_t_keys(path, text, findings, offset=0):
    """Every `t:` value in a schema must resolve in the schema locale. The contract check verifies only the SHAPE
    of a label; a typo, a renamed section or a key nobody added shows only when a merchant opens the theme editor."""
    tree = locale(LOCALE_SCHEMA)
    if not isinstance(tree, dict):
        return
    for m in re.finditer(r'"t:([A-Za-z0-9_.\-]+)"', text):
        if not key_exists(tree, m.group(1)):
            findings.append(Finding(path, offset + line_of(text, m.start()), "schema-t-key-missing", m.group(1)))


T_FILTER_RE = re.compile(r"""(['"])([A-Za-z0-9_.\-]+)\1\s*\|\s*t\b""")


def scan_runtime_t_keys(path, text, findings):
    """Every literal `'key' | t` must resolve in the runtime locale. A key built with `append` is skipped, not reported;
    Liquid comments and the schema block are blanked first."""
    tree = locale(LOCALE_RUNTIME)
    if not isinstance(tree, dict):
        return
    blanked = COMMENT_RE.sub(lambda m: re.sub(r"[^\n]", " ", m.group(0)), text)
    blanked = SCHEMA_RE.sub(lambda m: re.sub(r"[^\n]", " ", m.group(0)), blanked)
    for m in T_FILTER_RE.finditer(blanked):
        if not key_exists(tree, m.group(2)):
            findings.append(Finding(path, line_of(blanked, m.start()), "liquid-t-key-missing", m.group(2)))


# Setting ids that name a part of the design. Matched on the id because the type alone (a `range`, a `select`)
# says nothing; an id is the theme's own word for what the setting does.
DESIGN_SETTING_ID = re.compile(r"radius|corner|shadow|border_width|letter_spacing|font_family|font_weight|text_transform|uppercase")
FREE_SIZE_ID = re.compile(r"font_size|text_size|heading_size")
SETTINGS_GUIDE = {"section": 15, "block": 6}


def scan_schema(path, text, findings):
    m = SCHEMA_RE.search(text)
    if not m:
        return
    offset = line_of(text, m.start())
    scan_schema_t_keys(path, m.group(1), findings, offset=offset - 1)
    schema = parse_json_tolerant(m.group(1))
    if not isinstance(schema, dict):
        return

    def walk(settings, where, section_level):
        pickers = {"product": [], "link_list": []}
        inputs = [s for s in settings or [] if isinstance(s, dict) and s.get("type") not in ("header", "paragraph")]
        guide = SETTINGS_GUIDE["section" if section_level else "block"]
        if len(inputs) > guide:
            findings.append(Finding(path, offset, "schema-settings-count", f"{where}: {len(inputs)} settings, guide {guide}"))
        for s in settings or []:
            if not isinstance(s, dict):
                continue
            kind, ident = s.get("type"), str(s.get("id") or "")
            if kind == "font_picker":
                findings.append(Finding(path, offset, "schema-font-below-theme", f'{where}: id "{ident}"'))
            if kind in ("color", "color_background"):
                findings.append(Finding(path, offset, "schema-free-colour", f'{where}: id "{ident}"'))
            if DESIGN_SETTING_ID.search(ident) or (kind == "range" and FREE_SIZE_ID.search(ident)):
                findings.append(Finding(path, offset, "schema-design-setting", f'{where}: id "{ident}" ({kind})'))
            if s.get("type") == "range":
                try:
                    lo, hi, step = float(s.get("min", 0)), float(s.get("max", 0)), float(s.get("step", 1))
                except (TypeError, ValueError):
                    continue
                if step <= 0 or (hi - lo) / step < 3:
                    findings.append(Finding(path, offset, "schema-range-steps",
                                            f'id "{s.get("id")}" min {s.get("min")} max {s.get("max")} step {s.get("step", 1)}'))
            if s.get("type") in pickers:
                pickers[s.get("type")].append(str(s.get("id")))
            # Only the two types Shopify has been seen to reject. Other resource
            # pickers were not tested; do not widen this on a guess.
            if s.get("type") in ("article_list", "blog") and "visible_if" in s:
                findings.append(Finding(path, offset, "schema-visible-if-resource",
                                        f'{where}: id "{s.get("id")}" ({s.get("type")})'))
        # Section-level only: a block may carry several product settings and
        # still upload (the shop-the-look block has four). Only the two types
        # Shopify has been seen to reject; do not widen this on a guess.
        for kind, ids in pickers.items():
            if section_level and len(ids) > 1:
                findings.append(Finding(path, offset, "schema-picker-setting-twice",
                                        f'{where}: {kind} ids {", ".join(ids)}'))

    # A theme block's own settings are a block's settings: the one-picker limit is on a section's settings only.
    walk(schema.get("settings"), "block settings" if path.startswith("blocks/") else "section settings",
         not path.startswith("blocks/"))
    for b in schema.get("blocks") or []:
        if isinstance(b, dict):
            walk(b.get("settings"), f'block "{b.get("type")}"', False)
            kind = str(b.get("type") or "")
            if not path.startswith("sections/"):
                continue
            # A reference to a theme block is a bare type with a file in blocks/; a block that carries its own
            # settings, or names no file, is defined here.
            if kind and not kind.startswith("@") and (
                    "settings" in b or not os.path.exists(os.path.join("blocks", kind + ".liquid"))):
                findings.append(Finding(path, offset, "schema-section-block", f'block "{kind}"'))
            if kind == "@theme":
                findings.append(Finding(path, offset, "schema-accepts-any-block", ""))


def scan_liquid(path, text, findings):
    in_sections_or_snippets = path.startswith(("sections/", "snippets/"))

    for m in STYLE_BLOCK_RE.finditer(text):
        scan_css(path, m.group(2), findings, offset=line_of(text, m.start(2)) - 1,
                 hex_check=path not in TOKEN_FILES, triplet_check=False)
    scan_color_triplets(path, blank_css_comments(blank_liquid_prose(text)), findings)
    if path.startswith(("sections/", "snippets/", "blocks/", "layout/")):
        scan_legacy_foundation_classes(path, text, findings)

    if in_sections_or_snippets:
        for m in re.finditer(r"\{%-?\s*(stylesheet|javascript)\s*-?%\}", text):
            findings.append(Finding(path, line_of(text, m.start()), "liquid-stylesheet-tag"))
        for m in SCRIPT_TAG_RE.finditer(text):
            if 'type="module"' not in m.group(0) and "type='module'" not in m.group(0):
                findings.append(Finding(path, line_of(text, m.start()), "liquid-script-not-module"))

    for m in re.finditer(r"DOMContentLoaded", text):
        findings.append(Finding(path, line_of(text, m.start()), "js-domcontentloaded"))
    for m in re.finditer(r"\bjQuery\b|(?<![\w$.])\$\(", text):
        findings.append(Finding(path, line_of(text, m.start()), "js-jquery"))
    scan_js_cart_requests(path, text, findings)

    for m in OUTPUT_IN_STRING_RE.finditer(text):
        findings.append(Finding(path, line_of(text, m.start()), "liquid-output-in-string"))
    for m in COMMENT_RE.finditer(text):
        if re.search(r"\{%-?\s*raw\s*-?%\}", m.group(1)):
            findings.append(Finding(path, line_of(text, m.start()), "liquid-raw-in-comment"))

    if path.startswith(("sections/", "blocks/", "snippets/")):
        scan_runtime_t_keys(path, text, findings)
    if path.startswith(("sections/", "blocks/", "snippets/", "layout/")):
        scan_markup_a11y(path, text, findings)
    if path.startswith(("sections/", "blocks/")):
        scan_schema(path, text, findings)


DIV_AS_BUTTON_RE = re.compile(
    r"""<(?:div|span|li|p)\b[^>]*?(?:\sonclick=|\srole=["']button["']|\s@click|\sx-on:click)""", re.I)
A_NO_HREF_CLICK_RE = re.compile(r"""<a\b(?![^>]*\bhref=)[^>]*?(?:\sonclick=|\s@click|\sx-on:click)""", re.I)
IMG_RE = re.compile(r"<img\b[^>]*>", re.S)
METAFIELD_ATTR_RE = re.compile(r"""=\s*(["'])\s*\{\{([^}]*\bmetafields\b[^}]*)\}\}\s*\1""")
SAFE_FILTERS_RE = re.compile(r"\|\s*(escape|escape_once|image_url|file_url|url|asset_url|metafield_tag|strip_html|handleize|json|img_url)\b")


def blank_liquid_prose(text):
    """Liquid comments and the schema block, blanked with line breaks kept."""
    text = COMMENT_RE.sub(lambda m: re.sub(r"[^\n]", " ", m.group(0)), text)
    return SCHEMA_RE.sub(lambda m: re.sub(r"[^\n]", " ", m.group(0)), text)


# The class names of the foundation this theme replaced. `(?<![\w-])` keeps a BEM modifier (`card--page-width`) and a
# custom property (`--page-width`, `--button-color-{{ … }}`) out of it.
LEGACY_CLASS_RES = (
    ("page-width", re.compile(r"(?<![\w-])page-width(?:--[a-z0-9-]+)?(?![\w-])")),
    ("color-{{ … }}", re.compile(r"(?<![\w-])color-\{\{")),
    ("section-{{ section.id }}-padding", re.compile(r"(?<![\w-])section-\{\{-?\s*section\.id\s*-?\}\}-padding")),
)
CLASS_ATTR_RE = re.compile(r"""\bclass\s*=\s*(["'])(.*?)\1""", re.S)
GRADIENT_CLASS_RE = re.compile(r"(?<![\w-])gradient(?![\w-])")


def scan_legacy_foundation_classes(path, text, findings):
    """ONE finding per file naming which legacy class tokens it still carries and where. The three templated names are
    looked for anywhere outside comments and the schema (markup, a `{% style %}` selector, a `querySelector`);
    `gradient` only inside a `class` attribute, where it cannot be `linear-gradient(`."""
    body = blank_liquid_prose(text)
    hits = []
    for label, rx in LEGACY_CLASS_RES:
        hits += [(line_of(body, m.start()), label) for m in rx.finditer(body)]
    for attr in CLASS_ATTR_RE.finditer(body):
        hits += [(line_of(body, attr.start(2) + m.start()), "gradient") for m in GRADIENT_CLASS_RE.finditer(attr.group(2))]
    if not hits:
        return
    hits.sort()
    names = ", ".join(f"`{n}`" for n in dict.fromkeys(label for _, label in hits))
    lines = list(dict.fromkeys(line for line, _ in hits))
    shown = ", ".join(str(n) for n in lines[:5])
    more = f" … and {len(lines) - 5} more" if len(lines) > 5 else ""
    findings.append(Finding(path, lines[0], "legacy-foundation-class", f"{names} on line(s) {shown}{more}"))


def scan_markup_a11y(path, text, findings):
    """The markup findings a review raises as errors (accessibility.md
    sections 1, 2, 5 and 11). Each is decidable from the tag alone."""
    body = blank_liquid_prose(text)
    for rx in (DIV_AS_BUTTON_RE, A_NO_HREF_CLICK_RE):
        for m in rx.finditer(body):
            findings.append(Finding(path, line_of(body, m.start()), "a11y-div-as-button",
                                    re.sub(r"\s+", " ", m.group(0))[:50]))
    for m in IMG_RE.finditer(body):
        if not re.search(r"\salt\s*=", m.group(0)):
            findings.append(Finding(path, line_of(body, m.start()), "a11y-img-no-alt"))
    for m in METAFIELD_ATTR_RE.finditer(body):
        if not SAFE_FILTERS_RE.search(m.group(2)):
            findings.append(Finding(path, line_of(body, m.start()), "security-unescaped-metafield-attr",
                                    m.group(2).strip()[:60]))


# A cart URL inside a request call — fetch(), XMLHttpRequest.open(), axios,
# $.ajax — on the same statement. A cart URL in a selector string
# (`[action*="/cart/add"]`, the engine's own delegation) is not a request.
RAW_CART_RE = re.compile(
    r"""(?:\bfetch\s*\(|\.open\s*\(\s*['"`][A-Z]+['"`]\s*,|\baxios\s*[.(]|\$\.(?:ajax|post|get)\s*\()[^;]{0,160}?cart/(add|change|clear|update)(?:\.js)?\b""")


def scan_js_cart_requests(path, text, findings):
    if path == "assets/cart.js":
        return
    for m in RAW_CART_RE.finditer(text):
        rule = "js-raw-cart-update" if m.group(1) == "update" else "js-raw-cart-request"
        findings.append(Finding(path, line_of(text, m.start()), rule, f"cart/{m.group(1)}"))


FOCUS_LEAVES_RE = re.compile(r"\brelatedTarget\b.*?(?=\n  \}|\Z)", re.S)
CLOSES_RE = re.compile(r"\b(?:close|hide|dismiss|collapse)\w*\(|\.open\s*=\s*false")


def scan_js_focusout(path, text, findings):
    """A handler that reads `relatedTarget` and closes something, with no test for the element around it. Read from the
    word to the end of its method, so a method that only pauses or resumes something is not a finding."""
    if "focusout" not in text:
        return
    for m in FOCUS_LEAVES_RE.finditer(text):
        if CLOSES_RE.search(m.group(0)) and not re.search(r"\.contains\(\s*this\b", m.group(0)):
            findings.append(Finding(path, line_of(text, m.start()), "js-focusout-closes"))


def scan_js(path, text, findings):
    scan_js_cart_requests(path, text, findings)
    scan_js_focusout(path, text, findings)
    for m in DIV_AS_BUTTON_RE.finditer(text):
        findings.append(Finding(path, line_of(text, m.start()), "a11y-div-as-button",
                                re.sub(r"\s+", " ", m.group(0))[:50]))
    for m in re.finditer(r"DOMContentLoaded", text):
        findings.append(Finding(path, line_of(text, m.start()), "js-domcontentloaded"))
    for m in re.finditer(r"\bjQuery\b|(?<![\w$.])\$\(", text):
        findings.append(Finding(path, line_of(text, m.start()), "js-jquery"))


def scan_template_json(path, text, findings):
    for m in re.finditer(r':\s*"t:[^"]*"', text):
        findings.append(Finding(path, line_of(text, m.start()), "template-t-key", m.group(0).strip()))


_SCHEMA_IDS = {}


def theme_block_settings(block_type):
    """The `settings` of blocks/<type>.liquid, or None when there is no such block or its schema cannot be read."""
    text = read(f"blocks/{block_type}.liquid")
    m = SCHEMA_RE.search(text) if text else None
    schema = parse_json_tolerant(m.group(1)) if m else None
    return schema.get("settings") if isinstance(schema, dict) else None


def schema_ids(section_type):
    """(setting ids, {block type: setting ids}) for sections/<type>.liquid,
    or None when the section or its schema cannot be read."""
    path = f"sections/{section_type}.liquid"
    if path not in _SCHEMA_IDS:
        result = None
        text = read(path)
        m = SCHEMA_RE.search(text) if text else None
        schema = parse_json_tolerant(m.group(1)) if m else None
        if isinstance(schema, dict):
            ids = {s.get("id") for s in schema.get("settings") or [] if isinstance(s, dict)}
            blocks = {}
            for b in schema.get("blocks") or []:
                if isinstance(b, dict):
                    settings = b.get("settings")
                    if settings is None:
                        # A theme block named by its type alone: its settings are in blocks/<type>.liquid.
                        settings = theme_block_settings(str(b.get("type", "")))
                    blocks[b.get("type")] = {s.get("id") for s in settings or [] if isinstance(s, dict)}
            result = (ids, blocks)
        _SCHEMA_IDS[path] = result
    return _SCHEMA_IDS[path]


def scan_template_settings(path, text, findings):
    """A template key its section's schema does not define is dropped on upload: `theme dev` syncs in watcher order,
    so a new setting and its template value in one change lose the value when the template goes up first."""
    data = parse_json_tolerant(text)
    if not isinstance(data, dict):
        return

    def line_of_id(ident):
        m = re.search(r'"%s"\s*:' % re.escape(ident), text)
        return line_of(text, m.start()) if m else 1

    for sid, sec in (data.get("sections") or {}).items():
        if not isinstance(sec, dict):
            continue
        stype = str(sec.get("type", ""))
        if not stype or stype.startswith("shopify://"):
            continue
        known = schema_ids(stype)
        if known is None:
            continue
        ids, blocks = known
        unknown = [k for k in (sec.get("settings") or {}) if k not in ids]
        if unknown:
            findings.append(Finding(path, line_of_id(sid), "template-setting-unknown",
                                    f'section "{sid}" ({stype}): {", ".join(unknown)}'))
        for bid, blk in (sec.get("blocks") or {}).items():
            if not isinstance(blk, dict):
                continue
            btype = str(blk.get("type", ""))
            if btype.startswith("shopify://") or btype in ("@app", "@theme"):
                continue
            if btype not in blocks:
                # A static block is placed by the section's markup with
                # `content_for 'block'`, so its type is never in the schema;
                # the template may still carry its settings, which are the
                # block file's own.
                if blk.get("static") is True:
                    static_settings = theme_block_settings(btype)
                    if static_settings is not None:
                        static_ids = {s.get("id") for s in static_settings if isinstance(s, dict)}
                        unknown = [k for k in (blk.get("settings") or {}) if k not in static_ids]
                        if unknown:
                            findings.append(Finding(path, line_of_id(bid), "template-setting-unknown",
                                                    f'block "{bid}" ({btype}): {", ".join(unknown)}'))
                        continue
                # A theme block from blocks/ or an app block the section
                # accepts wholesale; its settings live elsewhere.
                if "@theme" in blocks or "@app" in blocks:
                    continue
                findings.append(Finding(path, line_of_id(bid), "template-setting-unknown",
                                        f'block "{bid}": type "{btype}" is not in the {stype} schema'))
                continue
            unknown = [k for k in (blk.get("settings") or {}) if k not in blocks[btype]]
            if unknown:
                findings.append(Finding(path, line_of_id(bid), "template-setting-unknown",
                                        f'block "{bid}" ({btype}): {", ".join(unknown)}'))


SHIPPED_DIRS = ("assets/", "blocks/", "sections/", "snippets/", "layout/", "templates/")
COMMENT_SPANS = re.compile(
    r"/\*.*?\*/"
    r"|<!--.*?-->"
    r"|\{%-?\s*comment\s*-?%\}.*?\{%-?\s*endcomment\s*-?%\}"
    r"|\{%-?\s*doc\s*-?%\}.*?\{%-?\s*enddoc\s*-?%\}"
    r"|\{%-?\s*#[^%]*-?%\}"
    r"|(?m:^[ \t]*//.*$)",
    re.S)


def scan_shipped_comments(path, text, findings):
    """A comment that ships may not point at `.claude/` or at a web page (learnings, 5f30f68)."""
    if not path.startswith(SHIPPED_DIRS) or not path.endswith((".liquid", ".css", ".js")):
        return
    for span in COMMENT_SPANS.finditer(text):
        hit = re.search(r"\.claude/|https?://", span.group(0))
        if hit:
            findings.append(Finding(path, line_of(text, span.start() + hit.start()), "shipped-comment-names-tooling",
                                    hit.group(0)))


def scan_file(path, findings):
    text = read(path)
    if text is None:
        return
    scan_shipped_comments(path, text, findings)
    if path.endswith(".css"):
        # Every stylesheet the theme wrote, not only section-*/component-*: cart.css and critical.css included.
        scan_css(path, text, findings, hex_check=not re.search(r"(\.min\.|swiper|alpine)", path))
    elif path.endswith(".liquid"):
        scan_liquid(path, text, findings)
    elif path.endswith(".js") and path.startswith("assets/") and not re.search(r"(\.min\.js|@|swiper|alpine)", path):
        scan_js(path, text, findings)
    elif path.startswith("templates/") and path.endswith(".json"):
        scan_template_json(path, text, findings)
        scan_template_settings(path, text, findings)
    elif path.startswith("sections/") and path.endswith(".json"):
        scan_template_settings(path, text, findings)
    elif path == "config/settings_schema.json":
        scan_schema_t_keys(path, text, findings)


# ---------------------------------------------------------------------------
# cross-file: a section-* asset loaded by more than one section
# ---------------------------------------------------------------------------
def scan_shared_section_assets(checked, findings):
    referrers = {}
    try:
        sections = [p for p in git("ls-files", "sections").split("\n") if p.endswith(".liquid")]
    except subprocess.CalledProcessError:
        return
    for sec in sections + [p for p in checked if p.startswith("sections/") and p not in sections]:
        text = read(sec)
        if text is None:
            continue
        for m in re.finditer(r"['\"](section-[a-z0-9-]+\.(?:css|js))['\"]", text):
            referrers.setdefault(m.group(1), set()).add(sec)
    for asset, secs in referrers.items():
        if len(secs) < 2:
            continue
        for sec in sorted(secs):
            if sec in checked:
                others = ", ".join(sorted(secs - {sec}))
                findings.append(Finding(sec, 1, "section-asset-shared", f"{asset} also loaded by {others}"))


def noscript_display_findings(liquid_texts, css_texts):
    """Rules that set `display` on a class a `<noscript>` carries, outside `@media (scripting: none)`.

    liquid_texts and css_texts map a path to its text. With scripts on, a
    browser keeps a <noscript>'s content as text and hides it only through its
    own `display: none`; a theme rule that overrides it prints the markup.
    """
    classes = set()
    for text in liquid_texts.values():
        for m in re.finditer(r"<noscript\b[^>]*\bclass=[\"']([^\"']+)[\"']", text):
            classes.update(c for c in m.group(1).split() if "{" not in c)
    out = []
    if not classes:
        return out
    for path, raw in css_texts.items():
        text = blank_css_comments(raw)
        stack = []
        start = 0
        for i, ch in enumerate(text):
            if ch == "{":
                stack.append(text[start:i].strip())
                start = i + 1
            elif ch == "}":
                if stack:
                    stack.pop()
                start = i + 1
            elif ch == ";":
                decl = text[start:i].strip()
                start = i + 1
                if not re.match(r"display\s*:", decl) or not stack:
                    continue
                selector = stack[-1]
                if not any(re.search(r"\." + re.escape(c) + r"(?![\w-])", selector) for c in classes):
                    continue
                if any("scripting" in h and "none" in h for h in stack[:-1]):
                    continue
                out.append(Finding(path, line_of(text, i), "css-noscript-display", selector[:60]))
    return out


def scan_noscript_display(checked, findings):
    if not any(p.endswith(".css") or p.endswith(".liquid") for p in checked):
        return
    try:
        liquid = [p for p in git("ls-files", "sections", "snippets", "blocks", "layout").split("\n") if p.endswith(".liquid")]
        css = [p for p in git("ls-files", "assets").split("\n") if p.endswith(".css")]
    except subprocess.CalledProcessError:
        return
    liquid_texts = {p: read(p) or "" for p in set(liquid) | {p for p in checked if p.endswith(".liquid")}}
    css_texts = {p: read(p) or "" for p in set(css) | {p for p in checked if p.endswith(".css")}}
    for f in noscript_display_findings(liquid_texts, css_texts):
        if f.path in checked:
            findings.append(f)


# ---------------------------------------------------------------------------
# cross-file: a locale key nothing references
# ---------------------------------------------------------------------------
LITERAL_RE = re.compile(r"""(['"])([A-Za-z0-9_\-]+(?:\.[A-Za-z0-9_\-]+)+)\1""")
KEY_PREFIX_RE = re.compile(r"""(['"])((?=[^'"]*\.)[A-Za-z0-9_.\-]*[._])\1""")
SCHEMA_KEY_RE = re.compile(r'"t:([A-Za-z0-9_.\-]+)"')
# The forms Shopify picks between when `t` is given `count`.
PLURAL_FORMS = {"zero", "one", "two", "few", "many", "other"}


def flatten_keys(tree, prefix=""):
    for key, value in tree.items():
        if isinstance(value, dict):
            yield from flatten_keys(value, prefix + key + ".")
        else:
            yield prefix + key


def theme_files(*patterns):
    found = []
    for pattern in patterns:
        found.extend(sorted(glob.glob(pattern, recursive=True)))
    return found


def scan_locale_usage(findings):
    """Every key in the two default locale files must be read somewhere. A storefront key counts as read when it
    appears as a quoted literal in Liquid (so a key assigned to a variable first still counts) or starts with a
    literal prefix that ends in "." or "_" and is completed later with `append`. A key whose START is a variable
    cannot be seen, so write keys out in full. An editor key counts when a schema or a JSON file names it as `t:key`.
    A pluralised key is read by its parent (`'cart.items' | t: count: n`); its forms (`one`, `other`) count with it."""
    liquid = theme_files("layout/*.liquid", "sections/*.liquid", "snippets/*.liquid", "blocks/*.liquid",
                         "templates/**/*.liquid")
    data = theme_files("config/*.json", "sections/*.json", "templates/**/*.json")
    literals, prefixes, schema_keys = set(), set(), set()
    for path in liquid:
        text = read(path) or ""
        literals.update(m.group(2) for m in LITERAL_RE.finditer(text))
        prefixes.update(m.group(2) for m in KEY_PREFIX_RE.finditer(text))
        schema_keys.update(m.group(1) for m in SCHEMA_KEY_RE.finditer(text))
    for path in data:
        schema_keys.update(m.group(1) for m in SCHEMA_KEY_RE.finditer(read(path) or ""))

    for locale_path, used in ((LOCALE_RUNTIME, literals), (LOCALE_SCHEMA, schema_keys)):
        tree = locale(locale_path)
        if not isinstance(tree, dict):
            continue
        text = read(locale_path) or ""
        for key in flatten_keys(tree):
            if key in used:
                continue
            parent, _, form = key.rpartition(".")
            if form in PLURAL_FORMS and parent in used:
                continue
            if locale_path == LOCALE_RUNTIME and any(key.startswith(p) for p in prefixes):
                continue
            leaf = re.search(r'"%s"\s*:' % re.escape(key.rsplit(".", 1)[-1]), text)
            findings.append(Finding(locale_path, line_of(text, leaf.start()) if leaf else 1, "locale-key-unused", key))


SETTING_PREFIX_RE = re.compile(r"""(['"])([a-z0-9]+(?:_[a-z0-9]+)*_)\1\s*\|\s*append""")


def scan_setting_usage(findings):
    """Every setting a section, a block or the theme declares must be read by some Liquid. An id counts as read when
    `settings.<id>` appears outside a schema (in any file: a snippet reads its section's settings too), or when a
    quoted prefix ending in "_" is completed with `append`, as the social links build `social_<network>`."""
    liquid = theme_files("layout/*.liquid", "sections/*.liquid", "snippets/*.liquid", "blocks/*.liquid",
                         "templates/**/*.liquid")
    code = "\n".join(SCHEMA_RE.sub("", read(p) or "") for p in liquid)
    read_ids = set(re.findall(r"settings\.([A-Za-z0-9_]+)", code))
    read_ids.update(re.findall(r"""settings\[['"]([A-Za-z0-9_]+)['"]\]""", code))
    prefixes = {m.group(2) for m in SETTING_PREFIX_RE.finditer(code)}

    def report(path, text, settings):
        for s in settings or []:
            ident = s.get("id") if isinstance(s, dict) else None
            if not ident or ident in read_ids or any(ident.startswith(p) for p in prefixes):
                continue
            at = re.search(r'"id"\s*:\s*"%s"' % re.escape(ident), text)
            findings.append(Finding(path, line_of(text, at.start()) if at else 1, "schema-setting-unused", ident))

    for path in theme_files("sections/*.liquid", "blocks/*.liquid"):
        text = read(path) or ""
        m = SCHEMA_RE.search(text)
        schema = parse_json_tolerant(m.group(1)) if m else None
        if not isinstance(schema, dict):
            continue
        report(path, text, schema.get("settings"))
        for b in schema.get("blocks") or []:
            if isinstance(b, dict):
                report(path, text, b.get("settings"))

    path = "config/settings_schema.json"
    text = read(path) or ""
    groups = parse_json_tolerant(text)
    for group in groups if isinstance(groups, list) else []:
        if isinstance(group, dict):
            report(path, text, group.get("settings"))


# ---------------------------------------------------------------------------
# file selection
# ---------------------------------------------------------------------------
def file_sets(mode, paths=()):
    """Return (new, modified, deleted) as sets of theme paths for the given mode."""
    new, mod, gone = set(), set(), set()
    if mode == "staged":
        status = git("diff", "--cached", "--name-status", "--diff-filter=ACDMR")
        for line in status.splitlines():
            parts = line.split("\t")
            if len(parts) < 2:
                continue
            (gone if parts[0].startswith("D") else new if parts[0].startswith("A") else mod).add(parts[-1])
    elif mode == "changed":
        new = {p for p in git("ls-files", "--others", "--exclude-standard").split("\n") if p}
        for line in git("diff", "--name-status", "HEAD").splitlines():
            parts = line.split("\t")
            if len(parts) < 2:
                continue
            (gone if parts[0].startswith("D") else new if parts[0].startswith("A") else mod).add(parts[-1])
        mod -= new
    elif mode == "all":
        mod = {p for p in git("ls-files").split("\n") if p}
    elif mode == "files":
        mod = {p for p in paths if os.path.exists(p)}
    else:
        return set(), set(), set()
    new, mod, gone = ({p for p in s if is_theme_file(p)} for s in (new, mod, gone))
    if mode != "all":
        promoted = {p for p in mod if is_new(p)}
        new, mod = new | promoted, mod - promoted
    return new, mod, gone


def main(argv):
    os.chdir(repo_root())
    quiet = "--quiet" in argv
    block = "--block" in argv
    verbose = "--verbose" in argv

    if "--files" in argv:
        paths = [a for a in argv[argv.index("--files") + 1:] if not a.startswith("--")]
        paths = [os.path.normpath(p) for p in paths]
        mode = "files"
        new, mod, gone = file_sets(mode, paths)
    else:
        mode = next((m for m in ("staged", "changed", "all") if f"--{m}" in argv), None)
        if mode is None:
            print(__doc__)
            return 2
        new, mod, gone = file_sets(mode)
        if mode == "all" and block:
            new, mod = new | mod, set()
        if mode == "staged":
            block = True

    store_checks, store_problems = load_store_checks()
    if store_problems:
        print(f"  {STORE_CHECKS} has {len(store_problems)} check(s) that cannot run:")
        for sp in store_problems:
            print(f"    - {sp}")
    broken_store_checks = bool(store_problems) and block

    checked = new | mod
    if not checked and not gone:
        return 1 if broken_store_checks else 0

    findings = []
    for p in sorted(checked):
        scan_file(p, findings)
        if store_checks:
            text = read(p)
            if text is not None:
                scan_store_checks(p, text, store_checks, findings)
    scan_shared_section_assets(checked, findings)
    scan_docs_orphans(gone, findings, sweep=(mode == "all"))
    scan_noscript_display(checked, findings)
    # Whole-theme by nature, so it runs for a whole change (--staged, --changed, --all), not for single files.
    if mode != "files" and os.path.exists("layout/theme.liquid"):
        scan_locale_usage(findings)
        scan_setting_usage(findings)

    if not findings:
        if verbose and not quiet:
            print(f"Conventions OK ({len(checked)} file(s) checked).")
        return 1 if broken_store_checks else 0

    blocking = [f for f in findings if f.severity == "error" and (f.path in new or f.rule in ALWAYS_BLOCK)]
    findings.sort(key=lambda f: (f.path, SEVERITY_ORDER[f.severity], f.line))

    by_file = {}
    for f in findings:
        by_file.setdefault(f.path, []).append(f)

    if blocking:
        headline = "BLOCKED" if block else "NOT BLOCKED HERE, BLOCKS AT COMMIT"
        print()
        print("=" * 74)
        print(f"  {headline} — {len(blocking)} convention error(s) in new file(s) or in translation keys")
        print("=" * 74)
    for path, items in by_file.items():
        tag = "NEW" if path in new else "modified — reported, not gated"
        if any(f.rule in ALWAYS_BLOCK for f in items):
            tag = "translation keys block in any file"
        print(f"  {path}  [{tag}]")
        for f in items:
            sev, why, rule = RULES[f.rule]
            marker = "error" if sev == "error" else "warn "
            detail = f"  ({f.detail})" if f.detail else ""
            print(f"    {marker}  :{f.line:<5} {f.rule}{detail}")
            print(f"           {why}  — .claude/rules/{rule}")
    errors = sum(1 for f in findings if f.severity == "error")
    warns = len(findings) - errors
    print()
    print(f"  Conventions: {errors} error(s) ({len(blocking)} blocking), {warns} warning(s), "
          f"{len(by_file)} file(s).")
    if blocking:
        print("  A finding blocks in a file this change ADDS, and a translation key blocks anywhere.")
        print("  Fix it, or if the rule is wrong for this theme, say so in the rule file.")
    print()
    return 1 if ((blocking and block) or broken_store_checks) else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
