#!/usr/bin/env python3
"""Scaffold a new section that already satisfies the merchant settings contract.

Usage: python3 .claude/scripts/new-section.py <section-name> [--no-js]

Notes:
- Writes the section, its CSS and its JS, plus one private theme block and its
  CSS, and a docs page under docs/sections/, and refuses to write any of them if the section would not pass
  check-section-contract.py, which it imports rather than reimplements so the
  two cannot drift.
- The markup is a heading and a repeating block: a shape to replace, not a
  design. The guaranteed part is the contract: the four padding settings,
  `color_scheme`, a `presets` entry, `t:` keys throughout, the file naming.
- The repeating piece is a file in `blocks/`, never a block defined in the
  section's own schema (`.claude/rules/blocks.md`, "One kind of block"). Its
  name starts with an underscore, so only this section offers it.
- The wrapper carries the theme's foundation classes: `palette-<scheme>`,
  `section-spacing` with the four padding settings as custom properties on its
  `style` attribute, and a `container` inside. No `{% style %}` block.
- Does not touch `locales/*.json` (two agents writing them at once corrupt
  them; the keys are printed in merge-locale-fragments.py's fragment format),
  `templates/*.json` or the docs sidebar.
"""

import importlib.util
import json
import pathlib
import re
import subprocess
import sys
import textwrap
from collections import Counter
from string import Template

CONTRACT_CHECK = ".claude/scripts/check-section-contract.py"
MERGE_SCRIPT = ".claude/scripts/merge-locale-fragments.py"
REFERENCE = ".claude/skills/scaffold-section/reference-section.liquid"
RULE = ".claude/rules/sections.md"
SIDEBAR = "docs/.vitepress/config.mts"
FENCE_RE = re.compile(r"^\s*(```|~~~)")

# Theme Check's ValidSchemaName fails a schema `name` longer than this; the error does not say so. It applies to `name`
# only, so the longer wording goes in the preset name, which is what a merchant reads in the theme editor.
MAX_SCHEMA_NAME = 25

# Where `.section-spacing` switches from the mobile padding pair to the desktop pair. The class is defined once, in
# assets/critical.css, so a section never writes this number; it is here as the fallback for the layout breakpoint
# detected below and for the report. Two numbers, two jobs.
SPACING_CLASS = "section-spacing"
SPACING_STYLESHEET = "assets/critical.css"
SPACING_BREAKPOINT = 750

# The theme's centred, max-width wrapper (`--container-max-width`, `--container-gutter`), defined in critical.css.
CONTAINER_CLASS = "container"

SECTION_NAME_RE = re.compile(r"^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$")

# Named for a page rather than for a job: stops being descriptive the first time the section is reused. Warned, not
# blocked: `collection-hero` may be genuinely about collections.
PAGE_PREFIXES = ("home-", "homepage-", "about-", "landing-", "pdp-", "plp-", "contact-")

# Words capitalised differently from str.title().
ACRONYMS = {
    "faq": "FAQ",
    "ugc": "UGC",
    "cta": "CTA",
    "pdp": "PDP",
    "plp": "PLP",
    "seo": "SEO",
    "v2": "V2",
    "v3": "V3",
}

# Anchored to `@media` on purpose: `min-width` is also an ordinary property
# (`min-width: 44px` on a touch target), and counting those picks a
# breakpoint that is not one.
MEDIA_MIN_WIDTH_RE = re.compile(r"@media[^{]*?min-width:\s*(\d+)px")


# --------------------------------------------------------------------------
# Repo facts
# --------------------------------------------------------------------------

def repo_root():
    """Resolve the repo from git rather than a hardcoded path, so this script
    works from any checkout or worktree."""
    out = subprocess.run(
        ["git", "rev-parse", "--show-toplevel"],
        capture_output=True, text=True,
    )
    if out.returncode != 0:
        sys.exit("not inside a git repository — run this from the theme.")
    return pathlib.Path(out.stdout.strip())


