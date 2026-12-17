# Cart (`sections/cart.liquid`)

The cart page: the title with the count, the lines, the order note and the "Summary" panel. With an empty cart it is one band with a statement and a way back to the shop.

## Files

| Type | Files |
|------|-------|
| Section | `sections/cart.liquid` |
| CSS | `component-cart.css`, `component-picture.css`, `component-quantity.css`, `section-cart.css` |
| JS | `component-cart-page.js` |
| Blocks | none |
| Templates | `templates/cart.json` |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

None: the blocks carry the content.

## Behaviour

No `presets`: main section for the `cart` template. A merchant places it by choosing the template, not by adding it in the theme editor.

The summary and the empty cart take the "Summary color scheme" theme setting, not the section's `color_scheme`: they are the cart's one accent band, and the cart drawer's foot is the same panel.

`<cart-page>` (component-cart-page.js) draws `[data-cart-content]` again on every `cart:change` from cart.js. The status line sits outside it, so each change is read out. The lines and the summary are the cart drawer's own (component-cart-item, component-cart-summary).

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
