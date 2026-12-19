/**
 * <gift-card-actions> — the two buttons of the gift card page that need a
 * script: "Copy code" and "Print". Both are hidden in the markup and shown
 * once this element is connected, because without script they could do
 * neither.
 *
 * Markup
 *   [data-gift-card-code]     the element whose text is the code
 *   [data-gift-card-copy]     the copy button; `data-copied-label` is what it says once it has copied
 *   [data-gift-card-print]    the print button
 *   [data-gift-card-status]   a `role="status"` line, in the page from the start, that reads the result out
 */
if (!customElements.get('gift-card-actions')) {
  class GiftCardActions extends HTMLElement {
    /** @type {number | null} */
    statusTimer = null;

    connectedCallback() {
      this.addEventListener('click', this.onClick);

      for (const button of this.querySelectorAll('[data-gift-card-copy], [data-gift-card-print]')) {
        button.hidden = false;
      }
    }

    disconnectedCallback() {
      this.removeEventListener('click', this.onClick);
      if (this.statusTimer) window.clearTimeout(this.statusTimer);
    }

    /** @returns {HTMLElement | null} */
    get code() {
      return this.querySelector('[data-gift-card-code]');
    }

    /**
     * @param {MouseEvent} event
     */
    onClick = (event) => {
      const button = /** @type {HTMLElement} */ (event.target).closest('button');
      if (!button) return;

      if (button.matches('[data-gift-card-print]')) {
        window.print();
        return;
      }

      if (button.matches('[data-gift-card-copy]')) this.copy(/** @type {HTMLButtonElement} */ (button));
    };

    /**
     * Copies the code. Where the clipboard is refused (an insecure page, a
     * denied permission) the code is selected instead, so one more key
     * press copies it.
     *
     * @param {HTMLButtonElement} button
     */
    async copy(button) {
      if (!this.code) return;

      try {
        await navigator.clipboard.writeText(this.code.textContent.trim());
        this.confirm(button);
      } catch (error) {
        window.getSelection()?.selectAllChildren(this.code);
      }
    }

    /**
     * Says the code was copied: on the button for a moment, and in the status line for a screen reader.
     *
     * @param {HTMLButtonElement} button
     */
    confirm(button) {
      const status = this.querySelector('[data-gift-card-status]');
      const copied = button.dataset.copiedLabel;
      if (!copied) return;

      button.dataset.label ??= button.textContent.trim();
      button.textContent = copied;
      if (status) status.textContent = copied;

      if (this.statusTimer) window.clearTimeout(this.statusTimer);
      this.statusTimer = window.setTimeout(() => {
        button.textContent = button.dataset.label;
        if (status) status.textContent = '';
      }, 4000);
    }
  }

  customElements.define('gift-card-actions', GiftCardActions);
}
