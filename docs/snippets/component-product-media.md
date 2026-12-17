# Product media (`snippets/component-product-media.liquid`)

One piece of a product's media, for the gallery and for the zoom.

A picture is shown whole with air around it, or fills its frame at the merchant's focal point. A video hosted by Shopify shows its first frame and waits for the gallery's Play cell. A YouTube or Vimeo video shows its preview picture and keeps its player in a `<template>` until it is asked for, so the page loads no third-party frame by itself. A 3D model shows its poster and loads when it is touched.

## Parameters

| Name | Type | Optional | What it is |
|---|---|---|---|
| `media` | media | no | The media |
| `fit` | string | yes | 'whole' (default) or 'fill', for pictures |
| `loop` | boolean | yes | Loop a video |
| `thumbnail` | boolean | yes | The preview picture only, small, for a row of small pictures |
| `loading` | string | yes | 'lazy' (default) or 'eager' for the picture the page opens on |
| `sizes` | string | yes | The `sizes` attribute for a picture |

## Example

```liquid
{% render 'component-product-media', media: product.featured_media, fit: 'whole', loading: 'eager' %}
```
