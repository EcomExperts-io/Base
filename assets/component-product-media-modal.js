import { OverlayDialog } from './component-overlay-dialog.js';

/**
 * <product-media-modal> — the zoom: a product's media full screen.
 *
 * A picture in the gallery opens it with `data-dialog-open` and says which
 * media to show with `data-media-id`. Inside, the small pictures and the
 * arrows change the media, and the two zoom cells switch a picture between
 * whole (100%) and twice the size (200%), where the stage scrolls: by
 * touch, by the arrow keys, or by dragging with a mouse. A click on the
 * picture switches the level too. A video or a 3D model has no zoom.
 *
 * @extends OverlayDialog
 */
export class ProductMediaModal extends OverlayDialog {
  /** @type {number} */
  currentIndex = 0;

  /** @type {number} 1 is whole, 2 is twice the size. */
  level = 1;

  /** @type {{ x: number, y: number, left: number, top: number, moved: boolean } | null} */
  drag = null;

  connectedCallback() {
    super.connectedCallback();
    this.addEventListener('click', this.onViewerClick);
    this.stage?.addEventListener('pointerdown', this.onPointerDown);
    this.stage?.addEventListener('pointermove', this.onPointerMove);
    this.stage?.addEventListener('pointerup', this.onPointerUp);
    this.stage?.addEventListener('pointercancel', this.onPointerUp);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('click', this.onViewerClick);
    this.stage?.removeEventListener('pointerdown', this.onPointerDown);
    this.stage?.removeEventListener('pointermove', this.onPointerMove);
    this.stage?.removeEventListener('pointerup', this.onPointerUp);
    this.stage?.removeEventListener('pointercancel', this.onPointerUp);
  }

  /** @returns {HTMLElement | null} */
  get stage() {
    return this.querySelector('[data-viewer-stage]');
  }

  /** @returns {HTMLElement[]} */
  get items() {
    return Array.from(this.querySelectorAll('[data-viewer-item]'));
  }

  /**
   * @param {HTMLElement} [opener] - A gallery picture carrying `data-media-id`.
   */
  show(opener) {
    super.show(opener);

    const index = this.items.findIndex((item) => item.dataset.mediaId === opener?.dataset.mediaId);
    this.showIndex(Math.max(index, 0));
  }

  close() {
    this.pauseAll();
    super.close();
  }

  /**
   * @param {number} index - Wraps at both ends.
   */
  showIndex(index) {
    const items = this.items;
    if (!items.length) return;

    this.pauseAll();
    this.currentIndex = (index + items.length) % items.length;
    const current = items[this.currentIndex];

    for (const item of items) {
      item.hidden = item !== current;
    }

    for (const thumb of this.querySelectorAll('[data-viewer-thumb]')) {
      thumb.setAttribute('aria-pressed', String(thumb.dataset.mediaId === current.dataset.mediaId));
    }

    const count = this.querySelector('[data-viewer-current]');
    if (count) count.textContent = String(this.currentIndex + 1);

    const caption = this.querySelector('[data-viewer-caption]');
    if (caption) caption.textContent = current.dataset.caption || '';

    this.setLevel(1);
  }

  /**
   * @param {number} level - 1 or 2. Only a picture can be zoomed.
   */
  setLevel(level) {
    const current = this.items[this.currentIndex];
    const zoomable = current?.dataset.mediaType === 'image';
    this.level = zoomable ? Math.min(Math.max(level, 1), 2) : 1;

    this.stage?.setAttribute('data-level', String(this.level));
    this.stage?.toggleAttribute('data-zoomable', zoomable);

    const zoomOut = /** @type {HTMLButtonElement | null} */ (this.querySelector('[data-viewer-zoom-out]'));
    const zoomIn = /** @type {HTMLButtonElement | null} */ (this.querySelector('[data-viewer-zoom-in]'));
    if (zoomOut) zoomOut.disabled = !zoomable || this.level === 1;
    if (zoomIn) zoomIn.disabled = !zoomable || this.level === 2;

    const label = this.querySelector('[data-viewer-level]');
    if (label) label.textContent = zoomable ? `${this.level * 100}%` : '';

    // Twice the size opens on the picture's middle.
    const stage = this.stage;
    if (!stage) return;

    stage.scrollTo({
      left: (stage.scrollWidth - stage.clientWidth) / 2,
      top: (stage.scrollHeight - stage.clientHeight) / 2,
      behavior: 'instant',
    });
  }

  /** Stops whatever is playing: a video keeps sounding behind a closed dialog otherwise. */
  pauseAll() {
    for (const video of this.querySelectorAll('video')) {
      video.pause();
    }
  }

  /**
   * @param {MouseEvent} event
   */
  onViewerClick = (event) => {
    const target = /** @type {HTMLElement} */ (event.target);

    const thumb = /** @type {HTMLElement | null} */ (target.closest('[data-viewer-thumb]'));
    if (thumb) {
      const index = this.items.findIndex((item) => item.dataset.mediaId === thumb.dataset.mediaId);
      if (index !== -1) this.showIndex(index);
      return;
    }

    if (target.closest('[data-viewer-previous]')) this.showIndex(this.currentIndex - 1);
    else if (target.closest('[data-viewer-next]')) this.showIndex(this.currentIndex + 1);
    else if (target.closest('[data-viewer-zoom-in]')) this.setLevel(2);
    else if (target.closest('[data-viewer-zoom-out]')) this.setLevel(1);
    else if (target.closest('[data-viewer-item][data-media-type="image"]') && !this.drag?.moved) {
      this.setLevel(this.level === 1 ? 2 : 1);
    }
  };

  /**
   * A mouse drags the zoomed picture about; touch scrolls it natively.
   * @param {PointerEvent} event
   */
  onPointerDown = (event) => {
    this.drag = null;
    if (event.pointerType !== 'mouse' || this.level === 1 || !this.stage) return;

    this.drag = {
      x: event.clientX,
      y: event.clientY,
      left: this.stage.scrollLeft,
      top: this.stage.scrollTop,
      moved: false,
    };
  };

  /**
   * @param {PointerEvent} event
   */
  onPointerMove = (event) => {
    if (!this.drag || !this.stage || event.buttons !== 1) return;

    const deltaX = event.clientX - this.drag.x;
    const deltaY = event.clientY - this.drag.y;
    if (Math.abs(deltaX) + Math.abs(deltaY) > 4) this.drag.moved = true;

    this.stage.scrollLeft = this.drag.left - deltaX;
    this.stage.scrollTop = this.drag.top - deltaY;
  };

  /** The drag ends after the click it produces has been read, so a drag is not taken for a click. */
  onPointerUp = () => {
    window.setTimeout(() => {
      this.drag = null;
    }, 0);
  };
}

if (!customElements.get('product-media-modal')) {
  customElements.define('product-media-modal', ProductMediaModal);
}
