/**
 * <product-card> — a product in a list.
 *
 * The card's bar adds the product to the cart. The cart engine handles the
 * submit; this element only says the bar is busy, from the submit until the
 * engine reports the outcome (`cart:change` or `cart:error`), so the bar
 * keeps its colours while it waits.
 *
 * @extends HTMLElement
 */
export class ProductCard extends HTMLElement {
  connectedCallback() {
    this.addEventListener('submit', this.onSubmit);
    document.addEventListener('cart:change', this.onCartSettled);
    document.addEventListener('cart:error', this.onCartSettled);
  }

  disconnectedCallback() {
    this.removeEventListener('submit', this.onSubmit);
    document.removeEventListener('cart:change', this.onCartSettled);
    document.removeEventListener('cart:error', this.onCartSettled);
  }

  /** @returns {HTMLButtonElement | null} The bar, when it is a button that adds to the cart: a card's, or a compact row's. */
  get bar() {
    return this.querySelector('button[name="add"]');
  }

  /**
   * @param {SubmitEvent} event
   */
  onSubmit = (event) => {
    const form = /** @type {HTMLFormElement} */ (event.target);
    if (!(form.getAttribute('action') || '').includes('/cart/add')) return;

    this.bar?.setAttribute('aria-busy', 'true');
  };

  /** The cart engine answered, with a change or an error: the bar is no longer busy. */
  onCartSettled = () => {
    this.bar?.removeAttribute('aria-busy');
  };
}

if (!customElements.get('product-card')) {
  customElements.define('product-card', ProductCard);
}
