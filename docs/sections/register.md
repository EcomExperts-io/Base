# Register (`sections/register.liquid`)

The classic create-account page (customers/register): first and last name side by side where they fit, email and password, then the way back to log in. What Shopify refused comes back as the list of what to fix.

## Files

| Type | Files |
|------|-------|
| Section | `sections/register.liquid` |
| CSS | `component-account.css`, `component-form.css` |
| JS | `component-form-outcome.js` |
| Blocks | none |
| Templates | `templates/customers/register.json` |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

None: the blocks carry the content.

## Behaviour

No `presets`: main section for the customers/register template.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
