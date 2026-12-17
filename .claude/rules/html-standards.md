---
description: Modern HTML standards for writing .liquid markup
paths:
  - "**/*.liquid"
---

# Modern HTML Standards

Everything a shopper needs to buy must be "Baseline widely available".
Progressive enhancement may use "Baseline 2024", for non-blocking UX only.

## Native Interactive Elements

**Expandable content:** `<details>` and `<summary>`, not a JavaScript toggle —
FAQs, product details, filters. For an animated accordion copy the `<details>`
in `snippets/component-filters.liquid` and `blocks/collapsible-row.liquid`.
Chrome slots a `<details>` element's content under `::details-content`, which
the theme's `*` box-sizing reset cannot match, so a declared height on a row
inside `<details>` silently gains its padding: re-assert `box-sizing: border-box`
on the `<details>` root and on the `<summary>`.

**Modals and drawers:** a native `<dialog>` inside the `<overlay-dialog>`
element (`assets/component-overlay-dialog.js`, `.css`); never a hand-rolled
overlay, a class toggled on `<body>`, or a key listener for Escape. An
opener is any element with `data-dialog-open="#Id"`; a close control carries
`data-dialog-close`. A component with behaviour of its own extends
`OverlayDialog`, as `assets/component-cart-drawer.js` and
`assets/component-quick-add.js` do. Give the dialog `scroll-lock` and an
accessible name, keep a status line outside any content that is re-rendered,
and start requests with the dialog's `signal` so closing cancels them.

**Notifications and menus:** the `popover` attribute, as
`snippets/component-cart-notification.liquid` does. The browser handles the
top layer, Escape and click-away; close buttons use `popovertarget`.

**Menus and pickers:** `<details>` and `<summary>` inside
`<disclosure-group>` (`assets/component-disclosure-group.js`), which adds
only what a menu needs: `data-exclusive` keeps one open at a time,
`data-dismiss` closes on a click away, Escape or focus leaving,
`data-keep-in-view` slides a floating list back in when it would run past the
side of the screen (the list's own rule applies
`translate: var(--disclosure-shift, 0)`). A picker whose
options are `<button type="submit" name="…" value="…">` needs no script at
all (`snippets/component-localization-form.liquid`).

**Long lists:** `<show-more>` (`assets/component-show-more.js`); mark the
extra items `data-show-more-item`. It remembers the choice for the visit, so
a list that is re-rendered does not snap shut.

**Forms:** `<search>` around a search form; `<output>` for a calculated result;
the specific input type (`email`, `tel`, `url`, `search`, `number`, `date`);
`<fieldset>`/`<legend>` for a group; native validation attributes (`required`,
`pattern`, `min`, `max`, `step`, `minlength`, `maxlength`) and `autocomplete`
on personal fields rather than JavaScript validation.

## Progressive Enhancement

1. Semantic HTML that works without JavaScript
2. CSS for visual enhancement
3. JavaScript for advanced interaction and accessibility
4. Never break core functionality for older browsers

## Accessibility

The standard is `accessibility.md`. In markup: `tabindex="0"` on a custom
interactive element and never a positive value; focus trapped inside a modal;
`aria-expanded` on collapsible content; `role` only where native semantics do
not already say it (the attribute is `role`; `aria-role` does not exist);
motion disabled under `@media (prefers-reduced-motion: reduce)`.

## Mark what comes from the store: `data-verify-mask`

Live values — product titles, prices, review counts, store images — never
match a design mock, so `verify-against-reference` masks them before it diffs.
It finds them by one attribute, placed on the element whose box should be
ignored, not on a wrapper:

```liquid
<span class="product-card__price" data-verify-mask>{{ card_product.price | money }}</span>
```

It has no runtime effect, and it documents that a design, Figma or a board in
`designs/`, is design-only.

## ID Naming Convention

`CamelCase`, suffixed with the section or block id — the only values
guaranteed unique on a page:

```html
<section id="FeaturedCollection-{{ section.id }}">
<div id="ProductCard-{{ block.id }}">
<dialog id="ProductModal-{{ product.id }}-{{ section.id }}">
```

## Examples

**Expandable FAQ:**
```html
<details class="faq">
  <summary class="faq__question">{{ 'faq.shipping_question' | t }}</summary>
  <div class="faq__answer">{{ 'faq.shipping_answer' | t }}</div>
</details>
```

**Modal dialog:**
```html
<button type="button" class="product__quick-view" data-dialog="ProductModal-{{ product.id }}-{{ section.id }}">
  {{ 'products.quick_view' | t }}
</button>

<dialog id="ProductModal-{{ product.id }}-{{ section.id }}" class="product-modal">
  <form method="dialog">
    <button type="submit" class="modal__close">{{ 'accessibility.close' | t }}</button>
  </form>
  <div class="modal__content">
    {% render 'component-product-details', product: product %}
  </div>
</dialog>
```

**Popover menu:**
```html
<button type="button" popovertarget="CartMenu-{{ section.id }}" class="header__cart">
  {{ 'cart.title' | t }} ({{ cart.item_count }})
</button>

<div id="CartMenu-{{ section.id }}" popover class="cart-popover">
  {% render 'component-cart-drawer' %}
</div>
```

**Search form:** render `snippets/component-search-form.liquid`; do not
write a second one. It sends `type=product,article,page` in a hidden field:
a search that names no type may return products alone, and the search
page's articles and pages then never show. A link to results carries the
same `type`. A search field's own Escape empties it and leaves a dialog
open, so the element around a field in a dialog closes the dialog itself
(`assets/component-predictive-search.js`).

```liquid
{% render 'component-search-form', id: field_id, value: search.terms %}
```

**Product card** — settings come in as custom properties; responsiveness is a
`min-width` media query in the stylesheet, never a container query:

```html
<div class="product-card" style="--product-card-gap: {{ settings.gap }}px;">
  <div class="product-card__media">
    {{ product.featured_image | image_url: width: 800 | image_tag }}
  </div>
  <div class="product-card__info">
    <h3>{{ product.title | escape }}</h3>
    <output class="product-card__price" data-verify-mask>{{ product.price | money }}</output>
  </div>
</div>
```

## Avoid These Patterns

Custom JavaScript for show/hide toggles, accordions (`<details>`), modals
(`<dialog>`), tooltips and dropdown menus (`popover`, `<select>`), or form
validation (native attributes).
