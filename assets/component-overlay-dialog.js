/**
 * <overlay-dialog> — the one way this theme opens something over the page.
 *
 * It wraps a single native <dialog>, so the browser does the hard parts: the
 * top layer, the focus trap, Escape, and making the rest of the page inert.
 * This element adds what the platform leaves out:
 *
 *   - any element with `data-dialog-open="#Id"` opens the dialog with that id
 *   - any element with `data-dialog-close` inside it, or a click on the
 *     backdrop, closes it
 *   - focus goes back to whatever opened it
 *   - `signal` gives the open dialog an AbortSignal that is aborted on close,
 *     so a slow response can never repaint a dialog the shopper dismissed
 *
 * Markup:
 *
 *   <button type="button" data-dialog-open="#Example">Open</button>
 *
 *   <overlay-dialog id="Example" class="overlay-dialog">
 *     <dialog class="overlay-dialog__dialog overlay-dialog__dialog--modal" scroll-lock aria-labelledby="ExampleTitle">
 *       <button type="button" class="overlay-dialog__close" data-dialog-close aria-label="…">…</button>
 *       <div class="overlay-dialog__body">…</div>
 *     </dialog>
 *   </overlay-dialog>
 *
 * A component with behaviour of its own extends the class:
 *
 *   import { OverlayDialog } from './component-overlay-dialog.js';
 *   class CartDrawer extends OverlayDialog { … }
 *
 * Events, both bubbling from the element: `dialog:open`, `dialog:close`.
 *
 * @extends HTMLElement
 */
export class OverlayDialog extends HTMLElement {
  /** @type {HTMLElement | null} */
  opener = null;

  /** @type {AbortController | null} */
  abortController = null;

  connectedCallback() {
    this.dialog?.addEventListener('close', this.onNativeClose);
    this.dialog?.addEventListener('click', this.onDialogClick);
  }

  disconnectedCallback() {
    this.dialog?.removeEventListener('close', this.onNativeClose);
    this.dialog?.removeEventListener('click', this.onDialogClick);
    this.abort();
  }

  /** @returns {HTMLDialogElement | null} */
  get dialog() {
    return this.querySelector('dialog');
  }

  /** @returns {boolean} */
  get isOpen() {
    return Boolean(this.dialog?.open);
  }

  /**
   * A signal for work started on behalf of the open dialog.
   * @returns {AbortSignal}
   */
  get signal() {
    if (!this.abortController) this.abortController = new AbortController();
    return this.abortController.signal;
  }

  /** Cancels whatever was started with `signal`. */
  abort() {
    this.abortController?.abort();
    this.abortController = null;
  }

  /**
   * @param {HTMLElement} [opener] - The control that asked for the dialog; focus returns to it.
   */
  show(opener) {
    if (!this.dialog || this.isOpen) return;

    this.opener = opener instanceof HTMLElement ? opener : /** @type {HTMLElement | null} */ (document.activeElement);
    this.opener?.setAttribute('aria-expanded', 'true');
    this.dialog.showModal();
    this.dispatchEvent(new CustomEvent('dialog:open', { bubbles: true }));
  }

  /** Closes the dialog and cancels its pending work; safe to call when it is already closed. */
  close() {
    this.abort();
    if (!this.isOpen) return;

    this.dialog.close();
  }

  /**
   * @param {HTMLElement} [opener]
   */
  toggle(opener) {
    if (this.isOpen) this.close();
    else this.show(opener);
  }

  // Runs for every way a dialog can close: close(), Escape, a form with method="dialog".
  onNativeClose = () => {
    this.abort();

    const opener = this.opener;
    this.opener = null;
    opener?.setAttribute('aria-expanded', 'false');
    if (opener?.isConnected) opener.focus({ preventScroll: true });

    this.dispatchEvent(new CustomEvent('dialog:close', { bubbles: true }));
  };

  /**
   * @param {MouseEvent} event
   */
  onDialogClick = (event) => {
    const target = /** @type {HTMLElement} */ (event.target);

    if (target.closest('[data-dialog-close]')) {
      this.close();
      return;
    }

    // A click on the backdrop is reported on the <dialog> itself. The dialog has no
    // padding of its own, so a click that lands on it, and not on a child, missed the panel.
    if (target === this.dialog) this.close();
  };
}

if (!customElements.get('overlay-dialog')) {
  customElements.define('overlay-dialog', OverlayDialog);

  // One listener for every opener on the page, including ones rendered later.
  document.addEventListener('click', (event) => {
    const opener = /** @type {HTMLElement | null} */ (
      /** @type {HTMLElement} */ (event.target).closest?.('[data-dialog-open]')
    );
    if (!opener || opener.getAttribute('aria-disabled') === 'true') return;

    const target = document.querySelector(opener.dataset.dialogOpen);
    if (!target || typeof target.show !== 'function') return;

    event.preventDefault();
    target.show(opener);
  });
}
