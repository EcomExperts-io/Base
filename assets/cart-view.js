/**
 * What the cart page and the cart drawer do alike when the cart changes:
 * swap their content for the freshly rendered one without losing the
 * shopper's place, say what happened, and show why a change was refused.
 *
 * The markup's part of the contract:
 *   - `data-cart-focus="2-plus"` on every control, a name that is the same
 *     before and after a render (a line's number and the control's part).
 *   - `data-cart-focus-fallback` on the element that takes focus when the
 *     control is gone for good: the last line was removed.
 *   - `data-cart-preserve="note"` on a field whose typed value must survive
 *     a render it did not cause.
 *   - `data-cart-preserve-open="note"` on a `<details>` that stays open.
 *   - `data-cart-keep` on an element another script has set up (Shopify's
 *     express checkout buttons): the element itself is carried over.
 */

/**
 * Finds the control that stands where the shopper's control stood.
 * @param {Element} region - The content after the render.
 * @param {string} key - The `data-cart-focus` name the shopper's control had.
 * @returns {HTMLElement | null} That control; with its line gone, the same part of the nearest line before it; with its
 *   discount code gone, the nearest control of the codes; else the fallback.
 */
function findFocusTarget(region, key) {
  const exact = region.querySelector(`[data-cart-focus="${CSS.escape(key)}"]`);
  if (exact) return /** @type {HTMLElement} */ (exact);

  const [, line, part] = key.match(/^(\d+)-(.+)$/) || [];
  for (let index = Number(line) - 1; index >= 1; index -= 1) {
    const earlier = region.querySelector(`[data-cart-focus="${index}-${CSS.escape(part)}"]`);
    if (earlier) return /** @type {HTMLElement} */ (earlier);
  }

  // A discount code that was taken off: another code, then the field, then the way on.
  if (key.startsWith('code-')) {
    for (const selector of ['[data-cart-focus^="code-"]', '[data-cart-focus="code"]', '[data-cart-focus="checkout"]']) {
      const next = region.querySelector(selector);
      if (next) return /** @type {HTMLElement} */ (next);
    }
  }

  return region.querySelector('[data-cart-focus-fallback]');
}

/**
 * Replaces a cart region's content with the freshly rendered one.
 * Focus returns to the control the shopper used, typed values and an open
 * note survive, and an element marked `data-cart-keep` is carried over.
 * @param {Element} current - The region on the page.
 * @param {Element} next - The same region from the section Shopify rendered.
 */
export function swapCartContent(current, next) {
  const active = document.activeElement;
  const hadFocus = current.contains(active);
  const focusKey = hadFocus ? active.closest('[data-cart-focus]')?.getAttribute('data-cart-focus') : null;

  const typed = new Map();
  for (const field of current.querySelectorAll('[data-cart-preserve]')) {
    typed.set(field.getAttribute('data-cart-preserve'), /** @type {HTMLInputElement} */ (field).value);
  }

  const open = new Set();
  for (const details of current.querySelectorAll('details[data-cart-preserve-open][open]')) {
    open.add(details.getAttribute('data-cart-preserve-open'));
  }

  const kept = current.querySelector('[data-cart-keep]');

  for (const name of next.getAttributeNames()) {
    if (name.startsWith('data-cart-')) current.setAttribute(name, next.getAttribute(name));
  }
  current.innerHTML = next.innerHTML;

  for (const field of current.querySelectorAll('[data-cart-preserve]')) {
    const value = typed.get(field.getAttribute('data-cart-preserve'));
    if (value !== undefined) /** @type {HTMLInputElement} */ (field).value = value;
  }

  for (const details of current.querySelectorAll('details[data-cart-preserve-open]')) {
    if (open.has(details.getAttribute('data-cart-preserve-open'))) details.setAttribute('open', '');
  }

  const slot = current.querySelector('[data-cart-keep]');
  if (kept && slot) slot.replaceWith(kept);

  if (!hadFocus) return;

  const target = focusKey ? findFocusTarget(current, focusKey) : current.querySelector('[data-cart-focus-fallback]');
  target?.focus({ preventScroll: true });
}

/**
 * Says a message through a status line. The line is emptied first, so the
 * same sentence twice in a row is still read out the second time.
 * @param {Element | null} status - A `role="status"` element that is never re-rendered.
 * @param {string | undefined} message
 */
export function announce(status, message) {
  if (!status || !message) return;

  status.textContent = '';
  requestAnimationFrame(() => {
    status.textContent = message;
  });
}

/**
 * Shows why Shopify refused a change to a line, on that line, and reads it out.
 *
 * A refusal is not always "nothing happened": asked for more than there is,
 * Shopify sets the line to what it has and still answers with an error. So
 * the cart is drawn again first, and the reason is written on the fresh line.
 * @param {Element} region - The `[data-cart-content]` region; it stays while its content is replaced.
 * @param {Element | null} status - The status line.
 * @param {{ payload?: { line?: number }, error?: { description?: string } }} detail - The `cart:error` event's detail.
 */
export async function showRefusedChange(region, status, detail) {
  const message = detail.error?.description;

  try {
    await window.Cart?.refresh();
  } catch (error) {
    console.error(error);
  }

  const line = region.querySelector(`[data-cart-line="${Number(detail.payload?.line)}"] .cart-item__error`);
  if (line && message) line.textContent = message;
  announce(status, message);
}
