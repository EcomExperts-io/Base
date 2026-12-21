# Base

EcomExperts' Shopify theme for client stores. Every client repository starts as a copy of Base and keeps a link back to it, so Base's fixes can come down later.

Version 3.0.0. Liquid, plain CSS and custom elements: no library, no framework, no build step.

🔗 **Demo Store**: [View the theme in action](https://blackmamba4.myshopify.com/)
🔗 **Password**: peeghi
🔗 **Sections**: [Every section, one page each](https://blackmamba4.myshopify.com/pages/sections)
🔗 **Docs**: [View the theme docs](https://ecomexperts-io.github.io/Base/)

## Start a client store

```bash
sh .claude/scripts/new-client-theme.sh git@github.com:EcomExperts-io/<Client>.git ../<Client>
cd ../<Client> && npm install && npm run setup
shopify theme dev --store <store-handle>
```

The full steps are in the docs: [Start a client store](https://ecomexperts-io.github.io/Base/start).

## The gate

Run before calling work done. The same checks run on every commit and pull request.

```bash
python3 .claude/scripts/test-checks.py
python3 .claude/scripts/check-conventions.py --all
python3 .claude/scripts/check-json.py --all
shopify theme check --config=.theme-check.yml
```

## What holds in every file

- Every section has `padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`, `color_scheme` and a preset.
- Every string is a translation key, `aria-label` and `alt` included.
- Repeating content is a theme block in `blocks/`, never a block defined in a section's schema.
- Interactive JS is a custom element. No Alpine.js, no Swiper, no jQuery, no framework.
- The cart is the native engine in `assets/cart.js` (`window.Cart`, `cart:change` and `cart:error` events).
- Mobile-first `min-width` queries and colour tokens, never raw hex.

The full rules are in `.claude/rules/`, and [CLAUDE.md](CLAUDE.md) says which to read when.

## Where things are

| Folder | What is in it |
|---|---|
| `sections/`, `blocks/`, `snippets/`, `assets/` | The theme |
| `templates/` | JSON templates; `page.<section>.json` are the demo store's showcase pages |
| `designs/` | The look's boards, reference only |
| `docs/` | The docs site (VitePress), deployed on every push to `development` that changes it |
| `.claude/` | Rules, skills, hooks and the gate's scripts |
