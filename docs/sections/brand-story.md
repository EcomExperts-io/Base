# Brand story (`sections/brand-story.liquid`)

A brand's story: words (heading, text, buttons) beside one or more pictures, each with an optional tag. Made for an about page or the home page.

<SectionShowcase page="brand-story" name="Brand story" />

## Files

| Type | Files |
|------|-------|
| Section | `sections/brand-story.liquid` |
| CSS | `component-picture.css`, `section-brand-story.css` |
| JS | none |
| Blocks | `blocks/heading.liquid`, `blocks/text.liquid`, `blocks/button.liquid`, `blocks/_story-image.liquid` (private to this section) |
| Templates | `templates/page.brand-story.json` |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

| Id | Type | Label | Options | Default |
|---|---|---|---|---|
| `image_position` | select | Image position | Left / Right | right |

## Behaviour

The pictures are private Image blocks (blocks/_story-image.liquid), each between `<!--story-image-->` marks; the section moves them to their own column, side by side, and keeps every other block in the words column in the order the merchant put it. A button starts with `<!--block:button-->`, so the buttons and whatever follows them make one row.

"Image position" puts the pictures first in the markup, so a phone and the keyboard meet them first too. Below 750px the words and the pictures stack. With nothing to show the storefront gets nothing.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
