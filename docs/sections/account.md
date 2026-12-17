# Account (`sections/account.liquid`)

The classic account page (customers/account): the title, who is signed in and "Log out"; the order history as a table, twenty to a page, with each order's name a link to it; beside it from 990px the account's details, the default address and the link to all addresses. Below 750px each order is a stack of label and value (assets/component-account.css).

## Files

| Type | Files |
|------|-------|
| Section | `sections/account.liquid` |
| CSS | `component-account.css`, `component-pagination.css` |
| JS | none |
| Blocks | none |
| Templates | `templates/customers/account.json` |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

None: the blocks carry the content.

## Behaviour

No `presets`: main section for the customers/account template.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
