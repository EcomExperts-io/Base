/**
 * <scroll-row>: back and next buttons for a row that scrolls sideways
 * (assets/component-scroll-row.css). The row itself is CSS scroll snap and
 * works without this script, by swipe, trackpad or keyboard; the script adds
 * the buttons, marks the row data-overflow while it has more than fits, and
 * disables a button at its end. A button moves the row by one item.
 *
 * In the theme editor, selecting a block that sits in the row scrolls its
 * item into view, as a slideshow shows the slide being edited.
 *
 * Markup: a `.scroll-row__track` list and, from
 * snippets/component-scroll-row-buttons.liquid, buttons carrying
 * data-scroll-row-step="-1" and "1".
 */
if (!customElements.get('scroll-row')) {
  customElements.define(
    'scroll-row',
    class ScrollRow extends HTMLElement {
      constructor() {
        super();
        this.onScroll = this.onScroll.bind(this);
        this.onClick = this.onClick.bind(this);
        this.onBlockSelect = this.onBlockSelect.bind(this);
        this.frame = 0;
      }

      connectedCallback() {
        this.track = this.querySelector('.scroll-row__track');
        if (!this.track) return;
        this.track.addEventListener('scroll', this.onScroll, { passive: true });
        this.addEventListener('click', this.onClick);
        this.addEventListener('shopify:block:select', this.onBlockSelect);
        this.resizeObserver = new ResizeObserver(() => this.update());
        this.resizeObserver.observe(this.track);
        this.update();
      }

      disconnectedCallback() {
        this.track?.removeEventListener('scroll', this.onScroll);
        this.removeEventListener('click', this.onClick);
        this.removeEventListener('shopify:block:select', this.onBlockSelect);
        this.resizeObserver?.disconnect();
        cancelAnimationFrame(this.frame);
      }

      onScroll() {
        cancelAnimationFrame(this.frame);
        this.frame = requestAnimationFrame(() => this.update());
      }

      /** @param {MouseEvent} event */
      onClick(event) {
        const button = /** @type {HTMLElement} */ (event.target).closest('[data-scroll-row-step]');
        if (!button || !this.track) return;
        const step = Number(button.getAttribute('data-scroll-row-step'));
        const item = this.track.firstElementChild;
        const gap = parseFloat(getComputedStyle(this.track).columnGap) || 0;
        const distance = item ? item.getBoundingClientRect().width + gap : this.track.clientWidth;
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const direction = getComputedStyle(this).direction === 'rtl' ? -1 : 1;
        this.track.scrollBy({ left: step * distance * direction, behavior: reduce ? 'auto' : 'smooth' });
      }

      /** @param {Event} event */
      onBlockSelect(event) {
        if (!this.track) return;
        const item = [...this.track.children].find((child) => child.contains(/** @type {Node} */ (event.target)));
        if (!item) return;
        const start = item.getBoundingClientRect().left - this.track.getBoundingClientRect().left;
        this.track.scrollBy({ left: start, behavior: 'auto' });
      }

      update() {
        if (!this.track) return;
        const max = this.track.scrollWidth - this.track.clientWidth;
        const overflow = max > 1;
        this.toggleAttribute('data-overflow', overflow);
        const position = Math.abs(this.track.scrollLeft);
        this.querySelectorAll('[data-scroll-row-step]').forEach((button) => {
          const back = button.getAttribute('data-scroll-row-step') === '-1';
          /** @type {HTMLButtonElement} */ (button).disabled = back ? position <= 1 : position >= max - 1;
        });
      }
    }
  );
}
