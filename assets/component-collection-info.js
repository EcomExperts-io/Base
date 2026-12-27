import { debounce } from './theme.js';

/**
 * <collection-info> — filtering, sorting and paging a product list without a page load.
 *
 * Wraps the list of the collection page and of the search page. A change to a
 * control marked `data-filters-control`, or a click on a link marked
 * `data-render-section-url` (a chosen filter's tag, "Clear all", a page
 * link), fetches the same section for the new address and swaps in every
 * element marked `data-results-region`, matched by id: the cards, the count,
 * the tags, the filter groups, the drawer's foot. The address follows, so the
 * result can be shared, reloaded, and walked with back and forward.
 *
 * What it keeps through a swap:
 *   - every choice: a tick made while an answer is on its way drops that
 *     answer, which would untick it, and asks again with all of them
 *   - focus: the control that was used gets it back; when that control is
 *     gone (a removed tag, a page link) the count line gets it
 *   - a filter group the shopper opened or closed
 *   - the status line `[data-results-status]`, which is outside every region
 *     and reads out the new count
 *
 * `data-section` is the section id. `data-layout="sidebar"` and
 * `"horizontal"` put the filter form and the sort field on the page from
 * 990px and in the filter drawer below it: the two are rendered once and
 * moved between the places marked `data-filters-slot` (`side-form` or
 * `bar-form`, `bar-sort`, `drawer-form`, `drawer-sort`). In the horizontal
 * layout the groups are dropdowns, so they close as the form comes back to
 * the bar. In the drawer layout the form and the sort field are rendered in
 * the drawer and never moved.
 *
 * @extends HTMLElement
 */
export class CollectionInfo extends HTMLElement {
  /** @type {AbortController | null} */
  abortController = null;

  /** The width from which the sidebar and horizontal layouts show the form on the page. */
  wide = window.matchMedia('(min-width: 990px)');

  /** The query string the list shows now; a history entry with another one is rendered. */
  search = window.location.search;

  /** The query string last asked for: ahead of `search` and of the address while its answer is on the way. */
  asked = window.location.search;

  applyLater = debounce(() => this.apply(), 300);

  connectedCallback() {
    this.addEventListener('change', this.onChange);
    this.addEventListener('click', this.onClick);
    this.addEventListener('submit', this.onSubmit);
    window.addEventListener('popstate', this.onPopState);
    this.wide.addEventListener('change', this.place);
    this.place();
  }

  disconnectedCallback() {
    this.removeEventListener('change', this.onChange);
    this.removeEventListener('click', this.onClick);
    this.removeEventListener('submit', this.onSubmit);
    window.removeEventListener('popstate', this.onPopState);
    this.wide.removeEventListener('change', this.place);
    this.abortController?.abort();
  }

  /** @returns {HTMLFormElement | null} */
  get form() {
    return this.querySelector('[data-filters-form]');
  }

  /** @returns {HTMLSelectElement | null} */
  get sort() {
    return this.querySelector('[data-filters-sort] select');
  }

  /** @returns {HTMLElement | null} The count line over the list. */
  get count() {
    return this.querySelector('[data-results-count]');
  }

  /** @returns {(HTMLElement & { isOpen: boolean, close: () => void }) | null} */
  get drawer() {
    return this.querySelector('overlay-dialog');
  }

  /** Sidebar and horizontal layouts: put the form and the sort field on the page or in the drawer, by the screen's width. */
  place = () => {
    const layout = this.dataset.layout;
    if (layout !== 'sidebar' && layout !== 'horizontal') return;

    const onPage = this.wide.matches;
    const pageSlot = layout === 'sidebar' ? 'side-form' : 'bar-form';
    const moved = this.move('[data-filters-form]', onPage ? pageSlot : 'drawer-form');
    this.move('[data-filters-sort]', onPage ? 'bar-sort' : 'drawer-sort');
    if (onPage) this.drawer?.close();
    if (!moved || layout !== 'horizontal') return;

    // The dropdowns start closed. In the bar they stay so; in the drawer a group with a choice in it opens, as it would in a list.
    for (const group of /** @type {NodeListOf<HTMLDetailsElement>} */ (this.querySelectorAll('details[data-filter-group]'))) {
      group.open = !onPage && Boolean(group.querySelector('input:checked, input[type="number"]:not(:placeholder-shown)'));
    }
  };

