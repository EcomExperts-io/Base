# Infinite scroll (`assets/component-infinite-scroll.js`)

`<infinite-scroll>` — loads the next page of products when the shopper reaches the end of the grid.

It holds an ordinary link to the next page, which works on its own. When the element scrolls into view it fetches that page's section (`data-section-id`), moves the products into the grid on this page (`[data-product-grid]`), and replaces itself with the next page's `<infinite-scroll>`, or removes itself after the last page. `data-loading-text` replaces the link's text while a page loads; if the request fails the link is put back, so the shopper can still follow it.

@extends HTMLElement 

## Loaded by

- `sections/collection.liquid`
