# Filters drawer (`snippets/component-filters-drawer.liquid`)

The filter drawer: an overlay dialog (component-overlay-dialog.js) on the end edge, opened by a control with `data-dialog-open="#FiltersDrawer-<section id>"`. A head with the title and a close cell, a body that scrolls, and a foot with "Clear all" and "Show 9 products".

The body has two places, one for the sort field and one for the filter form. In the drawer layout the caller hands both over and they are printed there. In the sidebar layout they are printed on the page, the places stay empty, and `<collection-info>` moves the two into them below 990px. The foot is re-rendered after every change; the head and the body's places are not.

## Parameters

| Name | Type | Optional | What it is |
|---|---|---|---|
| `section_id` | string | no | The section's id, which scopes every id here |
| `title` | string | no | The drawer's name: "Filter and sort", "Filter" or "Sort" |
| `scheme` | string | no | The id of the colour scheme the drawer takes |
| `clear_url` | string | no | Where "Clear all" leads |
| `show_label` | string | no | The closing button's words: "Show 9 products" |
| `show_clear` | boolean | yes | Draw "Clear all": the page has filters (default: false) |
| `sort` | string | yes | The sort field's markup, when it lives in the drawer |
| `form` | string | yes | The filter form's markup, when it lives in the drawer |

## Example

```liquid
{% render 'component-filters-drawer',
  section_id: section.id,
  title: drawer_title,
  scheme: section.settings.color_scheme,
  clear_url: clear_url,
  show_label: show_label,
  show_clear: true
%}
```
