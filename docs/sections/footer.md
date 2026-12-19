# Footer (`sections/footer.liquid`)

The footer. Its upper part is theme blocks the merchant arranges: email signup (a band across the page), brand information, menu columns, social links, Custom Liquid, apps. Under them the section's own bar: country and language pickers, Shopify's Follow on Shop button, payment icons; then the copyright line, policy links and a disclaimer.

## Files

| Type | Files |
|------|-------|
| Section | `sections/footer.liquid` |
| CSS | `section-footer.css` |
| JS | none |
| Blocks | `blocks/newsletter.liquid`, `blocks/brand.liquid`, `blocks/menu.liquid`, `blocks/social-links.liquid`, `blocks/custom-liquid.liquid`, `@app` |
| Templates | none |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

| Id | Type | Label | Options | Default |
|---|---|---|---|---|
| `enable_country_selector` | checkbox | Show country/region selector |  | True |
| `enable_language_selector` | checkbox | Show language selector |  | True |
| `show_follow_on_shop` | checkbox | Show Follow on Shop |  | True |
| `payment_enable` | checkbox | Show payment icons |  | True |
| `show_policy` | checkbox | Show policy links |  | True |
| `disclaimer` | textarea | Disclaimer |  |  |

## Behaviour

The padding defaults are the footer's own, as drawn, not the 40px of a content section.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
