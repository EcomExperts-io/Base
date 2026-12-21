# Custom section (`sections/custom-section.liquid`)

The one free-form section: a merchant fills it with any blocks of the theme, one under the other in the order they choose, at the page width or in the narrow column a page's text has. Buttons that follow each other share a row; fact rows that follow each other read as one table.

<SectionShowcase page="custom-section" name="Custom section" />

## Files

| Type | Files |
|------|-------|
| Section | `sections/custom-section.liquid` |
| CSS | `section-custom-section.css` |
| JS | none |
| Blocks | `@theme`, `@app` |
| Templates | none |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

| Id | Type | Label | Options | Default |
|---|---|---|---|---|
| `content_width` | select | Content width | Standard / Narrow | standard |

## Behaviour

It accepts every theme block (`@theme`) on purpose: this is where a merchant builds what no other section offers, and every public block of the theme is tried inside it. Every other section names the blocks it accepts.

On the storefront a section with no block that prints renders nothing; in the theme editor it keeps its room so it can be found and filled.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
