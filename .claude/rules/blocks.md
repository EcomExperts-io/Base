---
description: Development standards and best practices for creating/configuring/styling theme blocks, including static and nested blocks, schema configuration, CSS, and usage examples
paths:
  - "blocks/**/*.liquid"
---

# Theme Blocks Development Standards

Follow [Shopify's theme blocks documentation](https://shopify.dev/docs/storefronts/themes/architecture/blocks/theme-blocks/quick-start?framework=liquid.txt).
Theme blocks nest under sections and other blocks, carry their own settings
and presets, and may be placed statically by the developer. They render once
a [template](templates.md) references them.

## One kind of block

Every block is a file in `blocks/`. **A section never defines a block in its
own schema.** There is no case that needs one:

| The piece | How it is made |
|---|---|
| Used by several sections (heading, text, button) | A theme block, `blocks/[name].liquid` |
| Belongs to one section only (a product's price, one announcement) | A private theme block, `blocks/_[name].liquid`, named in that section's `blocks` |
| Must be there exactly once and not be removed | A private block placed statically (`{% content_for 'block' %}`) |

A block defined inside a section cannot be reused, cannot hold other
blocks, and cannot sit in the same section as a theme block, so the first
one written forces every other block of that section to be written the
same way. `check-conventions.py` reports it (`schema-section-block`), and
`new-section.py` scaffolds the private block file for you.

The one thing only a section-defined block has is `limit`, a cap on how
many of that type may be added (`schemas.md`). Do without it: place the
block statically when it must exist once, or cap the whole section with
`max_blocks`.

## A wrapper around the blocks is printed only when a block prints

A block with nothing in it renders nothing (Content Guards), but
`section.blocks.size` still counts it: a wrapper tested on the count is
printed empty and takes its gap or margin. Capture the blocks and test what
they printed (`sections/blog.liquid`):

```liquid
{%- capture blocks_markup -%}
  {% content_for 'blocks' %}
{%- endcapture -%}
{%- assign blocks_check = blocks_markup | strip -%}
{%- if blocks_check != blank -%}
  <div class="blog__blocks">{{ blocks_markup }}</div>
{%- endif -%}
```

## A section names the blocks it accepts

A section lists its block types one by one. It does not accept every block
with `@theme`; `check-conventions.py` reports that as
`schema-accepts-any-block`. A block is offered only where it has been drawn
and tested, so a merchant cannot put a footer menu in a hero. Shopify's own
question for unexpected blocks applies: would the layout break, need
edge-case CSS, or make the section's purpose vague? If yes, the block is not
on the list.

- The one free-form section (`custom-section`) exists to take any block. It
  keeps `@theme`, with a Liquid comment saying so.
- A container block names what it holds, as a section does: `panel` takes
  fact rows and a button. The theme has no free container block (the old
  `group` went at close-out: a row-or-column box with a free padding
  setting, used by nothing).
- `@app` goes where an app's content makes sense: the product sections,
  the cart, the footer.
- Nesting stops at two levels below the section (a container such as
  `panel`, and the blocks in it). Shopify allows eight and warns against
  deep structures.

## A block that looks right wherever it is allowed

A block does not know which section it is in, so it takes nothing from one:

- It fills the width it is given and sets no outer margin; the parent sets
  the gaps.
- Its colours come from the section's `palette-…` class, never its own.
- Its text sizes are names on the theme's type scale.
- It renders nothing when its content is empty (Content Guards, below).
- It carries no selector that reaches outside itself, and no section's
  stylesheet styles its insides.

Then it is proved: every block on a section's list is tried in that section
(`settings-testing.md`, "Blocks").

## What Shopify's block guidance adds

From <https://shopify.dev/docs/storefronts/themes/architecture/blocks> and
its best-practices page, read 2026-11-29.

- **A block or a setting?** A block is for something a merchant adds,
  removes or reorders. A part that is always there, once, is a setting on
  its section, not a block.
- **A block or a snippet?** A block has its own settings and shows in the
  editor, and cannot be handed variables by its parent. A snippet takes
  variables and never shows in the editor. Use both: the block for
  structure and settings, a snippet inside it for markup shared with other
  places (`component-product-card` inside a product-list block).
- **Not too granular.** Things that always travel together are one block
  with settings, not three blocks: an article's author, date and comment
  count; a product's price with its compare price and unit price.
- **Fixed order is one block.** Where the design needs parts in a set
  order (a cart line, a facts panel's rows), make it one block and offer
  insertion points before or after it, rather than hoping the merchant
  keeps several blocks in order.
- **Layout does not depend on type or order.** A section's grid must look
  right whichever of its listed blocks are present and in any order. Text
  that needs a hierarchy stacks; equal items sit in a grid that wraps and
  never squeezes on a phone.
- **App blocks only where they earn it.** Product information, the cart,
  the footer. Elsewhere ask: would an unknown block break the layout, need
  special CSS, or blur what the section is for? If so, no `@app`.
- **A connected field, not a special block per field.** A block that shows
  product data takes it from a setting the merchant connects (a dynamic
  source), so it follows the product being viewed.
- **300 block files is the theme's limit**, counting unused ones and any a
  merchant generates with Sidekick. Do not spend them on one-off pieces a
  setting would cover; delete a block file when its last user goes.

## Block Structure

```liquid
{% doc %}
  Block description and usage examples

  @example
  {% content_for 'block', type: 'block-name', id: 'unique-id' %}
{% enddoc %}

{{ 'block-name.css' | asset_url | stylesheet_tag }}

<div {{ block.shopify_attributes }} class="block-name">
  {{ block.settings.heading | escape }}
</div>

{% schema %}
{
  "name": "t:names.block_name",
  "settings": [],
  "presets": []
}
{% endschema %}
```

The block's CSS is `assets/block-[name].css`, BEM, holding only what is
exclusive to the block; `{% stylesheet %}` and `{% javascript %}` are not used
(no block carries one). JS, when a block needs it,
is a custom element in `assets/block-[name].js`.

`{{ block.shopify_attributes }}` goes on the root element, and is required for
the theme editor whether or not `"tag": null` removes the wrapper.

**A block with `"tag": null` puts its stylesheet and script tags inside its
root**, not before it as the sketch above does. Printed before the root, a
`<link>` becomes a sibling of the blocks, and a section that lays its blocks
out with `:first-child`, `:last-child` or `+` then matches the wrong
element (the footer drew a rule above its first block).

**What a `<details>` holds is content-box.** Chrome slots a `<details>`
element's content under `::details-content`, which the theme's reset cannot
reach, and the reset passes `box-sizing` down by `inherit`. A block or
snippet that puts sized rows inside a `<details>` re-asserts
`box-sizing: border-box` on the first element inside it; and an element
set to `content-box` on purpose hands that to its children too, so they
say `border-box` again.

## A section cannot read a theme block's settings

In a section's `section.blocks` loop a theme block reports its `type` as
`@theme` and its `settings` as empty; only `section.blocks.size` and
`block.id` are of use there. So:

- A block draws itself. The section never rebuilds a block's markup from
  its settings.
- Count blocks with `section.blocks.size`, and let the stylesheet hide a
  wrapper that ends up empty (`:not(:has(…))`), because the section cannot
  tell an empty block from a written one.
- When a block's output belongs somewhere the block cannot know (a promo
  card inside one menu panel of several), the block writes it between two
  marker comments, with the value that decides its place in front; the
  section captures `{% content_for 'blocks' %}` once and splits on the
  markers. `blocks/_header-promo.liquid` and
  `snippets/component-nav-megamenu.liquid` are the worked example. What is
  left outside the markers is the other blocks' output (app blocks; not
  yet seen with a real app installed).

## A block says what it is with a marker comment

A section that lays its blocks out in more than one place needs to know
which block is which, and it can read neither a block's type nor its
settings. So the block says it, in a comment the browser ignores:

| Mark | Written by | Means |
|---|---|---|
| `<!--block:aside-->` … `<!--/block:aside-->` around the whole output | `panel`, `_product-complementary`, `contact-form` | a panel: it goes beside the text, not in it (under the gallery, in the product section; beside a page's text, in the page section) |
| `<!--block:button-->` before the element | `button` | a button: consecutive ones share a row |
| `<!--block:share-->` … `<!--/block:share-->` around the whole output | `share` | a share button: a section that draws a place for it (the end of an article's tags' row) lifts it out of the other blocks and puts it there (`sections/article.liquid`) |

The section captures `{% content_for 'blocks' %}` once and splits on the
marks (`sections/text-with-panel.liquid`,
`snippets/component-product-info.liquid`, `sections/page.liquid`); a section that does not need
them removes them or leaves them (`sections/image-banner.liquid`). A new
block that is a panel or a button writes the same mark. The mark is all a
section may rely on: it never looks for a block's class name or markup in
the captured text.

## Static Blocks

A static block is placed by the developer with a fixed `id`; it appears in the
editor as a locked block whose settings the merchant may still override, and
can sit beside a dynamic area:

```liquid
{% content_for 'block', type: 'product-gallery', id: 'main-gallery', settings: {
  enable_zoom: true,
  thumbnails_position: "bottom"
} %}

<div class="product-extra-content">
  {% content_for 'blocks' %}
</div>
```

## A static block inside a loop

A block placed once in a loop (`{% content_for 'block', type: '_product-card',
id: 'product-card', closest.product: product %}`) is one block in the
editor and is rendered once per item, so:

- **It prints no stylesheet or script tag.** The section loads them once;
  a tag in the block would repeat per item.
- Its root carries `block.shopify_attributes` like any block; selecting it
  in the editor outlines every copy.
- It cannot be handed a variable, only `closest.*`, and only one:
  `closest.product: product, closest.collection: collection` fails the
  upload ("Only one closest.<type> argument is allowed"). What the block
  cannot be told, the section does to its output: `sections/product-list.liquid`
  captures one list's cards and gives their form ids the list's number,
  because the same product can be in two lists.
- What differs per place
  (a list on a phone, a row that swipes) is decided by a class on the
  parent that the block's own stylesheet defines, as `product-card-grid`
  is in `assets/component-product-card.css`.
- Settings read by a built key work: `block.settings[key]`, with the key
  assembled in a loop (`'row_' | append: index | append: '_source'`).
- The same call works in a section fetched through the Section Rendering
  API (product recommendations).

## Private Blocks

A block whose file name starts with an underscore (`blocks/_product-card.liquid`)
is private: `@theme` does not include it and no block picker lists it. A
section reaches it by rendering it statically, or by naming it in its schema's
`blocks`. Use one for a part that only makes sense in one section and that
the merchant places, hides or connects: the card of a product list, a
product's price. A part that is always there, once, in a fixed place and
with nothing but switches is not a block at all: its switches are the
section's (the article's title, date, author and picture). A private
block's own stylesheet, when it has one, drops the underscore from the
name: `block-`, then the block's name.

A private block that is only ever placed statically has no `presets`. One a
merchant may add or remove (the product blocks, `blocks/_product-*.liquid`,
named in the two product sections' schemas) needs a `presets` entry: without
one the block picker does not offer it, and a block that was removed cannot
be added back.

A static block can be hidden by the merchant but not removed, reordered or
duplicated, and it need not appear in a template's JSON: its schema defaults
apply until the merchant changes a setting.

## Nested Blocks

A container block renders its children with `{% content_for 'blocks' %}`
inside its own frame (`blocks/panel.liquid`):

```liquid
<div class="panel" {{ block.shopify_attributes }}>
  {%- if block.settings.heading != blank -%}
    <h2 class="panel__title">{{ block.settings.heading | escape }}</h2>
  {%- endif -%}

  {% content_for 'blocks' %}
</div>
```

A preset may seed children:

```json
{
  "presets": [
    {
      "name": "t:names.panel",
      "blocks": [
        { "type": "spec-row" },
        { "type": "spec-row" }
      ]
    }
  ]
}
```

## Schema

Rules in [schemas.md](schemas.md). A section accepts theme blocks with
`{ "type": "@theme" }`, app blocks with `{ "type": "@app" }`, or names the
block types it allows:

```json
{
  "blocks": [
    { "type": "text", "name": "t:names.text" },
    { "type": "image", "name": "t:names.image" }
  ]
}
```

## CSS

Rules in [css-standards.md](css-standards.md) and [css-in-markup.md](css-in-markup.md).
Settings reach the stylesheet as custom properties on the root's `style` attribute:

```liquid
<div
  class="custom-block"
  style="
    --block-padding: {{ block.settings.padding }}px;
    --text-align: {{ block.settings.alignment }};
  "
  {{ block.shopify_attributes }}
>
```

## Content Guards

Test each content setting against `blank` and render nothing when there is
nothing to show:

```liquid
<div class="content-block" {{ block.shopify_attributes }}>
  {% if block.settings.heading != blank %}
    <h3 class="content-block__heading">{{ block.settings.heading | escape }}</h3>
  {% endif %}

  {% if block.settings.image %}
    {{ block.settings.image | image_url: width: 800 | image_tag: alt: block.settings.image.alt | escape }}
  {% endif %}

  {% if block.settings.button_text != blank %}
    <a href="{{ block.settings.button_url }}" class="content-block__button">
      {{ block.settings.button_text | escape }}
    </a>
  {% endif %}
</div>
```

## Examples Referenced

[text.liquid](examples/block-example-text.liquid) - Basic content block
