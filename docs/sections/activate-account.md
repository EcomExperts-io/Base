# Activate account (`sections/activate-account.liquid`)

The classic activate-account page (customers/activate_account), opened from the invitation email: a password and its confirmation, then "Activate account", or the second button that declines the invitation.

## Files

| Type | Files |
|------|-------|
| Section | `sections/activate-account.liquid` |
| CSS | `component-account.css`, `component-form.css` |
| JS | `component-form-outcome.js` |
| Blocks | none |
| Templates | `templates/customers/activate_account.json` |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

None: the blocks carry the content.

## Behaviour

No `presets`: main section for the customers/activate_account template.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
