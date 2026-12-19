import { announce } from './cart-view.js';

/**
 * <cart-discount> — the discount code field and the codes the cart carries,
 * in the cart's summary (snippets/component-cart-discount.liquid).
 *
 * Every change goes through `Cart.update({ discount })`, so the cart page and
 * the drawer draw themselves again as after any other change, and focus
 * stays on the control that was used (`data-cart-focus`). Shopify answers a
 * code it cannot apply with `applicable: false` and keeps it on the cart:
 * the element takes it off again, writes the reason under the field and
 * reads it out from the cart's status line, which is never re-rendered.
 *
 * @extends HTMLElement
 */
export class CartDiscount extends HTMLElement {
  connectedCallback() {
    this.addEventListener('submit', this.onSubmit);
    this.addEventListener('click', this.onClick);
  }

  disconnectedCallback() {
    this.removeEventListener('submit', this.onSubmit);
    this.removeEventListener('click', this.onClick);
  }

  /** @returns {string[]} The codes the cart carries, as Liquid wrote them. */
  get codes() {
    try {
      return JSON.parse(this.dataset.codes || '[]');
    } catch {
      return [];
    }
  }

  /** @returns {HTMLInputElement | null} */
  get input() {
    return this.querySelector('input[name="discount"]');
  }

  /**
   * @param {SubmitEvent} event
   */
  onSubmit = async (event) => {
    event.preventDefault();
    const input = this.input;
    if (!input) return;

    const code = input.value.trim();
    if (!code) {
      showError(this, this.messages.empty);
      input.focus();
      return;
    }

    const codes = this.codes;
    if (codes.some((existing) => existing.toUpperCase() === code.toUpperCase())) {
      input.value = '';
      return;
    }

    const scope = this.scope;
    const messages = this.messages;
    try {
      const cart = await window.Cart.update({ discount: [...codes, code].join(',') }, event.submitter || input);
      const applied = (cart.discount_codes || []).find((entry) => entry.code.toUpperCase() === code.toUpperCase());
      if (applied?.applicable) return;

      await window.Cart.update({ discount: codes.join(',') }, null, { withSections: false });
      reportInScope(scope, messages.invalid.replace('[code]', code));
    } catch (error) {
      console.error(error);
      reportInScope(scope, messages.failed);
    }
  };

  /**
   * @param {MouseEvent} event
   */
  onClick = async (event) => {
    const button = /** @type {HTMLElement | null} */ (event.target).closest('button[data-code]');
    if (!button) return;

    const remaining = this.codes.filter((existing) => existing.toUpperCase() !== button.dataset.code.toUpperCase());
    const scope = this.scope;
    const messages = this.messages;
    try {
      await window.Cart.update({ discount: remaining.join(',') }, button);
    } catch (error) {
      console.error(error);
      reportInScope(scope, messages.failed);
    }
  };

  /** @returns {Element | null} The cart page or drawer this element sits in; it stays while its content is drawn again. */
  get scope() {
    return this.closest('cart-page, cart-drawer');
  }

  /** @returns {{ empty: string, invalid: string, failed: string }} The translated messages, from the error line's data attributes. */
  get messages() {
    const line = this.querySelector('[data-cart-discount-error]');
    return {
      empty: line?.dataset.empty || '',
      invalid: line?.dataset.invalid || '',
      failed: line?.dataset.failed || '',
    };
  }
}

/**
 * Writes a message under the field and marks the field.
 * @param {Element} element - A `<cart-discount>`.
 * @param {string} message
 */
function showError(element, message) {
  const line = element.querySelector('[data-cart-discount-error]');
  const input = element.querySelector('input[name="discount"]');
  if (!line || !message) return;

  line.textContent = message;
  line.hidden = false;
  input?.setAttribute('aria-invalid', 'true');
}

/**
 * Shows a message on the `<cart-discount>` that stands in the scope now (the
 * one the shopper used may have been drawn again), reads it out and puts
 * focus in the field.
 * @param {Element | null} scope - The cart page or drawer.
 * @param {string} message
 */
function reportInScope(scope, message) {
  const element = scope?.querySelector('cart-discount');
  if (!element) return;

  showError(element, message);
  announce(scope.querySelector('[data-cart-status]'), message);
  element.querySelector('input[name="discount"]')?.focus();
}

if (!customElements.get('cart-discount')) {
  customElements.define('cart-discount', CartDiscount);
}
