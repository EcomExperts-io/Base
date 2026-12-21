# Product details (`sections/product-details.liquid`)

A product's details as rows that open (fit and features, fabric and care), each with text and up to two pictures. For a product page under the buy box, or a product landing page.

<SectionShowcase page="product-details" name="Product details" />

## Files

| Type | Files |
|------|-------|
| Section | `sections/product-details.liquid` |
| CSS | `component-picture.css`, `section-product-details.css` |
| JS | none |
| Blocks | `blocks/heading.liquid`, `blocks/_detail-row.liquid` (private to this section) |
| Templates | `templates/page.product-details.json` |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

None: the blocks carry the content.

## Behaviour

The rows are private Detail row blocks (blocks/_detail-row.liquid); any number may be open at once, and "Open by default" opens one when the page loads. A heading block above the rows names the list. With nothing to show the storefront gets nothing.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
