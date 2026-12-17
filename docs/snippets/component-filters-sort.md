# Filters sort (`snippets/component-filters-sort.liquid`)

The "Sort by" field of a collection or of search results: a label and a native list. It belongs to the filter form through its `form` attribute, so it can sit in the bar over the list or in the filter drawer, and `<collection-info>` moves it between the two in the sidebar layout. The caller loads assets/component-filters.css.

## Parameters

| Name | Type | Optional | What it is |
|---|---|---|---|
| `results` | object | no | `collection` or `search`: anything with `sort_options` |
| `section_id` | string | no | The section's id, which scopes the ids here |

## Example

```liquid
{% render 'component-filters-sort', results: collection, section_id: section.id %}
```
