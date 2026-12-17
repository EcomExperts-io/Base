# Spec row (`snippets/component-spec-row.liquid`)

One fact as a row: a bold label at the start and its value at the end, with a thin rule under. Renders nothing when the value is blank, so a product with no facts filled in shows no empty rows.

Rows sit next to each other in their parent; the last one of a run drops its rule. The styles are global (assets/critical.css, "Spec row").

## Parameters

| Name | Type | Optional | What it is |
|---|---|---|---|
| `label` | string | no | What the fact is called, for example "Material" |
| `value` | string | yes | The fact itself. Blank renders nothing |
| `hint` | string | yes | Shown in place of a blank value, for the theme editor only |
| `attributes` | string | yes | Attributes for the row's element, such as a block's `shopify_attributes` |

## Example

```liquid
{% render 'component-spec-row', label: 'Material', value: 'Cotton' %}
```
