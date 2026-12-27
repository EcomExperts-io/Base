/**
 * <product-info> — the product page's buy box and gallery.
 *
 * Choosing a variant fetches this section for it and swaps in the parts that
 * depend on the variant. A part opts in with `data-variant-part` and an id
 * that is the same in every render: price, SKU, stock line, the picker, the
 * add to cart bar, the quantity rules and the gallery's sale tag do
 * (blocks/_product-*.liquid). The gallery (<media-gallery>) is asked to show
 * the variant's own picture. The address bar follows the variant, except
 * where `data-update-url="false"` says not to: the featured product section,
 * and quick add, where the section id also carries a `-modal` marker that is
 * mapped back before the request.
 *
 * Once the parts are swapped it announces the variant with `variant:change`
 * on document (`detail.variant`, the variant's JSON), for any block in
 * another section that follows the variant.
 *
 * `data-section` is the section id and `data-url` the product's address.
 * Every block is optional; the element works with any of them left out.
 *
 * @extends HTMLElement
 */
export class ProductInfo extends HTMLElement {
  abortController = undefined;

  constructor() {
    super();
  }

  connectedCallback() {
    this.addEventListener('change', this.onChange);
    this.addEventListener('click', this.onClick);
    this.addEventListener('keydown', this.onKeydown);
    this.addEventListener('submit', this.onSubmit);
    document.addEventListener('cart:change', this.onCartSettled);
    document.addEventListener('cart:error', this.onCartSettled);
  }

  disconnectedCallback() {
    this.removeEventListener('change', this.onChange);
    this.removeEventListener('click', this.onClick);
    this.removeEventListener('keydown', this.onKeydown);
    this.removeEventListener('submit', this.onSubmit);
    document.removeEventListener('cart:change', this.onCartSettled);
    document.removeEventListener('cart:error', this.onCartSettled);
    this.abortController?.abort();
  }

  /**
   * The cart engine disables the bar while it adds. `aria-busy` says why, so
   * the bar keeps its colours and does not read as sold out.
   * @param {SubmitEvent} event
   */
  onSubmit = (event) => {
    const form = /** @type {HTMLFormElement} */ (event.target);
    if (!(form.getAttribute('action') || '').includes('/cart/add')) return;

    form.querySelector('button[name="add"]')?.setAttribute('aria-busy', 'true');
  };

  /** The cart engine answered, with a change or an error. */
  onCartSettled = () => {
    this.querySelector('button[name="add"][aria-busy]')?.removeAttribute('aria-busy');
  };

  /**
   * One listener for the whole element, so a part that is re-rendered needs no new one.
   * @param {Event} event
   */
  onChange = (event) => {
    const target = /** @type {HTMLElement} */ (event.target);

    if (target.closest('variant-selector')) {
      this.onVariantChange(event);
      return;
    }

    if (target.closest('quantity-selector')) {
      this.onQuantitySelectorEvent(event);
      return;
    }
  };

  /**
   * @param {MouseEvent} event
   */
  onClick = (event) => {
    const button = /** @type {HTMLElement} */ (event.target).closest('quantity-selector button');
    if (button) this.onQuantitySelectorEvent(event);
  };

  /**
   * Enter on a select of the dropdown picker only settles the choice. A
   * select tied to the form by its `form` attribute would otherwise submit
   * the form in a desktop browser and add the product to the cart.
   * @param {KeyboardEvent} event
   */
  onKeydown = (event) => {
    if (event.key !== 'Enter') return;
    if (!(event.target instanceof HTMLSelectElement)) return;
    if (!event.target.closest('variant-selector')) return;

    event.preventDefault();
  };

  /** @returns {HTMLElement | null} */
  get variantSelector() {
    return this.querySelector('variant-selector');
  }

  /** @returns {HTMLElement | null} */
  get quantitySelector() {
    return this.querySelector('quantity-selector');
  }

  /** @returns {string[]} The ids of the option values chosen in the picker. */
  get selectedOptionValues() {
    if (this.variantSelector.dataset.pickerType === 'dropdown') {
      const list = Array.from(this.variantSelector.querySelectorAll('select')).map(
        (select) => select.options[select.selectedIndex].dataset.optionValueId
      );
      return list;
    } else {
      const list = Array.from(this.variantSelector.querySelectorAll('fieldset input:checked')).map(
        ({ dataset }) => dataset.optionValueId
      );
      return list;
    }
  }

