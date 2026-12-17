# Cart empty (`snippets/component-cart-empty.liquid`)

The empty cart: one statement, a way to log in for a shopper who is not, and a button back to the shop. The cart page renders it as its own band, with the page's level 1 heading; the cart drawer renders the same words under its own head. The caller gives it its colour scheme and loads assets/component-cart.css.

## Parameters

| Name | Type | Optional | What it is |
|---|---|---|---|
| `context` | string | no | 'page' (the statement is the page's heading) or 'drawer' |
| `continue_url` | string | no | Where "Continue shopping" leads |

## Example

```liquid
{% render 'component-cart-empty', context: 'page', continue_url: routes.all_products_collection_url %}
```
