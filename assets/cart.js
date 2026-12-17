/**
 * Native cart engine (replaces the liquid-ajax-cart library).
 *
 * Owns all Cart AJAX API calls, serializes them through a queue, and asks
 * Shopify to render the cart sections in the same request (Section Rendering
 * API) so cart components can re-render themselves.
 *
 * Public API:    window.Cart — { state, add, change, update, refresh }
 * Success event: document 'cart:change'
 *                detail { action, payload, response, cart, previousCart, sections, source }
 * Failure event: document 'cart:error'
 *                detail { action, payload, error: { status, message, description, fields }, source }
 *                (`fields` is Shopify's per-field errors when it sends them, as for a gift card's recipient)
 *
 * Add-to-cart posts FormData, so /cart/add.js responds with the added line
 * item at the top level — component-cart-notification.js relies on that
 * shape.
 *
 * Wiring is event delegation on markup that already exists:
 *   - form[action*="/cart/add"] submits
 *   - a[href*="/cart/change"] clicks (quantity steppers + remove links)
 *   - .cart-quantity input and cart note textarea changes
 */

const ROOT = window.Shopify?.routes?.root || '/';

/**
 * @returns {Object | null} The cart Liquid printed into `#cart-data`, or null when it is missing or unreadable.
 */
function readInitialState() {
  try {
    const el = document.getElementById('cart-data');
    return el ? JSON.parse(el.textContent) : null;
  } catch {
    return null;
  }
}

/* Section ids of the cart components currently on the page, read from their
   `.shopify-section` ancestors — nothing hardcoded. */
function sectionIds() {
  const ids = new Set();
  document.querySelectorAll('cart-drawer, cart-page').forEach((el) => {
    const section = el.closest('.shopify-section');
    if (section) ids.add(section.id.replace('shopify-section-', ''));
  });
  return [...ids];
}

/**
 * @param {string[]} ids - Section ids to render with the request.
 * @returns {Object} The Section Rendering parameters for them; empty when there are none.
 */
function sectionParams(ids) {
  if (!ids.length) return {};
  return {
    sections: ids.join(','),
    sections_url: window.location.pathname + window.location.search,
  };
}

/**
 * Writes the number of items into every `[data-cart-count]` on the page,
 * and marks an empty cart's count with `data-empty` so it can hide.
 * @param {Object | null} cart
 */
function syncCartCount(cart) {
  if (!cart) return;
  document.querySelectorAll('[data-cart-count]').forEach((el) => {
    el.textContent = cart.item_count;
    el.toggleAttribute('data-empty', cart.item_count === 0);
  });
}

/**
 * @param {Object} body
 * @returns {RequestInit} Fetch options for posting the body as JSON.
 */
function jsonPost(body) {
  return {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body),
  };
}

/**
 * Fetches JSON and turns a failed response into an error the cart can show.
 * @param {string} url
 * @param {RequestInit} [options]
 * @returns {Promise<Object>}
 * @throws {Error} With `status` and `description` taken from Shopify's answer.
 */
async function requestJson(url, options) {
  const response = await fetch(url, options);
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(body.message || response.statusText);
    error.status = response.status;
    // A gift card's recipient fields come back as an object of field errors instead of a sentence;
    // the sentences are its values ("Email is invalid").
    error.fields = body.errors && typeof body.errors === 'object' ? body.errors : null;
    const description = typeof body.description === 'string' ? body.description : '';
    const fieldMessages = error.fields ? Object.values(error.fields).flat().join(' ') : '';
    error.description =
      description || fieldMessages || body.message || document.getElementById('cart-data')?.dataset.error || '';
    throw error;
  }
  return body;
}

/* All mutations run through one promise chain so rapid clicks can't race. */
let queue = Promise.resolve();
let pendingJobs = 0;

/**
 * Runs a task after the ones already waiting, and marks the page `cart-busy` while any is running.
 * @param {() => Promise<*>} task
 * @returns {Promise<*>} Settles with the task.
 */
function enqueue(task) {
  pendingJobs += 1;
  document.documentElement.classList.add('cart-busy');
  const job = queue.then(task).finally(() => {
    pendingJobs -= 1;
    if (pendingJobs === 0) document.documentElement.classList.remove('cart-busy');
  });
  queue = job.catch(() => {});
  return job;
}

/**
 * Runs one cart request through the queue, updates `Cart.state`, and reports the outcome
 * as `cart:change` or `cart:error` on the document.
 * @param {'add' | 'change' | 'update'} action
 * @param {FormData | Object} payload - What was sent, passed on in the event.
 * @param {Element | null} source - The element the shopper used, passed on in the event.
 * @param {(sectionIds: string[]) => Promise<Object>} runRequest - Makes the request, asking for these sections.
 * @param {{ withSections?: boolean }} [options] - `withSections: false` skips rendering sections.
 * @returns {Promise<Object>} Shopify's response.
 */
