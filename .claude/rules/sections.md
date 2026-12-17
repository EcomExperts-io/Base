---
description: Section coding standards, including the required merchant settings contract every section must expose
paths:
  - "sections/**/*.liquid"
---

# Section Development Standards

## The Merchant Settings Contract — required

**Every section exposes these settings.** A design specifies one spacing
value and one background, so a build that matches the design has no reason to
add a merchant control — which is why this contract is applied deliberately.
It is Base's own contract, not a Shopify requirement.

| Setting | Required | Notes |
|---|---|---|
| `padding_top` | **Always**, except a render target with no visible markup (below) | Desktop. `range`, 0–100, step 4, default 40 |
| `padding_bottom` | **Always**, except a render target with no visible markup (below) | Desktop. `range`, 0–100, step 4, default 40 |
| `padding_top_mobile` | **Always**, except a render target with no visible markup (below) | `range`, 0–100, step 4, default 40 |
| `padding_bottom_mobile` | **Always**, except a render target with no visible markup (below) | `range`, 0–100, step 4, default 40 |
| `color_scheme` | Exposed by default | May be omitted **only** with a Liquid comment stating why |

The default of 40 is for a content section. A section the design gives its own
spacing — an announcement or countdown bar, a full-bleed banner — defaults to
the design's value. A render target that outputs no visible markup (JSON, a
script) has no padding settings, with a comment saying so.

Plus a `presets` entry, so a merchant can add the section at all.

**Mobile padding is its own setting, never `padding_top | times: 0.75`.**
Measured mobile/desktop ratios cross 1.0, so no constant expresses them.
Existing sections still on the multiplier are legacy, not retrofitted in
passing (the retrofit is an open item in `docs/base-theme-standards.md`).

### The colour-scheme exception

A design that fixes a section's surface on purpose may hardcode it, with one
comment saying so. No comment means it was forgotten, not decided. Padding has
no equivalent exception.

```liquid
{%- comment -%}
  No color_scheme setting: this section's mint background is a fixed brand
  surface in the design. Merchant-switchable schemes
  would break the illustration overlap.
{%- endcomment -%}
```

## Section Structure

**Load CSS with `stylesheet_tag`** and **JS as `type="module"`**.

The wrapper carries three foundation classes and no `{% style %}` block:

- `palette-{{ section.settings.color_scheme }}` sets the colour tokens for
  everything inside (`css-standards.md`).
- `section-spacing` applies the padding. It is defined once, in
  `assets/critical.css`, and reads the four settings as custom properties on
  the wrapper's `style` attribute.
- `container` on the inner wrapper centres the content at
  `--container-max-width` with `--container-gutter` at the sides.

```liquid
{{ 'section-example-name.css' | asset_url | stylesheet_tag }}

<div
  class="palette-{{ section.settings.color_scheme }} section-spacing"
  style="
    --section-padding-top: {{ section.settings.padding_top }}px;
    --section-padding-bottom: {{ section.settings.padding_bottom }}px;
    --section-padding-top-mobile: {{ section.settings.padding_top_mobile }}px;
    --section-padding-bottom-mobile: {{ section.settings.padding_bottom_mobile }}px;
  "
>
  <div class="container">
    {%- if section.settings.heading != blank -%}
      <h2 class="example-name__heading">{{ section.settings.heading | escape }}</h2>
    {%- endif -%}

    {% content_for 'blocks' %}
  </div>
</div>

{% schema %}
{
  "name": "t:names.example_name",
  "tag": "section",
  "blocks": [{ "type": "text" }, { "type": "_example-name-item" }, { "type": "@app" }],
  "settings": [
    { "type": "color_scheme", "id": "color_scheme", "label": "t:settings.colors", "default": "scheme-1" },
    { "type": "header", "content": "t:settings.section_padding" },
    {
      "type": "range",
      "id": "padding_top",
      "label": "t:settings.top_padding",
      "min": 0, "max": 100, "step": 4, "unit": "px", "default": 40
    },
    {
      "type": "range",
      "id": "padding_bottom",
      "label": "t:settings.bottom_padding",
      "min": 0, "max": 100, "step": 4, "unit": "px", "default": 40
    },
    {
      "type": "range",
      "id": "padding_top_mobile",
      "label": "t:settings.mobile_top_padding",
      "min": 0, "max": 100, "step": 4, "unit": "px", "default": 40
    },
    {
      "type": "range",
      "id": "padding_bottom_mobile",
      "label": "t:settings.mobile_bottom_padding",
      "min": 0, "max": 100, "step": 4, "unit": "px", "default": 40
    }
  ],
  "presets": [
    { "name": "t:names.example_name" }
  ]
}
{% endschema %}
```

