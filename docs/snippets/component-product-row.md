# Product row (`snippets/component-product-row.liquid`)

A product as one compact row: a small picture, the name, a line under it and a bar that adds it to the cart. For a short list of products beside something else ("Pairs well with"), where a full label card is too much. The rows go in an element with the class `product-rows`, which is their frame. The caller loads assets/component-product-row.css, assets/component-picture.css and assets/component-product-card.js (the `<product-card>` element marks the bar busy while the cart answers), and renders 'component-quick-add' once for the "Choose" bar.

From 750px the line is the product type and the price is in the bar; on a phone the price is the line and the bar is the action alone.

## Parameters

| Name | Type | Optional | What it is |
|---|---|---|---|
| `row_product` | product | no | The product |
| `section_id` | string | no | Id of the section rendering the row, used to keep form ids unique |

## Example

```liquid
{% render 'component-product-row', row_product: product, section_id: section.id %}
```
