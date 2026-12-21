# Custom liquid (`sections/custom-liquid.liquid`)

Whatever Liquid the merchant writes, as a section of its own: an app snippet, an embed, a one-off piece of markup. It can be added to every template. Renders nothing until there is code. The same setting as a block is blocks/custom-liquid.liquid.

<SectionShowcase page="custom-liquid" name="Custom Liquid" />

## Files

| Type | Files |
|------|-------|
| Section | `sections/custom-liquid.liquid` |
| CSS | `component-rich-text.css` |
| JS | none |
| Blocks | none |
| Templates | none |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

| Id | Type | Label | Options | Default |
|---|---|---|---|---|
| `custom_liquid` | liquid | Liquid code |  |  |

## Behaviour

Plain markup typed here (headings, paragraphs, lists, a table, a link) takes the look an article's text has: the wrapper carries `rich-text` (assets/component-rich-text.css), which styles by element and gives no class to anything. An app's snippet brings its own styles.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
