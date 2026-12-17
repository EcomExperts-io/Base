import { formatMoney } from './money-format.js';

/**
 * <cart-notification> — tells the shopper what was just added to the cart.
 *
 * The panel is a native popover, so opening, Escape and click-away are the
 * browser's. This element listens for the cart engine's `cart:change` event,
 * builds the product summary from the line item in it, and shows the panel
 * under the header.
 *
 * `/cart/add.js` posted as FormData returns the added line at the top level of
 * the response; that line is `event.detail.response`. Its price is in cents,
 * so it is printed with the shop's money format from `data-money-format`.
 *
 * @extends HTMLElement
 */
export class CartNotification extends HTMLElement {
  connectedCallback() {
    document.addEventListener('cart:change', this.onCartChange);
  }

  disconnectedCallback() {
    document.removeEventListener('cart:change', this.onCartChange);
  }

  /** @returns {HTMLElement | null} The popover that holds the notification. */
  get panel() {
    return this.querySelector('[popover]');
  }

  /**
   * @param {CustomEvent} event
   */
  onCartChange = (event) => {
    const { action, response, cart } = event.detail;
    if (action !== 'add' || !response) return;

    this.renderProduct(response);

    const count = this.querySelector('[data-cart-notification-count]');
    if (count && cart) count.textContent = cart.item_count;

    this.show();
  };

  /**
   * @param {Object} item - The line item that was added.
   */
  renderProduct(item) {
    const template = this.querySelector('[data-cart-notification-template]');
    const target = this.querySelector('[data-cart-notification-product]');
    if (!template || !target) return;

    const product = template.content.cloneNode(true);

    const picture = product.querySelector('[data-image]');
    if (item.image) {
      const image = new Image();
      image.src = item.image;
      image.alt = '';
      image.className = 'picture__image';
      picture.querySelector('.picture__frame').append(image);
    } else {
      picture.remove();
    }

    product.querySelector('[data-title]').textContent = item.product_title || '';
    product.querySelector('[data-price]').textContent = formatMoney(item.final_price, this.dataset.moneyFormat);

    const options = product.querySelector('[data-options]');
    if (!item.product_has_only_default_variant) {
      for (const option of item.options_with_values || []) {
        const row = document.createElement('div');
        const name = document.createElement('dt');
        const value = document.createElement('dd');

        row.className = 'cart-notification__option';
        name.textContent = `${option.name}: `;
        value.textContent = option.value;
        row.append(name, value);
        options.append(row);
      }
    }

    target.replaceChildren(product);
  }

  /** Opens the panel under the header and tells assistive technology what was added. */
  show() {
    const panel = this.panel;
    if (!panel) return;

    // The popover sits in the top layer, so "under the header" has to be measured.
    const header = document.querySelector('#main-header');
    const top = Math.max(header?.getBoundingClientRect().bottom || 0, 0);
    panel.style.setProperty('--cart-notification-top', `${Math.round(top)}px`);

    if (!panel.matches(':popover-open')) panel.showPopover();

    const status = this.querySelector('[data-cart-notification-status]');
    if (status) status.textContent = this.dataset.addedText || '';
  }

  /** Closes the panel if it is open. */
  hide() {
    if (this.panel?.matches(':popover-open')) this.panel.hidePopover();
  }
}

if (!customElements.get('cart-notification')) {
  customElements.define('cart-notification', CartNotification);
}
