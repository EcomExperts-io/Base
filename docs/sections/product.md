# Product (`sections/product.liquid`)

No `presets`: main section for the `product` template. A merchant places it by choosing the template, not by adding it in the theme editor.

## Files

| Type | Files |
|------|-------|
| Section | `sections/product.liquid` |
| CSS | none |
| JS | none |
| Blocks | `@app`, `blocks/custom-liquid.liquid`, `blocks/_product-text.liquid` (private to this section), `blocks/_product-title.liquid` (private to this section), `blocks/_product-price.liquid` (private to this section), `blocks/spec-row.liquid`, `blocks/_product-sku.liquid` (private to this section), `blocks/_product-inventory.liquid` (private to this section), `blocks/_product-variant-picker.liquid` (private to this section), `blocks/_product-subscriptions.liquid` (private to this section), `blocks/_product-buy-buttons.liquid` (private to this section), `blocks/_product-description.liquid` (private to this section), `blocks/_product-share.liquid` (private to this section), `blocks/collapsible-row.liquid`, `blocks/_product-complementary.liquid` (private to this section) |
| Templates | `templates/product.json`, `templates/product.landing.json` |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

| Id | Type | Label | Options | Default |
|---|---|---|---|---|
| `media_layout` | select | Layout | Thumbnails / Carousel / Two columns | thumbnails |
| `media_fit` | select | Image fit | Whole / Fill | whole |
| `enable_video_looping` | checkbox | Enable video looping |  | False |

## Behaviour

The product information is theme blocks, blocks/_product-*.liquid, shared with the featured product section; the gallery and the layout around them are snippets/component-product-info.liquid.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
