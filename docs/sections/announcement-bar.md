# Announcement bar (`sections/announcement-bar.liquid`)

A bar of short announcements at the top of the page. Each one is a private block (blocks/_announcement.liquid). With more than one they take turns; `<announcement-bar>` (section-announcement-bar.js) adds previous, next and pause.

## Files

| Type | Files |
|------|-------|
| Section | `sections/announcement-bar.liquid` |
| CSS | `section-announcement-bar.css` |
| JS | `section-announcement-bar.js` |
| Blocks | `blocks/_announcement.liquid` (private to this section) |
| Templates | none |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

| Id | Type | Label | Options | Default |
|---|---|---|---|---|
| `auto_rotate_interval` | range | Change announcement every | 2–15, step 1 | 4 |

## Behaviour

The bar is 44px tall as drawn, so its padding defaults to 0, not the 40px of a content section.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
