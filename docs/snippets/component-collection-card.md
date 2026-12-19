# Collection card (`snippets/component-collection-card.liquid`)

A collection as a card of a list: its picture, then its name with an arrow and how many products it holds. The caller renders it as an item of a `<ul>`, loads assets/component-collection-card.css and assets/component-picture.css, and may set `--collection-card-picture-ratio` (4 / 5 by default) on a parent for the picture's shape.

The name is the card's one link. The stylesheet stretches it over the whole card, so the picture takes a click too and a keyboard stops here once. The picture is `collection.featured_image`: the collection's own, or the first product's when it has none. With neither, the name is printed on the empty ground.

## Parameters

| Name | Type | Optional | What it is |
|---|---|---|---|
| `collection` | collection | no | The collection |
| `image` | image | yes | A picture to show instead of the collection's own |
| `title` | string | yes | A name to show instead of the collection's title |
| `attributes` | string | yes | Attributes for the card's `<li>`, such as a theme block's `block.shopify_attributes` |
| `mono` | boolean | yes | Print the picture in black and white (default: false) |
| `index` | number | yes | The cell's place in its list, from 1: the first row's pictures load at once |
| `columns` | number | yes | How many cells the first row holds on desktop (default: 3) |
| `heading_level` | number | yes | The name's heading level (default: 2) |

## Example

```liquid
{% render 'component-collection-card', collection: collection, index: forloop.index, columns: 3 %}
```
