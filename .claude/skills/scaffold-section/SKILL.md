---
name: scaffold-section
description: Create a new section with the required merchant settings contract, translation keys, and matching CSS/JS files. Use when asked to scaffold, create, or add a new section.
argument-hint: <name> ["description"]
---

# scaffold-section

Creates a section that meets `.claude/rules/` on the first pass.

## Before you start

Read `.claude/rules/sections.md` and `.claude/rules/schemas.md`. Then
**generate, then edit** — the script refuses a section failing the contract:

```bash
python3 .claude/scripts/new-section.py <name>
```

It writes `sections/<name>.liquid`, `assets/section-<name>.css`, the docs page
`docs/sections/<name>.md` and the JS file
unless `--no-js`, then runs `check-section-contract.py` on them. It prints the locale keys as a fragment for `merge-locale-fragments.py`
rather than editing `locales/*.json` (two agents writing that file at once
corrupt it), and leaves the template and the docs sidebar to you. Steps 1–7
are what each file must keep when you edit it.

`.claude/skills/scaffold-section/reference-section.liquid` is the shape the
script copies. Repeating content that a merchant should be able to nest or
reuse is a theme block in `blocks/` (`blocks.md`); the two files in
`.claude/rules/examples/` show that shape.

## Steps

### 1. Name it

Lowercase, hyphenated, named by **function**: `testimonials`, not
`home-testimonials`. Never the `main-` prefix (template main sections only).
Check `sections/` for an existing section that already does the job.

### 2. Create `sections/<name>.liquid`

Copy the reference file's shape:

- CSS via `{{ '...' | asset_url | stylesheet_tag }}`; JS, if any, as `type="module"`
- A wrapper carrying `palette-{{ section.settings.color_scheme }}` and
  `section-spacing`, with the four padding settings on its `style` attribute as
  `--section-padding-top`, `--section-padding-bottom`,
  `--section-padding-top-mobile` and `--section-padding-bottom-mobile` (each
  `{{ section.settings.<id> }}px`). No `{% style %}` block: `.section-spacing`
  is defined once, in `assets/critical.css`
- A `container` inner wrapper, unless deliberately full-bleed
- `{{ block.shopify_attributes }}` on every block-rendered element; `| escape`
  on every text setting rendered into markup

### 3. Schema — the required settings

Before adding any setting beyond the required ones, put it through the five
questions in `schemas.md` ("How much to expose") and list the ones that
passed, with the reason, for the owner to read. A setting nobody asked the
questions of is the most common way a section ends up with twenty.

Non-negotiable, in this order:

| id | type | label |
|---|---|---|
| `color_scheme` | `color_scheme` | `t:settings.colors` |
| — | `header` | `t:settings.section_padding` |
| `padding_top` | `range` 0–100 step 4, default 40 | `t:settings.top_padding` |
| `padding_bottom` | `range` 0–100 step 4, default 40 | `t:settings.bottom_padding` |
| `padding_top_mobile` | `range` 0–100 step 4, default 40 | `t:settings.mobile_top_padding` |
| `padding_bottom_mobile` | `range` 0–100 step 4, default 40 | `t:settings.mobile_bottom_padding` |

Plus a `presets` array, or the merchant cannot add the section.

The four padding settings have **no exceptions**; mobile is its own value.
`color_scheme` may be omitted only when the design fixes the surface, with a
Liquid comment saying so:

```liquid
{%- comment -%}
  No color_scheme setting: this section's background is a fixed brand surface
  in the design.
{%- endcomment -%}
```

A design shows one spacing value because it can only show one; add them anyway.

### 4. Every label is a translation key

No bare English in schema `label`, `content`, `info`, preset and block `name`,
or in markup `aria-label`, `alt`, `title` and visible text.

- Schema strings → `t:` prefix, keys in `locales/en.default.schema.json`
- Markup strings → `| t` filter, keys in `locales/en.default.json`

**Add the keys in the same change** — an unresolved `t:` key renders its path
in the theme editor. The six shared `settings.*` keys in the table exist; reuse them.

### 5. Create `assets/section-<name>.css`

- BEM, scoped to the section: `.testimonials__card--featured`
- Mobile-first `min-width` queries; logical properties; no `!important`
  without a comment saying why
- Instance values as inline CSS custom properties, not per-instance classes
- No hardcoded hex — the palette's tokens, used bare: `var(--color-text)`,
  `var(--color-surface)`; alpha is
  `color-mix(in srgb, var(--color-text) 20%, transparent)`, never
  `rgba(var(--color-text), 0.2)`
- **A class on a custom element tag needs an explicit `display`**; the default
  `inline` drops background and vertical padding on screen.

### 6. Create `assets/section-<name>.js` — only if needed

Only if the section has behaviour:

```js
if (!customElements.get('example-name')) {
  customElements.define('example-name', class ExampleName extends HTMLElement {
    connectedCallback() { /* wire up */ }
    disconnectedCallback() { /* remove every listener added above */ }
  });
}
```

All behaviour is a custom element; no Alpine. A shared behaviour file goes through the
decision test in `.claude/rules/naming-conventions.md`.

### 7. Add it to a template

At least one existing template, so it can be seen. A template value never
carries a `t:` key (`templates.md`).

Then open it in the theme editor (`/run-theme`): add it, reorder it, change a
setting, remove it. A section with JS re-initialises on
`shopify:section:load` (`javascript-standards.md`).

## Self-check before you report done

State each result; do not assert compliance:

- [ ] `padding_top`, `padding_bottom`, `padding_top_mobile`,
      `padding_bottom_mobile` all present in the schema, each a `range`
- [ ] The wrapper carries `section-spacing` and sets all four
      `--section-padding-*` properties; no `{% style %}` padding block
- [ ] `color_scheme` present, or a Liquid comment explains why not
- [ ] `presets` array present
- [ ] Zero bare-English strings — grep for `"label": "[A-Z]` and `aria-label="[A-Z]`
- [ ] Every new locale key added to the locale file
- [ ] Section named by function, not by page
- [ ] CSS via `stylesheet_tag`, JS via `type="module"`
- [ ] `{% schema %}` is valid JSON
- [ ] Media queries are `min-width` only

The gate checks the mechanical subset; passing it is not passing this list.
