/**
 * <menu-fold> — a list that folds under its heading on a phone only.
 *
 * It wraps one native <details> that the markup renders open. Below 750px
 * the element closes it once, and the <summary> works as usual. From 750px
 * it holds the list open and takes the <summary> out of play: no focus stop,
 * and a click does not close it, because there the heading is only a heading.
 *
 * @extends HTMLElement
 */
export class MenuFold extends HTMLElement {
  wide = window.matchMedia('(min-width: 750px)');

  connectedCallback() {
    this.wide.addEventListener('change', this.apply);
    this.addEventListener('click', this.onClick);
    this.apply();
  }

  disconnectedCallback() {
    this.wide.removeEventListener('change', this.apply);
    this.removeEventListener('click', this.onClick);
  }

  /** @returns {HTMLDetailsElement | null} */
  get details() {
    return this.querySelector('details');
  }

  /** Open and inert as a control from 750px; closed, and a control again, below it. */
  apply = () => {
    const details = this.details;
    const summary = details?.querySelector('summary');
    if (!details || !summary) return;

    details.open = this.wide.matches;

    if (this.wide.matches) summary.setAttribute('tabindex', '-1');
    else summary.removeAttribute('tabindex');
  };

  /**
   * @param {MouseEvent} event
   */
  onClick = (event) => {
    if (!this.wide.matches) return;
    if (/** @type {HTMLElement} */ (event.target).closest('summary')) event.preventDefault();
  };
}

if (!customElements.get('menu-fold')) {
  customElements.define('menu-fold', MenuFold);
}
