# Cart item (`snippets/component-cart-item.liquid`)

One line of the cart: a small framed picture, the name, the price each, what tells this line from another (component-cart-item-options), a unit price, a tag per discount on the line, the quantity, "Remove" and the line's total. The cart page and the cart drawer render the same line; the caller loads assets/component-cart.css, component-picture.css and component-quantity.css.

The cart engine (assets/cart.js) finds its controls by four names that must stay: `.cart-item`, `.cart-quantity` around the two links and the field, `.cart-item__remove` around the remove link, and `.cart-item__error`, where it writes Shopify's reason when a change is refused. Minus, plus and "Remove" are links to `routes.cart_change_url`, so they work with scripts off.

Each control carries `data-cart-focus`, the line's number and the control's part, so focus comes back to the same control after the lines are drawn again (assets/cart-view.js).

## Parameters

| Name | Type | Optional | What it is |
|---|---|---|---|
| `line_item` | line_item | no | The cart line |
| `line_index` | number | no | The line's place in the cart, from 1 |
| `id_prefix` | string | no | Starts the line's ids; unique to the place that renders it |
| `form_id` | string | no | The id of the cart form the quantity belongs to |

## Example

```liquid
{% render 'component-cart-item', line_item: line_item, line_index: forloop.index, id_prefix: 'CartDrawer', form_id: 'CartDrawerForm' %}
```
