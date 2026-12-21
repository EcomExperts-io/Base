# Featured collections (`sections/featured-collections.liquid`)

"Collection list" in the theme editor: the collections a merchant picks, as the cells of the collection list page, under a heading and "View all". For any page; the page of all collections is sections/collections.liquid. With none picked, the store's collections, one row's worth. With nothing to show the storefront gets nothing and the theme editor a line saying what to add.

<SectionShowcase page="featured-collections" name="Featured collections" />

## Files

| Type | Files |
|------|-------|
| Section | `sections/featured-collections.liquid` |
| CSS | `component-collection-card.css`, `component-list-head.css`, `component-picture.css`, `component-scroll-row.css`, `section-featured-collections.css` |
| JS | `component-fit-text.js`, `component-scroll-row.js` |
| Blocks | none |
| Templates | `templates/index.json` |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

| Id | Type | Label | Options | Default |
|---|---|---|---|---|
| `collections` | collection_list | Collections |  |  |
| `heading` | text | Heading |  | Collections |
| `show_view_all` | checkbox | Show "View all" link |  | True |
| `columns_desktop` | select | Columns on desktop | 2 columns / 3 columns / 4 columns | 3 |
| `picture_shape` | select | Image shape | Landscape / Square / Portrait | portrait |
| `layout` | select | Layout | Grid / Carousel | grid |
| `name_position` | select | Name position | Below image / On image | below |
| `black_and_white` | checkbox | Show images in black and white |  | False |

## Behaviour

"Layout" sets the cells in a grid, or in a row that swipes sideways with back and next buttons (assets/component-scroll-row.css and .js), as many across as "Columns on desktop". "Name position" prints each name under its picture, or on a strip at the picture's foot.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
