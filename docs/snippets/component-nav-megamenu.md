# Nav megamenu (`snippets/component-nav-megamenu.liquid`)

The header's links, and the wide panel a link with children opens. Each second-level link is a column heading with its children listed under it, closed by "View all", which leads to the second-level link itself. Second-level links without children are gathered into one column under the top-level link's name, so a two-level menu is one column.

A promo block (blocks/_header-promo.liquid) draws its own card; this snippet puts it at the end of each panel it belongs to.

Each link with a panel is a native `<details>`; `<disclosure-group>` (component-disclosure-group.js) keeps one open at a time and closes them on a click away or Escape. The styles are in assets/section-header.css.

## Parameters

| Name | Type | Optional | What it is |
|---|---|---|---|
| `menu` | linklist | no | The menu to render |
| `menu_color_scheme` | string | no | Colour scheme handle for the panel |
| `promos` | string | yes | The captured output of the header's blocks; the promo cards are found in it by their markers |

## Example

```liquid
{% render 'component-nav-megamenu', menu: section.settings.menu, menu_color_scheme: 'scheme-1', promos: block_output %}
```
