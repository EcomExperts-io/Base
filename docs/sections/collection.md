# Collection (`sections/collection.liquid`)

No `presets`: main section for the `collection` template. A merchant places it by choosing the template, not by adding it in the theme editor.

## Files

| Type | Files |
|------|-------|
| Section | `sections/collection.liquid` |
| CSS | `component-collection-info.css`, `component-filters.css`, `component-intro-band.css`, `component-pagination.css`, `component-picture.css`, `component-product-card.css` |
| JS | `component-collection-info.js`, `component-infinite-scroll.js`, `component-overlay-dialog.js`, `component-product-card.js`, `component-show-more.js` |
| Blocks | none |
| Templates | `templates/collection.json` |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

| Id | Type | Label | Options | Default |
|---|---|---|---|---|
| `products_per_page` | range | Products per page | 12–48, step 12 | 24 |
| `columns_desktop` | select | Columns on desktop | 2 columns / 3 columns / 4 columns | 4 |
| `show_description` | checkbox | Show description |  | True |
| `show_image` | checkbox | Show image |  | True |
| `black_and_white` | checkbox | Show image in black and white |  | False |
| `intro_color_scheme` | color_scheme | Intro color scheme |  | scheme-1 |
| `enable_filtering` | checkbox | Enable filtering |  | True |
| `filter_layout` | select | Filter layout | Sidebar / Horizontal / Drawer | drawer |
| `enable_sorting` | checkbox | Enable sorting |  | True |
| `enable_infinite_scroll` | checkbox | Enable infinite scroll |  | False |

## Behaviour

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
