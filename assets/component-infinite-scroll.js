/**
 * <infinite-scroll> — loads the next page of products when the shopper reaches the end of the grid.
 *
 * It holds an ordinary link to the next page, which works on its own. When
 * the element scrolls into view it fetches that page's section
 * (`data-section-id`), moves the products into the grid on this page
 * (`[data-product-grid]`), and replaces itself with the next page's
 * <infinite-scroll>, or removes itself after the last page.
 * `data-loading-text` replaces the link's text while a page loads; if the
 * request fails the link is put back, so the shopper can still follow it.
 *
 * @extends HTMLElement
 */
export class InfiniteScroll extends HTMLElement {
  constructor() {
    super();
    this.anchor = this.querySelector("a");
    if (!this.anchor) return;

    this.observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          this.loadNextPage();
        }
      });
    });

    this.observer.observe(this);
  }

  /** Fetches the linked page and appends its products to the grid. */
  async loadNextPage() {
    this.observer.disconnect();

    const href = this.anchor.getAttribute("href");
    if (!href) return;

    const linkText = this.anchor.innerText;
    this.anchor.innerText = this.dataset.loadingText || linkText;
    this.anchor.setAttribute("aria-busy", "true");

    const url = new URL(href, window.location.origin);
    if (this.dataset.sectionId) url.searchParams.set("section_id", this.dataset.sectionId);

    try {
      const response = await fetch(url);
      const text = await response.text();
      const html = new DOMParser().parseFromString(text, "text/html");

      // Grab the product grid from the next page
      const newGrid = html.querySelector("[data-product-grid]");
      const grid = document.querySelector("[data-product-grid]");

      if (newGrid && grid) {
        Array.from(newGrid.children).forEach((child) => {
          grid.appendChild(child);
        });
      }

      // Handle next infinite scroll
      const newInfinite = html.querySelector("infinite-scroll");
      if (newInfinite) {
        this.replaceWith(newInfinite);
      } else {
        this.remove();
      }
    } catch (err) {
      console.error("InfiniteScroll error:", err);
      this.anchor.innerText = linkText;
      this.anchor.removeAttribute("aria-busy");
    }
  }
}

if (!customElements.get("infinite-scroll")) {
  customElements.define("infinite-scroll", InfiniteScroll);
}