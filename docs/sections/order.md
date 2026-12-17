# Order (`sections/order.liquid`)

One order on the classic account (customers/order): its name, when it was placed and, when cancelled, when and why; the lines as a table (product, price, quantity, total), each with its SKU, its own discounts and, once sent, the date and tracking; beside it from 990px the totals, the payment and fulfillment status and the two addresses. Below 750px each line is a stack of label and value (assets/component-account.css).

## Files

| Type | Files |
|------|-------|
| Section | `sections/order.liquid` |
| CSS | `component-account.css` |
| JS | none |
| Blocks | none |
| Templates | `templates/customers/order.json` |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

None: the blocks carry the content.

## Behaviour

No `presets`: main section for the customers/order template.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
