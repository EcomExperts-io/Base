/**
 * <share-button> — share the current page.
 *
 * With a native share sheet (phones, mostly) the button opens it. Without
 * one it copies the link to the clipboard and announces that it did. The
 * button stays hidden until this element is connected, because without
 * script it could do neither.
 *
 * On the page the link points at, the address bar is the better link: it
 * carries the variant the shopper has selected.
 *
 * @extends HTMLElement
 */
export class ShareButton extends HTMLElement {
  /** @type {number | null} */
  statusTimer = null;

  connectedCallback() {
    this.addEventListener('click', this.onClick);
    if (this.trigger) this.trigger.hidden = false;
  }

  disconnectedCallback() {
    this.removeEventListener('click', this.onClick);
    if (this.statusTimer) window.clearTimeout(this.statusTimer);
  }

  /** @returns {HTMLButtonElement | null} */
  get trigger() {
    return this.querySelector('[data-share-trigger]');
  }

  /** @returns {string} The address to share: the given one, or the address bar's when it is this page. */
  get url() {
    if (!this.dataset.url) return window.location.href;

    const given = new URL(this.dataset.url, window.location.origin);
    return given.pathname === window.location.pathname ? window.location.href : given.href;
  }

  /**
   * @param {MouseEvent} event
   */
  onClick = async (event) => {
    if (!(/** @type {HTMLElement} */ (event.target).closest('[data-share-trigger]'))) return;

    if (navigator.share) {
      try {
        await navigator.share({ url: this.url, title: document.title });
      } catch (error) {
        // Closing the share sheet is not a failure.
        if (error.name !== 'AbortError') console.error(error);
      }
      return;
    }

    try {
      await navigator.clipboard.writeText(this.url);
      this.announce(this.dataset.copiedText);
    } catch (error) {
      console.error(error);
    }
  };

  /**
   * @param {string} [message]
   */
  announce(message = '') {
    const status = this.querySelector('[data-share-status]');
    if (!status) return;

    status.textContent = message;
    if (this.statusTimer) window.clearTimeout(this.statusTimer);
    this.statusTimer = window.setTimeout(() => {
      status.textContent = '';
    }, 4000);
  }
}

if (!customElements.get('share-button')) {
  customElements.define('share-button', ShareButton);
}
