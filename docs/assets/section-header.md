# Header (`assets/section-header.js`)

`<sticky-header>` — the header's four small jobs.

- With `data-sticky="on-scroll-up"` it hides the header on the way down the page and brings it back on the way up, by setting `data-hidden`; the stylesheet does the sliding. It never hides while a menu panel is open or the keyboard focus is inside it. "always" and "none" need no script: the stylesheet reads the attribute.
- It publishes its height as `--header-height` on the root element, for whatever is placed under the header (the menu panel, the filters).
- With the cart type "Page" the cart cell carries `data-cart-page-link`, and after an add to cart the shopper is taken to the cart page: with no drawer and no notice, that is where the add shows.
- In the theme editor it opens the menu panel that holds the promo block the merchant selected, and closes it again when the block is deselected.

@extends HTMLElement 

## Custom elements

- `<header-wordmark>`
- `<sticky-header>`

## Loaded by

- `sections/header.liquid`
