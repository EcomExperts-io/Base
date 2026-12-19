/**
 * <sticky-header> — the header's four small jobs.
 *
 *   - With `data-sticky="on-scroll-up"` it hides the header on the way down
 *     the page and brings it back on the way up, by setting `data-hidden`;
 *     the stylesheet does the sliding. It never hides while a menu panel is
 *     open or the keyboard focus is inside it. "always" and "none" need no
 *     script: the stylesheet reads the attribute.
 *   - It publishes its height as `--header-height` on the root element, for
 *     whatever is placed under the header (the menu panel, the filters).
 *   - With the cart type "Page" the cart cell carries `data-cart-page-link`,
 *     and after an add to cart the shopper is taken to the cart page: with no
 *     drawer and no notice, that is where the add shows.
 *   - In the theme editor it opens the menu panel that holds the promo block
 *     the merchant selected, and closes it again when the block is deselected.
 *
 * @extends HTMLElement
 */
export class StickyHeader extends HTMLElement {
  lastScroll = 0;

  /** @type {ResizeObserver | null} */
  resizeObserver = null;

  connectedCallback() {
    this.resizeObserver = new ResizeObserver(this.publishHeight);
    this.resizeObserver.observe(this);
    this.publishHeight();

    window.addEventListener('scroll', this.onScroll, { passive: true });
    document.addEventListener('cart:change', this.onCartChange);
    this.addEventListener('shopify:block:select', this.onBlockSelect);
    this.addEventListener('shopify:block:deselect', this.onBlockDeselect);
  }

  disconnectedCallback() {
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;

    window.removeEventListener('scroll', this.onScroll);
    document.removeEventListener('cart:change', this.onCartChange);
    this.removeEventListener('shopify:block:select', this.onBlockSelect);
    this.removeEventListener('shopify:block:deselect', this.onBlockDeselect);
  }

  /** @returns {boolean} True while the shopper is using the header: a panel is open or focus is inside. */
  get inUse() {
    return Boolean(this.querySelector('details[open]')) || this.contains(document.activeElement);
  }

  /** Writes the header's height to `--header-height` on the root element. */
  publishHeight = () => {
    document.documentElement.style.setProperty('--header-height', `${this.offsetHeight}px`);
  };

  /**
   * @param {CustomEvent} event - `cart:change` from cart.js.
   */
  onCartChange = (event) => {
    if (event.detail.action !== 'add') return;

    const link = /** @type {HTMLAnchorElement | null} */ (this.querySelector('[data-cart-page-link]'));
    if (link) window.location.assign(link.href);
  };

  onScroll = () => {
    if (this.dataset.sticky !== 'on-scroll-up') return;

    const position = Math.max(window.scrollY, 0);
    const goingDown = position > this.lastScroll;
    const pastHeader = position > this.offsetHeight;
    this.lastScroll = position;

    this.toggleAttribute('data-hidden', goingDown && pastHeader && !this.inUse);
  };

  /**
   * @param {Event} event
   */
  onBlockSelect = (event) => {
    const panel = /** @type {HTMLElement} */ (event.target).closest('details');
    if (!panel || !this.contains(panel)) return;

    this.removeAttribute('data-hidden');
    panel.open = true;
  };

  /**
   * @param {Event} event
   */
  onBlockDeselect = (event) => {
    const panel = /** @type {HTMLElement} */ (event.target).closest('details');
    if (panel && this.contains(panel)) panel.open = false;
  };
}

if (!customElements.get('sticky-header')) {
  customElements.define('sticky-header', StickyHeader);
}

/**
 * <header-wordmark> — the shop's name, kept on one line.
 *
 * When the name would wrap in the room its cell gives it (a narrow phone, a
 * long name), it is set smaller until it fits (`data-fit="line"`). The
 * stylesheet never lets it go under `--header-wordmark-floor`; a name that
 * still does not fit there wraps at the floor (`data-fit="floor"`) rather
 * than become too small to read. A name that fits is left at the
 * stylesheet's size. With scripts off the name wraps.
 *
 * @extends HTMLElement
 */
export class HeaderWordmark extends HTMLElement {
  /** @type {ResizeObserver | null} */
  resizeObserver = null;

  lastWidth = 0;

  connectedCallback() {
    const cell = this.parentElement;
    if (!cell) return;

    this.resizeObserver = new ResizeObserver(this.onResize);
    this.resizeObserver.observe(cell);
    document.fonts.ready.then(this.fit);
  }

  disconnectedCallback() {
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
  }

  /** Refits only when the room changes width: the fit itself changes the cell's height. */
  onResize = () => {
    const width = this.parentElement?.clientWidth ?? 0;
    if (width === this.lastWidth) return;

    this.lastWidth = width;
    this.fit();
  };

  fit = () => {
    const cell = this.parentElement;
    if (!cell) return;

    this.style.removeProperty('--header-wordmark-fit');
    this.setAttribute('data-fit', 'measure');

    const cellStyle = getComputedStyle(cell);
    const room = cell.clientWidth - parseFloat(cellStyle.paddingInlineStart) - parseFloat(cellStyle.paddingInlineEnd);
    const needed = this.scrollWidth;

    if (needed <= room) {
      this.removeAttribute('data-fit');
      return;
    }

    const size = parseFloat(getComputedStyle(this).fontSize);
    const fitted = Math.floor(((size * room) / needed) * 10) / 10;
    this.style.setProperty('--header-wordmark-fit', `${fitted}px`);
    this.setAttribute('data-fit', 'line');

    if (this.scrollWidth > room) this.setAttribute('data-fit', 'floor');
  };
}

if (!customElements.get('header-wordmark')) {
  customElements.define('header-wordmark', HeaderWordmark);
}
