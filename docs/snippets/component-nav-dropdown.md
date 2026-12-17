# Nav dropdown (`snippets/component-nav-dropdown.liquid`)

The header's links from the desktop width, with a short list under each link that has children: the "Dropdown" desktop menu type. A second-level link with children opens its own list beside the first. Each link with a list is a native `<details>`; `<disclosure-group>` (component-disclosure-group.js) keeps one open at a time on each level, closes them on a click away, Escape or focus leaving, and slides a list back in when it would run past the side of the screen. The styles are in assets/component-nav-dropdown.css; the links themselves in assets/section-header.css.

## Parameters

| Name | Type | Optional | What it is |
|---|---|---|---|
| `menu` | linklist | no | The menu to render |
| `menu_color_scheme` | string | no | Colour scheme handle for the lists |

## Example

```liquid
{% render 'component-nav-dropdown', menu: section.settings.menu, menu_color_scheme: 'scheme-1' %}
```
