# Product card (`assets/component-product-card.js`)

`<product-card>` — a product in a list.

The card's bar adds the product to the cart. The cart engine handles the submit; this element only says the bar is busy, from the submit until the engine reports the outcome (`cart:change` or `cart:error`), so the bar keeps its colours while it waits.

@extends HTMLElement 

## Custom elements

- `<product-card>`

## Loaded by

- `blocks/_product-complementary.liquid`
- `sections/collection.liquid`
- `sections/product-list.liquid`
- `sections/related-products.liquid`
- `sections/search.liquid`
- `sections/shop-the-look.liquid`
- `snippets/component-product-card.liquid`
- `snippets/component-product-row.liquid`
