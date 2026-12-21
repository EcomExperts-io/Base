# Featured product (`sections/featured-product.liquid`)

One product a merchant picks, shown with the product page's own gallery and information on any page. The information is the same theme blocks the product section uses (blocks/_product-*.liquid), and the element around them is snippets/component-product-info.liquid. A block finds the product through `closest.product`, which is this section's `product` setting.

<SectionShowcase page="featured-product" name="Featured product" />

## Files

| Type | Files |
|------|-------|
| Section | `sections/featured-product.liquid` |
| CSS | none |
| JS | none |
| Blocks | `@app`, `blocks/custom-liquid.liquid`, `blocks/_product-text.liquid` (private to this section), `blocks/_product-title.liquid` (private to this section), `blocks/_product-price.liquid` (private to this section), `blocks/spec-row.liquid`, `blocks/_product-sku.liquid` (private to this section), `blocks/_product-inventory.liquid` (private to this section), `blocks/_product-variant-picker.liquid` (private to this section), `blocks/_product-subscriptions.liquid` (private to this section), `blocks/_product-buy-buttons.liquid` (private to this section), `blocks/_product-description.liquid` (private to this section), `blocks/_product-share.liquid` (private to this section), `blocks/collapsible-row.liquid`, `blocks/_product-complementary.liquid` (private to this section) |
| Templates | none |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

| Id | Type | Label | Options | Default |
|---|---|---|---|---|
| `product` | product | Product |  |  |
| `media_layout` | select | Layout | Thumbnails / Carousel / Two columns | thumbnails |
| `media_fit` | select | Image fit | Whole / Fill | whole |
| `enable_video_looping` | checkbox | Enable video looping |  | False |

## Behaviour

Until a product is picked the section shows nothing to shoppers and one instructive line in the theme editor.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
