# Stat with image (`sections/stat-with-image.liquid`)

One number that makes the point ("93% saw results in four weeks"), with words, a list of ticked lines and a picture beside them. For a product landing page or the home page.

<SectionShowcase page="stat-with-image" name="Stat with image" />

## Files

| Type | Files |
|------|-------|
| Section | `sections/stat-with-image.liquid` |
| CSS | `component-picture.css`, `section-stat-with-image.css` |
| JS | `section-stat-with-image.js` |
| Blocks | `blocks/heading.liquid`, `blocks/text.liquid`, `blocks/button.liquid`, `blocks/_check-item.liquid` (private to this section) |
| Templates | `templates/page.stat-with-image.json` |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

| Id | Type | Label | Options | Default |
|---|---|---|---|---|
| `stat` | text | Stat |  | 93% |
| `image` | image_picker | Image |  |  |
| `caption` | text | Caption |  |  |
| `image_position` | select | Image position | Left / Right | left |
| `footnote` | richtext | Footnote |  |  |

## Behaviour

The stat is a setting, printed large. When the page loads it counts up to its value once, as it comes into view (`<stat-count>`, assets/section-stat-with-image.js); with reduced motion, or without scripts, it shows its value at once, and a screen reader always hears the value, never the count.

The ticked lines are private Check item blocks (blocks/_check-item.liquid), each between `<!--check-item-->` marks: the section gathers them into one list under the words. The footnote is for the source of the number.

The picture comes first in the markup, so a phone meets it first; from 750px "Image position" sets its side. With nothing to show the storefront gets nothing.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
