# Text with panel (`sections/text-with-panel.liquid`)

Words beside a panel: a heading, text and buttons in one column, and in the other whatever panel the merchant adds (a panel of rows, a form).

<SectionShowcase page="text-with-panel" name="Text with panel" />

## Files

| Type | Files |
|------|-------|
| Section | `sections/text-with-panel.liquid` |
| CSS | `section-text-with-panel.css` |
| JS | none |
| Blocks | `blocks/heading.liquid`, `blocks/text.liquid`, `blocks/button.liquid`, `blocks/collapsible-row.liquid`, `blocks/panel.liquid` |
| Templates | `templates/index.json`, `templates/page.about.json`, `templates/page.faq.json`, `templates/product.landing.json` |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

| Id | Type | Label | Options | Default |
|---|---|---|---|---|
| `layout` | select | Layout | Equal columns / Wide text column | equal |
| `panel_position` | select | Panel position | Right / Left | right |
| `hide_when_empty` | checkbox | Hide when panel is empty |  | False |

## Behaviour

A section cannot read its blocks' settings, so the blocks say what they are: a panel writes itself between <!--block:aside--> marks and a button starts with <!--block:button-->. The section renders its blocks once, moves the panels to the second column and gathers the buttons, and whatever follows them, into one row.

"Panel position" puts the panel first, in the markup and so on a phone too.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