def spacing_class_defined(repo):
    """Whether critical.css defines `.section-spacing`. The generated wrapper sets four custom properties and nothing
    else, so without that one rule the padding settings exist in the editor and change nothing on screen."""
    sheet = repo / SPACING_STYLESHEET
    if not sheet.is_file():
        return False
    return f".{SPACING_CLASS}" in sheet.read_text(encoding="utf-8", errors="ignore")


def detect_component_breakpoint(repo):
    """The `min-width` this theme's own section CSS settled on. Distinct from SPACING_BREAKPOINT: two numbers, two jobs."""
    counts = Counter()
    for path in sorted((repo / "assets").glob("section-*.css")):
        counts.update(MEDIA_MIN_WIDTH_RE.findall(path.read_text(encoding="utf-8", errors="ignore")))
    if not counts:
        return SPACING_BREAKPOINT
    return int(counts.most_common(1)[0][0])


def related_sections(repo, name):
    """Existing sections sharing a word with the new name: a prompt to look before duplicating one, not a check."""
    words = set(name.split("-"))
    hits = []
    for path in sorted((repo / "sections").glob("*.liquid")):
        if path.stem == name:
            continue
        if words & set(path.stem.split("-")):
            hits.append(path.stem)
    return hits


# --------------------------------------------------------------------------
# Naming
# --------------------------------------------------------------------------

def titleize(name):
    return " ".join(ACRONYMS.get(word, word.capitalize()) for word in name.split("-"))


def element_tag(name):
    """A custom element name must contain a hyphen: `customElements.define('testimonials', ...)` throws and the whole
    module fails, so a single-word section gets a `-section` suffix on its tag only."""
    return name if "-" in name else f"{name}-section"


def class_name(tag):
    return "".join(word.capitalize() for word in tag.split("-"))


# --------------------------------------------------------------------------
# Templates
# --------------------------------------------------------------------------

LIQUID = Template(
    """{% comment %} /sections/${name}.liquid {% endcomment %}

{{ 'section-${name}.css' | asset_url | stylesheet_tag }}${script_tag}

<${tag}
  class="${name} palette-{{ section.settings.color_scheme }} ${spacing}"${extra_attrs}
  style="
    --section-padding-top: {{ section.settings.padding_top }}px;
    --section-padding-bottom: {{ section.settings.padding_bottom }}px;
    --section-padding-top-mobile: {{ section.settings.padding_top_mobile }}px;
    --section-padding-bottom-mobile: {{ section.settings.padding_bottom_mobile }}px;
  "
>
  <div class="${container}">
    {%- if section.settings.heading != blank -%}
      <h2 class="${name}__heading">{{ section.settings.heading | escape }}</h2>
    {%- endif -%}

    {%- if section.blocks.size > 0 -%}
      <div class="${name}__grid">
        {% content_for 'blocks' %}
      </div>
    {%- endif -%}
  </div>
</${tag}>

{% schema %}
${schema}
{% endschema %}
"""
)

BLOCK = Template(
    """{% doc %}
  One item of the ${title} section: a picture and a title. A private block:
  only sections/${name}.liquid names it, so no other section offers it.

  @example
  {% content_for 'blocks' %}
{% enddoc %}

{{ 'block-${name}-item.css' | asset_url | stylesheet_tag }}

<div class="${name}-item" {{ block.shopify_attributes }}>
  {%- if block.settings.image != blank -%}
    {{
      block.settings.image
      | image_url: width: 800
      | image_tag:
        class: '${name}-item__image',
        loading: 'lazy',
        widths: '400, 600, 800',
        sizes: '(min-width: ${component_breakpoint}px) 33vw, 100vw',
        alt: block.settings.title
    }}
  {%- endif -%}

  {%- if block.settings.title != blank -%}
    <h3 class="${name}-item__title">{{ block.settings.title | escape }}</h3>
  {%- endif -%}
</div>

{% schema %}
${schema}
{% endschema %}
"""
)

BLOCK_CSS = Template(
    """/* blocks/_${name}-item.liquid */

.${name}-item {
  --${name}-item-title-gap: 1.2rem;

  min-inline-size: 0;
}

.${name}-item__image {
  display: block;
  inline-size: 100%;
  block-size: auto;
}

.${name}-item__title {
  margin-block: var(--${name}-item-title-gap) 0;
}
"""
)

