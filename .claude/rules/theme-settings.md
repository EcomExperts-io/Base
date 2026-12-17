---
description: How config/settings_schema.json is organised, and what global theme settings must offer
paths:
  - "config/settings_schema.json"
---

# Theme settings

`config/settings_schema.json` holds the global settings. Every `name`,
`label`, `content` and `info` is a `t:` key in
`locales/en.default.schema.json`, written to the text style in
`settings-copy.md`: sentence case, no ampersands, no questions.

```json
[
  {
    "name": "theme_info",
    "theme_name": "Theme name",
    "theme_version": "1.0.0",
    "theme_author": "Author",
    "theme_documentation_url": "https://...",
    "theme_support_url": "https://..."
  },
  {
    "name": "t:settings_schema.colors.name",
    "settings": [
      {
        "type": "color_scheme_group",
        "id": "color_schemes",
        "definition": [
          { "type": "color", "id": "background", "label": "t:settings_schema.colors.settings.background.label", "default": "#FFFFFF" },
          { "type": "color", "id": "text", "label": "t:settings_schema.colors.settings.text.label", "default": "#121212" }
        ],
        "role": {
          "background": "background",
          "text": "text",
          "primary_button": "primary",
          "on_primary_button": "on_primary",
          "primary_button_border": "primary",
          "secondary_button": "secondary",
          "on_secondary_button": "on_secondary",
          "secondary_button_border": "on_secondary",
          "links": "link",
          "icons": "text"
        }
      }
    ]
  }
]
```

## `theme_info`

- `theme_name` is "Base" here; a client fork keeps it or names the client.
- `theme_author` is EcomExperts. `theme_documentation_url` is Base's docs
  site and `theme_support_url` EcomExperts' site.
- `theme_version` changes with every Base release.

## What every theme offers here

- **Colours:** a colour scheme group with at least four colours; every
  background colour has a matching foreground colour; every colour setting
  is type `color`. Each default scheme passes contrast (`accessibility.md`).
- **Typography:** every font is a `font_picker` with a default from
  Shopify's font library. No custom font file.
- **Favicon:** an `image_picker` favicon setting.
- **Logo:** an upload that works at any aspect ratio, with a width setting.
- **Social links:** defaults are empty.
- **Cart type:** the setting is called "Cart type", never "Ajax cart".

## Setting ids

Ids are the theme's own and match its tokens: scheme colours are
`background`, `text`, `link`, `primary`, `on_primary`, `secondary`,
`on_secondary` and `shadow` (`css-standards.md`); fonts are `font_heading`
and `font_body`; a setting that belongs to one feature carries its prefix
(`cart_show_note`, `search_show_price`, `social_instagram`,
`brand_heading`). A renamed id drops every saved value, so rename it in
`config/settings_data.json` and in each `settings.<id>` read in the same
change.

## Order and grouping

One category per concern, in the order a merchant sets a store up: logo,
colours, typography, layout, buttons and inputs, product cards, social
media, search, cart. Inside a category, group with
`{ "type": "header", "content": "t:…" }`.

- `range` for a continuous value, with at least three steps (`schemas.md`);
  `select` for a named choice; `checkbox` for show or hide.
- A global setting exists only when it applies across sections. A value one
  section uses belongs to that section.

## What is global, and what is not a setting at all

Set once for the store: logo and favicon, the colour schemes, the font
pickers, one size scale for headings and one for body text, page width,
cart type, social links, and how product cards behave. Fonts are picked
here and nowhere else.

Not a setting at any level: the rule weights, the corner shape, shadows,
letter spacing, upper case, and a font weight apart from the face picked.
They are the design; a merchant who could change them could turn the theme
into another one. The
five questions in `schemas.md` ("How much to expose") apply here too.
