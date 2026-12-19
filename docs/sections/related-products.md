# Related products (`sections/related-products.liquid`)

"You may also like": Shopify's recommendations for the product, as label cards. The recommendations element asks Shopify for them when the section comes near the screen, so the first render is empty and the section draws nothing until there is something to show. The element stays in the layout with no height while it waits: an element that is not displayed is never seen coming, and would never ask. The colour scheme and the padding are on the band inside it, which only exists once there are products.

## Files

| Type | Files |
|------|-------|
| Section | `sections/related-products.liquid` |
| CSS | `component-picture.css`, `component-product-card.css`, `section-related-products.css` |
| JS | `component-product-card.js`, `product-recommendations.js` |
| Blocks | none |
| Templates | `templates/product.json` |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

| Id | Type | Label | Options | Default |
|---|---|---|---|---|
| `heading` | text | Heading |  | You may also like |
| `products_to_show` | range | Maximum products to show | 2–8, step 1 | 4 |
| `columns_desktop` | select | Columns on desktop | 2 columns / 3 columns / 4 columns | 4 |

## Behaviour

The cards are the `_product-card` block, placed once: its rows are set on it, as on a collection page. They are the collection page's grid (`product-card-grid`, assets/component-product-card.css): two columns on a phone, the chosen number from 750px.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
