import { OverlayDialog } from './component-overlay-dialog.js';

/**
 * <quick-add-dialog> — the buy box of any product, in a dialog, without leaving the page.
 *
 * One instance serves every product card on the page. A card's button carries
 * `data-dialog-open="#QuickAddDialog"`, `data-product-url` and, optionally,
 * `data-dialog-label`. Opening fetches that product's page, takes its
 * <product-info> and shows it; the dialog opens once the product is ready, so
 * the shopper never sees an empty box.
 *
 * What the fetched product needs before it can live on another page:
 *   - its section id made unique, or its ids would clash with a product section
 *     already on the page. section-product.js recognises the `-modal` marker and
 *     maps the id back when it re-renders a variant.
 *   - `data-update-url="false"`, so choosing a variant leaves the address bar alone
 *   - the parts that make no sense in a dialog removed: anything marked
 *     `.quick-add-hidden`, the media viewer, recommendations
 *   - its module scripts imported, because a script that arrives as HTML never runs
 *
 * @extends OverlayDialog
 */
export class QuickAddDialog extends OverlayDialog {
  /** @type {boolean} True for the one copy of the dialog the page uses. */
  inUse = false;

  connectedCallback() {
    // Several sections may render the dialog; the one that was there first is the one in use. A copy that
    // arrives later (a list fetched after the page loaded) leaves, wherever in the page it lands.
    const others = Array.from(document.querySelectorAll('quick-add-dialog')).filter((dialog) => dialog !== this);
    if (others.some((dialog) => dialog.inUse)) {
      this.remove();
      return;
    }

    this.inUse = true;

    super.connectedCallback();
    this.addEventListener('dialog:close', this.onClosed);
    document.addEventListener('cart:change', this.onCartChange);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.inUse = false;
    this.removeEventListener('dialog:close', this.onClosed);
    document.removeEventListener('cart:change', this.onCartChange);
  }

  /** @returns {HTMLElement | null} Where the fetched product is placed. */
  get content() {
    return this.querySelector('[data-quick-add-content]');
  }

  /** @returns {HTMLElement | null} The live region that says a product is loading. */
  get status() {
    return this.querySelector('[data-quick-add-status]');
  }

  /**
   * @param {HTMLElement} opener - The card button; must carry `data-product-url`.
   */
  async show(opener) {
    const productUrl = opener?.dataset.productUrl;
    if (!productUrl || this.isOpen) return;

    // A second card clicked while the first is still loading wins.
    this.abort();
    const signal = this.signal;

    this.setBusy(opener, true);
    this.announce(this.dataset.loadingText);

    try {
      const response = await fetch(productUrl, { signal });
      if (!response.ok) throw new Error(`Quick add: ${response.status} for ${productUrl}`);

      const page = new DOMParser().parseFromString(await response.text(), 'text/html');
      const product = page.querySelector('product-info');
      if (!product) throw new Error(`Quick add: no <product-info> at ${productUrl}`);

      const scripts = this.prepare(product);
      this.content.replaceChildren(document.adoptNode(product));
      await this.loadScripts(scripts);

      if (opener.dataset.dialogLabel) this.dialog.setAttribute('aria-label', opener.dataset.dialogLabel);
      this.announce('');
      super.show(opener);

      window.Shopify?.PaymentButton?.init();
    } catch (error) {
      if (error.name === 'AbortError') return;

      // The product page always works; a dialog that cannot load must not be a dead end.
      console.error(error);
      window.location.assign(productUrl);
    } finally {
      this.setBusy(opener, false);
    }
  }

  /**
   * Makes a fetched <product-info> safe to place on this page.
   * @param {HTMLElement} product
   * @returns {HTMLScriptElement[]} The external scripts it came with, removed from it.
   */
  prepare(product) {
    // A parsed page has scripts off, so its <noscript> variant list is a live `id` field after the
    // hidden one: the form would send the first variant last, and Shopify adds the last.
    const unwanted = '.quick-add-hidden, product-media-modal, product-recommendations, noscript';
    for (const element of product.querySelectorAll(unwanted)) {
      element.remove();
    }

    const scripts = [...product.querySelectorAll('script[src]')];
    for (const script of scripts) script.remove();

    const sectionId = product.dataset.section;
    const dialogSectionId = `${sectionId}-modal-${Date.now()}`;
    product.innerHTML = product.innerHTML.replaceAll(sectionId, dialogSectionId);
    product.dataset.section = dialogSectionId;
    product.dataset.updateUrl = 'false';

    return scripts;
  }

  /**
   * @param {HTMLScriptElement[]} scripts
   */
  async loadScripts(scripts) {
    const skipped = /component-(pickup-availability|product-media-modal|quick-add)|product-recommendations/;
    const loading = [];

    for (const script of scripts) {
      const src = script.getAttribute('src');
      if (skipped.test(src)) continue;

      if (script.type === 'module') {
        // A module is evaluated once per URL, however many products are opened.
        loading.push(import(src));
        continue;
      }

      if (document.querySelector(`script[src="${CSS.escape(src)}"]`)) continue;

      const classic = document.createElement('script');
      classic.src = src;
      classic.defer = true;
      document.head.append(classic);
    }

    await Promise.allSettled(loading);
  }

  /**
   * @param {HTMLElement} button
   * @param {boolean} busy
   */
  setBusy(button, busy) {
    button.setAttribute('aria-disabled', String(busy));
    button.setAttribute('aria-busy', String(busy));
  }

  /**
   * @param {string} [message]
   */
  announce(message = '') {
    if (this.status) this.status.textContent = message;
  }

  /** Empties the dialog, so a closed dialog holds no product and no duplicate ids. */
  onClosed = () => {
    this.content.replaceChildren();
  };

  /**
   * @param {CustomEvent} event
   */
  onCartChange = (event) => {
    if (event.detail?.action === 'add') this.close();
  };
}

if (!customElements.get('quick-add-dialog')) {
  customElements.define('quick-add-dialog', QuickAddDialog);
}
