---
description: Writing JavaScript inside .js files, or within the {% javascript %} or {% script %} or <script></script> tags in .liquid files
paths:
  - "**/*.js"
  - "**/*.liquid"
---

# JavaScript Standards

## General Principles

- **Zero external dependencies** — native browser APIs. The theme loads
  no runtime library
- **`const` over `let`** unless reassignment is needed
- **`for (const item of items)`** over `items.forEach()`
- **New lines before `{` and after `}` blocks**
- **`async`/`await`** over `.then()` chaining
- **Vanilla Web Components** — extend `HTMLElement` directly

## Web Components Pattern

```javascript
if (!customElements.get('product-info')) {
  class ProductInfo extends HTMLElement {
    abortController = undefined;

    constructor() {
      super();
      // Minimal constructor — setup goes in connectedCallback
    }

    connectedCallback() {
      this.setupEventListeners();
    }

    disconnectedCallback() {
      this.abortController?.abort();
    }

    setupEventListeners() {
      this.variantSelector?.addEventListener('change', this.onVariantChange.bind(this));
      document.addEventListener('cart:change', this.onCartUpdate.bind(this));
    }

    // Getters for DOM access
    get variantSelector() {
      return this.querySelector('variant-selector');
    }

    // Event handlers named on<Event>
    onVariantChange(e) {
      const productUrl = e.target?.dataset?.productUrl || this.dataset.url;
      this.renderSection(productUrl !== this.dataset.url, productUrl);
    }

    // Arrow functions for helpers
    updateSourceFromDestination = (html, id) => {
      const source = html.getElementById(id);
      const destination = this.querySelector(`#${id}`);
      if (source && destination) {
        destination.innerHTML = source.innerHTML;
      }
    };
  }

  customElements.define('product-info', ProductInfo);
}
```

```liquid
<product-info
  data-url="{{ product.url }}"
  data-section="{{ section.id }}"
  class="palette-{{ section.settings.color_scheme }} section-spacing"
  style="
    --section-padding-top: {{ section.settings.padding_top }}px;
    --section-padding-bottom: {{ section.settings.padding_bottom }}px;
    --section-padding-top-mobile: {{ section.settings.padding_top_mobile }}px;
    --section-padding-bottom-mobile: {{ section.settings.padding_bottom_mobile }}px;
  "
>
  <variant-selector id="variant-selector-{{ section.id }}">…</variant-selector>
</product-info>

<script src="{{ 'component-product-info.js' | asset_url }}" type="module"></script>
```

A class on a custom-element tag needs an explicit `display`
(`rules-of-engagement.md`).

## Early Returns

```javascript
// Good
const processOrder = (order) => {
  if (!order) return;
  if (!order.items.length) return;
  if (order.status !== 'pending') return;

  updateOrderStatus(order.id, 'processing');
};

