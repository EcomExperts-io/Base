# Scroll row buttons (`snippets/component-scroll-row-buttons.liquid`)

The back and next buttons under a scroll row (assets/component-scroll-row.css and .js). Render it inside the caller's `<scroll-row>`, after the `.scroll-row__track` list it moves.

## Parameters

| Name | Type | Optional | What it is |
|---|---|---|---|
| `track_id` | string | no | Id of the `.scroll-row__track` list the buttons move |

## Example

```liquid
{% render 'component-scroll-row-buttons', track_id: track_id %}
```
