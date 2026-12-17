# Active filters (`snippets/component-active-filters.liquid`)

The filters a shopper has chosen on a collection or on search results, as a row of tags. Each tag is a link that removes its filter, and the row ends with a link that removes them all. They are real links: they work from the keyboard and without script, and `<collection-info>` loads them in place through `data-render-section-url`.

Renders nothing when no filter is chosen. The caller supplies the element that is re-rendered around it, and loads assets/component-filters.css.

## Parameters

| Name | Type | Optional | What it is |
|---|---|---|---|
| `results` | object | no | `collection` or `search`: anything with `filters` |
| `clear_url` | string | no | Where "Clear all" leads |

## Example

```liquid
{% render 'component-active-filters', results: collection, clear_url: clear_filters_url %}
```
