# Header (`sections/header.liquid`)

The header: one row. Wordmark or logo, the top-level menu links, then search, account and cart with its count, as icons. On a phone, and at every width when the menu type is "Drawer", the links fold into a Menu button that opens the drawer. From the desktop width a link with children opens a dropdown list or a wide mega menu panel, as the "Desktop menu type" setting says.

## Files

| Type | Files |
|------|-------|
| Section | `sections/header.liquid` |
| CSS | `component-picture.css`, `component-predictive-search.css`, `component-search-form.css`, `section-header.css` |
| JS | `component-overlay-dialog.js`, `component-predictive-search.js`, `section-header.js` |
| Blocks | `blocks/_header-promo.liquid` (private to this section), `blocks/custom-liquid.liquid`, `@app` |
| Templates | none |

## Settings

Besides `color_scheme` and the four paddings (`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`), handed to `.section-spacing` on the wrapper:

| Id | Type | Label | Options | Default |
|---|---|---|---|---|
| `menu` | link_list | Menu |  | main-menu |
| `menu_type_desktop` | select | Desktop menu type | Dropdown / Mega menu / Drawer | mega |
| `sticky_header_type` | select | Sticky header | None / On scroll up / Always | on-scroll-up |
| `menu_color_scheme` | color_scheme | Menu color scheme |  | scheme-1 |
| `enable_country_selector` | checkbox | Show country/region selector |  | False |
| `enable_language_selector` | checkbox | Show language selector |  | False |
| `enable_customer_avatar` | checkbox | Show account icon |  | True |

## Behaviour

`<sticky-header>` (section-header.js) hides the header on the way down the page when the sticky setting asks for it, publishes `--header-height`, and opens a promo block's panel when the merchant selects it in the editor. `<header-wordmark>` (same file) keeps the shop's name on one line by setting it smaller when it would wrap, down to a readable floor.

No `presets`: the header lives in the header section group, where the merchant edits it; it is not added to a template.

The four padding settings pad the row above and below.

## Translation keys

Schema keys live in `locales/en.default.schema.json`; storefront strings, including `aria-label`, `alt` and visually hidden text, in `locales/en.default.json`.