DISPLAY_RULE = Template(
    """
  /* <${tag}> is a custom element, and a custom element defaults to
     display: inline. An inline box paints no background around block children
     and ignores vertical padding, so the palette and the section spacing set
     on this element would both silently do nothing. getComputedStyle() still
     reports both, which is why this reads as correct in a DOM check and wrong
     on screen. */
  display: block;
"""
)

CSS = Template(
    """/* sections/${name}.liquid */

.${name} {
  --${name}-gap: 2.4rem;
${display_rule}}

.${name}__heading {
  margin-block: 0 var(--${name}-gap);
}

.${name}__grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--${name}-gap);

  @media screen and (min-width: ${component_breakpoint}px) {
    grid-template-columns: repeat(3, 1fr);
  }
}
"""
)

JS = Template(
    """/**
 * ${title} section.
 *
 * Registered as <${tag}>. Add every listener in connectedCallback with
 * this.abortController.signal, so disconnectedCallback removes all of them in
 * one call: the theme editor re-renders a section on every settings change, and
 * a listener that outlives its element accumulates one copy per edit.
 */

if (!customElements.get('${tag}')) {
  class ${cls} extends HTMLElement {
    abortController = null;

    connectedCallback() {
      this.abortController = new AbortController();
    }

    disconnectedCallback() {
      this.abortController?.abort();
      this.abortController = null;
    }
  }

  customElements.define('${tag}', ${cls});
}
"""
)

# --------------------------------------------------------------------------
# Content
# --------------------------------------------------------------------------

def build_schema(name, title):
    """The schema, built as data so it cannot be malformed JSON (a `{% schema %}` that does not parse blocks the commit).
    Locale keys use the section handle verbatim, as `locales/en.default.schema.json` already keys its sections."""
    return {
        "name": f"t:sections.{name}.name",
        "tag": "section",
        "settings": [
            {
                "type": "text",
                "id": "heading",
                "label": f"t:sections.{name}.settings.heading.label",
            },
            {
                "type": "color_scheme",
                "id": "color_scheme",
                "label": "t:settings.colors",
                "default": "scheme-1",
            },
            {
                "type": "header",
                "content": "t:settings.section_padding",
            },
            {
                "type": "range",
                "id": "padding_top",
                "label": "t:settings.top_padding",
                "min": 0,
                "max": 100,
                "step": 4,
                "unit": "px",
                "default": 40,
            },
            {
                "type": "range",
                "id": "padding_bottom",
                "label": "t:settings.bottom_padding",
                "min": 0,
                "max": 100,
                "step": 4,
                "unit": "px",
                "default": 40,
            },
            {
                "type": "range",
                "id": "padding_top_mobile",
                "label": "t:settings.mobile_top_padding",
                "min": 0,
                "max": 100,
                "step": 4,
                "unit": "px",
                "default": 40,
            },
            {
                "type": "range",
                "id": "padding_bottom_mobile",
                "label": "t:settings.mobile_bottom_padding",
                "min": 0,
                "max": 100,
                "step": 4,
                "unit": "px",
                "default": 40,
            },
        ],
        # The item is a private theme block, named here so the picker offers it in this section and nowhere else.
        # `limit` is not valid on a theme block, so the whole section is capped instead.
        "blocks": [{"type": block_type(name)}],
        "max_blocks": 6,
        "presets": [
            {
                "name": f"t:sections.{name}.presets.name",
                "blocks": [{"type": block_type(name)}] * 3,
            }
        ],
    }


def block_type(name):
    """The private block's type: its file name without the extension."""
    return f"_{name}-item"


def block_key(name):
    """The block's key in the schema locale file, which uses underscores for blocks."""
    return f"{name.replace('-', '_')}_item"


def build_block_schema(name):
    key = block_key(name)
    return {
        "name": f"t:blocks.{key}.name",
        "settings": [
            {"type": "image_picker", "id": "image", "label": f"t:blocks.{key}.settings.image.label"},
            {"type": "text", "id": "title", "label": f"t:blocks.{key}.settings.title.label"},
        ],
        # A block the merchant may add or remove needs a preset, or the picker never offers it back.
        "presets": [{"name": f"t:blocks.{key}.name"}],
    }


