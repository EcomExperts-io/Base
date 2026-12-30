// node editor.js [--pages=/] : what the theme editor does to every section after a setting changes: throw it away, put a fresh one in, fire Shopify's events.
// A section must come back with the same height, no errors, and working scripts. It does not replace the real editor (adding, dragging, the settings panel).
const { open, pages, arg, say, run, BotCheck } = require('./store');
const widths = arg('widths', '1440,390').split(',').map(Number);
run('editor', async () => {
  for (const width of widths) {
    const s = await open('chromium', { width, reducedMotion: true });
    await s.addToCart();
    for (const p of pages) {
      try { await s.go(p); } catch (e) { if (e instanceof BotCheck) throw e; continue; }
      s.errors.length = 0;
      const out = await s.page.evaluate(async () => {
        const out = [];
        const waiting = (root) => new Set([...root.querySelectorAll(':not(:defined)')].map((e) => e.localName).filter((n) => n.includes('-')));
        const never = waiting(document); // a tag the theme uses as a plain box, with no script of its own
        for (const domId of [...document.querySelectorAll('[id^="shopify-section-"]')].map((e) => e.id)) {
          const id = domId.replace('shopify-section-', ''), el = document.getElementById(domId);
          if (!el) continue;
          const name = id.split('__').pop(), before = el.getBoundingClientRect().height;
          const url = new URL(location.href); url.searchParams.set('section_id', id);
          const tpl = document.createElement('template');
          tpl.innerHTML = (await (await fetch(url)).text()).trim();
          const fresh = tpl.content.querySelector('[id^="shopify-section-"]');
          if (!fresh) { out.push(name + ': the store sent no section'); continue; }
          const fire = (e, type, extra) => e.dispatchEvent(new CustomEvent(type, { bubbles: true, detail: { sectionId: id, ...extra } }));
          fire(el, 'shopify:section:unload');
          el.replaceWith(fresh);
          for (const old of fresh.querySelectorAll('script')) { const n = document.createElement('script'); for (const a of old.attributes) n.setAttribute(a.name, a.value); n.textContent = old.textContent; old.replaceWith(n); }
          fire(fresh, 'shopify:section:load');
          fire(fresh, 'shopify:section:select', { load: false });
          await new Promise((r) => setTimeout(r, 500));
          for (const b of [...fresh.querySelectorAll('[data-shopify-editor-block]')].slice(0, 3)) { fire(b, 'shopify:block:select', { load: false }); fire(b, 'shopify:block:deselect'); }
          fire(fresh, 'shopify:section:deselect');
          const undef = [...waiting(fresh)].filter((n) => !never.has(n));
          const after = fresh.getBoundingClientRect().height;
          if (Math.abs(after - before) > 2) out.push(`${name}: height ${Math.round(before)} to ${Math.round(after)}`);
          if (undef.length) out.push(`${name}: script not running for ${undef.join(', ')}`);
        }
        return out;
      });
      out.push(...new Set(s.errors));
      say(`${width} ${p}  ${out.length ? 'LOOK\n    ' + out.join('\n    ') : 'ok'}`);
    }
    await s.close();
  }
  say('A height change alone can be content that loads on scroll or a pick made at random. Look before you call it a fault.');
});