  /**
   * @param {string} selector - The element to move.
   * @param {string} slot - The name of the place it goes to.
   * @returns {boolean} Whether it moved.
   */
  move(selector, slot) {
    const element = this.querySelector(selector);
    const place = this.querySelector(`[data-filters-slot="${slot}"]`);
    if (!element || !place || element.parentElement === place) return false;

    place.append(element);
    return true;
  }

  /**
   * @param {Event} event
   */
  onChange = (event) => {
    const control = /** @type {HTMLElement} */ (event.target);
    if (!control.matches('[data-filters-control]')) return;

    // An answer still on its way knows nothing of this choice: drawn now, it would undo it.
    this.abortController?.abort();

    // A sort is one choice; ticks often come in twos and threes, so they wait a moment for the next one.
    if (control === this.sort) this.apply(true);
    else this.applyLater();
  };

  /**
   * Enter in a price field.
   * @param {SubmitEvent} event
   */
  onSubmit = (event) => {
    if (event.target !== this.form) return;

    event.preventDefault();
    this.apply();
  };

  /**
   * Loads a link marked `data-render-section-url` in place.
   * @param {MouseEvent} event
   */
  onClick = (event) => {
    const link = /** @type {HTMLElement | null} */ (
      /** @type {HTMLElement} */ (event.target).closest('[data-render-section-url]')
    );
    if (!link || !this.contains(link)) return;
    // A click that asks for a new tab or window is the browser's.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    const url = new URL(link.dataset.renderSectionUrl, window.location.origin);
    const toTop = Boolean(link.closest('.pagination'));
    if (toTop || !this.form) {
      this.render(url.search, { toTop });
      return;
    }

    // The link was drawn before any tick still waiting for its answer: the form knows both.
    this.release(url.searchParams);
    this.apply();
  };

  /**
   * Takes out of the form what a tag, or "Clear all", takes away: a choice the list was drawn with that is not in
   * the link's address.
   * @param {URLSearchParams} params - The link's address.
   */
  release(params) {
    for (const control of this.form.querySelectorAll('input[data-filters-control]')) {
      if (control.type === 'checkbox') {
        if (control.defaultChecked && !params.getAll(control.name).includes(control.value)) control.checked = false;
      } else if (control.defaultValue && !params.has(control.name)) {
        control.value = '';
      }
    }
  }

  onPopState = () => {
    if (window.location.search === this.search) return;

    this.render(window.location.search, { push: false });
  };

  /**
   * Builds the address the controls now describe, and loads it.
   * @param {boolean} [sorted] - The sort field was the control that changed.
   */
  apply(sorted = false) {
    const params = new URLSearchParams(this.asked);
    const keepSort = sorted || params.has('sort_by');

    for (const key of [...params.keys()]) {
      if (key.startsWith('filter.') || key === 'sort_by' || key === 'page') params.delete(key);
    }

    if (this.form) {
      for (const [key, value] of new FormData(this.form)) {
        // The address already holds the search terms and the kinds of result asked for, and an empty price field filters nothing.
        if (key === 'q' || key === 'type' || key === 'sort_by' || value === '') continue;

        params.append(key, /** @type {string} */ (value));
      }
    }

    if (keepSort && this.sort) params.set('sort_by', this.sort.value);

    const search = params.toString();
    this.render(search ? `?${search}` : '');
  }

