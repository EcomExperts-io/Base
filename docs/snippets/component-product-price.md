# Product price (`snippets/component-product-price.liquid`)

A product's price: what it costs now and, when it is on sale, what it cost before. Used by the product page's price block. Without `use_variant` it prints the lowest price ("From …" when the sizes differ) beside the cheapest variant's own old price.

Test cases: one size; sizes with one price; only the cheapest size on sale; only a dearer size on sale (no old price, no "Sale"); sizes on sale at different old prices.

The same markup is updated in place by component-selling-plans.js when a shopper picks a subscription, which is why the "was" price is always in the markup and only hidden: `data-price-current`, `data-price-was`, `data-price-compare`, `data-price-label` and `data-price-sale-badge` are that script's handles.

## Parameters

| Name | Type | Optional | What it is |
|---|---|---|---|
| `product` | product | no | The product |
| `use_variant` | boolean | yes | Price the selected (or first available) variant instead of the product; a product-level price reads "From …" when its variants differ |
| `show_badges` | boolean | yes | Add the "Sale" and "Sold out" badges |
| `price_class` | string | yes | Extra class on the wrapper, for example 'price--large' |

## Example

```liquid
{% render 'component-product-price', product: product %}
{% render 'component-product-price', product: product, use_variant: true, show_badges: true %}
```
