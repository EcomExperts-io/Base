# Share button (`assets/component-share-button.js`)

`<share-button>` — share the current page.

With a native share sheet (phones, mostly) the button opens it. Without one it copies the link to the clipboard and announces that it did. The button stays hidden until this element is connected, because without script it could do neither.

On the page the link points at, the address bar is the better link: it carries the variant the shopper has selected.

@extends HTMLElement 

## Custom elements

- `<share-button>`

## Loaded by

- `snippets/component-share-button.liquid`
