# Product media gallery (`snippets/component-product-media-gallery.liquid`)

A product's gallery, in one of three layouts the section picks:

- thumbnails: one picture with a row of small pictures under it - carousel: one picture with arrows on its sides and a count - columns: every picture in two columns from 990px wide

On a phone every layout is one row that snaps, so a finger swipes it with no script; carousel and columns add dots under it, thumbnails keeps its small pictures. Behaviour is the `<media-gallery>` element (assets/component-product-media-gallery.js): the arrows, the small pictures and a variant change move the same row. A video shows a Play button, and a 3D model, on a phone that can place it in the room, "View in your space".

The chosen variant's picture comes first. A picture opens the zoom (snippets/component-product-media-modal.liquid); a video or a 3D model does not, because their own controls need the clicks.

With no media the frame holds the product's name.

## Parameters

| Name | Type | Optional | What it is |
|---|---|---|---|
| `product` | product | no | The product |
| `selected_variant` | variant | yes | The chosen variant: its picture comes first |
| `section_id` | string | no | The section's id, for ids and the zoom dialog |
| `layout` | string | yes | 'thumbnails' (default), 'carousel' or 'columns' |
| `fit` | string | yes | 'whole' (default) or 'fill' |
| `video_looping` | boolean | yes | Loop videos |

## Example

```liquid
{% render 'component-product-media-gallery',
  product: product,
  selected_variant: product.selected_or_first_available_variant,
  section_id: section.id,
  layout: section.settings.gallery_layout,
  fit: section.settings.media_fit
%}
```
