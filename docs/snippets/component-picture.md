# Picture (`snippets/component-picture.liquid`)

A picture in the theme's frame: a rule around it, the mute ground behind it and, when there is something to say, a tag under it. The caller loads assets/component-picture.css.

The frame, the ground and the tag take the "Picture color scheme" theme setting, not the section's scheme, so a picture looks the same on every band and a dark product still reads on the ink one.

A product picture is shown whole (`fit: 'whole'`); a photo fills the frame at the merchant's focal point (`fit: 'fill'`, the default). With no image the frame holds the mute ground, or, where the name is printed beside the picture (a product card), a blank label's rules (`rules: true`).

## Parameters

| Name | Type | Optional | What it is |
|---|---|---|---|
| `image` | image | yes | The picture. An image, or a product's or article's featured media preview |
| `fit` | string | yes | 'fill' crops to the frame at the focal point (default); 'whole' shows all of it with air around |
| `ratio` | string | yes | The frame's shape as a CSS ratio, for example '4 / 3' (default: '1 / 1'). 'auto' leaves the shape to the caller, which then sizes the picture itself |
| `bare` | boolean | yes | No rule around the picture: the caller is its frame, as a product card is (default: false) |
| `rules` | boolean | yes | With no image, draw a blank label's rules (default: false) |
| `small` | boolean | yes | The 3px frame for a small picture: a cart line, a thumbnail (default: false) |
| `mono` | boolean | yes | Print the picture in black and white (default: false) |
| `alt` | string | yes | Alt text. Defaults to the image's own |
| `decorative` | boolean | yes | The picture repeats words printed beside it (a card under its own title): an empty alt (default: false) |
| `caption` | string | yes | The tag's text |
| `sizes` | string | yes | The `sizes` attribute (default: '(min-width: 750px) 50vw, 100vw') |
| `loading` | string | yes | 'lazy' (default) or 'eager' for a picture above the fold |

## Example

```liquid
{% render 'component-picture', image: product.featured_image, fit: 'whole' %}
```
