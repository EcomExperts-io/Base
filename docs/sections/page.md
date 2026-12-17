# Page (`sections/page.liquid`)

A page: the intro band (breadcrumb, the page's title as the h1), the page's text in the narrow column an article's text has, then any blocks the merchant adds: fact rows, rich text, Custom Liquid, an app.

## Files

| Type | Files |
|------|-------|
| Section | `sections/page.liquid` |
| CSS | `component-intro-band.css`, `component-rich-text.css`, `section-page.css` |
| JS | none |
| Blocks | `blocks/spec-row.liquid`, `blocks/contact-form.liquid`, `blocks/rich-text.liquid`, `blocks/custom-liquid.liquid`, `@app` |
| Templates | `templates/page.about.json`, `templates/page.contact.json`, `templates/page.faq.json`, `templates/page.json` |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

| Id | Type | Label | Options | Default |
|---|---|---|---|---|
| `intro_color_scheme` | color_scheme | Intro color scheme |  | scheme-1 |

## Behaviour

A block that is a panel, the contact form, is set beside the text from 990px and under it on a phone: the contact page is this section with the form and three fact rows. A section cannot read its blocks' settings, so the form says what it is (<!--block:aside-->, blocks/contact-form.liquid) and the section lifts it out of the other blocks. With nothing beside it (no text, no row) the form stands alone in the narrow column.

The four paddings are the text's: the band keeps its own room, as drawn.

No `presets`: main section for the `page` template. A merchant places it by choosing the template, not by adding it in the theme editor.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
