# Video (`sections/video.liquid`)

A video across the page, built like the Image banner: the framed box of words sits on it, left or right, and a black strip under it holds the time gone by (a light bar along its top), Pause or Play, Sound, the caption and the time.

<SectionShowcase page="video" name="Video" />

## Files

| Type | Files |
|------|-------|
| Section | `sections/video.liquid` |
| CSS | `component-picture.css`, `section-video.css` |
| JS | `section-video.js` |
| Blocks | `blocks/heading.liquid`, `blocks/text.liquid`, `blocks/button.liquid` |
| Templates | none |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

| Id | Type | Label | Options | Default |
|---|---|---|---|---|
| `video` | video | Video |  |  |
| `video_url` | video_url | Video link |  | https://www.youtube.com/watch?v=_9VUPq3SxOc |
| `cover_image` | image_picker | Cover image |  |  |
| `autoplay` | checkbox | Play automatically |  | True |
| `black_and_white` | checkbox | Show video in black and white |  | False |
| `caption` | text | Caption |  |  |
| `box_position` | select | Text box position | Left / Right | left |

## Behaviour

A video uploaded to Shopify plays in the page (`video_tag`). With "Play automatically" it starts muted and repeating once it is on the screen, and never for a customer who asks for less motion. A YouTube or Vimeo link shows the cover image and keeps its player in a `<template>` until Play is pressed, so the page loads no outside frame by itself; the player then takes the banner at 16:9 and runs on its own controls, and the box moves under it. `<video-banner>` (assets/section-video.js) runs the cells.

The strip comes before the box in the page: below 750px, and at 200% zoom, they stack in that order under the video. From 750px a grid lays the box on the video, so a keyboard reaches the video's cells before the box's button, the order in which they sit on a phone.

The strip is the video's tag, so it takes the "Image color scheme" as the Image banner's tag does; the section's colour scheme is the box's.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
