# Product highlights (`sections/product-highlights.liquid`)

What stands out about a product: a heading and text, a short list of highlights each with a small icon, and a picture beside them. For a product landing page, the home page or under a product's buy box.

<SectionShowcase page="product-highlights" name="Product highlights" />

## Files

| Type | Files |
|------|-------|
| Section | `sections/product-highlights.liquid` |
| CSS | `component-picture.css`, `section-product-highlights.css` |
| JS | none |
| Blocks | `blocks/heading.liquid`, `blocks/text.liquid`, `blocks/button.liquid`, `blocks/_highlight.liquid` (private to this section) |
| Templates | `templates/page.product-highlights.json` |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

| Id | Type | Label | Options | Default |
|---|---|---|---|---|
| `image` | image_picker | Image |  |  |
| `image_position` | select | Image position | Left / Right | right |

## Behaviour

The highlights are private Highlight blocks (blocks/_highlight.liquid), each between `<!--highlight-->` marks: the section gathers them into one list under the words, and keeps the heading, text and button blocks above it in the order the merchant put them.

The picture comes first in the markup, so a phone meets it first; from 750px "Image position" sets its side. With nothing to show the storefront gets nothing.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
