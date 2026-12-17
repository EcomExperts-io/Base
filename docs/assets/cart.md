# Cart (`assets/cart.js`)

Native cart engine (replaces the liquid-ajax-cart library).

Owns all Cart AJAX API calls, serializes them through a queue, and asks Shopify to render the cart sections in the same request (Section Rendering API) so cart components can re-render themselves.

Public API:    window.Cart — { state, add, change, update, refresh } Success event: document 'cart:change' detail { action, payload, response, cart, previousCart, sections, source } Failure event: document 'cart:error' detail { action, payload, error: { status, message, description, fields }, source } (`fields` is Shopify's per-field errors when it sends them, as for a gift card's recipient)

Add-to-cart posts FormData, so /cart/add.js responds with the added line item at the top level — component-cart-notification.js relies on that shape.

Wiring is event delegation on markup that already exists: - form[action*="/cart/add"] submits - a[href*="/cart/change"] clicks (quantity steppers + remove links) - .cart-quantity input and cart note textarea changes 

## Loaded by

- `layout/theme.liquid`
- `sections/cart.liquid`
- `snippets/component-cart-drawer.liquid`
- `snippets/component-cart-item.liquid`
- `snippets/component-product-card.liquid`
- `snippets/component-product-row.liquid`
