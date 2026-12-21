# Blog posts (`sections/blog-posts.liquid`)

The latest posts of a blog the merchant picks, as the cards of the blog page, under a heading and "View all". For any page; the blog's own page is sections/blog.liquid. With no blog picked, the "News" blog every store starts with. With nothing to show the storefront gets nothing and the theme editor a line saying what to add.

<SectionShowcase page="blog-posts" name="Blog posts" />

## Files

| Type | Files |
|------|-------|
| Section | `sections/blog-posts.liquid` |
| CSS | `component-article-card.css`, `component-list-head.css`, `component-picture.css`, `section-blog-posts.css` |
| JS | none |
| Blocks | none |
| Templates | `templates/index.json` |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

| Id | Type | Label | Options | Default |
|---|---|---|---|---|
| `blog` | blog | Blog |  |  |
| `heading` | text | Heading |  | Blog posts |
| `show_view_all` | checkbox | Show "View all" link |  | True |
| `posts_to_show` | select | Posts to show | 2 posts / 3 posts / 4 posts | 3 |
| `show_image` | checkbox | Show image |  | True |
| `show_date` | checkbox | Show date |  | True |
| `show_author` | checkbox | Show author |  | True |
| `show_comment_count` | checkbox | Show comment count |  | True |
| `black_and_white` | checkbox | Show images in black and white |  | False |

## Behaviour

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
