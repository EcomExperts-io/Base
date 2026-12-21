# Collections (`sections/collections.liquid`)

No `presets`: main section for the `list-collections` template. A merchant places it by choosing the template, not by adding it in the theme editor.

<SectionShowcase page="collections" name="Collection list" />

## Files

| Type | Files |
|------|-------|
| Section | `sections/collections.liquid` |
| CSS | `component-collection-card.css`, `component-intro-band.css`, `component-pagination.css`, `component-picture.css`, `section-collections.css` |
| JS | `component-fit-text.js` |
| Blocks | none |
| Templates | `templates/list-collections.json` |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

| Id | Type | Label | Options | Default |
|---|---|---|---|---|
| `collections` | collection_list | Collections |  |  |
| `columns_desktop` | select | Columns on desktop | 2 columns / 3 columns / 4 columns | 3 |
| `picture_shape` | select | Image shape | Landscape / Square / Portrait | portrait |
| `black_and_white` | checkbox | Show images in black and white |  | False |
| `description` | richtext | Description |  |  |
| `intro_color_scheme` | color_scheme | Intro color scheme |  | scheme-1 |

## Behaviour

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
