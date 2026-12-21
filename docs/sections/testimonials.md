# Testimonials (`sections/testimonials.liquid`)

What customers say, as cards: their words, their name and a detail. For the product landing page and the home page. No stars: a rating typed in the editor is not review data. A reviews app adds its real reviews as an app block, which this section accepts, as it does a Custom Liquid block.

<SectionShowcase page="testimonials" name="Testimonials" />

## Files

| Type | Files |
|------|-------|
| Section | `sections/testimonials.liquid` |
| CSS | `section-testimonials.css` |
| JS | none |
| Blocks | `blocks/_testimonial.liquid` (private to this section), `blocks/custom-liquid.liquid`, `@app` |
| Templates | `templates/product.landing.json` |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

| Id | Type | Label | Options | Default |
|---|---|---|---|---|
| `heading` | text | Heading |  | What customers say |
| `columns_desktop` | select | Columns on desktop | 2 columns / 3 columns | 3 |

## Behaviour

The cards are private Testimonial blocks (blocks/_testimonial.liquid), each between `<!--testimonial-->` marks: the section sets the cards in their row and prints anything else (an app's reviews, custom Liquid) at full width under it, in the order the merchant put it.

On a phone the cards are one row that swipes sideways and stops at each card; the row can be scrolled from the keyboard. From 750px they are a grid of two, then the "Columns on desktop" count from 990px. With nothing to show the storefront gets nothing and the theme editor a line saying what to add.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
