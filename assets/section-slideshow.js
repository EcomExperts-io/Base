/**
 * <slide-show> — slides in one row that snaps, and the strip under them.
 *
 * The row scrolls sideways on its own, so a finger swipes it with no script.
 * This element adds the rest: the numbers and the arrows scroll the same row,
 * and whatever comes into view becomes the current slide, which sets the
 * caption, the pressed number and which slide can take the keyboard focus
 * (the others are `inert`, so a screen reader reads only the one showing).
 *
 * When the merchant turns on "Change slides automatically", a timer moves
 * the row on. It is a courtesy, never a trap: it holds while the pointer is
 * over the slides or the keyboard focus is in the slideshow, the pause cell
 * stops it, and it does not start for a shopper who asked for reduced
 * motion (the cell then reads Play). While it runs, slide changes are not
 * read out; once it stops, they are.
 *
 * In the theme editor, selecting the section holds the timer, and selecting
 * a slide, or a block inside one, brings that slide forward.
 *
 * @extends HTMLElement
 */
export class SlideShow extends HTMLElement {
  /** @type {IntersectionObserver | null} */
  observer = null;

  /** @type {HTMLElement | null} */
  row = null;

  /** @type {number | null} */
  timer = null;

  currentIndex = 0;

  /** True when the slides do not change by themselves: the setting is off, the shopper paused, or reduced motion. */
  paused = true;

  /** @type {Set<string>} Reasons the timer waits: 'pointer', 'focus', 'section', 'block'. */
  holds = new Set();

  connectedCallback() {
    this.row = this.querySelector('[data-slideshow-row]');
    if (!this.row) return;

    this.addEventListener('click', this.onClick);
    this.addEventListener('focusin', this.onFocusIn);
    this.addEventListener('focusout', this.onFocusOut);
    this.addEventListener('shopify:block:select', this.onBlockSelect);
    this.addEventListener('shopify:block:deselect', this.onBlockDeselect);
    document.addEventListener('shopify:section:select', this.onSectionSelect);
    document.addEventListener('shopify:section:deselect', this.onSectionDeselect);
    this.row.addEventListener('pointerenter', this.onPointerEnter);
    this.row.addEventListener('pointerleave', this.onPointerLeave);

    this.observer = new IntersectionObserver(this.onIntersect, { root: this.row, threshold: 0.6 });
    for (const slide of this.slides) {
      this.observer.observe(slide);
    }

    this.paused = !this.hasAttribute('data-autoplay') || this.reducedMotion;
    this.setCurrent(this.nearestIndex());
    this.updateToggle();
    this.schedule();
  }

  disconnectedCallback() {
    this.removeEventListener('click', this.onClick);
    this.removeEventListener('focusin', this.onFocusIn);
    this.removeEventListener('focusout', this.onFocusOut);
    this.removeEventListener('shopify:block:select', this.onBlockSelect);
    this.removeEventListener('shopify:block:deselect', this.onBlockDeselect);
    document.removeEventListener('shopify:section:select', this.onSectionSelect);
    document.removeEventListener('shopify:section:deselect', this.onSectionDeselect);
    this.row?.removeEventListener('pointerenter', this.onPointerEnter);
    this.row?.removeEventListener('pointerleave', this.onPointerLeave);
    this.observer?.disconnect();
    this.observer = null;
    this.stop();
  }

  /** @returns {HTMLElement[]} */
  get slides() {
    return Array.from(this.querySelectorAll('[data-slideshow-slide]'));
  }

  /** @returns {HTMLElement | null} */
  get toggle() {
    return this.querySelector('[data-slideshow-toggle]');
  }

  /** @returns {boolean} True when the shopper asked for reduced motion. */
  get reducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /**
   * @param {number} index - Wraps at both ends.
   * @param {boolean} [instant]
   */
  scrollToIndex(index, instant = false) {
    const slides = this.slides;
    if (!slides.length || !this.row) return;

    const target = slides[(index + slides.length) % slides.length];
    // The first slide's offset is taken off, so the row lands on the slide's edge whatever surrounds it.
    const left = target.offsetLeft - slides[0].offsetLeft;
    this.row.scrollTo({ left, behavior: instant ? 'instant' : 'auto' });
  }

  /**
   * The slide whose start is closest to the row's scroll position; distances
   * are absolute, so a right-to-left row reads the same.
   * @returns {number}
   */
  nearestIndex() {
    const slides = this.slides;
    if (!slides.length || !this.row) return 0;

    const scrolled = Math.abs(this.row.scrollLeft);
    const start = slides[0].offsetLeft;
    let nearest = 0;
    let smallest = Infinity;

    for (const [index, slide] of slides.entries()) {
      const distance = Math.abs(Math.abs(slide.offsetLeft - start) - scrolled);
      if (distance < smallest) {
        smallest = distance;
        nearest = index;
      }
    }

    return nearest;
  }

