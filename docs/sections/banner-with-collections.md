# Banner with collections (`sections/banner-with-collections.liquid`)

A large banner with words, beside one or two collection cards. For the top of the home page: the season's story on the left, the two collections it leads to on the right.

<SectionShowcase page="banner-with-collections" name="Banner with collections" />

## Files

| Type | Files |
|------|-------|
| Section | `sections/banner-with-collections.liquid` |
| CSS | `component-collection-card.css`, `component-picture.css`, `section-banner-with-collections.css` |
| JS | none |
| Blocks | `blocks/heading.liquid`, `blocks/text.liquid`, `blocks/button.liquid`, `blocks/_collection-card.liquid` (private to this section) |
| Templates | `templates/page.banner-with-collections.json` |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

| Id | Type | Label | Options | Default |
|---|---|---|---|---|
| `image` | image_picker | Image |  |  |
| `box_position` | select | Text box position | Left / Right | left |

## Behaviour

The words are the heading, text and button blocks, in a box at the banner's lower corner. The cards are private Collection blocks (blocks/_collection-card.liquid), each between `<!--collection-card-->` marks; the section stacks them beside the banner from 990px and sets them two across under it below that.

The banner's picture fills its frame at the merchant's focal point. With no picture the frame shows Shopify's lifestyle placeholder. A video belongs in the Video section, which has the controls a moving banner needs.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
