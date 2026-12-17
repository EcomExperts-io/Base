# Product recommendations (`assets/product-recommendations.js`)

`<product-recommendations>` — fills itself with Shopify's recommendations for a product.

It waits until it is about to scroll into view, or has been scrolled past, then fetches `data-url` (the recommendations address with a section id) and takes the content of the same element in the answer. It stays empty when Shopify has nothing to recommend. Used for related and complementary products.

@extends HTMLElement 

## Custom elements

- `<product-recommendations>`

## Loaded by

- `blocks/_product-complementary.liquid`
- `sections/related-products.liquid`
