# Product media modal (`snippets/component-product-media-modal.liquid`)

The zoom: a product's media full screen on the picture ground. The product's name and a Close cell on top, the small pictures down the side (along the foot on a phone), and the black tag with the caption, zoom out, the level, zoom in, the count and two arrows.

A picture in the gallery opens it (`data-dialog-open`) and says which media to show (`data-media-id`). Behaviour is `<product-media-modal>` (assets/component-product-media-modal.js), an overlay dialog: the browser traps focus and closes on Escape, and focus goes back to the picture. The caller loads assets/component-product-media-gallery.css (the small pictures) and assets/component-product-media-modal.css.

## Parameters

| Name | Type | Optional | What it is |
|---|---|---|---|
| `product` | product | no | The product whose media is shown |
| `section_id` | string | no | The section's id, for the dialog's id |
| `video_looping` | boolean | yes | Loop videos |

## Example

```liquid
{% render 'component-product-media-modal', product: product, section_id: section.id %}
```
