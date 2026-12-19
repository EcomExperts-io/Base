import './component-overlay-dialog.js';

/**
 * <pickup-availability> — where a variant can be collected, on the product page.
 *
 * It asks Shopify for the `pickup-availability` section rendered for one
 * variant, and shows what comes back: a one-line summary and a drawer listing
 * every location. The drawer is a plain <overlay-dialog>; the summary's button
 * opens it with `data-dialog-open`.
 *
 * The element starts with an `available` attribute when the variant can be
 * picked up somewhere, and holds a <template> to show if the request fails.
 *
 * @extends HTMLElement
 */
export class PickupAvailability extends HTMLElement {
  /** @type {AbortController | null} */
  abortController = null;

  /** @type {DocumentFragment | null} */
  errorContent = null;

  connectedCallback() {
    this.errorContent = this.errorContent || this.querySelector('template')?.content || null;
    this.addEventListener('click', this.onClick);

    if (this.hasAttribute('available')) this.load(this.dataset.variantId);
  }

  disconnectedCallback() {
    this.removeEventListener('click', this.onClick);
    this.abortController?.abort();
  }

  /**
   * Called when the selected variant changes.
   * @param {{ id: number, available: boolean } | null} variant
   */
  update(variant) {
    if (variant?.available) {
      this.load(variant.id);
      return;
    }

    this.abortController?.abort();
    this.removeAttribute('available');
    this.replaceChildren();
  }

  /**
   * @param {string | number} variantId
   */
  async load(variantId) {
    if (!variantId) return;

    this.dataset.variantId = String(variantId);
    this.abortController?.abort();
    this.abortController = new AbortController();

    const url = new URL(`${this.dataset.rootUrl.replace(/\/$/, '')}/variants/${variantId}/`, window.location.origin);
    url.searchParams.set('section_id', 'pickup-availability');

    try {
      const response = await fetch(url, { signal: this.abortController.signal });
      if (!response.ok) throw new Error(`Pickup availability: ${response.status}`);

      const section = new DOMParser().parseFromString(await response.text(), 'text/html');
      this.render(section);
    } catch (error) {
      if (error.name === 'AbortError') return;

      console.error(error);
      this.renderError();
    }
  }

  /**
   * @param {Document} section - The rendered `pickup-availability` section.
   */
  render(section) {
    const summary = section.querySelector('[data-pickup-summary]');
    const drawer = section.querySelector('[data-pickup-drawer]');

    if (!summary) {
      this.removeAttribute('available');
      this.replaceChildren();
      return;
    }

    this.setAttribute('available', '');
    this.replaceChildren(...[summary, drawer].filter(Boolean).map((node) => document.adoptNode(node)));
  }

  /** Shows the error content the element was rendered with. */
  renderError() {
    if (!this.errorContent) return;

    this.replaceChildren(this.errorContent.cloneNode(true));
  }

  /**
   * @param {MouseEvent} event
   */
  onClick = (event) => {
    if (/** @type {HTMLElement} */ (event.target).closest('[data-pickup-refresh]')) this.load(this.dataset.variantId);
  };
}

if (!customElements.get('pickup-availability')) {
  customElements.define('pickup-availability', PickupAvailability);
}
