/**
 * <selling-plans-widget> — the purchase options of a product sold by subscription.
 *
 * Each variant has its own group of radio buttons (one-time purchase and its
 * selling plans); only the group of the selected variant is shown. The chosen
 * plan's id is written to a hidden `selling_plan` field in every add to cart
 * form, and the price in the buy box follows the chosen option.
 *
 * Markup is the `subscription` block in sections/product.liquid.
 *
 * @extends HTMLElement
 */
export class SellingPlansWidget extends HTMLElement {
  constructor() {
    super();
  }

  connectedCallback() {
    this.enablePerformanceObserver();
    this.appendSellingPlanInputs();
    this.updateSellingPlanInputsValues();
    this.listenToVariantChange();
    this.addEventListener('change', this.onPurchaseOptionChange);
    this.updatePrice();
  }

  disconnectedCallback() {
    this.removeEventListener('change', this.onPurchaseOptionChange);
  }

  /** @returns {HTMLElement | null} The <product-info> this widget belongs to. */
  get rootElement() {
    return this.closest('product-info');
  }

  /*
    We are careful to target the correct form, as there are instances when we encounter an installment form that we specifically aim to avoid interacting with.
  */
  get variantIdInput() {
    const forms = this.addToCartForms;
    return (
      forms[1]?.querySelector(`input[name="id"]`) ||
      forms[1]?.querySelector(`select[name="id"]`) ||
      forms[0]?.querySelector(`input[name="id"]`) ||
      forms[0]?.querySelector(`select[name="id"]`)
    );
  }

  /** @returns {HTMLElement | null} The price in the buy box. */
  get priceElement() {
    return this.rootElement.querySelector('[data-price]');
  }

  /** @returns {HTMLElement | null} The group of purchase options for the selected variant. */
  get visibleSellingPlanForm() {
    return this.querySelector(`div[data-variant-id^="${this.variantIdInput?.value}"]`);
  }

  /** @returns {HTMLInputElement | null} The hidden field that carries the chosen plan's id. */
  get sellingPlanInput() {
    return this.rootElement.querySelector('.selected-selling-plan-id');
  }

  /** @returns {NodeListOf<HTMLFormElement>} */
  get addToCartForms() {
    return this.rootElement.querySelectorAll('[action*="/cart/add"]');
  }

  /*
    To enable the addition of a selling plan to a cart, it's necessary to include an input with the name "selling_plan", which will carry the selling ID as its value. When a buyer clicks on 'add to cart', the appropriate selling plan ID is added to their cart.
  */
  appendSellingPlanInputs() {
    this.addToCartForms.forEach((addToCartForm) => {
      addToCartForm.appendChild(this.sellingPlanInput.cloneNode());
    });
  }

  /**
   * @param {HTMLElement | null} sellingPlanFormForSelectedVariant
   */
  showSellingPlanForm(sellingPlanFormForSelectedVariant) {
    sellingPlanFormForSelectedVariant?.classList?.remove('selling_plan_theme_integration--hidden');
  }

  /**
   * @param {NodeListOf<HTMLElement>} sellingPlanFormsForUnselectedVariants
   */
  hideSellingPlanForms(sellingPlanFormsForUnselectedVariants) {
    sellingPlanFormsForUnselectedVariants.forEach((element) => {
      element.classList.add('selling_plan_theme_integration--hidden');
    });
  }

  /*
    Each product variant comes with a selling plan selection box that the buyer can interact with.
    When a buyer chooses a different variant, we ensure that only the relevant selling plan selection box is displayed.
    This guarantees that only the selling plan associated with the selected variant is shown.
  */
  handleSellingPlanFormVisibility() {
    const sellingPlanFormForSelectedVariant = this.rootElement.querySelector(`div[data-variant-id="${this.variantIdInput.value}"]`);
    const sellingPlanFormsForUnselectedVariants = this.rootElement.querySelectorAll(
      `.selling_plan_theme_integration:not([data-variant-id="${this.variantIdInput.value}"])`,
    );
    this.showSellingPlanForm(sellingPlanFormForSelectedVariant);
    this.hideSellingPlanForms(sellingPlanFormsForUnselectedVariants);
  }

  /**
   * Called by <product-info> once a new variant is in the form and its price
   * is swapped in, before the add to cart bar is totalled. The observer below
   * watches the id field's attributes, and the form sets its value, which is
   * not one: without this call the bar read the old variant's option price.
   */
  update() {
    this.handleVariantChange();
    this.updatePrice();
  }

  /** Shows the new variant's purchase options and carries its chosen plan into the forms. */
  handleVariantChange() {
    this.handleSellingPlanFormVisibility();
    this.updateSellingPlanInputsValues();
  }

  /*
    The functions listenToVariantChange() and listenToAddToCartForms() are implemented to track when a product variant is altered or when the product form is updated.
    The identification of the variant is crucial as it dictates which selling plan box should be displayed.
  */
  listenToVariantChange() {
    this.listenToAddToCartForms();
    if (this.variantIdInput?.tagName === 'INPUT') {
      const variantIdObserver = new MutationObserver((mutationList) => {
        mutationList.forEach(() => {
          this.handleVariantChange();
        });
      });

      variantIdObserver.observe(this.variantIdInput, {
        attributes: true,
      });
    }
  }

