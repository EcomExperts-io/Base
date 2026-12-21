# Image with accordion (`sections/image-with-accordion.liquid`)

Words beside a picture, with a list of rows that open (how it is made, what is in it, where it comes from). Made for an about page, a product landing page or the home page.

<SectionShowcase page="image-with-accordion" name="Image with accordion" />

## Files

| Type | Files |
|------|-------|
| Section | `sections/image-with-accordion.liquid` |
| CSS | `component-picture.css`, `section-image-with-accordion.css` |
| JS | none |
| Blocks | `blocks/heading.liquid`, `blocks/text.liquid`, `blocks/button.liquid`, `blocks/_accordion-row.liquid` (private to this section) |
| Templates | `templates/page.image-with-accordion.json` |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

| Id | Type | Label | Options | Default |
|---|---|---|---|---|
| `image` | image_picker | Image |  |  |
| `image_position` | select | Image position | Left / Right | left |

## Behaviour

The rows are private Accordion row blocks (blocks/_accordion-row.liquid): one is open at a time, and a row may carry its own picture, which takes the place of the section's picture while the row is open, with no script. The heading, text and button blocks sit above the rows in the order the merchant put them.

The picture comes first in the markup, so a phone meets it first; from 750px "Image position" sets its side. Below 750px a row's own picture shows under its text. With nothing to show the storefront gets nothing.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
