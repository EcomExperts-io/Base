/**
 * <flip-card>: turns a card over on a press of its button
 * (blocks/_flip-card.liquid). Hover turns it over with CSS alone where the
 * device has hover; the button is how touch, the keyboard and a screen
 * reader do it, and it says whether the back is showing (aria-pressed); the back's text is always in the page, so nothing is hidden from a screen reader.
 * In the theme editor, selecting the card's block turns it over so the
 * merchant sees the text they edit.
 */
if (!customElements.get('flip-card')) {
  customElements.define(
    'flip-card',
    class FlipCard extends HTMLElement {
      connectedCallback() {
        this.button = this.querySelector('.flip-card__toggle');
        this.button?.addEventListener('click', this.onToggle);
        this.item = this.closest('[data-shopify-editor-block]') || this.parentElement;
        this.item?.addEventListener('shopify:block:select', this.onSelect);
        this.item?.addEventListener('shopify:block:deselect', this.onDeselect);
      }

      disconnectedCallback() {
        this.button?.removeEventListener('click', this.onToggle);
        this.item?.removeEventListener('shopify:block:select', this.onSelect);
        this.item?.removeEventListener('shopify:block:deselect', this.onDeselect);
      }

      /** @param {boolean} flipped */
      set(flipped) {
        this.toggleAttribute('data-flipped', flipped);
        this.button?.setAttribute('aria-pressed', String(flipped));
      }

      onToggle = () => this.set(!this.hasAttribute('data-flipped'));

      onSelect = () => this.set(true);

      onDeselect = () => this.set(false);
    }
  );
}