  /**
   * Fetches this section for a query string and swaps in every region.
   * @param {string} search - The query string, with its question mark, or an empty string.
   * @param {{ push?: boolean, toTop?: boolean }} [options] - `push: false` when the address already changed (back, forward); `toTop` after a page link.
   */
  async render(search, { push = true, toTop = false } = {}) {
    this.abortController?.abort();
    this.abortController = new AbortController();
    const { signal } = this.abortController;
    this.asked = search;

    const address = new URL(window.location.pathname, window.location.origin);
    address.search = search;
    const request = new URL(address);
    request.searchParams.set('section_id', this.dataset.section);

    this.setBusy(true);

    try {
      const response = await fetch(request, { signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const html = new DOMParser().parseFromString(await response.text(), 'text/html');
      const focused = this.describeFocus();

      this.swap(html);
      if (push) window.history.pushState({}, '', address);
      this.search = window.location.search;

      this.restoreFocus(focused, toTop);
      this.announce();
      this.setBusy(false);
    } catch (error) {
      if (error.name === 'AbortError') return;

      // The list could not be redrawn in place: the address still leads to it.
      console.error(error);
      window.location.assign(address);
    }
  }

  /**
   * @param {boolean} busy
   */
  setBusy(busy) {
    this.querySelector('[data-results-grid]')?.setAttribute('aria-busy', String(busy));
  }

  /**
   * Replaces what each region holds by what its counterpart in the fetched section holds.
   * @param {Document} html - The fetched section.
   */
  swap(html) {
    for (const region of this.querySelectorAll('[data-results-region], [data-filters-groups], [id^="FiltersFoot-"]')) {
      const source = region.id ? html.getElementById(region.id) : null;
      if (!source) continue;

      // A filter group the shopper opened or closed stays that way.
      const open = new Map(
        [...region.querySelectorAll('details[data-filter-group]')].map((group) => [group.dataset.filterGroup, group.open])
      );
      region.innerHTML = source.innerHTML;
      for (const group of region.querySelectorAll('details[data-filter-group]')) {
        if (open.has(group.dataset.filterGroup)) group.open = open.get(group.dataset.filterGroup);
      }
    }

    const sort = html.querySelector('[data-filters-sort] select');
    if (sort && this.sort) this.sort.value = /** @type {HTMLSelectElement} */ (sort).value;
  }

  /**
   * What has focus before a swap, in a form that still finds it after one.
   * @returns {{ id: string, name: string | null, value: string | null } | null}
   */
  describeFocus() {
    const element = document.activeElement;
    if (!element || !this.contains(element)) return null;

    return { id: element.id, name: element.getAttribute('name'), value: element.getAttribute('value') };
  }

  /**
   * Gives focus back to the control that was used, or to the count line when it is gone.
   * @param {{ id: string, name: string | null, value: string | null } | null} focused
   * @param {boolean} toTop - Go to the top of the list whatever had focus: a new page was loaded.
   */
  restoreFocus(focused, toTop) {
    if (toTop) {
      this.querySelector('.results-bar')?.scrollIntoView({ block: 'start' });
      this.count?.focus({ preventScroll: true });
      return;
    }

    if (!focused || this.contains(document.activeElement)) return;

    // A tick box is found by its filter and value: its place in the list, and so its id, can change.
    let target = null;
    if (focused.name && focused.value !== null) {
      target = [...this.querySelectorAll(`[name="${CSS.escape(focused.name)}"]`)].find(
        (element) => element.getAttribute('value') === focused.value
      );
    }
    if (!target && focused.id) target = this.querySelector(`#${CSS.escape(focused.id)}`);
    if (!target || target.disabled) {
      target = this.drawer?.isOpen ? this.drawer.querySelector('[data-dialog-close]') : this.count;
    }

    target?.focus({ preventScroll: true });
  }

  /** Copies the new count into the status line, which sits outside everything that is re-rendered. */
  announce() {
    const status = this.querySelector('[data-results-status]');
    if (status && this.count) status.textContent = this.count.textContent.trim();
  }
}

if (!customElements.get('collection-info')) {
  customElements.define('collection-info', CollectionInfo);
}
