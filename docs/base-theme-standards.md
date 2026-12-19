# Base Theme Standards

The architecture an AI tool or a developer builds against, and the rulings
behind it. Conventions are in `.claude/rules/`; this document is what Base
*is*: how its pages are put together, which parts are the standard and which
are legacy, and what has been decided. The Head of Engineering rules on
architecture; open items are at the end.

## 1. Purpose

Any Figma file or live page becomes Base Theme–standard code with minimal
human touch-up: the AI reads the design (Figma MCP) and the store (Shopify
MCP), builds against these standards and the rules, verifies against the
reference, and a developer reviews.

Not the goal: redesigning Base to taste, turning a build into a Base refactor,
or keeping AI configuration for tools other than Claude Code — `.claude/` is
the only one. Since 3.0.0 Base's theme code follows the new standard: theme
blocks, palettes, type tokens, custom elements on native HTML and no
third-party library. Where its code contradicts the rules, the rules win and
the gap is logged here.

## 2. Collection and PDP

**Ownership.** A section is the unit Shopify renders and the Section Rendering
API re-fetches (`?section_id=`); it owns the schema, the layout, which assets
load, and the orchestrating custom element (`<collection-info>`,
`<product-info>`). A component snippet is a repeatable fragment with explicit
parameters and optional paired CSS/JS. The boundary is who orchestrates AJAX
and URL state: sections do; components render and handle local interaction.

| Behaviour | Lives in | Why |
|---|---|---|
| Swatch → image swap, quick add button on a card | `component-product-card.js` | Needed wherever a card renders |
| Filter, sort, pagination fetch and URL | `component-collection-info.js` (`<collection-info>`) | One state model updates the cards, count, tags, groups and drawer; shared by the collection and search pages |
| Variant change and partial PDP update | `section-product.js` (`<product-info>`) | Coordinates price, SKU, inventory, media, forms |
| A row of product cards | `product-card-row` in `component-product-card.css` | CSS scroll snap on a phone, a grid from 750px; no script |
| Any other row that moves sideways | `<scroll-row>` (`component-scroll-row.js`) | Back and next buttons over a scroll-snap track |

Put JS with the smallest reusable owner: card-intrinsic behaviour is component
JS, multi-region page updates are the page's own element. Open and closed
state is native HTML: `<details>` (with `<disclosure-group>` for menus),
`<dialog>` (with `<overlay-dialog>`) and `popover`. There is no Alpine.

**The data-attribute contract.**

| Attribute | Meaning |
|---|---|
| <code v-pre>data-section="{{ section.id }}"</code> | Section Rendering API target |
| `data-filters-control` | Filter or sort input: serialised on change |
| `data-render-section-url` | Link (pagination, clear filter): click → AJAX with its query string |
| `data-url` | Canonical product URL for variant fetches |
| `data-update-url="false"` | Quick-add modal: suppress `history.replaceState` |
| `data-product-grid` | Infinite-scroll append target |

**The URL state pattern** for any page with filter or sort UI:

1. Real `<form>` elements, even when they do not look like forms; inputs
   `name`d after Shopify facet params and marked `data-filters-control`. The
   sort `<select>` binds to its form with the `form=` attribute.
2. One section custom element listens for a debounced `change` and for clicks
   on `data-render-section-url`.
