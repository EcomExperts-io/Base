# Overlay dialog (`assets/component-overlay-dialog.js`)

`<overlay-dialog>` — the one way this theme opens something over the page.

It wraps a single native `<dialog>`, so the browser does the hard parts: the top layer, the focus trap, Escape, and making the rest of the page inert. This element adds what the platform leaves out:

- any element with `data-dialog-open="#Id"` opens the dialog with that id
- any element with `data-dialog-close` inside it, or a click on the backdrop, closes it
- focus goes back to whatever opened it
- `signal` gives the open dialog an AbortSignal that is aborted on close, so a slow response can never repaint a dialog the shopper dismissed

Markup:

```
<button type="button" data-dialog-open="#Example">Open</button>
```

```
<overlay-dialog id="Example" class="overlay-dialog">
  <dialog class="overlay-dialog__dialog overlay-dialog__dialog--modal" scroll-lock aria-labelledby="ExampleTitle">
    <button type="button" class="overlay-dialog__close" data-dialog-close aria-label="…">…</button>
    <div class="overlay-dialog__body">…</div>
  </dialog>
</overlay-dialog>
```

A component with behaviour of its own extends the class:

```
import { OverlayDialog } from './component-overlay-dialog.js';
class CartDrawer extends OverlayDialog { … }
```

Events, both bubbling from the element: `dialog:open`, `dialog:close`.

@extends HTMLElement 

## Custom elements

- `<overlay-dialog>`

## Loaded by

- `sections/collection.liquid`
- `sections/header.liquid`
- `sections/search.liquid`
- `snippets/component-filters-drawer.liquid`
- `snippets/component-nav-drawer.liquid`
