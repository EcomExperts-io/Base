# Localization form (`snippets/component-localization-form.liquid`)

The country and language pickers, on Shopify's localization form. Each is a native `<details>` whose options are submit buttons, so choosing one submits the form with no script. `<disclosure-group>` (component-disclosure-group.js) closes the list on a click away or Escape. A picker with one choice is not shown.

The same pickers are drawn three ways: cells in the header, cells at the foot of the menu drawer, and labelled boxes in the footer. The label is printed in the footer and read out everywhere.

## Parameters

| Name | Type | Optional | What it is |
|---|---|---|---|
| `enable_country_selector` | boolean | yes | Show the country picker (default: false) |
| `enable_language_selector` | boolean | yes | Show the language picker (default: false) |
| `menu_color_scheme` | string | no | Colour scheme handle for the list that opens |
| `context` | string | yes | 'header' (cells, the list opens down), 'drawer' (cells, opens up) or 'footer' (labelled boxes, opens up; the default). Also keeps the ids apart, the forms' own included, when the snippet is on the page more than once |

## Example

```liquid
{% render 'component-localization-form',
  enable_country_selector: true,
  enable_language_selector: true,
  menu_color_scheme: section.settings.color_scheme,
  context: 'footer'
%}
```