3. `FormData` → `URLSearchParams`; preserve `q`; strip default price params.
4. `fetch(pathname + '?section_id=' + id + '&' + params)`, parse the HTML,
   swap every element marked `data-results-region`, matched by id (the cards,
   the count, the tags, the filter groups, the drawer's foot).
5. `history.pushState` for filters and sort; the PDP uses `replaceState` for
   a variant change, with an `AbortController` cancelling the stale request.
6. Never a full-page navigation, never a bespoke JSON endpoint.

Infinite scroll is a separate pipeline (`<infinite-scroll>`, an
`IntersectionObserver`, appends to `[data-product-grid]`) that does not update
the URL and restarts from page 1 on a filter change — see Open.

**Anti-patterns:** card-internal behaviour in a page file; duplicating
product-card markup instead of rendering `component-product-card`;
`DOMContentLoaded` wiring; global selectors with no section scope; a shared
multi-page file named after one section; a full reload for a filter change;
treating a docs page as truer than the code.

## 3. Shell, cart engine and search

**The shell.** `layout/theme.liquid` delegates everything: the token layer
(`css-variables` snippet, preloaded `critical.css`), `component-overlay-dialog.css`,
`theme.js` (exports `debounce`), `component-disclosure-group.js`, the
`#cart-data` seed and `cart.js`, then `{% sections 'header-group' %}`,
`<main id="MainContent">`, `{% sections 'footer-group' %}`. Anything on every
page is a section in a section group, never markup in the layout. The header
section renders the cart drawer or notification (`settings.cart_type`), which
is why they exist everywhere and why their section id is the header's.

**Header and navigation.** `sections/header.liquid` is one row: wordmark or
logo, the menu, then search, account and cart. Its menus are `<details>` in a
`<disclosure-group>` (dropdown or mega menu by `menu_type_desktop`); the
drawer and search open in an `<overlay-dialog>`; `<sticky-header>`
(`section-header.js`) hides it on the way down, publishes `--header-height`
and opens the menu holding a promo block the merchant selects in the editor.
The account cell is Shopify's `<shopify-account>`, which links to the sign-in
page on classic accounts. The header has no `presets`, correct for a
section-group member.

**The cart engine.** `assets/cart.js` is a plain module, not a custom element,
and owns every cart request:

```
window.Cart = {
  state,                                   // seeded from #cart-data, refreshed after every mutation
  add(formData, source),                   // POST /cart/add.js — FormData, so plans and properties work
  change({ line | id, quantity }, source), // POST /cart/change.js
  update({ note | attributes }, source, { withSections }),
  refresh(),                               // GET /cart.js + section HTML, no mutation
}
```

One promise queue, so rapid clicks cannot race; `cart-busy` on `<html>` while
anything is pending; `cart:change` on `document` with `{ action, payload,
response, cart, previousCart, sections, source }` on success and `cart:error`
on failure. Before each mutation it sends the `.shopify-section` ids of every
`cart-drawer` and `cart-page` as `sections=`, so the response carries their
re-rendered HTML and each consumer extracts its own fragment. `add` returns
the line item, not the cart, so the engine fetches `/cart.js` afterwards.

Wiring is delegation on markup that works without JS: `submit` on
`form[action*="/cart/add"]`, `click` on `a[href*="/cart/change"]` and
`.cart-item__remove` (quantity steps read the input's current value, debounced
250 ms per line), `change` on `.cart-quantity input` and the note textarea.
The markup is the API; `data-cart-*` attributes would be a second contract.

| Consumer | Owns | Re-render |
|---|---|---|
| `<cart-drawer>` (an `<overlay-dialog>`) | open state | swaps `[data-cart-content]` from the section HTML; keeps focus and scroll |
| `<cart-page>` | nothing | swaps its content the same way (`cart-view.js`) |
| `<cart-notification>` | show, hide, buttons | builds the summary from the `add` response |

All three subscribe to `cart:change` in `connectedCallback` and unsubscribe in
`disconnectedCallback`; `[data-cart-count]` anywhere is updated by the engine.
A component that must talk to the cart outside the engine does its request and
then calls `Cart.refresh()`. Quick add fetches the product page, extracts
`product-info`, gives it a unique section id with `data-update-url="false"`,
and closes on the `add` action.

**Search.** `<predictive-search>` wraps a real GET form, debounces input 700 ms
and fetches `/search/suggest?q=…&section_id=predictive-results`; the results
are a section (`sections/predictive-results.liquid`) rendered by Shopify, so
states are Liquid conditions, not a JS template. The search page is the
collection pattern with `results: search`: `<collection-info>`,
`section-collection.js`, the same filter snippets and sort binding. A new
faceted listing page does the same.

**Overlays.** Every overlay is a native `<dialog>` in `<overlay-dialog>`:
the browser traps focus, closes on Escape and makes the page inert; the
element returns focus to the opener and aborts a slow response on close. A
small `aria-live` status node sits inside the dialog but outside any region
that is swapped, so the announcement survives the replace.

**Legacy:** the code before 3.0.0 (Alpine state, Swiper galleries, the
header's inline script, hex colour settings) is gone; a client fork that
still has it changes in the convention it already uses
(`code-review-policy.md`).

**Anti-patterns:** a second cart client (`fetch('/cart/add.js')` anywhere);
a hardcoded drawer section id; re-rendering the whole `<cart-drawer>`;
`data-cart-*` attributes; an inline window script for header behaviour; a JS
template for predictive results; a live region inside the swapped region;
`<div>` toggles where `<details>` or a `<button>` belongs.

## 4. Rulings

| Question | Ruling |
|---|---|
| The settings contract is required; why do many of Base's own sections lack it? | Template main sections and section-group members are outside it (a `presets` entry on `cart` would be wrong). The content sections that lack it predate the rule and are not retrofitted in passing; the gate checks only sections added in a commit. |
| Shared behaviour on several pages: one `component-*` or a `section-*` each? | Apply the test in `naming-conventions.md`: same behaviour and appearance differing only in values → one shared component; otherwise separate section files. Rows of product cards share `product-card-row`; other moving rows share `<scroll-row>`. When a file's scope widens, rename it in the same change. |
| Single-product photo swipe on a card | Card JS, if ever built. |
| A carousel of different products | `product-card-row`, CSS only; the card never knows it is in one. |
| Is the search page the collection pattern? | Yes, down to the copied schema name. |
| Keep a Cursor mirror? | No: `.claude/` is the only AI configuration (CLAUDE.md). |
| Where does a mistake get recorded? | `/record-incident`, in the repo where it happened, at the moment it happens: recorded, proposed to the developer, applied in that repo's own setup on a yes. |
| In what order is a store rebuilt? | By dependency: recon → foundations → commerce path → chrome → shared components → transactional templates → homepage and content → long tail (`rebuild-playbook.md`). |
| How does a fork receive tooling, and where do its learnings go? | `base-link.sh` adds Base as a remote and worktree; `pull-base-tooling.py` overlays three-way against a stamp. Learnings stay in the store's own area (`this-store-*` rules and checks); Base's maintainer reads the generic ones with `learnings-report.py`. |
| Mobile padding: a multiple of desktop, or its own setting? | Its own setting. Measured ratios run from 0.43 to 1.70 and cross 1.0, so a constant is the wrong shape and a conditional defers the judgment. Four padding settings on every new section. |

## 5. Open

- **Retrofit what predates 3.0.0 in client forks.** A fork made before 3.0.0
  keeps Alpine and Swiper until its own rebuild; `pull-base-tooling.py`
  brings the tooling, not the theme code.
- **Admin API writes from a session** (pages, metafield definitions, menus)
  would close the "inert until someone creates the page" gap. Needs a scope
  decision and confirmation per write; `/store-recon` stays read-only.
- **Infinite scroll versus the filter pipeline.** `<infinite-scroll>` does
  not update the address and restarts from page 1 on a filter change.
  Deliberately separate, or a gap?
- **Classic account pages** are kept for client stores on classic customer
  accounts, which Shopify deprecated; a store on new customer accounts never
  shows them.