The six `t:` keys resolve in `locales/en.default.schema.json`; use them.

> **Pass all four properties, and never write the padding yourself.**
> `.section-spacing` uses the mobile pair below `min-width: 750px` and the
> desktop pair from there up; a property left off the wrapper reads as 0. A
> per-section `{% style %}` padding block and the class names this theme
> replaced are listed in `css-in-markup.md` (Foundation Classes):
> `check-conventions.py` warns on them (`legacy-foundation-class`) and
> `check-section-contract.py` notes padding settings that never reach
> `.section-spacing`.

> **That `750px` is where the section padding switches, not the theme's layout
> breakpoint.** It lives in `critical.css` only. Your component CSS is a
> separate decision — grep `assets/` and match the breakpoint the theme
> settled on.

> **A flex or grid section wrapper needs `inline-size: 100%` on the element
> carrying `.container`.** Its `margin-inline: auto` cancels
> `align-items: stretch`, so the container collapses to its widest child;
> every computed style still reads correct (the same shape as the
> custom-element `display` trap in `rules-of-engagement.md`).

## A preset-seeded block renders nothing until it has content

Design copy must not become a schema `default`; a default says how to use
the setting (`settings-copy.md`). A theme block guards its own
content against `blank` (`blocks.md`, Content Guards). In a legacy section
that still loops `section.blocks`, skip a block whose content settings are
all blank, and render nothing when none survives:

```liquid
{%- assign has_message = false -%}
{%- for block in section.blocks -%}
  {%- if block.settings.text != blank or block.settings.link_text != blank -%}
    {%- assign has_message = true -%}{%- break -%}
  {%- endif -%}
{%- endfor -%}
```

`check-section-contract.py` notes a section whose preset seeds blocks and whose
markup never tests `blank`.

## Section Requirements

- Semantic HTML; a `container` wrapper unless deliberately full-bleed
- CSS in `assets/section-[name].css`, scoped to the section
- **Translation keys for every string** — schema labels and user-facing text
  alike, in brand-new sections as much as edits (`localization.md`)
- `{{ block.shopify_attributes }}` on every block's root element

## Declaring a section exempt

A section a merchant cannot place is out of scope for `presets`, and says so
in a Liquid comment mentioning `presets`:

```liquid
{%- comment -%}
  No `presets`: main section for the `product` template. A merchant places it
  by choosing the template, not by adding it in the theme editor.
{%- endcomment -%}
```

| Case | Example |
|---|---|
| Template main section | `product`, `cart`, `search`, `customers/*` |
| Section-group member | `header` |
| Render target, requested by other code | `pickup-availability`, `predictive-results` |

A separate comment mentioning `color_scheme` exempts that one setting.
**Padding has no exemption.**

Older sections predate the contract; do not copy one and assume its
schema is compliant — start from `.claude/skills/scaffold-section/reference-section.liquid`.

## Naming

Name by **function**, not by the page: `hero`, `faq`, `selling-points`, never
`home-hero`. `main-` is reserved for template main sections.

## Do Not

- **Do not** use `{% stylesheet %}` or `{% javascript %}`; CSS and JS live in
  `assets/` and load with `stylesheet_tag` and `type="module"`.
- **Do not** define section-only blocks in a new section. It names the theme
  blocks it accepts, plus app blocks (`@app`) where an app's content makes
  sense, and renders them with `{% content_for 'blocks' %}`; the blocks
  themselves live in `blocks/` (`blocks.md`). A `section.blocks` loop is
  legacy.
- **Do not** accept every block with `@theme`: a merchant could then add
  any block of the theme, including ones this section was never drawn or
  tested with. The one free-form section may, with a Liquid comment saying
  so (`blocks.md`, "A section names the blocks it accepts").
- **Do not** reach for container queries; the theme has none.

## Performance

- `loading="lazy"` on below-fold images
- Settings reach CSS as custom properties on the wrapper's `style` attribute,
  not per-instance classes
