# Cart view (`assets/cart-view.js`)

What the cart page and the cart drawer do alike when the cart changes: swap their content for the freshly rendered one without losing the shopper's place, say what happened, and show why a change was refused.

The markup's part of the contract: - `data-cart-focus="2-plus"` on every control, a name that is the same before and after a render (a line's number and the control's part). - `data-cart-focus-fallback` on the element that takes focus when the control is gone for good: the last line was removed. - `data-cart-preserve="note"` on a field whose typed value must survive a render it did not cause. - `data-cart-preserve-open="note"` on a `<details>` that stays open. - `data-cart-keep` on an element another script has set up (Shopify's express checkout buttons): the element itself is carried over. 

## Loaded by

- `snippets/component-cart-item.liquid`
