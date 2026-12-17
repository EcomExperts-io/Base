/**
 * <collapsible-row> — theme editor behaviour for a row that opens.
 *
 * The row is a native <details> and needs no script on the storefront, so
 * this file is loaded in the theme editor only. There it opens the row
 * while its block is selected, so the merchant sees the text they are
 * editing, and puts it back as it was when the block is deselected.
 *
 * @extends HTMLElement
 */
export class CollapsibleRow extends HTMLElement {
  /** @type {boolean | null} Whether the row was open before the editor opened it. */
  wasOpen = null;

  connectedCallback() {
    this.addEventListener('shopify:block:select', this.onSelect);
    this.addEventListener('shopify:block:deselect', this.onDeselect);
  }

  disconnectedCallback() {
    this.removeEventListener('shopify:block:select', this.onSelect);
    this.removeEventListener('shopify:block:deselect', this.onDeselect);
  }

  /** @returns {HTMLDetailsElement | null} */
  get details() {
    return this.querySelector('details');
  }

  onSelect = () => {
    const details = this.details;
    if (!details) return;

    this.wasOpen = details.open;
    details.open = true;
  };

  onDeselect = () => {
    const details = this.details;
    if (!details || this.wasOpen === null) return;

    details.open = this.wasOpen;
    this.wasOpen = null;
  };
}

if (!customElements.get('collapsible-row')) {
  customElements.define('collapsible-row', CollapsibleRow);
}
