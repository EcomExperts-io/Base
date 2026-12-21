# Columns (`sections/columns.liquid`)

Columns: two to four across on desktop, each a picture, a big figure, a name, a few words and a link, any of them left out. For figures ("0 proprietary blends"), numbered steps, or pictures with words, on any page. The columns are private Column blocks (blocks/_column.liquid), which read this section's picture shape and black and white.

<SectionShowcase page="columns" name="Columns" />

## Files

| Type | Files |
|------|-------|
| Section | `sections/columns.liquid` |
| CSS | `component-picture.css`, `section-columns.css` |
| JS | none |
| Blocks | `blocks/_column.liquid` (private to this section) |
| Templates | `templates/index.json`, `templates/page.about.json`, `templates/product.landing.json` |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

| Id | Type | Label | Options | Default |
|---|---|---|---|---|
| `heading` | text | Heading |  | What makes us different |
| `text` | richtext | Text |  |  |
| `columns_desktop` | select | Columns on desktop | 2 columns / 3 columns / 4 columns | 3 |
| `columns_mobile` | select | Columns on mobile | 1 column / 2 columns | 1 |
| `image_shape` | select | Image shape | Landscape / Square / Portrait | landscape |
| `image_size` | select | Image size | Full width / Icon | full |
| `column_style` | select | Column style | Line above / Box | line |
| `black_and_white` | checkbox | Show images in black and white |  | False |

## Behaviour

One column to a line on a phone, or two for short figures; two across from 750px, the "Columns on desktop" count from 990px. "Column style" draws a line above each column's words, or sets the whole column in a tinted box. "Image size" sets the pictures across the column, or small as icons above the words. With no column the storefront gets nothing and the theme editor a line saying what to add.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
