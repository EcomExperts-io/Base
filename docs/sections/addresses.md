# Addresses (`sections/addresses.liquid`)

The classic addresses page (customers/addresses): "Add an address" opens the form under it, then every saved address as a card, the default one tagged. On a card, "Edit" opens the address's form in place, taking the whole row, and "Delete" asks once more before it deletes. All three are `<details>`, so they work with scripts off; one Shopify sent back with an error opens again. The province list follows the country (assets/section-addresses.js).

## Files

| Type | Files |
|------|-------|
| Section | `sections/addresses.liquid` |
| CSS | `component-account.css`, `component-form.css`, `component-pagination.css` |
| JS | `component-form-outcome.js`, `section-addresses.js` |
| Blocks | none |
| Templates | `templates/customers/addresses.json` |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

None: the blocks carry the content.

## Behaviour

No `presets`: main section for the customers/addresses template.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