def locale_fragment(name, title):
    """The keys the generated schema references, in the shape
    merge-locale-fragments.py expects."""
    return {
        "schema": {
            "sections": {
                name: {
                    "name": title,
                    "presets": {"name": title},
                    "settings": {"heading": {"label": "Heading"}},
                }
            },
            "blocks": {
                block_key(name): {
                    "name": "Item",
                    "settings": {
                        "image": {"label": "Image"},
                        "title": {"label": "Title"},
                    },
                }
            },
        },
        "storefront": {},
    }


DOCS = Template(
    """# ${title} (`sections/${name}.liquid`)

TODO: one paragraph on what a merchant sees, what the section is for, and where it is used. This page was scaffolded
with the section; rewrite it before the section ships.

## Files

| Type | Files |
|------|-------|
| Section | `sections/${name}.liquid` |
| CSS | `section-${name}.css`, `block-${name}-item.css` |
| JS | ${js_cell} |
| Blocks | `blocks/${block}.liquid` (private to this section), plus `@app` |

## Settings

The five standard settings: `color_scheme` and the four paddings, handed to `.section-spacing` as custom properties
on the wrapper. Mobile padding is its own setting, never a share of desktop.

```json
${schema}
```

## Behaviour

${behavior}

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually
hidden text, in `locales/en.default.json`.
"""
)


def docs_interpolation_problems(markdown):
    """Lines carrying a Liquid mustache outside a fenced block. Mirrors check-docs-interpolation.py, which reads staged
    git content and cannot be pointed at a string; VitePress evaluates mustaches in inline spans."""
    problems, in_fence = [], False
    for number, line in enumerate(markdown.split("\n"), 1):
        if FENCE_RE.match(line):
            in_fence = not in_fence
            continue
        if in_fence:
            continue
        if "{{" in line and "v-pre" not in line:
            problems.append(f"{number}: {line.strip()[:88]}")
    return problems


def render(name, with_js, component_breakpoint):
    """Return {relative path: contents} for every file this run would write."""
    title = titleize(name)
    tag = element_tag(name) if with_js else "div"
    cls = class_name(element_tag(name))
    schema = json.dumps(build_schema(name, title), indent=2, ensure_ascii=False)

    liquid = LIQUID.substitute(
        name=name,
        tag=tag,
        container=CONTAINER_CLASS,
        spacing=SPACING_CLASS,
        schema=schema,
        component_breakpoint=component_breakpoint,
        script_tag=(
            f"\n<script src=\"{{{{ 'section-{name}.js' | asset_url }}}}\" type=\"module\"></script>"
            if with_js
            else ""
        ),
        extra_attrs='\n  data-section-id="{{ section.id }}"' if with_js else "",
    )

    css = CSS.substitute(
        name=name,
        component_breakpoint=component_breakpoint,
        display_rule=DISPLAY_RULE.substitute(name=name, tag=tag) if with_js else "",
    )

    files = {
        f"sections/{name}.liquid": liquid,
        f"assets/section-{name}.css": css,
    }
    if with_js:
        files[f"assets/section-{name}.js"] = JS.substitute(
            title=title, tag=element_tag(name), cls=cls
        )
    files[f"blocks/{block_type(name)}.liquid"] = BLOCK.substitute(
        name=name,
        title=title,
        component_breakpoint=component_breakpoint,
        schema=json.dumps(build_block_schema(name), indent=2, ensure_ascii=False),
    )
    files[f"assets/block-{name}-item.css"] = BLOCK_CSS.substitute(name=name)
    files[f"docs/sections/{name}.md"] = DOCS.substitute(
        name=name,
        title=title,
        block=block_type(name),
        schema=schema,
        js_cell=f"`section-{name}.js` (module), `<{tag}>`" if with_js else "None",
        behavior=(
            f"`<{tag}>` holds an `AbortController` for the element's lifetime; there is no behaviour yet."
            if with_js
            else "Presentational; there is no JavaScript."
        ),
    )
    return files


