---
description: JSON template file structure rules
paths:
  - "templates/**/*.json"
---

# Templates

## Structure

- Every template has a `sections` object; `order` lists the section keys in sequence
- Section keys are alphanumeric with dashes or underscores
- Every section and block has a `type`; `settings` and `blocks` are optional
- A section's `type` is its filename in `sections/`, named by function
  (`product`, `collection`) and never with a `main-` prefix (`naming-conventions.md`)
- Alternate templates: `product.alternate.json`. Base also ships one
  `page.<section>.json` per marketing section, so a fork sees each one
  on its own page; a client's own pages are alternate templates too

```json
{
  "sections": {
    "main": {
      "type": "product",
      "settings": {
        "show_vendor": true,
        "media_size": "medium"
      },
      "blocks": {
        "title": { "type": "title", "settings": {} },
        "price": { "type": "price", "settings": { "show_compare_at": true } }
      },
      "block_order": ["title", "price"]
    },
    "related": {
      "type": "related-products",
      "settings": { "limit": 4 }
    }
  },
  "order": ["main", "related"]
}
```

## Traps that take the whole theme down

None is reported by Theme Check; each shows up as every route returning 500,
or as a key path rendering to a customer.

- **`t:` keys do not resolve in template values.** A preset copied into
  `templates/*.json` with its `t:` values intact renders the literal key path
  on the storefront. Strip them to plain strings; `check-conventions.py` flags
  any `"t:` value in a template.
- **A brand-new block type needs roughly 25 seconds to register** before a
  template may reference it, or every route returns 500 until it catches up:
  push the section, wait, then push the template.
- **A template setting uploaded before its section's schema is dropped.**
  `theme dev` syncs in watcher order; Shopify discards a key the store's schema
  does not know yet, and the later schema upload does not restore it. The file
  on disk still carries the value. When one change adds a setting and sets it
  in a template, restart the dev server before believing the page.
  `check-conventions.py` warns on a template key its schema does not define.
- **Read the product's `template_suffix` before editing a product template.**
  `product.json` and `product.<suffix>.json` can carry identical sections; an
  edit to the one that does not render changes nothing.
- **JSON templates and `config/settings_data.json` are editor-owned.** A push
  overwrites a merchant's change; pull and diff first:
  `shopify theme pull --only templates/index.json && git diff templates/index.json`.
