# Comparison table (`sections/comparison-table.liquid`)

A table that sets the merchant's product against others, row by row: a tick, a cross or a few words under each column. Two columns, or three when the third is named. The first column is the merchant's own: its head is filled with the palette's accent and its values are bold. That is the design, not a setting.

<SectionShowcase page="comparison-table" name="Comparison table" />

## Files

| Type | Files |
|------|-------|
| Section | `sections/comparison-table.liquid` |
| CSS | `section-comparison-table.css` |
| JS | none |
| Blocks | `blocks/_comparison-row.liquid` (private to this section) |
| Templates | `templates/product.landing.json` |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

| Id | Type | Label | Options | Default |
|---|---|---|---|---|
| `heading` | text | Heading |  | Compare |
| `text` | richtext | Text |  |  |
| `column_1` | text | First column heading |  | Ours |
| `column_2` | text | Second column heading |  | Others |
| `column_3` | text | Third column heading |  |  |

## Behaviour

A real `<table>`, with the rows as private Comparison row blocks (blocks/_comparison-row.liquid) and the section's heading as its caption for screen readers. It fits a phone at 390px with three columns; long words break. With no row the storefront gets nothing and the theme editor a line saying what to add.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
