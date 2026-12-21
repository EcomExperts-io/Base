# Shop the look (`sections/shop-the-look.liquid`)

Looks a customer can buy: each a large picture with numbered dots on it, beside the cards of the products in it. For the home page or a lookbook page.

<SectionShowcase page="shop-the-look" name="Shop the look" />

## Files

| Type | Files |
|------|-------|
| Section | `sections/shop-the-look.liquid` |
| CSS | `component-picture.css`, `component-product-card.css`, `component-product-price.css`, `component-scroll-row.css`, `section-shop-the-look.css` |
| JS | `component-product-card.js`, `component-scroll-row.js` |
| Blocks | `blocks/heading.liquid`, `blocks/text.liquid`, `blocks/button.liquid`, `blocks/_look.liquid` (private to this section) |
| Templates | `templates/page.shop-the-look.json` |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

| Id | Type | Label | Options | Default |
|---|---|---|---|---|
| `show_vendor` | checkbox | Show vendor |  | False |

## Behaviour

The heading, text and button blocks sit above the looks. Each look is a private Look block (blocks/_look.liquid) holding its Product blocks (blocks/_look-product.liquid). With more than one look they make a row that swipes sideways, one look at a time, with back and next buttons (assets/component-scroll-row.css and .js); without scripts the row still scrolls. A dot and its card carry the same number.

With nothing to show the storefront gets nothing.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