  /** A change inside an add to cart form may be a new variant. */
  listenToAddToCartForms() {
    this.addToCartForms.forEach((addToCartForm) => {
      addToCartForm.addEventListener('change', () => {
        this.handleVariantChange();
      });
    });
  }

  /** @returns {string | undefined} The chosen option's price, already formatted. */
  get selectedPurchaseOptionPrice() {
    return this.selectedPurchaseOption?.dataset.variantPrice;
  }

  /** @returns {string | undefined} The chosen option's compare-at price, already formatted. */
  get selectedPurchaseOptionComparedAtPrice() {
    return this.selectedPurchaseOption?.dataset.variantCompareAtPrice;
  }

  /*
    A purchase option with a compare-at price different from its price is discounted: the price shows the option's
    price with the compare-at price struck through beside it. Any other option shows the price the server rendered.
    The handles are the price snippet's (snippets/component-product-price.liquid).
  */
  updatePrice() {
    const price = this.priceElement;
    if (!price) return;

    const current = price.querySelector('[data-price-current]');
    const was = price.querySelector('[data-price-was]');
    const compare = price.querySelector('[data-price-compare]');
    const label = price.querySelector('[data-price-label]');
    if (!current || !was || !compare) return;

    // Remember what the server rendered, once, so it can be put back when a discounted option is deselected.
    if (current.dataset.rendered === undefined) {
      current.dataset.rendered = current.innerHTML;
      compare.dataset.rendered = compare.innerHTML;
      was.dataset.rendered = was.hidden ? 'hidden' : 'shown';
    }

    const optionPrice = this.selectedPurchaseOptionPrice;
    const optionCompareAtPrice = this.selectedPurchaseOptionComparedAtPrice;
    const discounted = Boolean(optionCompareAtPrice) && optionCompareAtPrice !== optionPrice;

    if (discounted) {
      current.innerHTML = optionPrice;
      compare.innerHTML = optionCompareAtPrice;
      was.hidden = false;
    } else {
      current.innerHTML = current.dataset.rendered;
      compare.innerHTML = compare.dataset.rendered;
      was.hidden = was.dataset.rendered === 'hidden';
    }

    const onSale = !was.hidden;
    price.classList.toggle('price--on-sale', onSale);

    const saleBadge = price.querySelector('[data-price-sale-badge]');
    if (saleBadge) saleBadge.hidden = !onSale;
    if (label) label.textContent = onSale ? label.dataset.saleLabel : label.dataset.regularLabel;
  }

  /** @returns {NodeListOf<HTMLInputElement>} Every hidden plan field, one per add to cart form. */
  get sellingPlanInputs() {
    return this.rootElement.querySelectorAll('.selected-selling-plan-id');
  }

  /** Writes the chosen plan's id to every hidden plan field. */
  updateSellingPlanInputsValues() {
    this.sellingPlanInputs.forEach((sellingPlanInput) => {
      sellingPlanInput.value = this.sellingPlanInputValue;
    });
  }

  /** @returns {string | null} The chosen plan's id; null for a one-time purchase. */
  get sellingPlanInputValue() {
    return this.selectedPurchaseOption?.dataset.sellingPlanId ?? null;
  }

  /** @returns {HTMLInputElement | null | undefined} The checked radio button in the visible group. */
  get selectedPurchaseOption() {
    return this.visibleSellingPlanForm?.querySelector('input[type="radio"]:checked');
  }

  /** A purchase option was chosen: carry its plan into the forms and show its price. */
  handleRadioButtonChange() {
    this.updateSellingPlanInputsValues();
    this.updatePrice();
  }

  /**
   * One listener for the whole widget. A listener on each radio button, added
   * again at every variant change, piled up: the tenth variant chosen ran ten
   * of them for one click.
   * @param {Event} event
   */
  onPurchaseOptionChange = (event) => {
    if (!(event.target instanceof HTMLInputElement) || event.target.type !== 'radio') return;

    this.handleRadioButtonChange();
  };

  /** Watches for the variant request finishing, which re-renders the price, and applies the chosen option to it again. */
  enablePerformanceObserver() {
    const performanceObserver = new PerformanceObserver((list) => {
      list.getEntries().forEach((entry) => {
        if (entry.initiatorType !== 'fetch') return;

        const url = new URL(entry.name);
        /*
          When a buyer selects a product variant, a fetch request is initiated.
          Upon completion of this fetch request, we update the price to reflect the correct value.
        */
        if (url.search.includes('variant') || url.search.includes('variants')) {
          this.updatePrice();
        }
      });
    });

    performanceObserver.observe({ entryTypes: ['resource'] });
  }
}

if (!customElements.get('selling-plans-widget')) {
  customElements.define('selling-plans-widget', SellingPlansWidget);
}
