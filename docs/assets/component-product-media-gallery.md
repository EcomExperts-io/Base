# Product media gallery (`assets/component-product-media-gallery.js`)

`<media-gallery>` — a product's pictures, videos and 3D models.

The pictures are one row that snaps (`[data-gallery-track]`), so a finger swipes it with no script. This element adds the rest: the arrows and the small pictures scroll the same row, and whatever comes into view becomes the current one, which sets the count, the dots, the pressed small picture and the Play button. In the columns layout on a wide screen the row is a grid that does not scroll, and the first picture stays current.

A hosted video plays from the Play button and gets its own controls once it has started. A YouTube or Vimeo player waits in a `<template>` and is put in the page the first time it is asked for; from then on its own controls run it. `show(mediaId)` is how the product form brings a variant's picture forward.

A 3D model has a "View in your space" button. Shopify's XR library decides whether the device can place a model in the room: it takes `data-shopify-xr-hidden` off the buttons when it can, and opens the viewer when one is pressed. The gallery loads the library, hands it the product's models and shows the button of the model in view.

@extends HTMLElement 

## Custom elements

- `<media-gallery>`

## Loaded by

- `snippets/component-product-info.liquid`
- `snippets/component-product-media-gallery.liquid`
