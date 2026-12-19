/**
 * <video-banner> — a video across the page and the strip under it.
 *
 * A video uploaded to Shopify plays in the page. With "Play automatically"
 * it starts muted and repeating when it comes on the screen and stops when
 * it leaves, so a video further down the page costs nothing until it is
 * seen; it never starts by itself for a shopper who asked for reduced
 * motion, and once the shopper presses Pause it stays paused. The strip
 * follows the video: the light bar is the time gone by, the cells say Pause
 * or Play and Sound off or on, and the time counts up.
 *
 * A YouTube or Vimeo player waits in a <template>. Play puts it in the page
 * in place of the cover and hands it the keyboard focus; from then on its
 * own controls run it.
 *
 * @extends HTMLElement
 */
export class VideoBanner extends HTMLElement {
  /** @type {IntersectionObserver | null} */
  observer = null;

  /** True once the shopper has pressed Pause: the video no longer starts by itself. */
  userPaused = false;

  connectedCallback() {
    this.addEventListener('click', this.onClick);

    const video = this.video;
    if (!video) return;

    video.addEventListener('play', this.onPlaybackChange);
    video.addEventListener('pause', this.onPlaybackChange);
    video.addEventListener('ended', this.onPlaybackChange);
    video.addEventListener('timeupdate', this.onTimeUpdate);
    video.addEventListener('volumechange', this.onVolumeChange);

    if (this.hasAttribute('data-autoplay') && !this.reducedMotion) {
      this.observer = new IntersectionObserver(this.onIntersect, { threshold: 0.25 });
      this.observer.observe(this);
    }

    this.onPlaybackChange();
    this.onVolumeChange();
  }

  disconnectedCallback() {
    this.removeEventListener('click', this.onClick);
    this.observer?.disconnect();
    this.observer = null;

    const video = this.video;
    if (!video) return;

    video.removeEventListener('play', this.onPlaybackChange);
    video.removeEventListener('pause', this.onPlaybackChange);
    video.removeEventListener('ended', this.onPlaybackChange);
    video.removeEventListener('timeupdate', this.onTimeUpdate);
    video.removeEventListener('volumechange', this.onVolumeChange);
    video.pause();
  }

  /** @returns {HTMLVideoElement | null} */
  get video() {
    return this.querySelector('video');
  }

  /** @returns {HTMLElement | null} */
  get toggle() {
    return this.querySelector('[data-video-toggle]');
  }

  /** @returns {boolean} True when the shopper asked for reduced motion. */
  get reducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /** Plays the video; a browser that refuses leaves the Play cell showing. */
  async play() {
    try {
      await this.video?.play();
    } catch {
      this.onPlaybackChange();
    }
  }

  /** Puts the YouTube or Vimeo player in the page, in place of the cover. */
  embed() {
    const template = /** @type {HTMLTemplateElement | null} */ (this.querySelector('[data-video-template]'));
    const player = template?.content.firstElementChild?.cloneNode(true);
    if (!template || !player) return;

    template.replaceWith(player);
    this.querySelector('[data-video-cover]')?.remove();
    this.setAttribute('data-embedded', '');
    if (this.toggle) this.toggle.hidden = true;

    // The player has its own controls: the strip stays only to show a caption.
    const strip = /** @type {HTMLElement | null} */ (this.querySelector('[data-video-strip]'));
    const caption = this.querySelector('[data-video-caption]')?.textContent?.trim();
    if (strip && !caption) strip.hidden = true;
    /** @type {HTMLElement} */ (player).focus();
  }

  /**
   * @param {MouseEvent} event
   */
  onClick = (event) => {
    const target = /** @type {HTMLElement} */ (event.target);

    if (target.closest('[data-video-toggle]')) {
      const video = this.video;
      if (!video) {
        this.embed();
        return;
      }

      if (video.paused || video.ended) {
        this.userPaused = false;
        this.play();
      } else {
        this.userPaused = true;
        video.pause();
      }
      return;
    }

    if (target.closest('[data-video-sound]') && this.video) {
      this.video.muted = !this.video.muted;
    }
  };

  /**
   * A video that plays by itself runs while a quarter of it is on the screen.
   * @param {IntersectionObserverEntry[]} entries
   */
  onIntersect = (entries) => {
    const video = this.video;
    if (!video || this.userPaused) return;

    if (entries.some((entry) => entry.isIntersecting)) {
      this.play();
    } else {
      video.pause();
    }
  };

  /** Writes the play cell's state, name and word, and lets the video's frames replace the cover. */
  onPlaybackChange = () => {
    const video = this.video;
    const toggle = this.toggle;
    if (!video || !toggle) return;

    const playing = !video.paused && !video.ended;
    if (playing) this.setAttribute('data-started', '');

    toggle.toggleAttribute('data-paused', !playing);
    toggle.setAttribute('aria-label', (playing ? toggle.dataset.labelPause : toggle.dataset.labelPlay) || '');
    const text = toggle.querySelector('[data-video-toggle-text]');
    if (text) text.textContent = (playing ? toggle.dataset.textPause : toggle.dataset.textPlay) || '';
  };

  /** Writes the sound cell's state, name and word. */
  onVolumeChange = () => {
    const video = this.video;
    const cell = /** @type {HTMLElement | null} */ (this.querySelector('[data-video-sound]'));
    if (!video || !cell) return;

    const muted = video.muted || video.volume === 0;
    cell.toggleAttribute('data-muted', muted);
    cell.setAttribute('aria-label', (muted ? cell.dataset.labelOff : cell.dataset.labelOn) || '');
    const text = cell.querySelector('[data-video-sound-text]');
    if (text) text.textContent = (muted ? cell.dataset.textOff : cell.dataset.textOn) || '';
  };

  /** Moves the light bar and the time with the video. */
  onTimeUpdate = () => {
    const video = this.video;
    if (!video) return;

    const duration = Number.isFinite(video.duration) ? video.duration : 0;
    const bar = /** @type {HTMLElement | null} */ (this.querySelector('[data-video-progress]'));
    if (bar) bar.style.inlineSize = duration ? `${(video.currentTime / duration) * 100}%` : '0';

    const time = /** @type {HTMLElement | null} */ (this.querySelector('[data-video-time]'));
    if (!time) return;

    const total = duration ? this.formatTime(duration) : time.dataset.total || '';
    time.textContent = (time.dataset.timeTemplate || '')
      .replace('[current]', this.formatTime(video.currentTime))
      .replace('[total]', total);
  };

  /**
   * @param {number} seconds
   * @returns {string} Minutes and seconds, as 1:05.
   */
  formatTime(seconds) {
    const whole = Math.floor(seconds);
    const minutes = Math.floor(whole / 60);
    const rest = String(whole % 60).padStart(2, '0');
    return `${minutes}:${rest}`;
  }
}

if (!customElements.get('video-banner')) {
  customElements.define('video-banner', VideoBanner);
}
