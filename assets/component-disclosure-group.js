/**
 * <disclosure-group> — manners for a set of native <details>.
 *
 * <details> already opens, closes and reports its state to assistive
 * technology. What it does not do is behave like a menu: close when another
 * one opens, or when the shopper clicks away or presses Escape. This element
 * adds exactly that, and nothing else.
 *
 *   data-exclusive  opening one <details> closes the others beside it
 *                   (a nested <details> does not close the one it sits in)
 *   data-dismiss    a click outside, Escape, or focus moving out closes them
 *                   all; for menus that float over the page. Leave it off for
 *                   an accordion or a list inside a drawer.
 *   data-keep-in-view  a panel that would run past the side of the screen is
 *                   slid back in. The offset is handed to the stylesheet as
 *                   `--disclosure-shift` on the <details>; the panel's own
 *                   rule applies it: `translate: var(--disclosure-shift, 0)`.
 *
 *   <disclosure-group class="disclosure-group" data-exclusive data-dismiss>
 *     <details><summary>Shop</summary>…</details>
 *     <details><summary>About</summary>…</details>
 *   </disclosure-group>
 *
 * @extends HTMLElement
 */
export class DisclosureGroup extends HTMLElement {
  connectedCallback() {
    // `toggle` does not bubble, so it is caught on the way down.
    this.addEventListener('toggle', this.onToggle, true);

    if (!this.hasAttribute('data-dismiss')) return;

    this.addEventListener('keydown', this.onKeydown);
    this.addEventListener('focusout', this.onFocusOut);
    document.addEventListener('click', this.onDocumentClick);
  }

  disconnectedCallback() {
    this.removeEventListener('toggle', this.onToggle, true);
    this.removeEventListener('keydown', this.onKeydown);
    this.removeEventListener('focusout', this.onFocusOut);
    document.removeEventListener('click', this.onDocumentClick);
  }

  /** @returns {HTMLDetailsElement[]} */
  get openItems() {
    return [...this.querySelectorAll('details[open]')];
  }

  /**
   * @param {HTMLDetailsElement} [keep] - Left open, along with whatever it sits in and whatever sits in it.
   */
  closeAll(keep) {
    for (const item of this.openItems) {
      if (keep && (item === keep || item.contains(keep) || keep.contains(item))) continue;

      item.open = false;
    }
  }

  /**
   * @param {Event} event
   */
  onToggle = (event) => {
    const item = event.target;
    if (!(item instanceof HTMLDetailsElement) || !item.open) return;
    if (this.hasAttribute('data-exclusive')) this.closeAll(item);
    if (this.hasAttribute('data-keep-in-view')) this.keepInView(item);
  };

  /**
   * @param {HTMLDetailsElement} item - The <details> that has just opened.
   */
  keepInView = (item) => {
    const panel = item.querySelector(':scope > :not(summary)');
    if (!panel) return;

    item.style.removeProperty('--disclosure-shift');

    const { left, right } = panel.getBoundingClientRect();
    const pastEnd = right - document.documentElement.clientWidth;
    if (pastEnd <= 0 && left >= 0) return;

    const shift = pastEnd > 0 ? -pastEnd : -left;
    item.style.setProperty('--disclosure-shift', `${Math.round(shift)}px`);
  };

  /**
   * @param {KeyboardEvent} event
   */
  onKeydown = (event) => {
    if (event.key !== 'Escape') return;

    const item = /** @type {HTMLElement} */ (event.target).closest('details[open]');
    if (!item || !this.contains(item)) return;

    // Inside a <dialog>, an Escape that is not cancelled also closes the dialog.
    event.preventDefault();
    event.stopPropagation();
    item.open = false;
    item.querySelector('summary')?.focus();
  };

  /**
   * Pressing the mouse on words inside a panel (a filter's name) moves focus to the nearest focusable element around
   * the group, often the page's <main>: the shopper has not left, and closing then would swallow the click.
   * @param {FocusEvent} event
   */
  onFocusOut = (event) => {
    const next = /** @type {Node | null} */ (event.relatedTarget);
    if (next && !this.contains(next) && !next.contains(this)) this.closeAll();
  };

  /**
   * @param {MouseEvent} event
   */
  onDocumentClick = (event) => {
    if (!this.contains(/** @type {Node} */ (event.target))) this.closeAll();
  };
}

if (!customElements.get('disclosure-group')) {
  customElements.define('disclosure-group', DisclosureGroup);
}
