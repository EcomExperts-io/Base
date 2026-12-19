# Account errors (`snippets/component-account-errors.liquid`)

What Shopify refused on an account form, as the list of what to fix: a title, then one line per error, each naming its field. It takes focus once the page has loaded (`<form-outcome>`), so it is the first thing read out. Renders nothing when there is no error. The caller loads assets/component-form.css and assets/component-form-outcome.js.

## Parameters

| Name | Type | Optional | What it is |
|---|---|---|---|
| `errors` | object | no | The form's `form.errors` |

## Example

```liquid
{% render 'component-account-errors', errors: form.errors %}
```
