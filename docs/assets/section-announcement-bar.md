# Announcement bar (`assets/section-announcement-bar.js`)

`<announcement-bar>` — one message at a time, changing on a timer. Each message is a block the section renders; this element hides all but one.

Rotation is a courtesy, never a trap: it stops while the pointer or the keyboard focus is inside the bar, it has a pause button, and it does not start at all for a shopper who asked for reduced motion. The previous and next buttons always work.

The bar also publishes its height as `--announcement-bar-height`, which the header uses to size what hangs below it.

@extends HTMLElement 

## Custom elements

- `<announcement-bar>`

## Loaded by

- `sections/announcement-bar.liquid`
