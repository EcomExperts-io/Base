---
description: Static files (css, js, and images) for theme templates
paths:
  - "assets/**"
---

# Assets

Files referenced from `.liquid` via [asset_url](https://shopify.dev/docs/api/liquid/filters/asset_url).
Flat directory, no subdirectories, so every filename is unique theme-wide.
Icons stored here are inlined with [inline_asset_content](https://shopify.dev/docs/api/liquid/filters/inline_asset_content).

## Comments in shipped files

A comment in `assets/`, `blocks/`, `sections/`, `snippets/`, `layout/` or
`templates/` names nothing the merchant does not get: no `.claude/` path
and no web link. The merchant has neither the file nor the page, and a
reviewer reads a link as an outside dependency. Point to the rule by its
name in prose instead (`check-conventions.py`,
`shipped-comment-names-tooling`).