// Avoid
const processOrder = (order) => {
  if (order) {
    if (order.items.length) {
      if (order.status === 'pending') {
        updateOrderStatus(order.id, 'processing');
      }
    }
  }
};
```

One optional chain is fine (`button?.enable()`); several in a row become an
early return.

```javascript
const buttonText = isLoading ? 'Loading...' : 'Add to cart';
if (isOutOfStock) return;
return product.available && product.price > 0;
```

## Events and the cart engine

Components communicate through custom events on `document`:

```javascript
onCartUpdate(e) {
  if (!window.location.pathname.includes('/products/')) return;

  // cart:change fires only on success
  // detail: { action, payload, response, cart, previousCart, sections, source }
  if (e.detail.action === 'add') {
    document.body.classList.add('js-item-added');
    document.dispatchEvent(new CustomEvent('item-added-to-cart', { detail: e.detail.response }));
  }
}
```

**Every cart mutation goes through `window.Cart` (`assets/cart.js`)** — on a
theme that has `assets/cart.js`. An older fork without it keeps its own
cart helper (`window.addToCart`, a Liquid Ajax Cart bridge, direct
`/cart/*.js` calls used throughout); a change there follows that helper and
is not asked to route through an engine the theme does not have:

```javascript
Cart.add(new FormData(form), form);
Cart.change({ line: 1, quantity: 2 }, sourceElement);
Cart.update({ note: 'Gift wrap please' }, sourceElement);
Cart.refresh(); // re-fetch state and section HTML after an external change
```

- Mutations are serialised through a queue; success dispatches `cart:change`
  on `document`, failure `cart:error` with `detail.error: { status, message, description }`.
- `window.Cart.state` is the current cart.
- A `fetch` to `/cart/add`, `/cart/change` or `/cart/clear` anywhere else is an
  error the gate reports: it skips the queue, the section render and
  `cart:change`, so nothing else re-renders. The discount code field
  sends its codes through `Cart.update({ discount })` like any other change
  (`assets/component-cart-discount.js`).
- `Cart.state` is seeded from `{{ cart | json }}` in `layout/theme.liquid` and
  replaced by a `/cart.js` response after the first mutation or `Cart.refresh()`.
  Liquid's cart JSON has no `discount_codes` and no `token`; anything that needs
  them reads `/cart.js` first.
- A test of a cart mutation awaits `cart:change`, never a fixed sleep.
- **A refused change may still have changed the cart.** Asked for more
  than the stock, Shopify sets the line to what it has and answers 422.
  `cart.js` reports `cart:error` and renders nothing, so whatever shows
  the cart calls `Cart.refresh()` on a refused change and writes the
  reason on the fresh line (`showRefusedChange`, `assets/cart-view.js`).
- **A region that is drawn again names its controls.** Each control in
  the cart carries `data-cart-focus` ("2-plus", "code", "checkout");
  `swapCartContent` puts focus back on the same name, then on the same
  part of the line before it, then on `[data-cart-focus-fallback]`. A
  position among the focusable elements is not a name: one new row moves
  it. A typed value survives with `data-cart-preserve`, an element
  another script set up (Shopify's express buttons) with
  `data-cart-keep`, and the status line sits outside the region.
- **A control that waits is `aria-disabled`, not `disabled`.** A disabled
  button drops the keyboard focus to the page, and a render that follows
  cannot put it back. Ignore the press while busy instead.

Guard page-specific behaviour on the path:

```javascript
updateURL(variantId) {
  if (!window.location.pathname.includes('/products/')) return;
  window.history.replaceState({}, '', `${this.dataset.url}${variantId ? `?variant=${variantId}` : ''}`);
}
```

## No external library; a row that moves is scroll snap

The theme loads no third-party script. The carousel library it started
with served two places and both are native now: a row of slides is a
flex row with `scroll-snap-type`, so a finger swipes it with no script,
and a custom element adds the buttons (`scrollTo` on the row) and reads
the current slide with an `IntersectionObserver` rooted on the row
(`assets/component-product-media-gallery.js`). Cards that swipe on a phone
need no script at all (`product-card-row`,
`assets/component-product-card.css`).

Load a section's own script with `type="module"`.

```liquid
<script src="{{ 'section-featured-products.js' | asset_url }}" type="module"></script>
```

- Find elements with `this.querySelector`, never a page-wide selector: two
  instances of a section would otherwise share one row.
- Disconnect observers in `disconnectedCallback`.
- **An element that waits to be seen must be displayed.** An
  `IntersectionObserver` never reports an element that is `display: none`,
  and a jump straight past an element (the End key) crosses nothing: give
  the observer a tall top margin so "scrolled past" counts as seen
  (`assets/product-recommendations.js`).

## Input Validation

Clamp numeric input to its `min`/`max`:

```javascript
onQuantitySelectorEvent(e) {
  const input = this.quantitySelector.querySelector('input[type="number"]');
  const value = parseInt(input.value);
  const min = parseInt(input.getAttribute('min')) || 0;
  const max = parseInt(input.getAttribute('max')) || Infinity;

  if (e.target.name === 'minus' && value > min) input.value = value - 1;
  else if (e.target.name === 'plus' && value < max) input.value = value + 1;
  else if (e.type === 'change') input.value = Math.min(Math.max(value, min), max);
}
```

## JSON from Liquid

```liquid
<script type="application/json" data-selected-variant>
  {{ selected_variant | json }}
</script>
```

```javascript
getSelectedVariant(html) {
  const json = html.querySelector('[data-selected-variant]')?.innerHTML;
  return json ? JSON.parse(json) : null;
}
```

## URLs and Query Parameters

Build query strings with `URL` and `searchParams`; never concatenate. Product
URLs from the recommendations API already carry `?pr_prod_strat=…`, so a
concatenated `?variant=` is silently dropped:

```javascript
// Bad — /products/x?pr_prod_strat=collection?variant=123
const url = product.url + '?variant=' + variantId;

// Good — replaces the key if present, appends if not, encodes the value
const url = new URL(product.url, window.location.origin);
url.searchParams.set('variant', variantId);
```

Read with `new URL(...).searchParams.get('variant')`, not a regex. Pass
`window.location.origin` whenever the input may be relative; `new URL('/products/x')` throws.

## AbortController

Cancel the previous request before starting the next, and in `disconnectedCallback`:

```javascript
async renderSection(hasDifferentProductUrl, productUrl) {
  this.abortController?.abort();
  this.abortController = new AbortController();

  try {
    const response = await fetch(`${productUrl}?section_id=${this.dataset.section}`, {
      signal: this.abortController.signal,
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const html = new DOMParser().parseFromString(await response.text(), 'text/html');
    this.updateSourceFromDestination(html, `price-${this.dataset.section}`);
  } catch (error) {
    if (error.name !== 'AbortError') console.error(error);
  }
}
```

**A newer choice drops the answer to an older one at once**, not when its own
request starts. A control that waits before it asks (a `debounce`) aborts the
request on its way in the `change` handler: an answer drawn during the wait
sets the form back, and the new tick is lost. Build the next address from what
was last asked for, not from the page's address, which is still the old one.

**A failed request puts the control back.** Check `response.ok`, and check that
the part you need is in the answer. When it is not, return the control to what
the form still holds and say so: a picker left on the new size beside a form
holding the old one puts the wrong size in the cart. Test it by blocking the
request, choosing, and pressing the button.

**Whatever closes a UI state must abort the request that state started** — in
the one method every dismissal routes through, before its `isOpen` early
return, so a redundant dismissal still cancels. Otherwise a late response
reopens the panel after the shopper dismissed it (predictive search, cart
drawer, quick-add, variant re-render).

```javascript
close(returnFocus = false) {
  this.abortController?.abort();
  window.clearTimeout(this.debounceTimer);
  this.removeAttribute('data-loading');
  if (!this.isOpen) return;
  // …
}
```

**A panel that closes when focus leaves it stays open when focus moves to an
element around it.** Pressing the mouse on a label's words focuses the nearest
focusable ancestor, the page's `<main tabindex="-1">`; a `focusout` handler that
closes there hides the label before the click lands, and the control does
nothing. The gate checks it (`js-focusout-closes`). Test a control by pressing
its words, not only its box: a script that ticks the box passes on both.

```javascript
if (next && !this.contains(next) && !next.contains(this)) this.closeAll();
```

## Product forms

- **Read a form's attributes with `getAttribute`.** `<input name="id">` shadows
  `form.id`, so a selector built from it matches nothing and nothing throws. The
  same holds for controls named `action`, `method`, `name` or `submit`.
- **A section that renders its own selling-plan UI must turn off the
  subscription app's auto-inject.** Recharge's legacy widget injects into the
  first `form[action*="/cart/add"]`; its switch is `window.DISABLE_RECHARGE = true`,
  set inline before window load, or the page renders two purchase UIs.

## Error Handling

```javascript
const fetchData = async (url) => {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error('Fetch error:', error);
    return null;
  }
};
```

## JSDoc

Annotate parameters, return types and complex objects:

```javascript
/**
 * @typedef {Object} ProductData
 * @property {string} id
 * @property {number} price
 * @property {boolean} [available]
 */

