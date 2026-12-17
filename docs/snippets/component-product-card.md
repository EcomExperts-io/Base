# Product card (`snippets/component-product-card.liquid`)

A product in a list: the picture on its ground, then the vendor, the name and the price under it. A quick add button can close the card.

The caller loads assets/component-product-card.css, assets/component-picture.css and assets/component-product-card.js. With quick add on, it also renders 'component-quick-add' once, for the "Choose options" dialog.

A section does not render this directly: it places the block `_product-card`, which holds the merchant's choices and hands them here.

## Parameters

| Name | Type | Optional | What it is |
|---|---|---|---|
| `card_product` | product | no | The product |
| `section_id` | string | no | Id of the section rendering the card, used to keep form ids unique |
| `show_vendor` | boolean | yes | Show the vendor over the name (default: false) |
| `quick_add` | boolean | yes | Close the card with a button that adds the product, or opens its options (default: false) |
| `attributes` | string | yes | Attributes for the card's element, such as a block's `shopify_attributes` |

## Example

```liquid
{% render 'component-product-card',
  card_product: product,
  section_id: section.id,
  show_vendor: true,
  quick_add: false
%}
```
