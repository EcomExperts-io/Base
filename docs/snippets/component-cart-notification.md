# Cart notification (`snippets/component-cart-notification.liquid`)

The "added to cart" notice, shown under the header when the cart type is "notification": a panel with a head, the product that was added, and the ways on. It is a native popover: the browser puts it above the page, closes it on Escape or a click elsewhere, and leaves the shopper's focus where it was. The `<cart-notification>` element (component-cart-notification.js) fills it from the cart engine's `cart:change` event and shows it.

The status line is outside the popover, so the message is announced while the popover is still hidden.

## Parameters

| Name | Type | Optional | What it is |
|---|---|---|---|
| `color_scheme` | string | yes | Colour scheme handle for the panel |

## Example

```liquid
{% render 'component-cart-notification', color_scheme: 'scheme-1' %}
```
