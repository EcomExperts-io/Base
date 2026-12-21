# Image banner (`sections/image-banner.liquid`)

A picture across the page with a framed box of words at its lower corner and the picture's tag under it. Words never sit on the photo itself: the box is a panel, so they read on any picture. Below 750px the picture comes first and the box overlaps its foot; the tag is left out there, because the box would cover it.

<SectionShowcase page="image-banner" name="Image banner" />

## Files

| Type | Files |
|------|-------|
| Section | `sections/image-banner.liquid` |
| CSS | `component-picture.css`, `section-image-banner.css` |
| JS | none |
| Blocks | `blocks/heading.liquid`, `blocks/text.liquid`, `blocks/button.liquid` |
| Templates | `templates/index.json`, `templates/page.about.json` |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

| Id | Type | Label | Options | Default |
|---|---|---|---|---|
| `image` | image_picker | Image |  |  |
| `black_and_white` | checkbox | Show image in black and white |  | False |
| `caption` | text | Caption |  |  |
| `box_position` | select | Text box position | Left / Right | left |

## Behaviour

The picture is the theme's own (snippets/component-picture.liquid): it fills its frame at the merchant's focal point and keeps the "Picture color scheme". The section's colour scheme is the box's. With no picture chosen the frame shows Shopify's lifestyle placeholder, the one the Theme Store asks for on a full-width image, until the merchant picks one.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
