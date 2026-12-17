---
description: Locales coding standards and best practices guide
paths:
  - "locales/**/*.json"
---

# Translation Development Standards

## File Structure

`en.default.json` is required; other languages are `es.json`, `fr.json`, and
so on, and `*.schema.json` holds the theme editor strings.

## Key Organization

**Storefront file, `en.default.json`:** two levels, `group.key`, grouped by
what the shopper is doing. The groups: `accessibility`, `actions`,
`announcement`, `blog`,
`cart`, `collection`, `comparison` (the comparison table), `contact`,
`editor` (lines shown in the
theme editor only, such as what to connect to an empty block), `errors`,
`faq`, `filters`, `footer`,
`gift_card`, `localization` (the country and language pickers' labels),
`menu` (the header's menu panel and drawer), `meta`, `newsletter`,
`not_found` (the 404 page), `pagination`, `password`, `pickup`, `price`,
`product`, `search`, `slideshow`, `social`, `testimonials`, `video`. This
is the whole list: a group used and not named here is a mistake. Add a
group only for a new part of the storefront, and name it here in the same
change.

```liquid
{{ 'cart.title_with_count' | t: count: cart.item_count }}
```

**Editor file, `en.default.schema.json`:** six groups.

| Group | Holds | Example |
|---|---|---|
| `names` | every section, block and preset name | `t:names.blog_posts` |
| `settings` | a label, header or info line used by two or more files | `t:settings.show_image` |
| `options` | every option label | `t:options.landscape` |
| `settings_schema` | the theme settings in `config/settings_schema.json` | `t:settings_schema.logo.settings.logo_width.label` |
| `sections.<name>` | a label only that section uses | `t:sections.blog.posts_per_page` |
| `blocks.<name>` | a label only that block uses | `t:blocks.article_header.image_position` |

A key is the English text in `snake_case` (`show_tag_filter`); an info line
ends in `_info`, a default starts with `default_`. When a second file needs a
label that sits under `sections.<name>`, move it to `settings` in the same
change.

## Translation Guidelines

- `snake_case` keys, no hyphens; concise UI text; variables for dynamic
  content; consistent terminology
- **A count is a pluralised key**: `"products_count": { "one": "{{ count }}
  product", "other": "{{ count }} products" }`, read as
  `{{ 'menu.products_count' | t: count: n }}`. The gate counts the forms as
  read when the parent key is.
- **Write a key out in full.** `{{ prefix | append: 'name' | t }}` hides the
  key from the gate, which then reports it as unused and its use as missing.
  A literal prefix completed with `append` (`'social.' | append: network`) is
  the one form the gate can follow.
- Text a script shows comes from Liquid through a `data-` attribute; a
  script never holds English
- Schema strings go in `en.default.schema.json`, not in the storefront file

## The gate

`check-conventions.py` reads the whole theme on `--staged`, `--changed` and
`--all`: a key in either file that nothing references (`locale-key-unused`)
and a key that is referenced but not defined (`liquid-t-key-missing`,
`schema-t-key-missing`) are errors that block in any file, old or new.

## A locale file holds at most 3,400 keys

Shopify's documented limit: 3,400 translations per locale file, no value over
1,000 characters (<https://shopify.dev/docs/storefronts/themes/architecture/locales>).
The upload rejects a file over it ("Too many translation keys") and takes every
page of the theme down; Theme Check passes the file. `check-json.py` errors
above 3,400 and warns above 3,300. Near the cap: reuse a generic label
(`settings.*`, `options.*`), fold `info` lines into one `paragraph`
setting, and remove an unused key in the same change.
