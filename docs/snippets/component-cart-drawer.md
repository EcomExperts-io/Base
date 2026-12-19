# Cart drawer (`snippets/component-cart-drawer.liquid`)

The cart, in a drawer: the shared dialog head with the count, the lines (they scroll) and a foot that stays, with the totals, the checkout bar and a link to the cart page. The header renders it when the cart type is "Drawer", on every page but the cart page itself.

`<cart-drawer>` (component-cart-drawer.js) is an overlay dialog. It opens after an add and from the header's cart cell (`data-dialog-open="#cart-drawer"`), and draws its content again on every `cart:change` from cart.js. Everything inside `[data-cart-content]` is replaced then; the status line sits outside it, so each change is read out.

The lines and the foot are the cart page's own (component-cart-item, component-cart-summary). The foot and the empty cart take the "Summary color scheme" theme setting.

## Parameters

| Name | Type | Optional | What it is |
|---|---|---|---|
| `color_scheme` | string | yes | The drawer's colour scheme: the header's menu colour scheme |

## Example

```liquid
{% render 'component-cart-drawer', color_scheme: section.settings.menu_color_scheme %}
```
