# Cart discount (`snippets/component-cart-discount.liquid`)

The discount codes in the cart's summary: a field to apply a code, and a row for each code the cart carries, with what it saves when it is a code on the whole cart and a button that takes it off.

`<cart-discount>` (component-cart-discount.js) sends the codes through `Cart.update`, so the cart is drawn again like after any other change and focus stays on the control that was used. A code Shopify does not apply is taken off again and the reason is read out. The field shows only when the "Show discount code field" cart setting is on, and is hidden with scripts off: a code then still works at checkout.

## Parameters

| Name | Type | Optional | What it is |
|---|---|---|---|
| `context` | string | no | 'page' or 'drawer': keeps the field's id unique when both are on a page |

## Example

```liquid
{% render 'component-cart-discount', context: 'drawer' %}
```