  /**
   * @param {Document} html - The fetched section.
   * @returns {Object | null} The variant it was rendered for.
   */
  getSelectedVariant(html) {
    const selectedVariant = html.querySelector('[data-selected-variant]')?.innerHTML;
    return !!selectedVariant ? JSON.parse(selectedVariant) : null;
  }

  /**
   * @param {Event} e - A change in the picker; an option value of another product carries `data-product-url`.
   */
  onVariantChange(e) {
    const productUrlChanged = e.target?.dataset?.productUrl ? (e.target?.dataset?.productUrl !== this.dataset.url) : false;
    const productUrl = e.target?.dataset?.productUrl || this.dataset.url;
    this.renderSection(productUrlChanged, productUrl);
  }

  /**
   * Steps the quantity with the plus and minus buttons, and corrects a typed number.
   * @param {Event} e
   */
  onQuantitySelectorEvent(e) {
    const quantityInput = this.quantitySelector.querySelector('input[type="number"]');
    const step = parseInt(quantityInput.getAttribute('step')) || 1;
    let value = parseInt(quantityInput.value);

    const button = /** @type {HTMLElement} */ (e.target).closest('button');
    if (button?.getAttribute('name') === 'minus') value -= step;
    if (button?.getAttribute('name') === 'plus') value += step;

    this.setQuantity(quantityInput, value);
  }

  /**
   * Keeps the quantity inside the variant's quantity rule: a multiple of its
   * increment, no lower than its minimum and no higher than its maximum.
   *
   * @param {HTMLInputElement} quantityInput
   * @param {number} value
   */
  setQuantity(quantityInput, value) {
    const minValue = parseInt(quantityInput.getAttribute('min')) || 1;
    const maxValue = parseInt(quantityInput.getAttribute('max')) || Infinity;
    const step = parseInt(quantityInput.getAttribute('step')) || 1;
    const stepped = Math.floor((Number.isNaN(value) ? minValue : value) / step) * step;

    quantityInput.value = Math.min(Math.max(stepped, minValue), maxValue);
  }

  /**
   * A quantity rule belongs to the variant: the new variant's limits replace
   * the old ones, and the quantity already chosen is kept when they allow it.
   *
   * @param {Document} html
   */
  updateQuantityRule(html) {
    const source = html.querySelector('quantity-selector input[type="number"]');
    const quantityInput = this.quantitySelector?.querySelector('input[type="number"]');
    if (!source || !quantityInput) return;

    for (const name of ['min', 'max', 'step']) {
      if (source.hasAttribute(name)) {
        quantityInput.setAttribute(name, source.getAttribute(name));
      } else {
        quantityInput.removeAttribute(name);
      }
    }

    this.setQuantity(quantityInput, parseInt(quantityInput.value));
  }

  /**
   * Shows the variant's own media in the gallery.
   * @param {number} [variantFeaturedMediaId]
   */
  updateMedia(variantFeaturedMediaId) {
    if (!variantFeaturedMediaId) return;

    this.querySelector('media-gallery')?.show(variantFeaturedMediaId);
  }

  /**
   * @param {number} [variantId] - Written to the address bar as `?variant=`, on product pages only.
   */
  updateURL(variantId) {
    // The featured product section and quick add show a product on another page's address.
    if (this.dataset.updateUrl === 'false') return;

    if (!window.location.pathname.includes('/products/')) return;
    window.history.replaceState({}, '', `${this.dataset.url}${variantId ? `?variant=${variantId}` : ''}`);
  }

  /**
   * Brings every part that depends on the variant up to date: its content and
   * its classes are taken from the part with the same id in the fetched section.
   * @param {Document} html - The fetched section.
   */
  updateVariantParts(html) {
    // An arrow key in the pills both chooses and focuses; the swap below replaces the focused
    // radio, so focus goes back to the control with the same id, or it would drop to the page.
    const focused = /** @type {HTMLElement | null} */ (document.activeElement);
    const focusedId = focused && focused.id && this.contains(focused) ? focused.id : '';

    for (const part of this.querySelectorAll('[data-variant-part]')) {
      const source = part.id ? html.getElementById(part.id) : null;
      if (!source) continue;

      part.innerHTML = source.innerHTML;
      part.className = source.className;
    }

    if (!focusedId || this.contains(document.activeElement)) return;

    /** @type {HTMLElement | null} */ (this.querySelector(`#${CSS.escape(focusedId)}`))?.focus({ preventScroll: true });
  }

