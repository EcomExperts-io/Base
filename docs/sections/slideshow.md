# Slideshow (`sections/slideshow.liquid`)

Slides side by side in one row, one on the screen at a time, and a black strip under them that stands still while they move. Each slide is an Image banner (blocks/_slide.liquid). The row scrolls sideways and snaps on each slide, so a finger swipes it with no script; `<slide-show>` (assets/section-slideshow.js) adds the strip's controls and the timer.

<SectionShowcase page="slideshow" name="Slideshow" />

## Files

| Type | Files |
|------|-------|
| Section | `sections/slideshow.liquid` |
| CSS | `component-picture.css`, `section-slideshow.css` |
| JS | `section-slideshow.js` |
| Blocks | `blocks/_slide.liquid` (private to this section) |
| Templates | none |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

| Id | Type | Label | Options | Default |
|---|---|---|---|---|
| `autoplay` | checkbox | Change slides automatically |  | False |
| `autoplay_speed` | range | Change slides every | 4–10, step 1 | 6 |

## Behaviour

The strip: a pause cell when the slides change by themselves (a light play cell once paused), the showing slide's caption, one numbered cell per slide with the showing one light, then back and next. Below 750px the caption takes the first line and the cells the second. One slide is a banner: the strip keeps its caption only, and goes when that is empty. With no slide the section prints nothing; the editor says how to add one. The strip is the slides' tag, so it takes the "Image color scheme" as the Image banner's tag does; the section's colour scheme is the boxes'.

The captions are written by the slides between two marks; they are lifted out here and printed in the strip, all but the first hidden.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
