/**
 * <show-more> — a long list that starts short.
 *
 * Items marked `data-show-more-item` are hidden until the element has the
 * `expanded` attribute; the stylesheet does the hiding, this element only
 * flips the attribute, keeps the button's label and `aria-expanded` in step,
 * and remembers the choice for the visit.
 *
 * Remembering matters because filter lists are re-rendered after every
 * change: without it, a list the shopper expanded would snap shut each time
 * they ticked a box.
 *
 *   <show-more data-key="colour" data-more-text="Show more" data-less-text="Show less">
 *     <label>…</label>
 *     <label data-show-more-item>…</label>
 *     <button type="button" data-show-more-toggle aria-expanded="false">
 *       <span data-show-more-label>Show more</span>
 *     </button>
 *   </show-more>
 *
 * @extends HTMLElement
 */
export class ShowMore extends HTMLElement {
  connectedCallback() {
    this.addEventListener('click', this.onClick);
    this.setExpanded(this.stored);
  }

  disconnectedCallback() {
    this.removeEventListener('click', this.onClick);
  }

  /** @returns {string} Where this list's choice is kept for the visit. */
  get storageKey() {
    return `show-more:${this.dataset.key}`;
  }

  /** @returns {boolean} */
  get stored() {
    try {
      return window.sessionStorage.getItem(this.storageKey) === 'true';
    } catch (error) {
      return false;
    }
  }

  /**
   * @param {boolean} expanded
   */
  setExpanded(expanded) {
    this.toggleAttribute('expanded', expanded);

    const toggle = this.querySelector('[data-show-more-toggle]');
    toggle?.setAttribute('aria-expanded', String(expanded));

    const label = this.querySelector('[data-show-more-label]');
    if (label) label.textContent = expanded ? this.dataset.lessText : this.dataset.moreText;
  }

  /**
   * @param {MouseEvent} event
   */
  onClick = (event) => {
    if (!(/** @type {HTMLElement} */ (event.target).closest('[data-show-more-toggle]'))) return;

    const expanded = !this.hasAttribute('expanded');
    this.setExpanded(expanded);

    try {
      window.sessionStorage.setItem(this.storageKey, String(expanded));
    } catch (error) {
      // Storage can be unavailable (private mode, blocked cookies); the list still works for this render.
    }
  };
}

if (!customElements.get('show-more')) {
  customElements.define('show-more', ShowMore);
}
