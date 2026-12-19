# Form posted (`snippets/component-form-posted.liquid`)

The line that says a form was sent: a tick and one sentence on the accent colour. It takes focus once the page has loaded (`<form-outcome>`), so it is the first thing read out. The caller loads assets/component-form.css and assets/component-form-outcome.js.

## Parameters

| Name | Type | Optional | What it is |
|---|---|---|---|
| `message` | string | no | The sentence, already translated |

## Example

```liquid
{% render 'component-form-posted', message: posted_message %}
```
