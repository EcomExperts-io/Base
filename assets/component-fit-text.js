/**
 * <fit-text> — a heading's words, set smaller when the longest would break.
 *
 * Placed inside a heading, around its words. When the longest word is wider
 * than the room the heading gives it (a long word in a narrow column, a
 * display size on a narrow screen), the heading's font size is set so that
 * word fits, never under the heading's `--fit-text-floor` (a step of the
 * type scale its stylesheet names). A word that still does not fit at the
 * floor breaks as the stylesheet says, rather than become too small to read
 * as a heading. A heading whose words fit is left at its stylesheet's size,
 * untouched. With scripts off the words break as before.
 *
 * CSS cannot do this: a `vw` size knows the screen, not the column or the
 * length of the word, and the theme uses no container queries.
 *
 * @extends HTMLElement
 */
export class FitText extends HTMLElement {
  /** @type {ResizeObserver | null} */
  resizeObserver = null;

  lastWidth = 0;

  connectedCallback() {
    const heading = this.parentElement;
    if (!heading) return;

    this.resizeObserver = new ResizeObserver(this.onResize);
    this.resizeObserver.observe(heading);
    document.fonts.ready.then(this.fit);
  }

  disconnectedCallback() {
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
  }

  /** Refits only when the room changes width: the fit itself changes the heading's height. */
  onResize = () => {
    const width = this.parentElement?.clientWidth ?? 0;
    if (width === this.lastWidth) return;

    this.lastWidth = width;
    this.fit();
  };

  /** @returns {number} The width of the widest word, each measured on one line. */
  widestWord() {
    let widest = 0;
    const walker = document.createTreeWalker(this, NodeFilter.SHOW_TEXT);

    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      for (const match of node.data.matchAll(/\S+/g)) {
        const range = document.createRange();
        range.setStart(node, match.index);
        range.setEnd(node, match.index + match[0].length);
        widest = Math.max(widest, range.getBoundingClientRect().width);
      }
    }

    return widest;
  }

  fit = () => {
    const heading = this.parentElement;
    if (!heading) return;

    heading.style.removeProperty('font-size');

    // The room is read first: a word held on one line can widen a heading that is a grid or flex item.
    const headingStyle = getComputedStyle(heading);
    const room =
      heading.clientWidth - parseFloat(headingStyle.paddingInlineStart) - parseFloat(headingStyle.paddingInlineEnd);
    this.setAttribute('data-fit', 'measure');
    const needed = this.widestWord();
    this.removeAttribute('data-fit');

    if (needed <= room || room <= 0) return;

    const size = parseFloat(headingStyle.fontSize);
    const fitted = Math.floor(((size * room) / needed) * 10) / 10;
    heading.style.setProperty('font-size', `max(var(--fit-text-floor, 0px), ${fitted}px)`);
  };
}

if (!customElements.get('fit-text')) {
  customElements.define('fit-text', FitText);
}
