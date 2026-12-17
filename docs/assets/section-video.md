# Video (`assets/section-video.js`)

`<video-banner>` — a video across the page and the strip under it.

A video uploaded to Shopify plays in the page. With "Play automatically" it starts muted and repeating when it comes on the screen and stops when it leaves, so a video further down the page costs nothing until it is seen; it never starts by itself for a shopper who asked for reduced motion, and once the shopper presses Pause it stays paused. The strip follows the video: the light bar is the time gone by, the cells say Pause or Play and Sound off or on, and the time counts up.

A YouTube or Vimeo player waits in a `<template>`. Play puts it in the page in place of the cover and hands it the keyboard focus; from then on its own controls run it.

@extends HTMLElement 

## Custom elements

- `<video-banner>`

## Loaded by

- `sections/video.liquid`