# --------------------------------------------------------------------------
# Verification — run before anything is written
# --------------------------------------------------------------------------

def contract_problems(repo, path, src):
    """Run check-section-contract.py's own `check()` over the generated file, so the scaffolder cannot drift from the gate.
    Returns None when the checker cannot be loaded: a missing checker is a warning, not a refusal."""
    checker = repo / CONTRACT_CHECK
    if not checker.is_file():
        return None
    try:
        spec = importlib.util.spec_from_file_location("check_section_contract", checker)
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        problems, _ = module.check(path, src)
        return problems
    except Exception:
        return None


# --------------------------------------------------------------------------
# Output
# --------------------------------------------------------------------------

def refuse(headline, body):
    """Print a blocking message in the pre-commit hook's format and return 1: a refusal from the scaffolder and one from
    the gate are the same event and should not look like two tools."""
    print()
    print("=" * 74)
    print(f"  {headline}")
    print("=" * 74)
    print()
    for line in body:
        if not line:
            print()
        elif line.startswith(" ") or len(line) <= 70:
            print(f"  {line}")
        else:
            for wrapped in textwrap.wrap(line, 70):
                print(f"  {wrapped}")
    print()
    return 1


def validate(name):
    """Return an error string, or None."""
    if name.startswith("main-"):
        return (
            f'"{name}" uses the reserved `main-` prefix. That is for template main '
            "sections only (product, cart, search, customers/*). Name a new section "
            "by what it does."
        )
    if not SECTION_NAME_RE.match(name):
        return (
            f'"{name}" is not a section name. Lowercase letters and digits, '
            "hyphen-separated, starting with a letter: `selling-points`, `hero-v2`."
        )
    title = titleize(name)
    if len(title) > MAX_SCHEMA_NAME:
        return (
            f'the schema name "{title}" is {len(title)} characters; Theme Check\'s '
            f"ValidSchemaName fails above {MAX_SCHEMA_NAME} and the error does not say so.\n"
            "Shorten the section name. The longer wording belongs in the preset name, "
            "which is what the merchant actually reads in the theme editor."
        )
    return None


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("-")]
    flags = [a for a in sys.argv[1:] if a.startswith("-")]
    unknown = [f for f in flags if f != "--no-js"]

    if len(args) != 1 or unknown:
        print("usage: new-section.py <section-name> [--no-js]")
        print()
        print("  <section-name>  lowercase, hyphenated, named by function not by page")
        print("  --no-js         the section has no behaviour; skip the JS file")
        if unknown:
            print()
            print(f"  unknown option(s): {' '.join(unknown)}")
        return 2

    name = args[0]
    with_js = "--no-js" not in flags

    error = validate(name)
    if error:
        return refuse("NOT CREATED — the name is not usable", error.split("\n"))

    repo = repo_root()
    component_breakpoint = detect_component_breakpoint(repo)
    files = render(name, with_js, component_breakpoint)

    existing = [path for path in files if (repo / path).exists()]
    if existing:
        return refuse(
            f"NOT CREATED — {len(existing)} file(s) already exist",
            [
                "Nothing was written. A scaffolder that overwrites is a scaffolder",
                "that eats work, so this refuses rather than merges:",
                "",
                *[f"  {path}" for path in existing],
                "",
                "Pick another name, or delete these deliberately and run again.",
            ],
        )

    section_path = f"sections/{name}.liquid"
    problems = contract_problems(repo, section_path, files[section_path])
    if problems:
        return refuse(
            "NOT CREATED — the generated section fails the contract check",
            [
                "This is a bug in this script, not in your input. It generated a",
                f"section that {CONTRACT_CHECK} would block at commit time:",
                "",
                *[f"  - {problem}" for problem in problems],
                "",
                f"Fix the templates here, or start from {REFERENCE}.",
            ],
        )

    docs_path = f"docs/sections/{name}.md"
    docs_problems = docs_interpolation_problems(files[docs_path])
    if docs_problems:
        return refuse(
            "NOT CREATED — the generated docs page would break the docs build",
            [
                "This is a bug in this script. VitePress evaluates Liquid mustaches",
                "outside fenced blocks as Vue expressions:",
                "",
                *[f"  {problem}" for problem in docs_problems],
                "",
                "Fix: wrap the inline span as <code v-pre>...</code>.",
            ],
        )

    for path, contents in files.items():
        target = repo / path
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(contents, encoding="utf-8")

    report(repo, name, files, with_js, component_breakpoint, problems is None)
    return 0


