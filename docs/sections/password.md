# Password (`sections/password.liquid`)

The page a visitor sees while the store is locked. Two sides: the first holds the store's logo or name, a heading, the store's password message (typed in the admin under Online Store > Preferences) and an email signup; the second holds the password form, a link for the store's owner and "Powered by Shopify". From 990px they sit side by side with a rule between them; below it the second follows the first.

## Files

| Type | Files |
|------|-------|
| Section | `sections/password.liquid` |
| CSS | `component-form.css`, `component-wordmark.css`, `section-password.css` |
| JS | `component-fit-text.js`, `component-form-outcome.js` |
| Blocks | none |
| Templates | `templates/password.json` |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

| Id | Type | Label | Options | Default |
|---|---|---|---|---|
| `heading` | text | Heading |  | Opening soon. |
| `show_signup` | checkbox | Show email signup |  | True |
| `form_color_scheme` | color_scheme | Form color scheme |  | scheme-1 |

## Behaviour

Both forms are Shopify's own (`customer` and `storefront_password`), so the page needs no app and works with scripts off. The result of a send takes focus (assets/component-form-outcome.js).

The logo or name is always printed: the Theme Store asks for it on this page. With no heading typed, the name is the page's `h1`.

No `presets`: main section for the `password` template. A merchant places it by choosing the template, not by adding it in the theme editor.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
