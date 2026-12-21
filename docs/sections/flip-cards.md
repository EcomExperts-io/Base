# Flip cards (`sections/flip-cards.liquid`)

Words beside a grid of cards that turn over: a picture and a label on the front, a few lines on the back. For a product landing page or the home page, to show what each part of a product does.

<SectionShowcase page="flip-cards" name="Flip cards" />

## Files

| Type | Files |
|------|-------|
| Section | `sections/flip-cards.liquid` |
| CSS | `section-flip-cards.css` |
| JS | `section-flip-cards.js` |
| Blocks | `blocks/heading.liquid`, `blocks/text.liquid`, `blocks/button.liquid`, `blocks/_flip-card.liquid` (private to this section) |
| Templates | `templates/page.flip-cards.json` |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

| Id | Type | Label | Options | Default |
|---|---|---|---|---|
| `footnote` | richtext | Footnote |  |  |

## Behaviour

The cards are private Flip card blocks (blocks/_flip-card.liquid), each between `<!--flip-card-->` marks: the section sets them two across in their own column and keeps the heading, text and button blocks in the words column, in the order the merchant put them. The footnote sits under the words.

The words come first in the markup; from 750px the two are columns. With nothing to show the storefront gets nothing.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
