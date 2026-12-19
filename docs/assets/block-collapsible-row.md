# Block collapsible row (`assets/block-collapsible-row.js`)

`<collapsible-row>` — theme editor behaviour for a row that opens.

The row is a native `<details>` and needs no script on the storefront, so this file is loaded in the theme editor only. There it opens the row while its block is selected, so the merchant sees the text they are editing, and puts it back as it was when the block is deselected.

@extends HTMLElement 

## Custom elements

- `<collapsible-row>`

## Loaded by

- `blocks/_accordion-row.liquid`
- `blocks/_detail-row.liquid`
- `blocks/collapsible-row.liquid`