function mutate(action, payload, source, runRequest, { withSections = true } = {}) {
  return enqueue(async () => {
    const previousCart = Cart.state;
    try {
      const response = await runRequest(withSections ? sectionIds() : []);
      const sections = response.sections || null;

      if (action === 'add') {
        // FormData add responses are the line item, not the cart
        Cart.state = await requestJson(`${ROOT}cart.js`);
      } else {
        const cart = { ...response };
        delete cart.sections;
        Cart.state = cart;
      }

      syncCartCount(Cart.state);
      document.dispatchEvent(
        new CustomEvent('cart:change', {
          detail: { action, payload, response, cart: Cart.state, previousCart, sections, source },
        })
      );
      return response;
    } catch (error) {
      document.dispatchEvent(
        new CustomEvent('cart:error', {
          detail: {
            action,
            payload,
            error: {
              status: error.status || 0,
              message: error.message,
              description: error.description || error.message,
              fields: error.fields || null,
            },
            source,
          },
        })
      );
      throw error;
    }
  });
}

const Cart = {
  state: readInitialState(),

  /**
   * @param {FormData} formData - A product form's fields.
   * @param {Element | null} source - The form, passed on in the event.
   * @returns {Promise<Object>} The line item that was added.
   */
  add(formData, source) {
    return mutate('add', formData, source, (ids) => {
      const params = sectionParams(ids);
      Object.keys(params).forEach((key) => formData.append(key, params[key]));
      // Without this header Shopify takes a form with one `id` as a plain form post: it adds more
      // than the stock, and a sold-out variant too, and answers 200. With it, it adds what it has
      // and answers 422 with the reason, as the Cart API's page describes.
      return requestJson(`${ROOT}cart/add.js`, {
        method: 'POST',
        headers: { 'X-Requested-With': 'XMLHttpRequest' },
        body: formData,
      });
    });
  },

  /** payload: { line, quantity } or { id, quantity } */
  change(payload, source) {
    return mutate('change', payload, source, (ids) =>
      requestJson(`${ROOT}cart/change.js`, jsonPost({ ...payload, ...sectionParams(ids) }))
    );
  },

  /** payload: { note } / { attributes } */
  update(payload, source, options) {
    return mutate(
      'update',
      payload,
      source,
      (ids) => requestJson(`${ROOT}cart/update.js`, jsonPost({ ...payload, ...sectionParams(ids) })),
      options
    );
  },

  /** Re-fetches state + section HTML without mutating — used after external
      cart changes (e.g. the discount form does its own requests). */
  refresh() {
    return enqueue(async () => {
      const previousCart = Cart.state;
      const ids = sectionIds();
      Cart.state = await requestJson(`${ROOT}cart.js`);
      const sections = ids.length ? await requestJson(`${ROOT}?sections=${ids.join(',')}`) : null;

      syncCartCount(Cart.state);
      document.dispatchEvent(
        new CustomEvent('cart:change', {
          detail: { action: 'refresh', payload: null, response: Cart.state, cart: Cart.state, previousCart, sections, source: null },
        })
      );
      return Cart.state;
    });
  },
};

window.Cart = Cart;

syncCartCount(Cart.state);
if (!Cart.state) {
  requestJson(`${ROOT}cart.js`)
    .then((cart) => {
      Cart.state = cart;
      syncCartCount(cart);
    })
    .catch(() => {});
}

/* ----- add-to-cart forms ----- */

/* Capture phase, so preventDefault runs before any listener bound on the form
   itself. Shopify's shop_events_listener.js binds one to every /cart/add form
   and records an add unless the event is already defaultPrevented; it also
   records the /cart/add.js request, so a bubbling listener here sent every
   pixel two product_added_to_cart events. */
document.addEventListener('submit', (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  if (!(form.getAttribute('action') || '').includes('/cart/add')) return;
  event.preventDefault();

  const button = form.querySelector('button[name="add"], [type="submit"]');
  const spinner = button?.querySelector('.loading__spinner');
  const errorEl = form.querySelector('.form-error');
  if (errorEl) errorEl.textContent = '';
  // A disabled button drops the keyboard focus; remember it was there, to hand it back.
  const hadFocus = Boolean(button) && document.activeElement === button;
  if (button) button.disabled = true;
  spinner?.classList.remove('hidden');

  Cart.add(new FormData(form), form)
    .catch((error) => {
      if (errorEl) errorEl.textContent = error.description;
      // A 422 can still partially add (max available) — re-sync the UI
      Cart.refresh();
    })
    .finally(() => {
      if (button) button.disabled = false;
      spinner?.classList.add('hidden');
      // Unless something took the focus meanwhile (a cart drawer that opened), it goes back to the button.
      if (hadFocus && document.activeElement === document.body) button.focus({ preventScroll: true });
    });
}, true); 

