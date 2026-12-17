# Blog (`sections/blog.liquid`)

The blog page: the intro band with the blog's name, a bar with the count and the blog's tags as pills, the articles as cards (the first of each page large) and the page links. Custom Liquid and app blocks sit between the bar and the cards.

## Files

| Type | Files |
|------|-------|
| Section | `sections/blog.liquid` |
| CSS | `component-article-card.css`, `component-collection-info.css`, `component-intro-band.css`, `component-pagination.css`, `component-picture.css`, `component-pill.css`, `section-blog.css` |
| JS | none |
| Blocks | `blocks/custom-liquid.liquid`, `@app` |
| Templates | `templates/blog.json` |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

| Id | Type | Label | Options | Default |
|---|---|---|---|---|
| `columns` | select | Columns on desktop | 2 columns / 3 columns / 4 columns | 3 |
| `highlight_first` | checkbox | Enable large first post |  | True |
| `show_tags` | checkbox | Show tags |  | True |
| `show_image` | checkbox | Show image |  | True |
| `black_and_white` | checkbox | Show images in black and white |  | False |
| `show_date` | checkbox | Show date |  | True |
| `show_author` | checkbox | Show author |  | True |
| `show_comment_count` | checkbox | Show comment count |  | True |
| `description` | richtext | Description |  |  |
| `intro_color_scheme` | color_scheme | Intro color scheme |  | scheme-1 |

## Behaviour

No `presets`: main section for the `blog` template. A merchant places it by choosing the template, not by adding it in the theme editor.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
