/**
 * Draws the gift card's QR code. The drawing is done by Shopify's own QRCode
 * library, which templates/gift_card.liquid loads before this module.
 *
 * Attributes
 *   data-identifier   what the code holds: gift_card.qr_identifier
 *   data-size         width and height of the code in CSS pixels
 */
if (!customElements.get('gift-card-qr')) {
  class GiftCardQr extends HTMLElement {
    connectedCallback() {
      if (!window.QRCode) return;
      if (!this.dataset.identifier) return;

      const size = parseInt(this.dataset.size) || 120;

      this.replaceChildren();
      new window.QRCode(this, { text: this.dataset.identifier, width: size, height: size });

      // The library copies the code's text into a tooltip; the code is already printed on the page.
      this.removeAttribute('title');
    }

    disconnectedCallback() {
      this.replaceChildren();
    }
  }

  customElements.define('gift-card-qr', GiftCardQr);
}
