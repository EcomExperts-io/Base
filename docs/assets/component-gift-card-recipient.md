# Gift card recipient (`assets/component-gift-card-recipient.js`)

`<gift-card-recipient>` — the "send as a gift" fields of a gift card's buy form.

The fields are a disabled `<fieldset>`, so the form sends none of them until the checkbox is ticked. This element turns the fieldset on and off with the checkbox, limits the send date to today and the 90 days after it (Shopify's limit), and writes the buyer's time zone offset so the date means their day. After the gift card is added to the cart, the fields are cleared. When Shopify rejects a field, that field is marked invalid and focused; the reason is shown by the form's own error line (cart.js).

Markup: snippets/component-gift-card-recipient.liquid. 

## Custom elements

- `<gift-card-recipient>`

## Loaded by

- `snippets/component-gift-card-recipient.liquid`
