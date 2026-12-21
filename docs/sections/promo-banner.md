# Promo banner (`sections/promo-banner.liquid`)

One product put forward: its title, its price, a few words and a link to it, beside a large picture. For the home page or a landing page, when a whole buy box (Featured product) is more than the moment needs.

<SectionShowcase page="promo-banner" name="Promo banner" />

## Files

| Type | Files |
|------|-------|
| Section | `sections/promo-banner.liquid` |
| CSS | `component-picture.css`, `component-product-price.css`, `section-promo-banner.css` |
| JS | none |
| Blocks | `blocks/text.liquid` |
| Templates | `templates/page.promo-banner.json` |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

| Id | Type | Label | Options | Default |
|---|---|---|---|---|
| `product` | product | Product |  |  |
| `image` | image_picker | Image |  |  |
| `image_position` | select | Image position | Left / Right | right |
| `image_fit` | select | Image fit | Fill / Whole | contain |
| `button_label` | text | Button label |  | Shop now |

## Behaviour

The title, the price and the link come from the product; the words are text blocks, in the order the merchant put them. The picture is the one chosen in "Image", or else the product's own; "Image fit" crops it to the frame or shows it whole.

The picture comes first in the markup, so a phone meets it first; from 750px "Image position" sets its side. With no product the theme editor shows a line saying what to choose and the storefront shows nothing.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