  /**
   * Makes one slide the current one and brings everything that names it up to date.
   * @param {number} index
   */
  setCurrent(index) {
    this.currentIndex = index;

    for (const [position, slide] of this.slides.entries()) {
      slide.inert = position !== index;
    }

    for (const [position, caption] of /** @type {HTMLElement[]} */ ([
      ...this.querySelectorAll('[data-slideshow-caption]'),
    ]).entries()) {
      caption.hidden = position !== index;
    }

    for (const button of /** @type {NodeListOf<HTMLElement>} */ (this.querySelectorAll('[data-slideshow-go]'))) {
      button.setAttribute('aria-pressed', String(Number(button.dataset.slideshowGo) === index));
    }
  }

  /** Starts the timer when the slides should change by themselves, and says whether changes are read out. */
  schedule() {
    this.stop();
    const rotating = !this.paused && this.holds.size === 0 && this.slides.length > 1;
    this.row?.setAttribute('aria-live', rotating ? 'off' : 'polite');
    if (!rotating) return;

    const seconds = Number(this.dataset.interval) || 6;
    this.timer = window.setTimeout(() => {
      this.scrollToIndex(this.currentIndex + 1);
      this.schedule();
    }, seconds * 1000);
  }

  /** Stops the timer. */
  stop() {
    if (this.timer) window.clearTimeout(this.timer);
    this.timer = null;
  }

  /**
   * @param {string} reason
   * @param {boolean} on
   */
  setHold(reason, on) {
    if (on) {
      this.holds.add(reason);
    } else {
      this.holds.delete(reason);
    }

    this.schedule();
  }

  /** Writes the pause cell's state, name and word. */
  updateToggle() {
    const toggle = this.toggle;
    if (!toggle) return;

    toggle.toggleAttribute('data-paused', this.paused);
    toggle.setAttribute('aria-label', (this.paused ? toggle.dataset.labelPlay : toggle.dataset.labelPause) || '');
    const text = toggle.querySelector('[data-slideshow-toggle-text]');
    if (text) text.textContent = (this.paused ? toggle.dataset.textPlay : toggle.dataset.textPause) || '';
  }

  /**
   * The observer only says that something moved; the current slide is the one
   * the row is scrolled to.
   * @param {IntersectionObserverEntry[]} entries
   */
  onIntersect = (entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;

    const index = this.nearestIndex();
    if (index !== this.currentIndex) this.setCurrent(index);
  };

  /**
   * @param {MouseEvent} event
   */
  onClick = (event) => {
    const target = /** @type {HTMLElement} */ (event.target);

    const number = /** @type {HTMLElement | null} */ (target.closest('[data-slideshow-go]'));
    if (number) {
      this.scrollToIndex(Number(number.dataset.slideshowGo));
      this.schedule();
      return;
    }

    const step = /** @type {HTMLElement | null} */ (target.closest('[data-slideshow-step]'));
    if (step) {
      this.scrollToIndex(this.currentIndex + Number(step.dataset.slideshowStep));
      this.schedule();
      return;
    }

    if (target.closest('[data-slideshow-toggle]')) {
      this.paused = !this.paused;
      this.updateToggle();
      this.schedule();
    }
  };

  onPointerEnter = () => {
    this.setHold('pointer', true);
  };

  onPointerLeave = () => {
    this.setHold('pointer', false);
  };

  /**
   * Focus anywhere in the slideshow holds the timer, except on the pause cell,
   * so pressing Play starts the slides at once.
   * @param {FocusEvent} event
   */
  onFocusIn = (event) => {
    const onToggle = Boolean(/** @type {HTMLElement} */ (event.target).closest('[data-slideshow-toggle]'));
    this.setHold('focus', !onToggle);
  };

  /**
   * @param {FocusEvent} event
   */
  onFocusOut = (event) => {
    if (this.contains(/** @type {Node | null} */ (event.relatedTarget))) return;

    this.setHold('focus', false);
  };

  /**
   * In the theme editor, bring forward the slide the merchant is editing, and hold it there.
   * @param {Event} event
   */
  onBlockSelect = (event) => {
    const slide = /** @type {HTMLElement} */ (event.target).closest('[data-slideshow-slide]');
    const index = this.slides.indexOf(/** @type {HTMLElement} */ (slide));
    if (index < 0) return;

    this.scrollToIndex(index, true);
    this.setCurrent(index);
    this.setHold('block', true);
  };

  onBlockDeselect = () => {
    this.setHold('block', false);
  };

  /**
   * @param {Event} event
   */
  onSectionSelect = (event) => {
    if (!(/** @type {Node} */ (event.target).contains(this))) return;

    this.setHold('section', true);
  };

  /**
   * @param {Event} event
   */
  onSectionDeselect = (event) => {
    if (!(/** @type {Node} */ (event.target).contains(this))) return;

    this.setHold('section', false);
  };
}

if (!customElements.get('slide-show')) {
  customElements.define('slide-show', SlideShow);
}
