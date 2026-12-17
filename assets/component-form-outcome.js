/**
 * The result of a form the page was just reloaded for: "sent", or what was
 * wrong. It takes focus once the page has loaded, so the result is the first
 * thing a keyboard or screen reader user lands on.
 *
 * The `autofocus` attribute cannot do this: Shopify sends the browser back
 * to the form's own #id, and a browser skips autofocus when the address has
 * a fragment. It also drops focus when it scrolls to that fragment, so the
 * element waits for the load event instead of focusing as soon as it exists.
 *
 * Markup
 *   <form-outcome class="…" role="status" tabindex="-1">…</form-outcome>
 */
if (!customElements.get('form-outcome')) {
  class FormOutcome extends HTMLElement {
    connectedCallback() {
      if (document.readyState === 'complete') {
        this.takeFocus();
        return;
      }

      window.addEventListener('load', this.takeFocus, { once: true });
    }

    disconnectedCallback() {
      window.removeEventListener('load', this.takeFocus);
    }

    takeFocus = () => {
      requestAnimationFrame(() => this.focus());
    };
  }

  customElements.define('form-outcome', FormOutcome);
}
