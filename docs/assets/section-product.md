# Product (`assets/section-product.js`)

`<product-info>` — the product page's buy box and gallery.

Choosing a variant fetches this section for it and swaps in the parts that depend on the variant. A part opts in with `data-variant-part` and an id that is the same in every render: price, SKU, stock line, the picker, the add to cart bar, the quantity rules and the gallery's sale tag do (blocks/_product-*.liquid). The gallery (`<media-gallery>`) is asked to show the variant's own picture. The address bar follows the variant, except where `data-update-url="false"` says not to: the featured product section, and quick add, where the section id also carries a `-modal` marker that is mapped back before the request.

Once the parts are swapped it announces the variant with `variant:change` on document (`detail.variant`, the variant's JSON), for any block in another section that follows the variant.

`data-section` is the section id and `data-url` the product's address. Every block is optional; the element works with any of them left out.

@extends HTMLElement 

## Custom elements

- `<product-info>`

## Loaded by

- `blocks/_product-variant-picker.liquid`
- `snippets/component-product-info.liquid`
