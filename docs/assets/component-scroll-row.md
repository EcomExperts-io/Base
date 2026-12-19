# Scroll row (`assets/component-scroll-row.js`)

`<scroll-row>`: back and next buttons for a row that scrolls sideways (assets/component-scroll-row.css). The row itself is CSS scroll snap and works without this script, by swipe, trackpad or keyboard; the script adds the buttons, marks the row data-overflow while it has more than fits, and disables a button at its end. A button moves the row by one item.

In the theme editor, selecting a block that sits in the row scrolls its item into view, as a slideshow shows the slide being edited.

Markup: a `.scroll-row__track` list and, from snippets/component-scroll-row-buttons.liquid, buttons carrying data-scroll-row-step="-1" and "1". 

## Custom elements

- `<scroll-row>`

## Loaded by

- `sections/featured-collections.liquid`
- `sections/shop-the-look.liquid`
