/**
 * <faq-topics> — marks the topic being read in the FAQ section's list.
 *
 * The list is plain links to the topics' headings and works with no script.
 * This marks the link of the topic whose questions are in the reading part
 * of the screen with aria-current, so the list says where the reader is.
 * The groups are found inside this section only, by the headings the
 * links point at.
 *
 * @extends HTMLElement
 */
export class FaqTopics extends HTMLElement {
  /** @type {IntersectionObserver | undefined} */
  observer = undefined;

  /** @type {Map<Element, HTMLAnchorElement>} */
  linksByGroup = new Map();

  /** @type {Set<Element>} */
  inView = new Set();

  connectedCallback() {
    const section = this.closest('.faq');
    if (!section) return;

    for (const link of this.querySelectorAll('a[href^="#"]')) {
      const heading = section.querySelector(`[id="${link.hash.slice(1)}"]`);
      const group = heading?.closest('.faq__group');
      if (group) this.linksByGroup.set(group, link);
    }

    if (!this.linksByGroup.size) return;

    // The reading part: from under the top fifth of the screen to above its lower half.
    this.observer = new IntersectionObserver(this.onIntersect, { rootMargin: '-20% 0px -50% 0px' });

    for (const group of this.linksByGroup.keys()) {
      this.observer.observe(group);
    }
  }

  disconnectedCallback() {
    this.observer?.disconnect();
    this.observer = undefined;
    this.linksByGroup.clear();
    this.inView.clear();
  }

  /**
   * Several short groups can share the reading part: the first of them, in
   * the page's order, is the one being read. When none is there (between
   * two groups) the last mark stays.
   *
   * @param {IntersectionObserverEntry[]} entries
   */
  onIntersect = (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) this.inView.add(entry.target);
      else this.inView.delete(entry.target);
    }

    let current;

    for (const [group, link] of this.linksByGroup) {
      if (this.inView.has(group)) {
        current = link;
        break;
      }
    }

    if (!current) return;

    for (const link of this.linksByGroup.values()) {
      if (link === current) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
  };
}

if (!customElements.get('faq-topics')) {
  customElements.define('faq-topics', FaqTopics);
}
