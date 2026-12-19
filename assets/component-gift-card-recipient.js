/**
 * <gift-card-recipient> — the "send as a gift" fields of a gift card's buy form.
 *
 * The fields are a disabled <fieldset>, so the form sends none of them until
 * the checkbox is ticked. This element turns the fieldset on and off with the
 * checkbox, limits the send date to today and the 90 days after it (Shopify's
 * limit), and writes the buyer's time zone offset so the date means their day.
 * After the gift card is added to the cart, the fields are cleared. When
 * Shopify rejects a field, that field is marked invalid and focused; the
 * reason is shown by the form's own error line (cart.js).
 *
 * Markup: snippets/component-gift-card-recipient.liquid.
 */
const MAX_DAYS_AHEAD = 90;

if (!customElements.get('gift-card-recipient')) {
  class GiftCardRecipient extends HTMLElement {
    connectedCallback() {
      this.toggle?.addEventListener('change', this.onToggle);
      document.addEventListener('cart:change', this.onCartChange);
      document.addEventListener('cart:error', this.onCartError);
      this.addEventListener('input', this.onInput);

      if (this.offset) this.offset.value = String(new Date().getTimezoneOffset());
      this.limitDate();
      this.onToggle();
    }

    disconnectedCallback() {
      this.toggle?.removeEventListener('change', this.onToggle);
      document.removeEventListener('cart:change', this.onCartChange);
      document.removeEventListener('cart:error', this.onCartError);
      this.removeEventListener('input', this.onInput);
    }

    /** @returns {HTMLInputElement | null} */
    get toggle() {
      return this.querySelector('[data-recipient-toggle]');
    }

    /** @returns {HTMLFieldSetElement | null} */
    get fields() {
      return this.querySelector('[data-recipient-fields]');
    }

    /** @returns {HTMLInputElement | null} */
    get offset() {
      return this.querySelector('[data-recipient-offset]');
    }

    /** Shows the fields and lets the form send them, or the reverse. */
    onToggle = () => {
      if (!this.toggle || !this.fields) return;

      this.fields.disabled = !this.toggle.checked;
      this.fields.hidden = !this.toggle.checked;
    };

    /**
     * Starts again once this gift card is in the cart, so the next one is not sent to the same person by accident.
     * @param {CustomEvent} event
     */
    onCartChange = (event) => {
      if (event.detail.action !== 'add') return;
      if (!this.isOwnForm(event.detail.source)) return;
      if (!this.toggle || !this.fields) return;

      for (const field of this.fields.querySelectorAll('input:not([type="hidden"]), textarea')) {
        field.value = '';
      }

      this.toggle.checked = false;
      this.onToggle();
    };

    /**
     * Marks the fields Shopify rejected and moves focus to the first one.
     * @param {CustomEvent} event
     */
    onCartError = (event) => {
      const rejected = event.detail.error?.fields;
      if (!rejected || !this.isOwnForm(event.detail.source)) return;

      const invalid = [...this.querySelectorAll('[data-recipient-field]')].filter(
        (field) => rejected[field.dataset.recipientField]
      );

      for (const field of invalid) {
        field.setAttribute('aria-invalid', 'true');
      }

      invalid[0]?.focus();
    };

    /**
     * A field stops being marked invalid as soon as it is edited.
     * @param {Event} event
     */
    onInput = (event) => {
      event.target.removeAttribute?.('aria-invalid');
    };

    /**
     * @param {Element | null} source - What the cart request came from.
     * @returns {boolean} True when it is the form these fields are in.
     */
    isOwnForm(source) {
      const form = this.closest('form');

      return Boolean(form && source && (form === source || form.contains(source)));
    }

    /** The earliest and latest day the date field accepts, in the buyer's own time zone. */
    limitDate() {
      const dateField = this.querySelector('[data-recipient-date]');
      if (!dateField) return;

      const today = new Date();
      const last = new Date();
      last.setDate(today.getDate() + MAX_DAYS_AHEAD);

      dateField.min = this.toDateValue(today);
      dateField.max = this.toDateValue(last);
    }

    /**
     * @param {Date} date
     * @returns {string} The date as yyyy-mm-dd, in local time.
     */
    toDateValue(date) {
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');

      return `${date.getFullYear()}-${month}-${day}`;
    }
  }

  customElements.define('gift-card-recipient', GiftCardRecipient);
}
