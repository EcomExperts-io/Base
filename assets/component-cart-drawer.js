import { OverlayDialog } from './component-overlay-dialog.js';
import { swapCartContent, announce, showRefusedChange } from './cart-view.js';

/**
 * <cart-drawer> — the cart, in a drawer.
 *
 * It opens when something is added to the cart, and whenever the header's
 * cart cell (`data-dialog-open="#cart-drawer"`) is used. Every cart mutation
 * arrives as a `cart:change` event from cart.js carrying this section's fresh
 * HTML, and the drawer swaps `[data-cart-content]` for it: focus stays on the
 * control the shopper used, the list keeps its scroll position, and the
 * change is read out from a status line outside the swapped content. When
 * Shopify refuses a change, the cart is drawn as it now is and the reason is
 * shown on the line and read out.
 *
 * @extends OverlayDialog
 */
export class CartDrawer extends OverlayDialog {
  /** @type {HTMLElement | null} The "Add to cart" button the last add came from. */
  addedFrom = null;

  connectedCallback() {
    super.connectedCallback();
    document.addEventListener('cart:change', this.onCartChange);
    document.addEventListener('cart:error', this.onCartError);
    this.querySelector('dialog')?.addEventListener('close', this.onDialogClose);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener('cart:change', this.onCartChange);
    document.removeEventListener('cart:error', this.onCartError);
    this.querySelector('dialog')?.removeEventListener('close', this.onDialogClose);
  }

  /** @returns {string | undefined} The id of the section the drawer is rendered in. */
  get sectionId() {
    return this.closest('.shopify-section')?.id.replace('shopify-section-', '');
  }

  /** @returns {HTMLElement | null} The part of the drawer that is replaced on every cart change. */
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
    if (html) this.render(html, event.detail.action);
    if (event.detail.action !== 'add') return;

    // cart.js disables the button while it waits, so focus has left it and the dialog cannot know where to
    // send it back. A button inside another dialog (quick add) is left to that dialog.
    const form = event.detail.source;
    const button = form instanceof HTMLElement ? form.querySelector('[type="submit"]') : null;
    this.addedFrom = button && !button.closest('dialog') ? /** @type {HTMLElement} */ (button) : null;
    // Open once every other listener has heard the change: quick add closes itself on it and hands focus back to
    // the card's bar, which is then what this drawer returns focus to.
    queueMicrotask(() => this.show());
  };

  /** After an add, closing the drawer puts focus back on the button that added. */
  onDialogClose = () => {
    const button = this.addedFrom;
    this.addedFrom = null;
    if (button?.isConnected) button.focus({ preventScroll: true });
  };

  /**
   * @param {CustomEvent} event - `cart:error`, carrying Shopify's reason.
   */
  onCartError = (event) => {
    if (event.detail.action !== 'change' || !this.content) return;

    showRefusedChange(this.content, this.status, event.detail);
  };

  /**
   * @param {string} html - This section, freshly rendered.
   * @param {string} action - The cart action that caused it.
   */
  render(html, action) {
    const next = new DOMParser().parseFromString(html, 'text/html').querySelector('cart-drawer [data-cart-content]');
    const current = this.content;
    if (!next || !current) return;

    const scrollTop = current.querySelector('.cart-items')?.scrollTop || 0;
    swapCartContent(current, next);

    // A new line is first in the list; any other change leaves the shopper where they were.
    const items = current.querySelector('.cart-items');
    if (items) items.scrollTop = action === 'add' ? 0 : scrollTop;

    announce(this.status, current.dataset.cartAnnouncement);
  }
}

if (!customElements.get('cart-drawer')) {
  customElements.define('cart-drawer', CartDrawer);
}
