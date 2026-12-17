# Nav drawer (`snippets/component-nav-drawer.liquid`)

The menu drawer: an overlay dialog (component-overlay-dialog.js) on the start edge, opened by the header's Menu button (`data-dialog-open="#MenuDrawer"`). A head with the title and a close button, the menu three levels deep (component-nav-list), and the country and language pickers at the foot.

## Parameters

| Name | Type | Optional | What it is |
|---|---|---|---|
| `menu` | linklist | no | The menu to render |
| `menu_color_scheme` | string | no | Colour scheme handle for the drawer |
| `enable_country_selector` | boolean | yes | Show the country picker at the foot (default: false) |
| `enable_language_selector` | boolean | yes | Show the language picker at the foot (default: false) |

## Example

```liquid
{% render 'component-nav-drawer',
  menu: section.settings.menu,
  menu_color_scheme: section.settings.menu_color_scheme,
  enable_country_selector: section.settings.enable_country_selector,
  enable_language_selector: section.settings.enable_language_selector
%}
```
