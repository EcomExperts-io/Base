# Login (`sections/login.liquid`)

The classic login page (customers/login): the email and password form, with Sign in with Shop over it when the store has it on, the link to create an account and, when the store allows guest checkout, a way on as a guest. "Forgot your password?" opens the reset form in its place (#recover): CSS `:target`, no script. When Shopify sends the reset form back with an error it stays open; when it worked, the login form says an email is on its way.

## Files

| Type | Files |
|------|-------|
| Section | `sections/login.liquid` |
| CSS | `component-account.css`, `component-form.css` |
| JS | `component-form-outcome.js` |
| Blocks | none |
| Templates | `templates/customers/login.json` |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

| Id | Type | Label | Options | Default |
|---|---|---|---|---|
| `show_shop_login` | checkbox | Show Sign in with Shop |  | True |

## Behaviour

No `presets`: main section for the customers/login template.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
