import { swapCartContent, announce, showRefusedChange } from './cart-view.js';

/**
 * <cart-page> — the cart, on its own page.
 *
 * Every cart mutation arrives as a `cart:change` event from cart.js carrying
 * this section's fresh HTML. The element swaps `[data-cart-content]` for it:
 * the lines, the summary, and the whole band when the cart becomes empty.
 * Focus stays on the control the shopper used and the change is read out
 * from a status line outside the swapped content. When Shopify refuses a
 * change, the cart is drawn as it now is and the reason is shown on the line
 * and read out.
 *
 * @extends HTMLElement
 */
export class CartPage extends HTMLElement {
  connectedCallback() {
    document.addEventListener('cart:change', this.onCartChange);
    document.addEventListener('cart:error', this.onCartError);
  }

  disconnectedCallback() {
    document.removeEventListener('cart:change', this.onCartChange);
    document.removeEventListener('cart:error', this.onCartError);
  }

  /** @returns {string | undefined} The id of the section the cart page is rendered in. */
  get sectionId() {
    return this.closest('.shopify-section')?.id.replace('shopify-section-', '');
  }

  /** @returns {HTMLElement | null} The part of the page that is replaced on every cart change. */
  get content() {
    return this.querySelector('[data-cart-content]');
  }

  /** @returns {HTMLElement | null} The status line; it is never replaced. */
  get status() {
    return this.querySelector('[data-cart-status]');
  }

  /**
   * @param {CustomEvent} event - `cart:change`, carrying each cart section's fresh HTML.
   */
  onCartChange = (event) => {
    const html = event.detail.sections?.[this.sectionId];
    const current = this.content;
    if (!html || !current) return;

    const next = new DOMParser().parseFromString(html, 'text/html').querySelector('cart-page [data-cart-content]');
    if (!next) return;

    swapCartContent(current, next);
    announce(this.status, current.dataset.cartAnnouncement);
  };

  /**
   * @param {CustomEvent} event - `cart:error`, carrying Shopify's reason.
   */
  onCartError = (event) => {
    if (event.detail.action !== 'change' || !this.content) return;

    showRefusedChange(this.content, this.status, event.detail);
  };
}

if (!customElements.get('cart-page')) {
  customElements.define('cart-page', CartPage);
}
