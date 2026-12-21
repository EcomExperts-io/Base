# Product list (`sections/product-list.liquid`)

Products from the collections a merchant picks. With two or more collections a bar of pills sits above the list, one per collection, and choosing one swaps the list in place. Each pill is a link to its collection, so with scripts off it goes there. With no collection picked the section lists the store's products. Products picked one by one replace the collections: one list under the section's heading, no bar.

<SectionShowcase page="product-list" name="Product list" />

## Files

| Type | Files |
|------|-------|
| Section | `sections/product-list.liquid` |
| CSS | `component-picture.css`, `component-pill.css`, `component-product-card.css`, `section-product-list.css` |
| JS | `component-product-card.js`, `section-product-list.js` |
| Blocks | none |
| Templates | `templates/index.json`, `templates/page.about.json` |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

| Id | Type | Label | Options | Default |
|---|---|---|---|---|
| `collections` | collection_list | Collections |  |  |
| `products` | product_list | Products |  |  |
| `heading` | text | Heading |  | Shop by collection |
| `products_to_show` | range | Maximum products to show | 2–12, step 1 | 4 |
| `columns_desktop` | select | Columns on desktop | 2 columns / 3 columns / 4 columns | 4 |
| `bar_color_scheme` | color_scheme | Collection bar color scheme |  | scheme-1 |

## Behaviour

Every collection's list is in the page; all but the first are hidden. The cards are the `_product-card` block, placed once: its rows are set on it, as on a collection page. Below 750px the cards are one row that swipes sideways; from 750px they are the shared-track grid (`product-card-row`, assets/component-product-card.css).

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
