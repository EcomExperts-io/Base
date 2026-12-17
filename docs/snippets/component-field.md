# Field (`snippets/component-field.liquid`)

One form field: a bold label above, the input, and the error under it. The label, the input's id and the error's id are wired here so they always match. The styles are global (assets/critical.css, "Field").

A field in error doubles its border and says "Error:" before the message, so it is not marked by colour alone; the input carries `aria-invalid` and points at the message with `aria-describedby`.

## Parameters

| Name | Type | Optional | What it is |
|---|---|---|---|
| `id` | string | no | A unique id for the input: suffix it with the section's or block's id |
| `name` | string | no | The input's `name`, for example 'contact[email]' |
| `label` | string | no | The label's text, already translated |
| `type` | string | yes | 'text' (default), 'email', 'tel', 'search', 'password', 'date', or 'textarea' |
| `value` | string | yes | The value to show, for example what the shopper sent before an error |
| `error` | string | yes | The error message for this field, already translated. Blank means no error |
| `required` | boolean | yes | Whether the field must be filled in (default: false) |
| `autocomplete` | string | yes | The `autocomplete` token for a personal field: 'name', 'email', 'tel' |
| `label_hidden` | boolean | yes | Read the label out without showing it, for a field its button names: a search field (default: false) |
| `attributes` | string | yes | More attributes for the input, as written: the combobox wiring of the search suggestions |
| `rows` | number | yes | For a textarea, how many lines it shows before it scrolls, when that is more than the field's least height: 6 for a message |
| `action` | string | yes | Markup for a button that shares the input's row, under the label and over the error: a one-field form's "Sign up". It drops under the input when the two no longer fit |

## Example

```liquid
{% render 'component-field',
  id: field_id,
  name: 'contact[email]',
  label: label_text,
  type: 'email',
  required: true,
  autocomplete: 'email'
%}
```
