/**
 * <product-recommendations> — fills itself with Shopify's recommendations for a product.
 *
 * It waits until it is about to scroll into view, or has been scrolled past, then fetches `data-url`
 * (the recommendations address with a section id) and takes the content of
 * the same element in the answer. It stays empty when Shopify has nothing to
 * recommend. Used for related and complementary products.
 *
 * @extends HTMLElement
 */
export class ProductRecommendations extends HTMLElement {
  constructor() {
    super();
    this.handleIntersection = this.handleIntersection.bind(this);
    this.observer = null;
  }

  connectedCallback() {
    // The margin above is very tall on purpose: a jump straight to the footer (the End key, a link) moves the
    // element from below the screen to above it without ever crossing it, and it would never ask. With this it
    // counts as seen wherever it is above the foot of the screen.
    this.observer = new IntersectionObserver(this.handleIntersection, {
      rootMargin: '100000px 0px 200px 0px'
    });

    this.observer.observe(this);
  }

  /**
   * @param {IntersectionObserverEntry[]} entries
   * @param {IntersectionObserver} observer
   */
  handleIntersection(entries, observer) {
    if (!entries[0].isIntersecting) return;

    observer.unobserve(this);

    const url = this.dataset.url;

    fetch(url)
      .then(response => response.text())
      .then(text => {
        const html = document.createElement('div');
        html.innerHTML = text;
        const recommendations = html.querySelector('product-recommendations');

        if (recommendations && recommendations.innerHTML.trim().length) {
          this.innerHTML = recommendations.innerHTML;
        }
      })
      .catch(e => {
        console.error(e);
      });
  }
}

if (!customElements.get('product-recommendations')) {
  customElements.define('product-recommendations', ProductRecommendations);
} 
