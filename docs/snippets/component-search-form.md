# Search form (`snippets/component-search-form.liquid`)

The search form: one field, read out as "Search", and its button. It asks for products, articles and pages together, because a search that names no type may return products alone. The caller loads assets/component-search-form.css.

## Parameters

| Name | Type | Optional | What it is |
|---|---|---|---|
| `id` | string | no | A unique id for the field: suffix it with the section's id |
| `value` | string | yes | The term to show in the field: what was searched for |
| `attributes` | string | yes | More attributes for the field, as written: the combobox wiring of the suggestions |

## Example

```liquid
{% render 'component-search-form', id: field_id, value: search.terms %}
```
