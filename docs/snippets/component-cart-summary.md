# Cart summary (`snippets/component-cart-summary.liquid`)

What the cart comes to: the subtotal, discount codes, automatic discounts, the estimated total, a line about taxes and shipping, the checkout button and Shopify's express checkout buttons. The cart page renders it as its "Summary" panel and the cart drawer as its foot; the caller gives it its colour scheme and loads assets/component-cart.css.

The express buttons are Shopify's and are never restyled. Their element carries `data-cart-keep`, so it is carried over when the summary is drawn again and Shopify's script does not have to set the buttons up twice.

## Parameters

| Name | Type | Optional | What it is |
|---|---|---|---|
| `context` | string | no | 'page' (a title, "Continue shopping") or 'drawer' ("View cart") |
| `form_id` | string | no | The id the cart form takes; each line's quantity field names it |
| `continue_url` | string | yes | Where "Continue shopping" leads, on the page |

## Example

```liquid
{% render 'component-cart-summary', context: 'drawer', form_id: 'CartDrawerForm' %}
```
