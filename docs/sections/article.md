# Article (`sections/article.liquid`)

A blog post: the intro band (breadcrumb, the tag, date and author, the title as the page's h1), the article's picture, the text in a narrow column, then the article's tags with the share button, any blocks the merchant adds, a link back to the blog, and the comments with their form when the blog allows comments.

## Files

| Type | Files |
|------|-------|
| Section | `sections/article.liquid` |
| CSS | `component-form.css`, `component-intro-band.css`, `component-pagination.css`, `component-picture.css`, `component-pill.css`, `component-rich-text.css`, `section-article.css` |
| JS | `component-form-outcome.js` |
| Blocks | `blocks/share.liquid`, `blocks/rich-text.liquid`, `blocks/custom-liquid.liquid`, `@app` |
| Templates | `templates/article.json` |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

| Id | Type | Label | Options | Default |
|---|---|---|---|---|
| `show_image` | checkbox | Show image |  | True |
| `image_shape` | select | Image shape | Wide / Adapt to image | wide |
| `black_and_white` | checkbox | Show images in black and white |  | False |
| `show_date` | checkbox | Show date |  | True |
| `show_author` | checkbox | Show author |  | True |
| `show_tags` | checkbox | Show tags |  | True |
| `intro_color_scheme` | color_scheme | Intro color scheme |  | scheme-1 |
| `comments_color_scheme` | color_scheme | Comments color scheme |  | scheme-2 |

## Behaviour

The four paddings are the text's: the band and the comments' band keep their own room, as drawn.

No `presets`: main section for the `article` template. A merchant places it by choosing the template, not by adding it in the theme editor.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
