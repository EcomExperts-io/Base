# Addresses (`assets/section-addresses.js`)

`<province-picker>`: the country and province of an address form on the classic addresses page (snippets/component-address-fields.liquid).

Shopify prints every country as an option whose `data-provinces` holds that country's provinces as [value, name] pairs. On connect the element selects the address's own country and province (`data-country`, `data-province`); on every change of country it fills the province list again, and hides it when the country has none.

Markup `<province-picker data-country="…" data-province="…">` `<select data-country-select>`…`</select>` `<div data-province-field hidden>``<select data-province-select>``</select>``</div>` `</province-picker>` 

## Custom elements

- `<province-picker>`

## Loaded by

- `sections/addresses.liquid`
- `snippets/component-address-fields.liquid`
