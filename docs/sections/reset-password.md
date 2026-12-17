# Reset password (`sections/reset-password.liquid`)

The classic reset-password page (customers/reset_password), opened from the reset email: a new password and its confirmation.

## Files

| Type | Files |
|------|-------|
| Section | `sections/reset-password.liquid` |
| CSS | `component-account.css`, `component-form.css` |
| JS | `component-form-outcome.js` |
| Blocks | none |
| Templates | `templates/customers/reset_password.json` |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

None: the blocks carry the content.

## Behaviour

No `presets`: main section for the customers/reset_password template.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