/**
 * @param {ProductData} product
 * @param {HTMLElement} container
 * @returns {Promise<void>}
 */
const updateProductDisplay = async (product, container) => {
  // …
};
```

## With scripts off

What a shopper
needs to find and buy a product works before any script has run.

- **A control that only a script can make work is a link or a submit
  first.** The cart cell and the search cell are links (`/cart`,
  `/search`) that the script turns into openers; the quantity steps in
  the cart are `/cart/change` links; the filters have a real "Apply".
- **A choice a script would copy into a hidden field needs a field of
  its own without scripts.** The product form carries a `<noscript>`
  list of variants named `id` after its hidden `id`: Shopify takes the
  last value a form sends (`blocks/_product-buy-buttons.liquid`).
- **What cannot work without scripts is not shown without them.**
  `@media (scripting: none)` hides it or shows the plain version: the
  pills that cannot choose, the code field, "Show more" (its values all
  show), the button of a drawer nothing can open (the filters stand in
  the page instead).
- **What lives in a closed `<dialog>` gets a `<noscript>` twin.** The
  Menu cell is a `<details>` inside `<noscript>` that opens the same menu
  under the header (`sections/header.liquid`); the button that opens
  the drawer hides under `(scripting: none)`. Shopify's testing page
  asks for this: "verify that navigation elements and the product form
  work without JavaScript".
- Known gap: the filters when the merchant picks the drawer layout.
- Test with `page-probe.py <url> <w> <h> scripts:off goto:<url> …`.
