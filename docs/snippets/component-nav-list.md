# Nav list (`snippets/component-nav-list.liquid`)

The menu as a list that opens in place, three levels deep: the drawer's navigation, and the header's menu when scripts are off. A link with children is a native `<details>`. The third level is closed by a "View all" link that leads to the second-level link.

`<disclosure-group>` (component-disclosure-group.js) keeps one open at a time on each level. The styles are in assets/component-nav-drawer.css.

## Parameters

| Name | Type | Optional | What it is |
|---|---|---|---|
| `menu` | linklist | no | The menu to render |

## Example

```liquid
{% render 'component-nav-list', menu: section.settings.menu %}
```
