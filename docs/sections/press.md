# Press (`sections/press.liquid`)

Where the brand was written about: up to eight publications, four to a row on desktop and two on a phone, in one ruled frame. Each is a logo, a short line from the article and a link (blocks/_publication.liquid).

<SectionShowcase page="press" name="Press" />

## Files

| Type | Files |
|------|-------|
| Section | `sections/press.liquid` |
| CSS | `section-press.css` |
| JS | none |
| Blocks | `blocks/_publication.liquid` (private to this section) |
| Templates | `templates/page.about.json` |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

| Id | Type | Label | Options | Default |
|---|---|---|---|---|
| `heading` | text | Heading |  | As seen in |

## Behaviour

Every logo is printed in the scheme's text colour, so a page of logos in their own colours reads as one label: black on a light scheme, white on a dark one. The section measures the scheme's text colour to choose (--press-logo-filter). With no publication the storefront gets nothing and the theme editor a line saying what to add.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
