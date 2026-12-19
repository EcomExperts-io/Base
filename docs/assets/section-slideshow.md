# Slideshow (`assets/section-slideshow.js`)

`<slide-show>` — slides in one row that snaps, and the strip under them.

The row scrolls sideways on its own, so a finger swipes it with no script. This element adds the rest: the numbers and the arrows scroll the same row, and whatever comes into view becomes the current slide, which sets the caption, the pressed number and which slide can take the keyboard focus (the others are `inert`, so a screen reader reads only the one showing).

When the merchant turns on "Change slides automatically", a timer moves the row on. It is a courtesy, never a trap: it holds while the pointer is over the slides or the keyboard focus is in the slideshow, the pause cell stops it, and it does not start for a shopper who asked for reduced motion (the cell then reads Play). While it runs, slide changes are not read out; once it stops, they are.

In the theme editor, selecting the section holds the timer, and selecting a slide, or a block inside one, brings that slide forward.

@extends HTMLElement 

## Custom elements

- `<slide-show>`

## Loaded by

- `sections/slideshow.liquid`
