# Storefront events: notes from the removed data layer

The theme once shipped a Google Tag Manager loader and a data layer that
pushed events to `window.dataLayer`. Both were removed on 2026-11-23: a
Theme Store theme may not load a script from outside Shopify, and tracking
is the merchant's to set up in the admin (Customer events). The original
code is in git at commit `eefcd3c` and earlier: the data layer script and
snippet, and the two GTM snippets.

What is worth keeping is the list of moments a storefront can report, and
where each one was detected. If a future theme offers events, publish them
the Shopify way (`Shopify.analytics.publish`, for the merchant's pixels to
subscribe to) and check the current requirements first.

## The events

Each was one custom element with its own on/off theme setting.

| Event | Fired when | How it was detected |
|---|---|---|
| `view_item` | A product page loads | On connect, product template only |
| `view_item_list` | A list of product cards is on the page | On connect, reading the cards |
| `select_item` | A product card is clicked | Delegated `click` on `document` |
| `add_to_cart` | A line is added | `cart:change` from the cart engine, action `add` |
| `remove_from_cart` | A line is removed | `cart:change`, comparing `previousCart` with `cart` |
| `update_cart` | A quantity changes | `cart:change`, comparing quantities |
| `view_cart` | The cart drawer or cart page opens | Delegated `click` on the cart trigger |
| `product_option_selected` | A variant option changes | Delegated `change` |
| `out_of_stock_view` | A sold-out product is viewed | On connect, product template |
| `search` | A search is submitted | Delegated `submit` on the search form |
| `cta_click` | A call-to-action button is clicked | Delegated `click` |
| `select_content` | A filter, sort or tab is used | Delegated `click` and `change` |
| `faq_toggle` | A `<details>` in an FAQ opens or closes | Capturing `click` on `<summary>` |
| `carousel_interaction` | A carousel arrow or dot is used | Delegated `click` |
| `error_404` | The 404 template renders | On connect, 404 template |
| `login`, `sign_up` | An account form is submitted | `submit` on the form |

## What made it work

- Everything hung off the cart engine's `cart:change` event (`detail`:
  `action`, `payload`, `response`, `cart`, `previousCart`, `sections`,
  `source`) and off delegated listeners on `document`, so no section had to
  know the data layer existed.
- `/cart/add.js` posted as FormData returns the added line at the top level
  of the response; `add_to_cart` read the item from there.
