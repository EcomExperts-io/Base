---
description: Schema standards for section and block {% schema %} tags
paths:
  - "blocks/**/*.liquid"
  - "sections/**/*.liquid"
  - "schemas/**"
---

# Schema Standards

Every section and block has a `{% schema %}` tag with valid JSON, written
inline in its own `.liquid` file. There is no `schemas/` directory and no
build step; do not create them.

## Required settings on every section

The full pattern, with the wrapper that hands the padding to
`.section-spacing` and the one permitted exception, is in `sections.md`:

| Setting | Type | Label |
|---|---|---|
| `color_scheme` | `color_scheme` | `t:settings.colors` |
| `padding_top` | `range` 0–100, step 4, default 40 | `t:settings.top_padding` |
| `padding_bottom` | `range` 0–100, step 4, default 40 | `t:settings.bottom_padding` |
| `padding_top_mobile` | `range` 0–100, step 4, default 40 | `t:settings.mobile_top_padding` |
| `padding_bottom_mobile` | `range` 0–100, step 4, default 40 | `t:settings.mobile_bottom_padding` |

Labels use the shared padding keys, `t:settings.*_padding`. Check
`locales/en.default.schema.json` before using a key — one the theme lacks
renders the key path in the editor.

Plus a `presets` array, or a merchant cannot add the section. All four padding
settings are unconditional; `color_scheme` may be omitted only with a Liquid
comment saying why.

## Labels must be translation keys

Every `label`, `content`, `info` and preset `name` is a `t:` key resolving in
`locales/en.default.schema.json`; never a bare English string, even where an
older section has one.

```json
{ "type": "range", "id": "padding_top", "label": "t:settings.top_padding" }
```

## Every setting is read, and every option looks different

A setting no Liquid reads, or two options that render the same, is a control
that does nothing when the merchant changes it. `check-conventions.py`
reports the first (`schema-setting-unused`); the second needs a look in the
browser with each option set. A font weight setting offers only Regular
(`400`) and Bold (`700`): those are the faces the theme loads, so any other
weight draws one of the two.

## `range` needs at least three steps

`(max - min) / step` below 3 fails the theme upload; `check-conventions.py`
reports it.

## `name` is capped at 25 characters

Theme Check's `ValidSchemaName` fails a schema `name` over 25 characters.
Preset names and labels are unaffected, so the longer wording goes in the
preset name, which is what the merchant reads:

```json
{
  "name": "Quick Shop",
  "presets": [{ "name": "t:sections.quick_shop.preset_name" }]
}
```

## Blocks are capped at 50; settings are not

A section defines at most **50 blocks**; `max_blocks` can lower that, not
raise it. There is **no documented maximum on `settings`** — a sixty-setting
section is a usability judgement, never a validation or deploy risk, and must
not be reported as one.

## Limits the upload enforces and Theme Check does not

Each passes Theme Check and every local gate, then fails on upload — and one
rejected file leaves `theme dev` serving a 500 on every route, with the error
only in the dev-server terminal.

| Rejected on upload | Do instead |
|---|---|
| A second `product` setting, or a second `link_list` setting, in the section's own `settings` ("can only be inserted once"); a block's settings are not limited | put the second picker in a block's settings |
| `visible_if` on an `article_list` or `blog` setting ("not a valid attribute"); other resource pickers untested | drop the condition, name the source in the label |
| A multi-line text metafield as the dynamic source of a `text` setting; a `textarea` takes no dynamic source at all | a `richtext` setting, connected as `"<p>{{ … \| metafield_tag }}</p>"` |
| `limit` on a theme block named in a section's `blocks` ("'limit' is not a valid attribute"); it is valid only on a block the section defines itself | place the block statically when it must exist once |
| More than 3,400 keys in a locale file | see `locales.md` |
| A dynamic source as a setting's `default` in a block's schema (`"default": "{{ closest.product.vendor }}"`). It renders, then the first template that names the block is rejected ("Dynamic source default value … is invalid") and the editor's chip for it never loads | ship the connection in a template or a preset, or read the field in Liquid |
| `{{ closest.product.type }}` as a dynamic source ("Dynamic source 'closest.product.type' is invalid"): the product type is not a connectable field | read `closest.product.type` in Liquid, behind a `select` that names it as a source |
| A template that names a static block whose file is not on the theme yet ("Type must be defined in schema"); the watcher may send the template first | write the block and its section, then save the template again |
| A section whose schema or preset names a block type whose file is not on the theme yet ("invalid block type … undefined block type"), and then the template that uses it | write the block, wait for it to register, save the section again, then the template |
| A second `closest.<type>` argument on one `content_for 'block'` ("Only one closest.<type> argument is allowed") | hand over the one resource; do the rest to the block's captured output in the section (`blocks.md`) |

`check-conventions.py` flags the first two. The third depends on the store's
metafield type: after writing a template with dynamic sources, curl the page
and grep for "Upload Errors" before measuring anything.

**Two things that upload fine and render nothing.** A `shopify://shop_images/…`
value on an `image_picker` resolves blank when the file is an older generic
upload the picker never lists, although `'<name>' | file_url` finds it — give
the setting a `text` fallback that takes the file name. And a template setting
uploaded before its section's schema defines it is dropped silently; see
`templates.md`.

## How much to expose

