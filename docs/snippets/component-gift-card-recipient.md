# Gift card recipient (`snippets/component-gift-card-recipient.liquid`)

The "send as a gift" part of a gift card's buy form: a checkbox, and when it is ticked, the recipient's email, name, a message and the day to send it. Shopify emails the gift card to the recipient instead of the buyer.

A framed box; the fields are the theme's shared `.field` (assets/critical.css). Render it inside the product form. The field names are Shopify's own line item properties and must stay exactly as they are. The fields start disabled, so nothing is sent with the form until the box is ticked; `<gift-card-recipient>` (component-gift-card-recipient.js) turns them on and off, fills in the buyer's time zone, limits the date to the 90 days Shopify allows, and marks the field Shopify rejected. The message itself is Shopify's and is shown by the form's own error line.

## Parameters

| Name | Type | Optional | What it is |
|---|---|---|---|
| `id` | string | no | Makes the field ids unique: the section id and the block id |
| `form` | object | no | The product form. The fields print `form.email`, `form.name` and `form.message`, what Shopify hands back when it refuses the form; the Theme Store requires all three (requirements, section 7) |

## Example

```liquid
{% render 'component-gift-card-recipient', id: recipient_id, form: form %}
```
