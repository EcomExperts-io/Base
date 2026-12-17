# Cart item options (`snippets/component-cart-item-options.liquid`)

What tells one cart line from another: the variant's options, anything the shopper added to the line (a note, an engraving, an uploaded file) and the subscription plan, each on a line of its own. Rendered by component-cart-item, for the cart page and the cart drawer.

A property whose name starts with an underscore belongs to the store or an app and is never shown. The rows are captured first and the list is rendered only when there is one; testing `line_item.properties.size` instead hid the properties of a product with no variant options. A property that holds an uploaded file is shown as a link to the file.

## Parameters

| Name | Type | Optional | What it is |
|---|---|---|---|
| `line_item` | line_item | no | The cart line |

## Example

```liquid
{% render 'component-cart-item-options', line_item: line_item %}
```