The look is set once for the store; a section is content and a few
choices. Shopify's
own line: "Keep theme settings to the minimum that's required to empower
the majority of merchants"
(<https://shopify.dev/docs/storefronts/themes/best-practices/design>):
"a balance between flexibility and opinionated settings". A merchant must not be able to customise the theme into looking
like another one, so what makes the design recognisable is never a setting.

| Level | The merchant sets | Never a setting |
|---|---|---|
| Section | Where its content comes from; a layout choice from named options; `color_scheme`; the four paddings; a switch for a part real content may lack | A free `color`; a `font_picker`; gaps and margins inside it; border, radius or shadow |
| Block | Its content (text, link, picture, resource, or a connected field); at most two or three choices from named lists, such as a size or an alignment | Its own colours, borders, padding or font |

**Five questions before a setting exists.** One "no" and it is not added:

1. Would most merchants change it? A setting for a rare case is clutter
   for everyone else.
2. Does every option still look like this theme? An option that can undo
   the design is not offered.
3. Can a wrong value break the layout? Then it is a short `select` of
   named options, never a free number.
4. Does Shopify already do it? Custom CSS per section, app blocks,
   connected fields and Custom Liquid are the escape hatches; do not
   duplicate them.
5. Is it a variation of this section, or a different section? A variation
   is a setting here; a different thing is its own section, and two
   sections for one purpose is one too many.

**How each one is made:**

- A size is a name on the theme's type scale (`select`), never pixels; no
  setting below the theme level picks a font, a weight, a letter spacing
  or a case.
- A setting that does not apply is hidden with `visible_if`, not left
  doing nothing. It does not work on resource pickers (see the upload
  limits above).
- The default is what a fresh store should show, and it teaches the
  setting (`settings-copy.md`).
- No "magic" setting: changing it does what its label says and nothing
  else.

**Rough size, a guide and not a limit:** a section 8 to 15 settings
including its five standard ones; a block 1 to 6. A section that needs
more moves parts into blocks or hides groups behind a choice.

## What a connected field delivers

Tried on a store, 2026-11-29. A merchant
connects a setting to their own field in the editor; the theme never
names the field.

| Setting | Connected to | Arrives as |
|---|---|---|
| `text` | a single line text field | the plain value |
| `text` | an integer field | the number, as text |
| `richtext` | a list of single line text | `<ul class="metafield-single_line_text_field-array"><li class="metafield-single_line_text_field">…</li></ul>`: split on `</li>`, `strip_html`, and each entry is one row |
| `text`, `inline_richtext` | a list, or a field of a metaobject list | one sentence ("a, b, and c"), the "and" translated: no use for rows |
| `metaobject_list` | a metaobject list | real entries, but the schema must name the metaobject type, so the section works on one store only |
| `textarea` | anything | nothing: it has no connect control |
| any of them | a product with the field empty | an empty string; `== blank` is true |

- A table of rows is **one `richtext` setting**, never a block per row.
  A list typed by hand in the same setting gives the same markup.
- A block rendered inside a product loop gets its product with
  `{% content_for 'block', type: …, id: …, closest.product: product %}`;
  one connection then prints each product's own value.
- A standard field in a shipped default is allowed
  (`{{ closest.product.vendor }}`); a custom one is not.
- **What the picker offers for a product**: its title, its vendor and the
  store's own product fields. Not the product type, the price or a
  tag. A row that must show one of those reads it in Liquid, and the
  setting is a `select` of sources ("Vendor", "Product type", "Custom")
  with the typed-or-connected value behind `visible_if`; the product card
  (`blocks/_product-card.liquid`) is the worked example. Its defaults are
  then plain `select` values, so a fresh store needs no connection in any
  template.
- The picker works on a collection or search page too: a static block
  handed `closest.product` in the loop is offered "Closest > Product".
- A connection written into a template by hand and uploaded by the CLI
  behaves like one made in the editor, a custom field included.
- **A block's own resource setting is its `closest`.** A block with a
  `product` setting can have its other settings connected to that
  product's fields on any page, the home page included, and the editor
  offers "Closest > Product" as soon as the block has the setting.
- **On a product page with nothing picked, `closest.product` is blank.**
  It is blank in the block's Liquid and in a connection written
  `{{ closest.product.… }}`: the panel draws nothing. The page's product
  is the global `product`, so the block reads
  `block.settings.product | default: closest.product | default: product`
  and a
  connection in a product template is written `{{ product.… }}`
  (`templates/product.json`). The editor's picker still files those
  fields under "Closest > Product".
- **A product's description connects to a `richtext` setting**:
  `"text": "{{ product.description }}"`, with no `<p>` around it (the
  description brings its own).
- **A `text` setting takes these field types**: single line text,
  integer, decimal, measurement (weight, volume, dimension), date and
  time, rating, money, and a list of single line text. A multi-line text
  field is refused on upload and is not offered by the picker.
- **A number a merchant may connect is a `text` setting**, read as its
  first word: `| strip | split: ' ' | first | replace: ',', '.' | plus: 0`.
  A weight or volume field arrives with its unit ("300 g", "0.07 g");
  `plus: 0` on the whole string would drop a decimal ("0.07 g" reads as
  0). The unit is left out, so the block names the unit in a setting of
  its own and the info line says to keep the numbers in it. Text that
  does not start with a number reads as 0, and the part that needs it
  draws nothing at 0.

## Setting types

[Input settings](https://shopify.dev/docs/storefronts/themes/architecture/settings/input-settings)
are what the merchant edits; [sidebar settings](https://shopify.dev/docs/storefronts/themes/architecture/settings/sidebar-settings)
(`header`, `paragraph`) guide them.

## Labels and order

- Labels under 30 characters, **sentence case** ("Image position", not
  "Image Position"), following Shopify's text style in `settings-copy.md`; the type gives context — "Columns", not "Number of
  columns"
- Resource pickers first, then layout, typography, colour, and padding last
- Group with `{ "type": "header", "content": "t:…" }`
