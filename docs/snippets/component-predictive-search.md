# Predictive search (`snippets/component-predictive-search.liquid`)

The inside of the header's search panel: the search form, a close cell, and the place where results show while the shopper types. The `<predictive-search>` element (component-predictive-search.js) asks Shopify for the `predictive-results` section and puts it in the list box; the field is that list box's combobox, so its arrow keys walk the results.

With suggestions off (the "Enable search suggestions" theme setting) the form is all there is: it sends the shopper to the search page.

It goes inside an `<overlay-dialog>`, which owns opening, Escape, the click away and giving focus back. The caller loads assets/component-search-form.css, assets/component-picture.css and assets/component-predictive-search.css.

## Parameters

| Name | Type | Optional | What it is |
|---|---|---|---|
| `id` | string | no | Scopes the ids here: the section's id |
| `suggest` | boolean | yes | Show results while the shopper types (default: false) |

## Example

```liquid
{% render 'component-predictive-search', id: section.id, suggest: settings.search_suggestions %}
```
