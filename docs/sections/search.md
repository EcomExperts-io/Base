# Search (`sections/search.liquid`)

No `presets`: main section for the `search` template. A merchant places it by choosing the template, not by adding it in the theme editor.

## Files

| Type | Files |
|------|-------|
| Section | `sections/search.liquid` |
| CSS | `component-collection-info.css`, `component-filters.css`, `component-intro-band.css`, `component-pagination.css`, `component-picture.css`, `component-pill.css`, `component-product-card.css`, `component-search-form.css`, `section-search.css` |
| JS | `component-collection-info.js`, `component-overlay-dialog.js`, `component-product-card.js`, `component-show-more.js` |
| Blocks | none |
| Templates | `templates/search.json` |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

| Id | Type | Label | Options | Default |
|---|---|---|---|---|
| `products_per_page` | range | Results per page | 12–48, step 12 | 24 |
| `columns_desktop` | select | Columns on desktop | 2 columns / 3 columns / 4 columns | 4 |
| `article_show_date` | checkbox | Show article date |  | True |
| `intro_color_scheme` | color_scheme | Intro color scheme |  | scheme-1 |
| `enable_filtering` | checkbox | Enable filtering |  | True |
| `filter_layout` | select | Filter layout | Sidebar / Horizontal / Drawer | drawer |
| `enable_sorting` | checkbox | Enable sorting |  | True |

## Behaviour

The page in four parts: the band with the term and the search form; the bar with the count, the switch between kinds of result and the sort list; the filters beside the results; the results in two groups, products as cards and articles and pages as rows. The bar, the filters, the drawer, the tags and the pages are the collection page's own pieces inside `<collection-info>`.

Shopify's filters and its price sort are for products: with a filter chosen it returns products alone, and it offers no filters when no product is asked for.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
