# Pagination (`snippets/component-pagination.liquid`)

Page links for a list that spans several pages: "Previous", numbered cells, "Next". On a phone the cells give way to "Page 1 of 3" between the two steps. Render it inside the `paginate` tag that splits the list. It renders nothing for a single page.

Every link also carries its address in `data-render-section-url`: a list that re-renders itself (collection and search results) loads the page in place, and everywhere else the link simply navigates.

## Parameters

| Name | Type | Optional | What it is |
|---|---|---|---|
| `paginate` | paginate | no | The `paginate` object of the surrounding tag |
| `anchor` | string | yes | A fragment added to each link, for example '#Comments-123', so the next page opens at the list |
| `compact` | boolean | yes | Keep the phone's form at every width, the two steps with "Page 1 of 3" between them and no rule over it, for a short list inside a frame: an article's comments (default: false) |
| `label` | string | yes | The name of this set of page links, already translated, when a page has two (default: "Pagination") |

## Example

```liquid
{% paginate blog.articles by 12 %}
  {% render 'component-pagination', paginate: paginate %}
{% endpaginate %}
```
