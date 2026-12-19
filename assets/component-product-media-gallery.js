/**
 * <media-gallery> — a product's pictures, videos and 3D models.
 *
 * The pictures are one row that snaps (`[data-gallery-track]`), so a finger
 * swipes it with no script. This element adds the rest: the arrows and the
 * small pictures scroll the same row, and whatever comes into view becomes
 * the current one, which sets the count, the dots, the pressed small
 * picture and the Play button. In the columns layout on a wide screen the
 * row is a grid that does not scroll, and the first picture stays current.
 *
 * A hosted video plays from the Play button and gets its own controls once it
 * has started. A YouTube or Vimeo player waits in a <template> and is put in
 * the page the first time it is asked for; from then on its own controls
 * run it. `show(mediaId)` is how the product form brings a variant's picture
 * forward.
 *
 * A 3D model has a "View in your space" button. Shopify's XR library decides
 * whether the device can place a model in the room: it takes
 * `data-shopify-xr-hidden` off the buttons when it can, and opens the viewer
 * when one is pressed. The gallery loads the library, hands it the product's
 * models and shows the button of the model in view.
 *
 * @extends HTMLElement
 */
export class MediaGallery extends HTMLElement {
  /** @type {IntersectionObserver | null} */
  observer = null;

  /** @type {number} */
  currentIndex = 0;

  connectedCallback() {
    this.addEventListener('click', this.onClick);
    if (!this.track) return;

    this.observer = new IntersectionObserver(this.onIntersect, { root: this.track, threshold: 0.6 });
    for (const slide of this.slides) {
      this.observer.observe(slide);
    }

    for (const video of this.querySelectorAll('video')) {
      video.addEventListener('play', this.onPlaybackChange);
      video.addEventListener('pause', this.onPlaybackChange);
      video.addEventListener('ended', this.onPlaybackChange);
    }

    this.loadAr();
    this.setCurrent(0);
  }

  disconnectedCallback() {
    this.removeEventListener('click', this.onClick);
    document.removeEventListener('shopify_xr_initialized', this.registerModels);
    this.observer?.disconnect();
    this.observer = null;
  }

  /** @returns {HTMLElement | null} */
  get track() {
    return this.querySelector('[data-gallery-track]');
  }

  /** @returns {HTMLElement[]} */
  get slides() {
    return Array.from(this.querySelectorAll('[data-gallery-slide]'));
  }

  /** @returns {HTMLElement | undefined} */
  get currentSlide() {
    return this.slides[this.currentIndex];
  }

  /**
   * Brings a piece of media into view.
   * @param {string | number} mediaId
   * @param {{ instant?: boolean }} [options]
   */
  show(mediaId, { instant = false } = {}) {
    const index = this.slides.findIndex((slide) => slide.dataset.mediaId === String(mediaId));
    if (index === -1) return;

    this.scrollToIndex(index, instant);
  }

  /**
   * @param {number} index - Wraps at both ends.
   * @param {boolean} [instant]
   */
  scrollToIndex(index, instant = false) {
    const slides = this.slides;
    if (!slides.length || !this.track) return;

    const target = slides[(index + slides.length) % slides.length];
    // The row's own offset is taken off, so a row with padding still lands on the slide's edge.
    const left = target.offsetLeft - slides[0].offsetLeft;
    this.track.scrollTo({ left, behavior: instant ? 'instant' : 'auto' });
  }

  /**
   * @param {MouseEvent} event
   */
  onClick = (event) => {
    const target = /** @type {HTMLElement} */ (event.target);

    if (target.closest('[data-gallery-previous]')) {
      this.scrollToIndex(this.currentIndex - 1);
      return;
    }

    if (target.closest('[data-gallery-next]')) {
      this.scrollToIndex(this.currentIndex + 1);
      return;
    }

    const thumb = /** @type {HTMLElement | null} */ (target.closest('[data-gallery-thumb]'));
    if (thumb) {
      this.show(thumb.dataset.mediaId);
      return;
    }

    if (target.closest('[data-gallery-play]')) this.togglePlayback();
  };

