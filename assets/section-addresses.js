/**
 * <province-picker>: the country and province of an address form on the
 * classic addresses page (snippets/component-address-fields.liquid).
 *
 * Shopify prints every country as an option whose `data-provinces` holds
 * that country's provinces as [value, name] pairs. On connect the element
 * selects the address's own country and province (`data-country`,
 * `data-province`); on every change of country it fills the province list
 * again, and hides it when the country has none.
 *
 * Markup
 *   <province-picker data-country="…" data-province="…">
 *     <select data-country-select>…</select>
 *     <div data-province-field hidden><select data-province-select></select></div>
 *   </province-picker>
 */
if (!customElements.get('province-picker')) {
  class ProvincePicker extends HTMLElement {
    connectedCallback() {
      this.country = this.querySelector('[data-country-select]');
      this.province = this.querySelector('[data-province-select]');
      this.provinceField = this.querySelector('[data-province-field]');
      if (!this.country || !this.province) return;

      if (this.dataset.country) this.country.value = this.dataset.country;
      this.fill(this.dataset.province);
      this.country.addEventListener('change', this.onChange);
    }

    disconnectedCallback() {
      this.country?.removeEventListener('change', this.onChange);
    }

    onChange = () => {
      this.fill('');
    };

    fill(selected) {
      const option = this.country.selectedOptions[0];
      let provinces = [];
      try {
        provinces = JSON.parse(option?.dataset.provinces || '[]');
      } catch {
        provinces = [];
      }

      this.province.replaceChildren(
        ...provinces.map(([value, name]) => new Option(name, value, false, value === selected))
      );
      const none = provinces.length === 0;
      this.provinceField.hidden = none;
      this.province.disabled = none;
    }
  }

  customElements.define('province-picker', ProvincePicker);
}
