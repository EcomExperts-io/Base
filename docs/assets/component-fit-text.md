# Fit text (`assets/component-fit-text.js`)

`<fit-text>` — a heading's words, set smaller when the longest would break.

Placed inside a heading, around its words. When the longest word is wider than the room the heading gives it (a long word in a narrow column, a display size on a narrow screen), the heading's font size is set so that word fits, never under the heading's `--fit-text-floor` (a step of the type scale its stylesheet names). A word that still does not fit at the floor breaks as the stylesheet says, rather than become too small to read as a heading. A heading whose words fit is left at its stylesheet's size, untouched. With scripts off the words break as before.

CSS cannot do this: a `vw` size knows the screen, not the column or the length of the word, and the theme uses no container queries.

@extends HTMLElement 

## Custom elements

- `<fit-text>`

## Loaded by

- `sections/collections.liquid`
- `sections/featured-collections.liquid`
- `sections/password.liquid`
- `snippets/component-intro-band.liquid`