/* ----- line quantity changes (steppers, remove links, typed input) ----- */

const lineDebounce = new Map();

/* `/cart/change` links can target the line by 1-based index (`line=`) or by
   line item key (`id=`) — accept both. Returns null for anything else so the
   click falls back to native navigation. */
function lineTarget(link) {
  const params = new URL(link.href, window.location.origin).searchParams;
  const line = parseInt(params.get('line'), 10);
  if (line) return { line };
  const id = params.get('id');
  if (id) return { id };
  return null;
}

/**
 * Changes one line's quantity; on failure shows Shopify's reason on the line and puts the old quantity back.
 * @param {{ line: number } | { id: string }} target
 * @param {number} quantity
 * @param {Element} source - The control the shopper used.
 */
function changeLine(target, quantity, source) {
  Cart.change({ ...target, quantity }, source).catch((error) => {
    const item = source.closest('.cart-item');
    const errorEl = item?.querySelector('.cart-item__error');
    if (errorEl) errorEl.textContent = error.description;
    const input = item?.querySelector('.cart-quantity input');
    if (input) input.value = input.defaultValue;
  });
}

/* Collapses rapid +/- clicks into one request with the final quantity. */
function queueLineChange(target, quantity, source) {
  const key = target.line || target.id;
  clearTimeout(lineDebounce.get(key));
  lineDebounce.set(
    key,
    setTimeout(() => {
      lineDebounce.delete(key);
      changeLine(target, quantity, source);
    }, 250)
  );
}

document.addEventListener('click', (event) => {
  // The remove row's icon sits beside the link, not inside it — treat a click
  // anywhere in the row as a click on its link.
  const removeRow = event.target.closest('.cart-item__remove');
  const link =
    event.target.closest('a[href*="/cart/change"]') ||
    removeRow?.querySelector('a[href*="/cart/change"]');
  if (!link) return;

  const target = lineTarget(link);
  if (!target) return;
  event.preventDefault();

  const params = new URL(link.href, window.location.origin).searchParams;
  const stepper = link.closest('.cart-quantity');
  if (!stepper) {
    // remove link — href already carries quantity=0
    changeLine(target, parseInt(params.get('quantity'), 10) || 0, link);
    return;
  }

  // Step from the input's current value, not the href, so quick successive
  // clicks accumulate correctly; defaultValue is the server-rendered quantity.
  const input = stepper.querySelector('input');
  const direction = parseInt(params.get('quantity'), 10) >= parseInt(input.defaultValue, 10) ? 1 : -1;
  // The input carries the line's quantity rule: steps of its increment, up to
  // its maximum, and one step below its minimum removes the line.
  const step = parseInt(input.step, 10) || 1;
  const min = parseInt(input.min, 10) || 1;
  const max = parseInt(input.max, 10) || Infinity;
  let quantity = Math.min((parseInt(input.value, 10) || 0) + direction * step, max);
  if (quantity < min) quantity = 0;
  input.value = quantity;
  queueLineChange(target, quantity, link);
});

/* Enter in a quantity field would submit the cart form, whose only button is
   Check out: the shopper would land in checkout. Enter applies the quantity instead. */
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' || !event.target.matches('.cart-quantity input')) return;
  event.preventDefault();
  event.target.dispatchEvent(new Event('change', { bubbles: true }));
});

document.addEventListener('change', (event) => {
  const target = event.target;

  if (target.matches('.cart-quantity input')) {
    const link = target.closest('.cart-quantity')?.querySelector('a[href*="/cart/change"]');
    if (!link) return;
    const lineRef = lineTarget(link);
    if (!lineRef) return;
    const quantity = parseInt(target.value, 10);
    // An empty field, a minus number or letters is a slip, not a wish to remove the line: put the quantity back.
    if (Number.isNaN(quantity) || quantity < 0) {
      target.value = target.defaultValue;
      return;
    }
    target.value = quantity;
    queueLineChange(lineRef, quantity, target);
    return;
  }

  if (target.matches('cart-drawer textarea[name="note"], cart-page textarea[name="note"]')) {
    Cart.update({ note: target.value }, target, { withSections: false }).catch((error) => {
      console.warn('Cart note update failed:', error.message);
    });
  }
});