  /**
   * Writes the variant to the hidden `id` field of this product's forms, then says so.
   * Setting a value fires nothing by itself, and Shopify's Shop Pay Installments
   * banner follows a `change` on its form's field: without one it keeps quoting
   * the variant the page opened on. Every field is written before any event
   * goes out, so a listener never reads one form ahead of the other.
   * @param {number} [variantId]
   */
  updateVariantInputs(variantId) {
    const inputs = this.querySelectorAll('input[data-selected-variant-id]');

    for (const input of inputs) {
      input.value = variantId ?? '';
    }

    for (const input of inputs) {
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  /**
   * Holds or releases the add to cart button while a variant is being fetched.
   * Only a button this method disabled is released, so a sold-out one stays off.
   * @param {boolean} busy
   */
  setAddToCartBusy(busy) {
    for (const button of this.querySelectorAll('button[name="add"]')) {
      if (busy && !button.disabled) {
        button.disabled = true;
        button.dataset.variantPending = '';
      } else if (!busy && 'variantPending' in button.dataset) {
        button.disabled = false;
        delete button.dataset.variantPending;
      }
    }
  }

  /**
   * The chosen variant could not be loaded, and the form still holds the one before it. The picker goes back
   * to that one, so the button never adds something else than what is chosen, and the form says that it
   * failed. The same value can then be pressed again: a value that is already chosen fires no `change`.
   */
  undoChoice() {
    for (const input of this.variantSelector?.querySelectorAll('input') ?? []) input.checked = input.defaultChecked;
    for (const option of this.variantSelector?.querySelectorAll('option') ?? []) option.selected = option.defaultSelected;

    this.showError(document.getElementById('cart-data')?.dataset.error);
  }

  /**
   * @param {string} [message] - Nothing takes the last message away.
   */
  showError(message = '') {
    const error = this.querySelector('.product-form__error');
    if (error) error.textContent = message;
  }

  /**
   * Fetches the section for the chosen option values and updates the page from it.
   * @param {boolean} productUrlChanged - True when the chosen value belongs to another product, which replaces the whole element.
   * @param {string} productUrl
   */
  renderSection(productUrlChanged, productUrl) {
    this.abortController?.abort();
    this.abortController = new AbortController();

    // Until the new variant is in the form, the button would add the old one: a keyboard
    // user can change the option and press Enter before the answer is back. A disabled
    // button also stops Enter from submitting the form. The fetched button replaces it.
    this.setAddToCartBusy(true);
    this.showError();

    // If the section is in a modal, use the original section id without the modal suffix
    const sectionId = this.dataset.updateUrl === 'false' ? this.dataset.section.split('-modal')[0] : this.dataset.section;
    fetch(`${productUrl}?option_values=${this.selectedOptionValues}&section_id=${sectionId}`, {
      signal: this.abortController.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        return response.text();
      })
      .then((responseText) => {
        // If the section is in a modal, replace the original section id with the modal section id
        if (this.dataset.updateUrl === 'false') {
          responseText = responseText.replaceAll(this.dataset.section.split('-modal')[0], this.dataset.section);
        }

        // Parse the response text into an HTML document
        const html = new DOMParser().parseFromString(responseText, 'text/html');
        // A parsed page has scripts off, so a <noscript> in it is real markup: the variant list
        // would become a second `id` field, sent last, and Shopify would add the variant it names.
        for (const fallback of html.querySelectorAll('noscript')) fallback.remove();
        const productInfo = html.querySelector('product-info');
        // A page that is not the section, such as the store's password page, would empty the form's variant.
        if (!productInfo) throw new Error('No <product-info> in the answer');

        const variant = this.getSelectedVariant(html);
        if (productUrlChanged) {
          // If the product url has changed, replace the current section with the new section
          this.replaceWith(productInfo);
          productInfo.updateURL(variant?.id);
        } else {
          this.updateMedia(variant?.featured_media?.id);
          this.updateURL(variant?.id);
          this.updateVariantInputs(variant?.id);
          this.updateVariantParts(html);
          this.setAddToCartBusy(false);
          this.updateQuantityRule(html);
          this.querySelector('selling-plans-widget')?.update();
          this.querySelector('pickup-availability')?.update(variant);
          if (variant) document.dispatchEvent(new CustomEvent('variant:change', { detail: { variant } }));
        }
      })
      .catch((error) => {
        // An aborted request was replaced by a newer one, which still holds the button.
        if (error.name === 'AbortError') return;

        console.error(error);
        this.undoChoice();
        this.setAddToCartBusy(false);
      });
  }
}

if (!customElements.get('product-info')) {
  customElements.define('product-info', ProductInfo);
}