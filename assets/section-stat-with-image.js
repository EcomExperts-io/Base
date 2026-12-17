/**
 * <stat-count>: counts a stat up to its value once, as it comes into view
 * (sections/stat-with-image.liquid). The value is printed in the markup, so
 * without scripts, with reduced motion, or for a value with no number in it
 * nothing moves. While it counts, the printed value stays in the page for
 * screen readers (visually hidden) and the moving copy is aria-hidden.
 */
if (!customElements.get('stat-count')) {
  customElements.define(
    'stat-count',
    class StatCount extends HTMLElement {
      static DURATION = 1200;

      connectedCallback() {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        this.value = this.querySelector('.stat-with-image__value');
        const text = this.dataset.value || '';
        const match = text.match(/^(\D*?)(\d[\d,.]*)(.*)$/s);
        if (!this.value || !match) return;
        const [, prefix, digits, suffix] = match;
        const decimals = (digits.split('.')[1] || '').length;
        const target = parseFloat(digits.replace(/,/g, ''));
        if (!Number.isFinite(target) || target === 0) return;
        this.parts = { prefix, suffix, decimals, target, grouped: digits.includes(',') };

        this.observer = new IntersectionObserver(
          (entries) => {
            if (!entries.some((entry) => entry.isIntersecting)) return;
            this.observer?.disconnect();
            this.run();
          },
          { threshold: 0.5 }
        );
        this.observer.observe(this);
      }

      disconnectedCallback() {
        this.observer?.disconnect();
        cancelAnimationFrame(this.frame);
        this.finish();
      }

      /** @param {number} number */
      format(number) {
        const { prefix, suffix, decimals, grouped } = this.parts;
        const text = number.toLocaleString('en-US', {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
          useGrouping: grouped,
        });
        return `${prefix}${text}${suffix}`;
      }

      run() {
        this.copy = document.createElement('span');
        this.copy.className = 'stat-with-image__value';
        this.copy.setAttribute('aria-hidden', 'true');
        this.copy.textContent = this.format(0);
        this.value.classList.add('visually-hidden');
        this.append(this.copy);

        const start = performance.now();
        const step = (now) => {
          const progress = Math.min((now - start) / StatCount.DURATION, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          this.copy.textContent = this.format(this.parts.target * eased);
          if (progress < 1) this.frame = requestAnimationFrame(step);
          else this.finish();
        };
        this.frame = requestAnimationFrame(step);
      }

      finish() {
        this.copy?.remove();
        this.copy = null;
        this.value?.classList.remove('visually-hidden');
      }
    }
  );
}
