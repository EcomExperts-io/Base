# Filters (`snippets/component-filters.liquid`)

The filters of a collection or of search results, as one form: a group per filter that opens and closes, each a list of tick boxes or the two price fields. The filters and their values are Shopify's own (`results.filters`, which the merchant sets up in Search & Discovery); nothing here names one.

The form is rendered once. `<collection-info>` (assets/component-collection-info.js) applies a change with no page load, re-renders the groups inside `[data-filters-groups]`, and, in the sidebar and horizontal layouts, moves the form into the drawer below 990px. With scripts off the "Apply" button sends the form as an ordinary request.

The first three groups start open, and so does any group with a chosen value, unless `closed` is set: in the horizontal layout each group is a dropdown, and a dropdown starts closed. A list longer than ten values starts short inside `<show-more>`. The caller loads assets/component-filters.css and assets/component-show-more.js.

## Parameters

| Name | Type | Optional | What it is |
|---|---|---|---|
| `results` | object | no | `collection` or `search`: anything with `filters` |
| `section_id` | string | no | The section's id, which scopes every id here |
| `action` | string | no | Where the form is sent with scripts off: the collection's or the search page's address |
| `terms` | string | yes | The search terms, kept through a change on the search page |
| `types` | string | yes | The kinds of result the search asked for ('product,article,page'), kept the same way |
| `closed` | boolean | yes | Every group starts closed (the horizontal layout's dropdowns) |

## Example

```liquid
{% render 'component-filters', results: collection, section_id: section.id, action: collection.url %}
```
