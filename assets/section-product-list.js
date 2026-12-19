/**
 * The product list's pills. Each pill is a link to its collection; here a
 * click shows that collection's cards in place instead, marks the pill as
 * the current one and tells a screen reader what is now listed. A click
 * meant for a new tab or window is left alone.
 */
if (!customElements.get('product-list')) {
  class ProductList extends HTMLElement {
    abortController = undefined;

    connectedCallback() {
      this.abortController = new AbortController();
      this.addEventListener('click', this.onClick.bind(this), { signal: this.abortController.signal });
    }

    disconnectedCallback() {
      this.abortController?.abort();
    }

    get pills() {
      return this.querySelectorAll('[data-list]');
    }

    get panels() {
      return this.querySelectorAll('[data-panel]');
    }

    get status() {
      return this.querySelector('[data-status]');
    }

    /** @param {MouseEvent} event */
    onClick(event) {
      const pill = event.target.closest('[data-list]');
      if (!pill) return;
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const panel = document.getElementById(pill.dataset.list);
      if (!panel) return;

      event.preventDefault();
      this.show(pill, panel);
    }

    /**
     * @param {HTMLElement} pill
     * @param {HTMLElement} panel
     */
    show(pill, panel) {
      for (const other of this.pills) {
        other.removeAttribute('aria-current');
      }
      pill.setAttribute('aria-current', 'true');

      for (const other of this.panels) {
        other.hidden = other !== panel;
      }

      if (this.status) this.status.textContent = pill.dataset.announce;
    }
  }

  customElements.define('product-list', ProductList);
}