  /**
   * The observer only says that something moved; the current slide is the one
   * the row is scrolled to. Reading it from the entries let the last one win:
   * on a first, slow load in Safari both slides were reported in view, and the
   * count read "2 / 2" over the first picture, with the arrows doing nothing.
   * @param {IntersectionObserverEntry[]} entries
   */
  onIntersect = (entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;

    this.setCurrent(this.nearestIndex());
  };

  /**
   * The slide whose start is closest to the row's scroll position; distances
   * are absolute, so a right-to-left row reads the same.
   * @returns {number}
   */
  nearestIndex() {
    const slides = this.slides;
    if (!slides.length || !this.track) return 0;

    const scrolled = Math.abs(this.track.scrollLeft);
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
    const previous = this.currentSlide;
    if (previous && index !== this.currentIndex) previous.querySelector('video')?.pause();

    this.currentIndex = index;
    const slide = this.currentSlide;
    if (!slide) return;

    const count = this.querySelector('[data-gallery-current]');
    if (count) count.textContent = String(index + 1);

    for (const [position, dot] of this.querySelectorAll('[data-gallery-dot]').entries()) {
      dot.toggleAttribute('data-current', position === index);
    }

    for (const thumb of this.querySelectorAll('[data-gallery-thumb]')) {
      thumb.setAttribute('aria-pressed', String(thumb.dataset.mediaId === slide.dataset.mediaId));
    }

    this.updatePlayButton();
    this.updateArButtons();
  }

  /** Shows "View in your space" for the 3D model in view, and for no other slide. */
  updateArButtons() {
    const mediaId = this.currentSlide?.dataset.mediaId;

    for (const button of /** @type {NodeListOf<HTMLElement>} */ (this.querySelectorAll('[data-gallery-ar]'))) {
      button.hidden = button.dataset.shopifyModel3dId !== mediaId;
    }
  }

  /** Asks Shopify for its XR library when the product has a 3D model. */
  loadAr() {
    if (!this.querySelector('[data-gallery-models]') || !window.Shopify?.loadFeatures) return;

    window.Shopify.loadFeatures([{ name: 'shopify-xr', version: '1.0', onLoad: this.onArLoaded }]);
  }

  /**
   * @param {unknown} [errors] - Set when the library could not be loaded; the buttons then stay away.
   */
  onArLoaded = (errors) => {
    if (errors) return;

    this.registerModels();
  };

  /** Hands the product's models to the library, which then sets up the buttons that name them. */
  registerModels = () => {
    const data = this.querySelector('[data-gallery-models]');
    if (!data || !this.isConnected) return;

    if (!window.ShopifyXR) {
      document.addEventListener('shopify_xr_initialized', this.registerModels, { once: true });
      return;
    }

    window.ShopifyXR.addModels(JSON.parse(data.textContent || '[]'));
    window.ShopifyXR.setupXRElements();
  };

  /** Shows the Play button for a video that has not handed over to a player of its own. */
  updatePlayButton() {
    const button = /** @type {HTMLElement | null} */ (this.querySelector('[data-gallery-play]'));
    const slide = this.currentSlide;
    if (!button || !slide) return;

    const video = slide.querySelector('video');
    const waitingPlayer = slide.querySelector('template');
    button.hidden = !video && !waitingPlayer;
    if (button.hidden) return;

    const playing = Boolean(video && !video.paused && !video.ended);
    const label = /** @type {HTMLElement | null} */ (button.querySelector('[data-gallery-play-label]'));
    button.setAttribute('aria-pressed', String(playing));
    if (label) label.textContent = playing ? label.dataset.pause : label.dataset.play;
  }

  /** Plays or pauses the current video, or puts a waiting player into the page. */
  togglePlayback() {
    const slide = this.currentSlide;
    if (!slide) return;

    const video = slide.querySelector('video');
    if (video) {
      video.controls = true;
      if (video.paused || video.ended) video.play();
      else video.pause();
      return;
    }

    const template = slide.querySelector('template');
    if (!template) return;

    const player = template.content.firstElementChild?.cloneNode(true);
    if (!player) return;

    template.replaceWith(player);
    slide.querySelector('.product-media__poster')?.remove();
    /** @type {HTMLElement} */ (player).focus?.();
    this.updatePlayButton();
  }

  onPlaybackChange = () => {
    this.updatePlayButton();
  };
}

if (!customElements.get('media-gallery')) {
  customElements.define('media-gallery', MediaGallery);
}
