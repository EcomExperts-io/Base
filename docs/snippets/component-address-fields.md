# Address fields (`snippets/component-address-fields.liquid`)

The fields of an address form on the classic addresses page (sections/addresses.liquid), filled from the address being edited: name, company, two address lines, city, country and province, postal code, phone and "default". The province list follows the country (`<province-picker>`, assets/section-addresses.js) and hides when the country has none.

## Parameters

| Name | Type | Optional | What it is |
|---|---|---|---|
| `form` | object | no | The `customer_address` form being drawn |
| `suffix` | string | no | Makes every id unique on the page: 'new', or the address's id |
| `is_default` | boolean | yes | Tick "default" (default: false) |

## Example

```liquid
{% render 'component-address-fields', form: form, suffix: 'new' %}
```
