# Shop by category (`sections/shop-by-category.liquid`)

A picture beside a list of collections, each a full-width link with an arrow. For the home page or a landing page, to send customers to the main categories in one step.

<SectionShowcase page="shop-by-category" name="Shop by category" />

## Files

| Type | Files |
|------|-------|
| Section | `sections/shop-by-category.liquid` |
| CSS | `component-picture.css`, `section-shop-by-category.css` |
| JS | none |
| Blocks | `blocks/heading.liquid`, `blocks/text.liquid`, `blocks/_category-link.liquid` (private to this section) |
| Templates | `templates/page.shop-by-category.json` |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

| Id | Type | Label | Options | Default |
|---|---|---|---|---|
| `image` | image_picker | Image |  |  |
| `image_position` | select | Image position | Left / Right | left |
| `link_style` | select | Link style | Primary / Secondary / Outline | outline |

## Behaviour

The links are private Category link blocks (blocks/_category-link.liquid), each between `<!--category-link-->` marks: the section gathers them into one list under the heading and text blocks. "Link style" is one of the theme's three button looks, for every link.

The picture comes first in the markup, so a phone meets it first; from 750px "Image position" sets its side. With nothing to show the storefront gets nothing.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
