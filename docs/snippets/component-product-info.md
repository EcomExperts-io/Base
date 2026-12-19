# Product info (`snippets/component-product-info.liquid`)

A product's page top: a breadcrumb, the media gallery beside the product information, and under the gallery whatever panel-like block the merchant added ("Pairs well with"). It is the `<product-info>` element (assets/section-product.js), which re-renders the variant's parts when another variant is chosen.

The product information is theme blocks (blocks/_product-*.liquid). A snippet cannot render blocks, so the section renders them and hands the result over. A block that writes itself between <!--block:aside--> marks is moved under the gallery; on a phone it follows the product information, which is its place in the markup at every width.

Used by the product section and the featured product section; it reads the settings both define from `section.settings`.

## Parameters

| Name | Type | Optional | What it is |
|---|---|---|---|
| `product` | product | no | The product to show |
| `blocks` | string | no | The rendered blocks: the output of `content_for 'blocks'` |
| `update_url` | boolean | yes | False keeps the address bar as it is when a variant is chosen and leaves the breadcrumb out; the featured product section passes it |

## Example

```liquid
{%- capture product_blocks -%}{% content_for 'blocks' %}{%- endcapture -%}
{% render 'component-product-info', product: product, blocks: product_blocks %}
```