def report(repo, name, files, with_js, component_breakpoint, unverified):
    title = titleize(name)
    tag = element_tag(name)
    width = max(len(path) for path in files)

    print()
    print(f"Created {len(files)} file(s):")
    for path, contents in files.items():
        print(f"  {path.ljust(width)}  {len(contents.splitlines())} lines")
    print()
    print(f"  container class     .{CONTAINER_CLASS} ({SPACING_STYLESHEET})")
    print(f"  CSS breakpoint      {component_breakpoint}px (detected from assets/section-*.css)")
    print(f"  section padding     .{SPACING_CLASS}, switching at {SPACING_BREAKPOINT}px ({SPACING_STYLESHEET})")
    if with_js:
        print(f"  custom element      <{tag}>")
    print()
    if unverified:
        print(f"  Contract check SKIPPED — could not load {CONTRACT_CHECK}.")
        print("  The pre-commit hook will still run it. Check it is where it should be.")
    else:
        print(f"  Contract check PASSED ({CONTRACT_CHECK}).")

    if not spacing_class_defined(repo):
        print()
        print(f"  Note: {SPACING_STYLESHEET} does not define .{SPACING_CLASS}. The wrapper only sets the")
        print("  four --section-padding-* properties; until that class reads them, the padding")
        print("  settings show in the theme editor and change nothing on screen.")

    if name.startswith(PAGE_PREFIXES):
        print()
        print(f"  Note: \"{name}\" reads as a page name. Sections are named by function —")
        print("  a page-prefixed name stops being descriptive the first time the section")
        print(f"  is reused. See {RULE}.")

    related = related_sections(repo, name)
    if related:
        print()
        print("  Note: these existing sections share a word with this one. Worth a look")
        print("  before building a second one that does the same job:")
        print(f"    {', '.join(related)}")

    fragment = locale_fragment(name, title)
    print()
    print("-" * 74)
    print("  LOCALE KEYS — the section is not finished without these")
    print("-" * 74)
    print()
    print("  Every schema string above is a `t:` key. A key that does not resolve")
    print("  renders its own key path as visible text in the theme editor, so this")
    print("  is not a tidying step.")
    print()
    print("  locales/en.default.schema.json is not written by this script: it carries an")
    print("  auto-generated header, the Shopify admin language editor rewrites it, and")
    print("  concurrent writers corrupt it. Save this fragment as")
    print(f"  <fragment-dir>/{name}.json and merge it:")
    print()
    for line in json.dumps(fragment, indent=2, ensure_ascii=False).split("\n"):
        print(f"    {line}")
    print()
    print(f"    python3 {MERGE_SCRIPT} <fragment-dir>")
    print()
    print('  Working alone, the same keys go under "sections" and "blocks" in')
    print("  locales/en.default.schema.json by hand. Add `| t` keys to")
    print("  locales/en.default.json as soon as the section renders a string of its")
    print("  own — visible copy, aria-label, alt, or visually hidden text.")
    print()
    print("-" * 74)
    print("  NEXT")
    print("-" * 74)
    print()
    print("  1. Add the section to a template so it can be seen — an existing")
    print(f"     template's section order, or templates/page.{name}.json.")
    print(f"  2. Add the docs page to the sidebar in {SIDEBAR}:")
    print(f"       {{ text: '{titleize(name)}', link: '/sections/{name}' }},")
    print(f"  3. npx prettier --config .prettierrc.json --write sections/{name}.liquid")
    print("  4. shopify theme check --config=.theme-check.yml")
    print()
    print(f"  The shape to build into: {REFERENCE}")
    print(f"  Why the contract exists:  {RULE}")
    print()


if __name__ == "__main__":
    sys.exit(main())
