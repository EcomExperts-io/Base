import { debounce } from './theme.js';

/**
 * <predictive-search> — results while the shopper types, in the header's search panel.
 *
 * After a short pause in the typing it asks Shopify for the
 * `predictive-results` section and puts it in the list box
 * (`[data-predictive-list]`). A new request cancels the one before it, and
 * closing the results cancels the request in flight, so an old answer can
 * never reopen the list.
 *
 * The field is the list box's combobox. Arrow down and up walk every result
 * and the closing "Search for …" link, marking one with `aria-selected` and
 * naming it in the field's `aria-activedescendant`; Enter opens the marked
 * one, or sends the form when none is. Typing clears the mark. Each result
 * is a real link, so Tab and a pointer reach it too.
 *
 * The number of results is copied into the status line
 * (`[data-predictive-status]`), which sits outside the list and is never
 * re-rendered. While the first answer is on its way the list says
 * `data-searching-text`.
 *
 * It lives inside an <overlay-dialog>: the dialog owns opening, the click
 * away and giving focus back. Escape closes the dialog from here, because a
 * search field's own Escape would only empty the field.
 *
 * Without `data-url` (suggestions turned off) it does nothing but close on Escape.
 *
 * @extends HTMLElement
 */
export class PredictiveSearch extends HTMLElement {
  /** @type {AbortController | null} */
  abortController = null;

  isOpen = false;

  connectedCallback() {
    this.onInput = debounce(() => this.search(), 300);

    this.addEventListener('keydown', this.onKeydown);
    this.dialog?.addEventListener('dialog:close', this.close);
    if (!this.dataset.url) return;

    this.input?.addEventListener('input', this.onInput);
    this.input?.addEventListener('focus', this.onFocus);
  }

  disconnectedCallback() {
    this.removeEventListener('keydown', this.onKeydown);
    this.dialog?.removeEventListener('dialog:close', this.close);
    this.input?.removeEventListener('input', this.onInput);
    this.input?.removeEventListener('focus', this.onFocus);
    this.abortController?.abort();
  }

  /** @returns {HTMLInputElement | null} */
  get input() {
    return this.querySelector('input[type="search"]');
  }

  /** @returns {HTMLElement | null} The list box the results are put in. */
  get list() {
    return this.querySelector('[data-predictive-list]');
  }

  /** @returns {HTMLElement | null} What is shown and hidden: the list box and its frame. */
  get body() {
    return this.querySelector('[data-predictive-body]');
  }

  /** @returns {HTMLElement | null} */
  get status() {
    return this.querySelector('[data-predictive-status]');
  }

  /** @returns {(HTMLElement & { close: () => void }) | null} The search panel. */
  get dialog() {
    return this.closest('overlay-dialog');
  }

  /** @returns {HTMLElement[]} Every result, in the order the keys walk them. */
  get options() {
    return [...(this.list?.querySelectorAll('[role="option"]') ?? [])];
  }

  /** @returns {HTMLElement | null} The result the arrow keys have marked. */
  get active() {
    return this.list?.querySelector('[role="option"][aria-selected="true"]') ?? null;
  }

  /** Asks for results for the typed term and shows them; an empty field closes the list. */
  async search() {
    if (!this.input || !this.list) return;

    const term = this.input.value.trim();

    if (!term) {
      this.list.replaceChildren();
      this.close();
      return;
    }

    this.abortController?.abort();
    this.abortController = new AbortController();
    if (!this.isOpen) this.showSearching();

    const url = new URL(this.dataset.url, window.location.origin);
    url.searchParams.set('q', term);
    url.searchParams.set('section_id', 'predictive-results');
    url.searchParams.set('resources[type]', 'query,product,article,page');
    url.searchParams.set('resources[limit]', '4');
    url.searchParams.set('resources[limit_scope]', 'each');

    try {
      const response = await fetch(url, { signal: this.abortController.signal });
      if (!response.ok) throw new Error(`Predictive search: ${response.status}`);

      const section = new DOMParser().parseFromString(await response.text(), 'text/html');
      const results = section.querySelector('.predictive-results');
      if (!results) throw new Error('Predictive search: no results in the answer');

      this.list.replaceChildren(results);
      this.setActive(null);
      this.open();
      this.announce(results.dataset.predictiveStatus ?? '');
    } catch (error) {
      if (error.name === 'AbortError') return;

      // The form still works: Enter runs the full search.
      console.error(error);
      this.close();
    }
  }

  /** Shows the list and reports it as expanded. */
  open() {
    if (!this.body || !this.input) return;

    this.list?.removeAttribute('aria-busy');
    this.body.hidden = false;
    this.input.setAttribute('aria-expanded', 'true');
    this.isOpen = true;
  }

  /** Hides the list and cancels the request in flight; every way of dismissing it comes through here. */
  close = () => {
    this.abortController?.abort();
    this.list?.removeAttribute('aria-busy');
    this.announce('');
    if (!this.isOpen) return;

    this.setActive(null);
    if (this.body) this.body.hidden = true;
    this.input?.setAttribute('aria-expanded', 'false');
    this.isOpen = false;
  };

  /** The first answer is on its way: the list says so, in words and to assistive technology. */
  showSearching() {
    if (!this.list || !this.body) return;

    const line = document.createElement('p');
    line.className = 'predictive-search__searching';
    line.textContent = this.dataset.searchingText ?? '';
    this.list.replaceChildren(line);
    this.list.setAttribute('aria-busy', 'true');
    this.body.hidden = false;
    this.announce(line.textContent);
  }

  /**
   * @param {string} message - Read out by the status line.
   */
  announce(message) {
    if (this.status) this.status.textContent = message;
  }

  /**
   * Marks one result as the one Enter will open, or none.
   * @param {HTMLElement | null} option
   */
  setActive(option) {
    this.active?.removeAttribute('aria-selected');

    if (!option) {
      this.input?.removeAttribute('aria-activedescendant');
      return;
    }

    option.setAttribute('aria-selected', 'true');
    this.input?.setAttribute('aria-activedescendant', option.id);
    option.scrollIntoView({ block: 'nearest' });
  }

  /**
   * Moves the mark one result down or up, around the ends.
   * @param {1 | -1} step
   */
  move(step) {
    const options = this.options;
    if (!options.length) return;

    const index = options.indexOf(this.active);
    const next = index === -1 ? (step === 1 ? 0 : options.length - 1) : (index + step + options.length) % options.length;
    this.setActive(options[next]);
  }

  /** Brings the results back for a term that is already in the field. */
  onFocus = () => {
    if (this.input?.value.trim() && !this.isOpen) this.search();
  };

  /**
   * @param {KeyboardEvent} event
   */
  onKeydown = (event) => {
    if (event.key === 'Escape') {
      // A search field's own Escape empties it and keeps the panel open: close the panel, keep the term.
      event.preventDefault();
      this.close();
      this.dialog?.close();
      return;
    }

    if (event.target !== this.input || !this.isOpen) return;

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      this.move(event.key === 'ArrowDown' ? 1 : -1);
      return;
    }

    if (event.key === 'Enter' && this.active) {
      event.preventDefault();
      this.active.click();
    }
  };
}

if (!customElements.get('predictive-search')) {
  customElements.define('predictive-search', PredictiveSearch);
}
