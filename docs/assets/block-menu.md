# Block menu (`assets/block-menu.js`)

`<menu-fold>` — a list that folds under its heading on a phone only.

It wraps one native `<details>` that the markup renders open. Below 750px the element closes it once, and the `<summary>` works as usual. From 750px it holds the list open and takes the `<summary>` out of play: no focus stop, and a click does not close it, because there the heading is only a heading.

@extends HTMLElement 

## Custom elements

- `<menu-fold>`

## Loaded by

- `blocks/menu.liquid`
