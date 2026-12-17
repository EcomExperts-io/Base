/**
 * <announcement-bar> — one message at a time, changing on a timer. Each
 * message is a block the section renders; this element hides all but one.
 *
 * Rotation is a courtesy, never a trap: it stops while the pointer or the
 * keyboard focus is inside the bar, it has a pause button, and it does not
 * start at all for a shopper who asked for reduced motion. The previous and
 * next buttons always work.
 *
 * The bar also publishes its height as `--announcement-bar-height`, which the
 * header uses to size what hangs below it.
 *
 * @extends HTMLElement
 */
export class AnnouncementBar extends HTMLElement {
  index = 0;

  /** @type {number | null} */
  timer = null;

  userPaused = false;

  connectedCallback() {
    this.addEventListener('click', this.onClick);
    this.addEventListener('mouseenter', this.stop);
    this.addEventListener('mouseleave', this.start);
    this.addEventListener('focusin', this.stop);
    this.addEventListener('focusout', this.start);
    this.addEventListener('shopify:block:select', this.onBlockSelect);
    this.addEventListener('shopify:block:deselect', this.start);
    window.addEventListener('resize', this.publishHeight);

    for (const side of this.querySelectorAll('[data-announcement-side]')) {
      side.hidden = this.items.length < 2;
    }

    this.show(0);
    this.publishHeight();
    this.start();
  }

  disconnectedCallback() {
    this.removeEventListener('click', this.onClick);
    this.removeEventListener('mouseenter', this.stop);
    this.removeEventListener('mouseleave', this.start);
    this.removeEventListener('focusin', this.stop);
    this.removeEventListener('focusout', this.start);
    this.removeEventListener('shopify:block:select', this.onBlockSelect);
    this.removeEventListener('shopify:block:deselect', this.start);
    window.removeEventListener('resize', this.publishHeight);
    this.stop();
  }

  /** @returns {HTMLElement[]} */
  get items() {
    return [...this.querySelectorAll('[data-announcement]')];
  }

  /** @returns {boolean} True when the shopper asked for reduced motion. */
  get reducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /**
   * @param {number} index
   * @param {boolean} [announce] - True when the shopper asked for the change, so it is read out.
   */
  show(index, announce = false) {
    const items = this.items;
    if (!items.length) return;

    this.index = (index + items.length) % items.length;
    this.querySelector('[data-announcement-list]')?.setAttribute('aria-live', announce ? 'polite' : 'off');

    for (const [position, item] of items.entries()) {
      item.hidden = position !== this.index;
    }
  }

  /** Starts the timer, unless the shopper paused it, asked for reduced motion, or there is one message. */
  start = () => {
    this.stop();
    if (this.userPaused || this.reducedMotion || this.items.length < 2) return;

    const seconds = Number(this.dataset.interval) || 4;
    this.timer = window.setInterval(() => this.show(this.index + 1), seconds * 1000);
  };

  /** Stops the timer. */
  stop = () => {
    if (this.timer) window.clearInterval(this.timer);
    this.timer = null;
  };

  /** Writes the bar's height to `--announcement-bar-height` on the root element. */
  publishHeight = () => {
    document.documentElement.style.setProperty('--announcement-bar-height', `${this.offsetHeight}px`);
  };

  /**
   * @param {MouseEvent} event
   */
  onClick = (event) => {
    const control = /** @type {HTMLElement} */ (event.target).closest('[data-announcement-control]');
    if (!control) return;

    const action = control.dataset.announcementControl;
    if (action === 'previous') this.show(this.index - 1, true);
    if (action === 'next') this.show(this.index + 1, true);
    if (action === 'pause') this.togglePause(control);
  };

  /**
   * @param {HTMLElement} button
   */
  togglePause(button) {
    this.userPaused = !this.userPaused;
    button.setAttribute('aria-pressed', String(this.userPaused));
    button.setAttribute('aria-label', this.userPaused ? button.dataset.playLabel : button.dataset.pauseLabel);
    if (this.userPaused) this.stop();
  }

  /**
   * In the theme editor, show the announcement the merchant is editing and hold it.
   * @param {Event} event
   */
  onBlockSelect = (event) => {
    const position = this.items.indexOf(/** @type {HTMLElement} */ (event.target));
    if (position < 0) return;

    this.stop();
    this.show(position);
  };
}

if (!customElements.get('announcement-bar')) {
  customElements.define('announcement-bar', AnnouncementBar);
}
