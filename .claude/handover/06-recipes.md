# Theme recipes

Seventeen recipes for Shopify theme parts, learned from building and fixing real themes. Two readers: the AI that builds, and the AI that checks.

| # | Recipe | Use it when the task says | How well proven |
|---|---|---|---|
| 1 | Cart | cart drawer, cart page, add to cart, line items | 5 themes |
| 2 | Product page | gallery, option picker, price, sticky add to cart | 5 themes; sticky bar in 1 |
| 3 | Collection page | product card, filters, sort, load more | 5 themes |
| 4 | Header | menu, mega menu, phone menu, sticky header, announcement bar | 5 themes |
| 5 | Carousel | slideshow, card row, arrows, autoplay | slideshow in 3, card row in 1 |
| 6 | Gift and shipping bar | free gift, "you are X away from free shipping" | bar in 3, gift in 1 |
| 7 | Bundles | bundle, add-ons, subscription, volume price, tier discount | plans in 4, the rest in 1 each |
| 8 | Search | search panel, suggestions, results page | 5 themes; suggestions in 4 |
| 9 | Popups and drawers | dialog, drawer, quick add, notice | 5 themes |
| 10 | Home sections | hero, video, tabs, FAQ, quotes | 5 themes; tabs in 2 |
| 11 | Footer and forms | footer, newsletter, contact, form errors | 5 themes |
| 12 | Comparison table | us vs them, compare models | 5 themes |
| 13 | Guided finder | "which one fits", quiz, calculator | 2 themes |
| 14 | Page changes and motion | smooth page change, fade in, menu animation | 2 themes |
| 15 | Base of every section | any new section or block | 5 themes |
| 16 | Blog and article | blog, article, comments, blog posts row | 5 themes |
| 17 | Small pages | 404, password, gift card, account | 5 themes |

## How to read this file

- **Always read recipe 15 as well.** It holds what every section needs.
- **Builder:** follow Steps, then States, then Mistakes. **Checker:** run every box under Checks. A box you could not run is not a pass.
- **Base** is the standard these recipes follow. File names under Parts are Base's.
- **The 4 related themes** are Base and three themes that share code with it. Four of them agreeing is one idea tested four times.
- **The live store** is a fifth theme: a working shop with older, separate code. It teaches what breaks in real use. Do not copy its structure.
- **"5 themes"** means those four plus the live store.
- **Better than Base** marks something another theme does better. Use that version.
- **Not proven** means no theme shows it working. Test it before you rely on it.
- **Theme Store themes only** marks a limit that a client store does not have.
- Code is shortened to the tricky part. It is not a whole file.
- A lesson that touches several recipes is told once. The others point to it.

---

## 1. Cart drawer, cart page and add to cart

### Use when
cart, bag, mini cart, side cart, slide-out cart, add to cart, ATC, line item, order note, discount code, "cart does not update".

### Parts
- `assets/cart.js`: the only file that calls the Cart API. It exposes `window.Cart` with `add`, `change`, `update`, `refresh` and `state`. It fires `cart:change` or `cart:error` on `document`.
- `assets/cart-view.js`: swaps cart HTML without losing focus, typed text or an open note.
- `<cart-drawer>` and `<cart-page>`: listen for the events and redraw. No fetch inside them.
- Shared snippets for one line, the summary and the empty state. Page and drawer render the same ones.
- `#cart-data`: the cart as JSON in the layout, so the first paint has the count.

### Steps
1. Send every cart change through one queue. Ask for the cart sections' HTML in the same request (`sections`, `sections_url`).
2. Post add to cart as `FormData`, with the header shown below.
3. On success fire `cart:change` with the cart, the previous cart and the HTML. Everything else listens to it: count, drawer, notice, upsell.
4. Swap only the `[data-cart-content]` region. Keep the status line (`role="status"`) outside it.
5. Give every control a name that is the same after a redraw: `data-cart-focus="2-plus"`. Put focus back by name.
6. Make plus, minus and Remove real links to `/cart/change`. They then work with scripts off.
7. No drawer on the cart page. The header's cart cell is a plain link there.
8. Put a `.form-error` with `role="alert"` in **every** form that adds: product page, card, row, quick add, upsell.

### Code
```js
// Without this header Shopify can add more than the stock and answer 200.
fetch(`${root}cart/add.js`, {
  method: 'POST',
  headers: { 'X-Requested-With': 'XMLHttpRequest' },
  body: formData,
});
```
```js
// One queue: quick taps cannot race.
function enqueue(task) {
  const job = queue.then(task);
  queue = job.catch(() => {});
  return job;
}
```
```js
// Shopify already has the items. A cut connection here is not a failed add.
async function readCartAfterAdd() {
  try { return await requestJson(`${root}cart.js`); }
  catch {
    await new Promise((r) => setTimeout(r, 500));
    return requestJson(`${root}cart.js`).catch(() => Cart.state);
  }
}
```

### Settings
cart type (drawer, page, notice), show vendor, show order note, show discount code field, collection for the empty cart's button, summary color scheme. Theme Store themes must not have the code field.

### States
- Empty: a sentence and a way back to the shop. No checkout bar, no sticky total.
- Refused change: Shopify answers 422 but may still have changed the line to the stock it has. Refresh first, then write the reason on the fresh line.
- Slow: mark the button busy. Use `aria-disabled`, or hand focus back after `disabled`.
- Fast taps: wait 250 ms, then send the final number once.
- Typed quantity: Enter applies it. Empty, letters and minus numbers put the old number back. 0 removes the line.
- Line: show options, visible properties, plan, unit price, line discounts, and the old price when it is higher. Hide properties that start with `_`.
- Phone: the list scrolls, head and foot stay.
- Keyboard: Escape closes. Focus returns to the button that added. Each change is read out.

### Mistakes

| What broke | Why | Fix |
|---|---|---|
| Enter in quantity went to checkout | Checkout is the form's only submit button | Catch Enter, apply the number |
| "-3" or an empty box removed the line | It was clamped to 0 | Put the old number back |
| Typed quantity was saved twice | Enter, then the browser's own `change` on leaving the field | Skip the second one |
| "Something went wrong" after a good add | Only the read after the add failed | `readCartAfterAdd` |
| Old or wrong line changed | Line numbers and keys move after each cart change | Find the line again right before sending, and check every answer |
| Error shown, but the cart had changed | Code after the update used a drawer or element that page does not have | Guard them: `drawer?.open()` |
| Checkout reloaded the cart | Its button was disabled before the form was read | Disable it in `setTimeout(0)` |
| Two add events in the pixels | The submit listener ran after Shopify's own | Listen in the capture phase and `preventDefault` there |

### Checks
- [ ] Tap plus 5 times fast: one request, quantity is right, count matches.
- [ ] Ask for more than the stock: the reason shows and the number equals the real cart.
- [ ] Refuse an add from the product page, a card, quick add and an upsell: each shows a reason.
- [ ] Type 0, -3, empty, 2.5, 9999 and Enter: never checkout, never a wrong removal.
- [ ] Change line 2, then remove line 1 within a quarter second: the right lines change.
- [ ] Add by keyboard, press Escape: focus is on the add button.
- [ ] Empty the cart: empty state in page and drawer, no checkout bar left.
- [ ] Scripts off: add, change, remove and reach checkout.

### When the theme is not built on Base
Use the theme's own cart helper. Never add a second engine. List every app that writes to the cart: it may change the cart after your redraw and fire no event. Compare `/cart.js` with what is drawn for a few seconds, then redraw. Review stars from an app do not come back after `innerHTML`: start them again.

### Proof
5 themes. The live store gave the app and line key lessons. **Better than Base:** the retry after an add, and the double save fix (1 theme each). **Not proven:** the line 1 and line 2 check. We found that risk by reading: Base sends line numbers after a 250 ms wait.

## 2. Product page: gallery, option picker, price, sticky add to cart

### Use when
PDP, buy box, gallery, zoom, swatches, variant picker, price, sold out, Buy it now, pickup, sticky ATC, quick add.

### Parts
- `<product-info>` (`assets/section-product.js`): fetches the section for the chosen options and swaps the parts that change.
- `blocks/_product-*.liquid`: price, picker, buy buttons, each a block.
- `<media-gallery>`: a CSS scroll-snap row. `<product-media-modal>`: zoom. `<pickup-availability>`.
- `component-quick-add.js`: `<product-info>` in a dialog.
- Sticky bar: not in Base (step 8).

### Steps
1. Draw the picker from each option's `values` (`id`, `available`, `selected`, `swatch`, `product_url`). Never loop over variants.
2. Put `data-variant-part` and a fixed `id` on every part that changes.
3. On a choice, abort the older request, hold the add button, fetch `?option_values=…&section_id=…`.
4. Swap in this order: picture, address, hidden `id`, parts, button, quantity rule, plans, pickup. Then fire `variant:change`.
5. Write the address with `replaceState`. Not in quick add.
6. Render the variant's picture first, `fetchpriority="high"`.
7. Print price and old price in Liquid.
8. Sticky bar: a remote control with no state. It reads the main form's `id`, price and label, and clicks the main button.

### Code
```js
// Swap a part, keep keyboard focus.
const focusedId = document.activeElement?.id;
for (const part of this.querySelectorAll('[data-variant-part]')) {
  const source = html.getElementById(part.id);
  if (!source) continue;
  part.innerHTML = source.innerHTML;
  part.className = source.className;
}
if (focusedId && !this.contains(document.activeElement))
  this.querySelector(`#${CSS.escape(focusedId)}`)?.focus({ preventScroll: true });
```
```js
// Setting a value fires nothing. The installments banner listens for change.
for (const input of inputs) input.value = variantId ?? '';
for (const input of inputs) input.dispatchEvent(new Event('change', { bubbles: true }));
```
```js
// Sticky bar: show it only when the main button has gone up past the header.
const anchor = isDisplayed(mainButton) ? mainButton : notifyLink;
this.setShown(!!anchor && anchor.getBoundingClientRect().bottom <= headerBottom);
```

### Settings
gallery layout (thumbnails, carousel, columns), picture fit, video looping, picker type (buttons, dropdown), show quantity, show Buy it now, show gift card recipient, show pickup, "show only the selected variant's media".

### States
- Sold-out value: struck and named "sold out" in text, but still selectable.
- Missing combination: button off, reads "Unavailable".
- One variant: no picker. No picture: a panel with the product's name.
- Slow: hold the button. Release it only if it was on before the choice.
- Failed request: see "Not proven". Fast picks: only the last counts.
- Phone: one picture and a counter. Desktop: thumbnails, carousel or columns.
- Keyboard: arrows choose, focus stays. Price is `role="status"`.
- Scripts off: a `<noscript>` variant list, 250 at most.

### Mistakes

| What broke | Why | Fix |
|---|---|---|
| The first variant was added, not the chosen one | `DOMParser` has scripts off, so a fetched `<noscript>` variant list becomes a second `id` field, sent last | Remove every `noscript` from fetched HTML |
| Enter in the size list added to cart | A `select` submits its form | Stop Enter there |
| Fast keyboard add took the old variant | Button live during the fetch | Hold it |
| Buy it now looked live on a sold-out product | Shopify uses `aria-disabled` on it | Style that too, no hover |
| "From" price struck with another size's old price | Highest compare-at used | Use the cheapest variant's own |
| Counter said "2 / 2" on picture 1 | Safari's first observer report | `nearestIndex()`, recipe 5 |
| Picture did not change in the columns layout | No row to scroll | Show the variant's group, hide the others |
| "Large" showed Extra Large photos | Alt text matched by `contains` | Match exactly, in Liquid and JS |
| Everything read sold out | A skipped one-value option shifted the order | Store the option index in the HTML |
| Color read sold out | Only its first size was checked | Sold out only when no size is in stock |
| Photo was 163 px wide on a sideways tablet | Fixed width for the info column | `clamp()` that column |
| Bar's button did nothing when sold out | It clicked the app's hidden, dead link | Click the visible one, found on each tap |
| Bar hid the footer on iPhone | Fixed box over the page | Pad the page: bar plus `env(safe-area-inset-bottom)` |

### Checks
- [ ] Pick five options fast: price, button, address and cart line all match the last one.
- [ ] Open a `?variant=` link: right picture first, right price in the page source.
- [ ] Arrow keys: focus stays on the choice.
- [ ] Pick a sold-out size: both buttons look off, picker still works.
- [ ] Quick add the second size: that size is in the cart.
- [ ] 320, 390, 768, 1024, 1440 px: photo is not squeezed.
- [ ] Scripts off: choose a variant and buy.
- [ ] Sticky bar: hidden while the main button is on screen, never over the footer, same price.

### When the theme is not built on Base
Find what fires on a variant change. Often only the hidden `id`, which can change before the button. A preorder or back-in-stock app may own the button: click the real one, never a clone. Show one bar, never two.

### Proof
5 themes. Sticky bars exist only in the live store. Step 8 is its best one, an A/B test with no recorded winner.
**Better than Base:** photo groups per variant (1 theme); first-picture priority (2); quick add loads when the pointer reaches the button (1); price times quantity on the button (1).
**Not proven:** a sticky bar on Base; let it listen to `cart:change` and `cart:error`. Over 100 variants. Combined listings: code, no test. A failed variant request: Base turns the button back on with the old `id`. Check `response.ok`, restore the old choice and say so.

## 3. Collection page: product card, filters, sorting, loading more

### Use when
collection, PLP, product grid, product card, swatches, quick add, filter, facet, sort, load more, infinite scroll, pagination.

### Parts
- `sections/collection.liquid`: settings and `paginate`.
- `<collection-info>` (`component-collection-info.js`): fetches the list and changes the address. The search page uses it too.
- `component-filters`, `-filters-sort`, `-filters-drawer`, `component-active-filters`: one real form, sort field, drawer, tags.
- `blocks/_product-card.liquid` with `component-product-card`: one static block, so its settings are set once per list.
- `component-pagination` or `<infinite-scroll>`: more products.
- `component-quick-add`: one shared "Choose options" dialog.

### Steps
1. Build filters from `collection.filters`. Never type a filter's address by hand.
2. Render the form **once** and move it between page and drawer.
3. On change, wait 300 ms (sort: no wait). Fetch the section with `section_id`. Abort the request before it.
4. Swap every `[data-results-region]` by id: cards, count, tags, groups, drawer foot. Look in the **whole section**, not only inside the element.
5. `pushState` after the swap. On `popstate`, redraw without a push.
6. Give focus back by filter name and value. If that control is gone, focus the count line.
7. Keep the `role="status"` line outside every region. Copy the new count into it.
8. Tags, "Clear all" and page links are real links. Put "Apply" in `<noscript>`.
9. Card: add directly only with one variant, no required plan and no quantity rule. Otherwise open the dialog.
10. Load more: use "Show more" with "24 of 40" over it. Focus moves to the first new product.

### Code
```js
// A press on a filter's words focuses <main tabindex="-1">. That is not leaving.
if (next && !this.contains(next) && !next.contains(this)) this.closeAll();
```
```liquid
{% comment %} Old price and unit price come from the cheapest variant too. {% endcomment %}
{% assign price_variant = card_product.variants | sort: 'price' | first %}
```

### Settings
Products per page (12 to 48, step 12), columns (2, 3, 4), description, image, filtering, filter layout (sidebar, horizontal, drawer), sorting, how products load (button, scroll, pages), color scheme, paddings. Card: vendor, quick add.

### States
- Empty collection: one sentence. Filters match nothing: say so, with "Clear all filters".
- Sold out: tag, no add, never "Sale" as well.
- Many variants: "From" price and "Choose options".
- Refused add: the reason shows on that card.
- Slow: `aria-busy`.
- Failed: open the address the normal way. Quick add opens the product page.
- Phone: always the drawer. Its button says "Show 9 products".
- Keyboard: hide the picture's link; the name is the stop. Name each button with its product.

### Mistakes

| What broke | Why | Fix |
|---|---|---|
| Clicking a filter's name did nothing | `focusout` closed the panel before the click landed | First snippet |
| Big count and pills kept old numbers | They stood outside the redrawn element | Step 4 |
| Back could redraw the list for another page | `popstate` compared only the query | Compare the path too |
| Price label showed a symbol in another alphabet | `cart.currency.symbol` | `iso_code` |
| Unit or old price was another size's | Mixed variants; `find: 'price'` silently matches nothing | Second snippet |
| Photo moved over empty space | Hover sat on the whole card | Put it on the picture |
| Color dots were dead | Drawn, never scripted | Radios; photo, links and quick add follow |

Quick add faults: recipes 2 and 9.

Still open in the four related themes. Seen by running their scripts on a small test page; fixes are proven only there:
- A second box ticked while the first answer is due is lost. Abort in `onChange`, before the wait.
- Tick and untick fast adds a dead Back step. Skip `pushState` when the address is the same.
- Typing "To" while "From" redraws spoils the number. Fix not proven.

### Checks
- [ ] In each layout, click a value's **words**: it ticks and the list changes.
- [ ] Tick two values 0.3 seconds apart: both stay.
- [ ] Filter, sort, then Back twice: each press undoes one step.
- [ ] After a filter, every count on the page agrees.
- [ ] Ask for a price nothing has: message and a way back.
- [ ] Change a setting in the editor: filters still work, no console error.
- [ ] Make page 2 answer 500: the link comes back.
- [ ] Filter while page 2 loads: no old products appear.
- [ ] Quick add the second size: that size is in the cart.
- [ ] Scripts off, sidebar layout: filter, sort and pages work.

### When the theme is not built on Base
Extend the theme's own filter script. Check that it aborts old requests; an older one often does not. Scripts inside swapped HTML do not run, so create them again. If choices wait for "Apply", put them back when the panel closes without it.

### Proof
5 themes. **Better than Base:** "Show more" with a count, whole-section swap, path check and a safer loader (1 theme); `iso_code` (1 theme). Base's `<infinite-scroll>` loses the link on a 500 and mixes in old products after a filter; check `response.ok` and abort on disconnect. **Not proven:** the address does not follow loaded pages in any theme. With scripts off, Base's drawer layout has no filters.

## 4. Header, menu and announcement bar

### Use when
header, nav, mega menu, dropdown, hamburger, mobile menu, sticky or transparent header, logo, country or language picker, announcement bar, top bar.

### Parts
- `sections/header.liquid` and `announcement-bar.liquid`, in the header section group.
- `component-nav-megamenu`, `component-nav-dropdown`: desktop menus.
- `component-nav-drawer`: an `<overlay-dialog>` (recipe 9) around `component-nav-list`, three levels deep.
- `<disclosure-group>`: menu manners for native `<details>`. One open at a time; Escape, a click outside or focus leaving closes it (first snippet of recipe 3).
- `<sticky-header>`: hides on the way down, writes `--header-height` on `<html>`.
- `<announcement-bar>`: a block per message, timer, previous, next, pause.
- `component-localization-form`: country and language submit buttons, no script.

### Steps
1. Build each item with children as `<details>`. Click and keys then work for free.
2. Open on click. The one theme with `:hover` alone gave the keyboard no way in.
3. A `<summary>` is not a link. End every panel with "View all" to the parent's own page.
4. Put `position: sticky` on the section wrapper; a sticky child only moves inside its parent.
5. Sticky header: set `scroll-padding-block-start: var(--header-height, 0px)` on the root. Focus stops below it.
6. Limit the open panel to `100dvh` minus the header; let it scroll.
7. Escape in a menu inside the drawer: call `preventDefault()`, close the item, focus its `<summary>`. Without it the whole drawer closes.
8. On a phone show the Menu button, with a `<noscript>` twin of the menu beside it.
9. Search and Cart are real links that the script turns into openers.
10. Give each `{% form 'localization' %}` its own `id`; Shopify repeats one.
11. Transparent header: CSS pulls the page up, so the first paint is right. The script only swaps colors.

### Code
```css
/* A <noscript> shown with scripts on prints its markup as text. */
@media (scripting: none) {
  .header__menu-noscript { display: contents; }
  .header__cell--menu[data-dialog-open] { display: none; }
}
```
```js
// Rows left open in the closed phone drawer are not open panels.
const OPEN_PANEL = 'details[open]:not(dialog details)';
get inUse() {
  return Boolean(this.querySelector(OPEN_PANEL)) || this.contains(document.activeElement);
}
```

### Settings
Header: menu, desktop type (dropdown, mega, drawer), sticky (none, on scroll up, always), two color schemes, country, language, account, paddings. Blocks: promo card, Custom Liquid, app. Logo and width are theme settings.
Bar: text and link per message, seconds, color scheme, paddings.

### States
- No menu: no Menu button. No logo: the shop's name as text.
- One country or language: no picker. One message: no controls or timer. No message: no bar.
- Empty cart: the count is hidden but still read.
- Long shop name: shrink to a floor size, then wrap.
- Links that do not fit fold into the Menu button.
- Rotation stops on hover and focus. Reduced motion: never starts.
- Phone: one row open per level. The list scrolls, head and foot stay.
- Theme Store themes only: the account button shows in the header on a phone too.

### Mistakes

| What broke | Why | Fix |
|---|---|---|
| Header stayed plain after the phone menu closed | A row left open in the closed drawer counted as an open panel | `OPEN_PANEL` |
| Tapping the last menu row seemed dead | It opened below the edge | After `toggle`, `scrollIntoView({ block: 'nearest' })` |
| Mega menu flashed | The full panel painted before the animation | One movement, nothing painted before it |
| Mega menu jumped sideways while opening | Rising columns gave the panel a scrollbar for a moment | `overflow-y: clip` on the inner grid |
| Black logo vanished on hover | Header cells turned black | Logo cell keeps its colors |
| Page jumped on load | Two rows until the script ran | Measure in an inline script after the header |
| Name stayed small when the window grew | It watched its own box | Watch the row, refit in `requestAnimationFrame` |
| Menu opened by itself in the editor | It repeats an old select after a redraw, with `detail.load` | Skip it unless the panel was open |
| Countdown ended 9 hours late | A converted time was typed into a store time field | Type store time; read the shown end |

### Checks
- [ ] Tab to a menu item, press Enter, then Escape: it opens, closes, and keeps focus.
- [ ] Phone: open the last row: its links are in sight.
- [ ] Phone, "on scroll up": leave a row open, close the drawer, tap the page, scroll down: the header hides.
- [ ] Every parent's page can be reached, both sizes.
- [ ] 990, 1024, 1200, 1440 px, six links: one row. Three links hid a two-row menu.
- [ ] Visible scrollbars on: opening a menu moves nothing sideways.
- [ ] Scripts off, phone: the menu opens. Scripts on: no raw markup shows.
- [ ] Tab backwards up a long page: focus is never under the header.
- [ ] Press pause, move away, wait 20 seconds: same message.

### When the theme is not built on Base
For a `:hover` menu, add a real button with `aria-expanded` and an Escape handler. Two menus in the page: search inside the open one only, repeated names broke the submenus.

### Proof
5 themes.
**Better than Base:** `OPEN_PANEL`, last-row scroll, clip, folding links, inline measuring, row watcher, see-through header (1 theme); editor fix and "View all" on every phone branch (1 theme).
The live store stacks all messages in one grid cell, so the bar keeps its height. Base does not (read, not measured).
**Not proven:** hover together with click, and a screen reader on the menus.

## 5. Carousel and slider

### Use when
slideshow, slider, carousel, swipe, arrows, dots, "2 of 5", autoplay, auto-rotate, "cards scroll sideways on phone", peek of the next card.

### Parts
Two pieces, not one.
- **Card row**, `<scroll-row>` (`assets/component-scroll-row.js`, `.css`, `snippets/component-scroll-row-buttons.liquid`): several cards in view. Arrows show only when cards overflow.
- **Slideshow**, `<slide-show>` (`sections/slideshow.liquid`, `blocks/_slide.liquid`, `assets/section-slideshow.js`): one slide in view, numbers, arrows, optional timer.

No carousel library. Dropping one saved 150 KB.

### Steps
1. Build the row in CSS: `overflow-x: auto`, `scroll-snap-type: inline mandatory`, `scroll-snap-align: start`. It must swipe with scripts off.
2. Give the row `position: relative`. Without it, visually hidden text in a card widens the page.
3. Give each item `min-width: 0`, or a long title makes the card wider than you set.
4. To reach the screen edge, take back exactly the container's phone gutter.
5. Arrows and numbers only scroll the row. The scroll position alone decides the current slide.
6. Make the other full-width slides `inert`. Never do this in a card row: those cards are visible.
7. One slide: no arrows, numbers or timer. No slides: print nothing, not even padding. The editor prints a hint.
8. First section on the page: load the first image `eager` with `fetchpriority="high"`. Keep the rest lazy.
9. Autoplay is off by default. When on, print a pause button.
10. In the editor, selecting a block brings its slide forward at once and holds the timer.

### Code
```js
// The observer only says "something moved". Absolute distances also work right to left.
nearestIndex() {
  const scrolled = Math.abs(this.row.scrollLeft);
  const start = this.slides[0].offsetLeft;
  let nearest = 0, smallest = Infinity;
  for (const [index, slide] of this.slides.entries()) {
    const distance = Math.abs(Math.abs(slide.offsetLeft - start) - scrolled);
    if (distance < smallest) { smallest = distance; nearest = index; }
  }
  return nearest;
}
```
```js
// holds: a Set of 'pointer', 'focus', 'section', 'block'.
const rotating = !this.paused && this.holds.size === 0 && this.slides.length > 1;
this.row.setAttribute('aria-live', rotating ? 'off' : 'polite');
```
```css
.scroll-row__track {
  margin-inline: calc(-1 * var(--scroll-row-bleed));
  padding-inline: var(--scroll-row-bleed);
  scroll-padding-inline: var(--scroll-row-bleed);
}
```

### Settings
Slideshow: change slides automatically (off), seconds per slide (4 to 10, shown only with autoplay), color scheme, four paddings. Slide: image, caption, text position. Card row: grid or carousel, columns.

### States
- Empty or one slide: step 7.
- Slow images: give the slide a ratio, so nothing jumps.
- Fast taps: each tap scrolls from the current slide. Nothing queues.
- Phone: one slide per swipe (`scroll-snap-stop: always`).
- Desktop: a pointer over the slides, or focus inside, holds the timer. Focus on the pause button does not.
- Reduced motion: the timer starts paused and jumps are instant.
- Keyboard: real buttons. Slideshow arrows wrap. Card row arrows disable at each end.
- Screen reader: a named region with `aria-roledescription`, slides named "2 of 5", numbers with `aria-pressed`.
- Scripts off: the row swipes and the controls are hidden.

### Mistakes

| What broke | Why | Fix |
|---|---|---|
| Counter said "2 / 2" over the first picture, arrows did nothing | On a slow load Safari reported both slides in view, and the last one won | `nearestIndex()` |
| Phone page scrolled sideways | Rows took back 2.4rem from a 1.8rem gutter | One shared value |
| Six numbers did not fit at 390 px | Fixed cell width | Let cells shrink, with a minimum |
| Taps did nothing on the hero | Stacked slides hidden with opacity still took the taps | `pointer-events: none`, or `inert` |
| Buttons in a draggable row worked by keyboard, not mouse | Pointer captured on press | Capture after 5 px of drag. Skip touch |
| Last dot never lit | Page was `scrollLeft / width` | `round(scrollLeft / maxScroll * (pages - 1))` |
| Two sliders on a page would move each other | Page-wide `querySelector` | Search inside the element |
| Slider dead after an editor change | Started on page load only | Start in `connectedCallback` |
| Autoplay stopped on Android | The library's timer did not come back | Restart on `visibilitychange` and `pageshow` |

### Checks
- [ ] Swipe: number and caption match the slide.
- [ ] Throttle to slow 3G and reload: the counter says 1.
- [ ] Next on the last slide shows the first.
- [ ] Tab through: focus never lands on a hidden slide.
- [ ] Autoplay on: it stops under the pointer, and Pause stays pressed.
- [ ] Reduced motion on: nothing moves by itself.
- [ ] 320, 390, 768 and 1024 px: no sideways page scroll.
- [ ] One slide: no controls. No slides: no empty band.
- [ ] Two copies on one page: each moves alone.
- [ ] Editor: select slide 3, it shows and stays.
- [ ] Scripts off: the row swipes, no dead buttons.

### When the theme is not built on Base
If the theme already loads a carousel library, do not add a second one. Check pause, reduced motion, real `<button>` arrows, scope, and restart in the editor. For a new section, use scroll snap.

### Proof
The slideshow is one engine in 3 related themes, tested on a real iPhone, Safari and Firefox. The card row is in Base only, checked in Chromium. The live store gave the counter-examples. **Better than Base:** the eager first slide (1 related theme and the live store); Base loads it lazy. **Not proven:** a real right-to-left language (only `dir="rtl"` was tried), and the timer after a hidden tab. The two-sliders and editor faults were found by reading code.

## 6. Gift with purchase and free shipping bar

### Use when
free gift, gift with purchase, GWP, "buy X get Y free", free shipping bar, "you are X away from", cart progress bar.

### Parts
- **Discount in Shopify admin**: makes the gift free. The theme cannot.
- Product field that points to the gift **variant**.
- Gift cart line, marked `_free_gift: 'true'` and `_parent_variant_id`.
- Cleaner script: removes a gift whose product left the cart.
- One bar snippet, used by drawer and cart page.

### Steps
1. **The theme shows, Shopify applies.** The shipping rate and the gift discount live in admin.
2. Let a discount in admin set the gift's price: a line added by script keeps its normal price. Let the script only add, count and remove the line.
3. Add the product first. Then add the gift with both properties, unless that product already has it.
4. Pick the count: one gift per product or per cart. Use the same rule on the first add and later.
5. When the product's quantity changes or its line goes, do the same to the gift. Use line **keys**, never line numbers.
6. Show the gift's quantity as text, with no plus or minus.
7. Run the cleaner on page load, after browser back, after each cart change and before checkout.
8. Measure the shipping bar on `cart.total_price`: all lines, after discounts. All three did.
9. Show the bar only in a currency that has an amount.

### Code
```liquid
{%- liquid
  assign threshold = settings.free_shipping_threshold | times: 100 | round
  # The theme cannot convert the amount. In a snippet, break ends the snippet.
  if threshold <= 0 or cart.item_count == 0 or cart.currency.iso_code != shop.currency
    break
  endif
  assign share = cart.total_price | times: 100 | divided_by: threshold
  if share > 100
    assign share = 100
  endif
-%}
```
```js
// Gifts without their product. Send { updates } to /cart/update.js.
const inCart = new Set(cart.items.map((item) => String(item.variant_id)));
const updates = {};
for (const { key, properties: p } of cart.items) {
  if (p?._free_gift === 'true' && p._parent_variant_id && !inCart.has(String(p._parent_variant_id))) updates[key] = 0;
}
```
```liquid
{%- comment -%} at_most: 1 returns a whole 1, and 1 / 3 is 0: the bar emptied after a step. {%- endcomment -%}
{%- assign fill = ratio | at_most: 1 | times: 1.0 | divided_by: steps -%}
```

### Settings
- "Free shipping from": number, empty hides the bar. Info line: set the same rate in Settings > Shipping. Ship it empty.
- Second currency: code and amount. Empty means no bar, never 0.
- Gift variant and the gift box's words.

### States
- Empty cart: no bar. Amount reached: say so, bar full.
- Gift sold out: hide the gift box, skip the add. **Not proven**: the live store has no such check, so the gift is missing and nobody is told.
- Slow request: checkout waits at most 4 seconds for the cleaner, then goes on.
- Fast taps: look for an existing gift before each add.
- Screen reader: the words carry the message, the bar is `aria-hidden`. Put a new gap in the drawer's status line (**not proven**).
- Motion: a redraw makes a new bar. Animate from the old share.

### Mistakes

| What broke | Why | Fix |
|---|---|---|
| Orders held only the gift | An app or an old cart lost the product; the theme only watched its own remove button | Cleaner |
| Product removed or set to 2, gift stayed as it was | The cart reorders after a change; saved line numbers were wrong | Line keys |
| Wrong gift removed | It was removed by variant id | Match both properties |
| Checkout looped | Cleaner and another script each stopped the submit and sent it again | After one check, stand aside for 15 seconds |
| Spend steps (10% at X) too high | Gift and app fee lines counted | Leave them out |
| Spend steps fell to zero in a sale | Any line with another discount was left out | Leave out only discounts the merchant names |
| Foreign shopper saw a step too early | Setting in shop currency, cart in theirs | Step 9 |

### Checks
- [ ] Add the product: one gift, price 0 in cart **and** checkout.
- [ ] Set the product to 3, then 1: the gift follows your rule.
- [ ] Remove the product by button: the gift goes. Remove it in a second tab, press checkout in the first: no gift-only checkout.
- [ ] Gift sold out: the product page promises nothing.
- [ ] Checkout with all apps on: opens once.
- [ ] One cent under, at and over the amount: words, bar and checkout rate agree.
- [ ] A discount drops the total under the amount: the bar goes back.
- [ ] Another market: right amount or no bar.

### When the theme is not built on Base
Base has no gift and no bar. On Base, run the cleaner from `cart:change`. The live store wraps `window.fetch` to hear apps; do that last, and let every call through. Find **every** place that adds to the cart (form, card, quick view, cart upgrade): each must add the gift.

### Proof
Bar: 3 themes. One client theme (test amounts only), the live store (first step of a spend ladder), and one that took it out, because the Theme Store refuses "a limited alternative to an existing app" and it served one currency. **Theme Store themes only: no bar.** That is our reading; Shopify never ruled on our bar. Gift: the live store only. **Not proven:** a gift by automatic discount with no script; a checkout validation function (the live store's notes call it the real fix); the bar against the real rate at checkout; the cleaner on `cart:change`.

## 7. Bundles, quantity breaks and subscriptions

### Use when
bundle, build your own, frequently bought together, add-ons, subscribe and save, selling plan, volume pricing, quantity break, buy more save more, tiered discount.

### Parts
- `blocks/_product-subscriptions.liquid` and `<selling-plans-widget>`: one-time or a plan.
- Add-ons block: tick boxes that join the main product's add. Not in Base.
- Bundle: cart lines tied by hidden properties. Not in Base.
- `blocks/_product-buy-buttons.liquid`: quantity rules and volume prices.
- Discount display: one snippet says who is eligible, one lists the tiers. Not in Base.

### Steps
1. **Decide who gives the discount.** The theme only shows it. Shopify applies it: a selling plan, volume pricing, an automatic discount or a Function.
2. Subscriptions: one radio group per variant. Start on one-time, or on the first plan when `requires_selling_plan`.
3. Write the plan id to a hidden `selling_plan` field in **every** add form. Update it after each variant swap.
4. On cards, a product that needs a plan opens its options, never a direct add.
5. Add-ons: rewrite the form's data in `formdata`. One request adds all.
6. Bundle: send all items in one add. Give each line a role and one shared bundle id.
7. In the cart, find a bundle line by role and id. Change all its lines in one `/cart/update.js`. Read the answer and repair what is off.
8. Quantity rules: put min, max and step on the input. List them below it.
9. Show a tier from the cart as it will be **after** this add.

### Code
```js
// formdata: turn one product form into a list. Main product goes LAST:
// the cart shows the last item first.
ticked.reverse().forEach((check, i) => {
  data.append(`items[${i}][id]`, check.value);
  data.append(`items[${i}][quantity]`, '1');
});
// then the form's own fields, deleted and written again as
// items[n][id], items[n][quantity], items[n][selling_plan], items[n][properties][Name]
```
```js
// One id ties the lines. Properties that start with _ are hidden.
const bundleId = Date.now().toString(36);
const props = (role) => ({ _bundle_role: role, _bundle_id: bundleId, [marker]: 'Yes' });
```
```js
// This bundle discount was rounded DOWN per line; a tier discount to the
// nearest cent. Compare yours with the real cart.
const sale = price - Math.floor((price * percent) / 100);
```

### Settings
- Plans: heading.
- Add-ons: heading, products (up to 6).
- Bundle: products, percent, text of the visible marker. Its help text says: must equal the Shopify discount.
- Tiers: on or off, dates, minimum and percent per tier, minimums per currency, excluded products and collections, text.

### States
- Empty: no plans, no add-ons or no tiers: draw nothing.
- Sold out: leave a sold-out add-on out, and the page's own product.
- Part sold out after load: Shopify answers 422. Show its words.
- Variants: each has its own plans, rules and volume prices.
- Slow or fast taps: hold add until the answer.
- Keyboard: real radios and tick boxes in a `fieldset`.
- Scripts off: hide add-ons, they cannot join the add.
- Currency with no minimum of its own: tier off.

### Mistakes

| What broke | Why | Fix |
|---|---|---|
| Quick add bar showed the old plan's price | The widget watched the `id` field's attributes; setting its value is not one | Call `update()` after the swap |
| Total was 1 cent off per line | Rounded unlike checkout | Copy the cart's rounding |
| Remove took the wrong bundle line | Found by index; an app had moved the lines | Find by role and bundle id |
| Some lines stayed after a bulk change | Apps rewrite line keys | Send quantities by position in the cart just read, check, retry |
| Added, but the drawer never opened | `/cart/add` redirected to HTML | Send `Accept: application/javascript` |
| Bundle discount lost at quantity 2 | Lines had different quantities | Same quantity on all lines |
| Page said 30% off, cart gave 10% | One more unit was counted for a variant already in the cart | Use the cart as it is |
| Tier showed in another currency | Minimums were in the store's currency | A minimum per currency, or off |
| Struck price for a cart-only offer | The discount exists only in the cart | Regular price, "Save … in cart" |
| Badge and price disagreed | Two scripts did the sums | One snippet decides |

### Checks
- [ ] Choose a plan, add: the cart line has its name and price.
- [ ] Then change variant: price, button and sent plan agree.
- [ ] Tick two add-ons, add: one request, three lines, main product first in the cart.
- [ ] Text field plus an add-on: the text stays on the main line.
- [ ] Bundle total equals checkout to the cent.
- [ ] Remove the bundle's main line: its parts go too.
- [ ] Add the same bundle twice, remove one: the other stays whole.
- [ ] Tier on page, card and cart: same percent, before and after the add.
- [ ] Switch currency: tier right or gone. Gift cards and free gifts never raise it.

### When the theme is not built on Base
First list the apps that change prices or lines. Use the theme's own add function. Never copy an app's file.

### Proof
Plans and quantity rules: the 4 related themes. A plan was bought from quick add. Add-ons: 1 theme. Bundle and tier display: the live store only.
**Better than Base:** add-ons in one request; bundle lines that move together.
**Not proven:** products that require a plan; volume pricing and quantity rules with real B2B prices; plans past 250 variants (the block loops over variants). Base goes back to one-time when the variant changes: keep the plan by name instead. "Buy 2, save" cards were never built.

## 8. Search and search suggestions

### Use when
search bar, search icon, live or predictive search, autocomplete, suggestions, search results, no results.

### Parts
- `component-search-form`: one real GET form. Header panel, search page and 404 page use it.
- `component-predictive-search` and `<predictive-search>`: field, list box, status line. `<overlay-dialog>` opens it and gives focus back.
- `sections/predictive-results.liquid`: Shopify renders the suggestions. No HTML in JS.
- `sections/search.liquid`: results page. It reuses the filters and `<collection-info>` of the collection recipe.

### Steps
1. Make the header icon a real link to the search page.
2. In the form, send the kinds: hidden `type=product,article,page` and `options[prefix]=last`. A search that names no kind may return products alone.
3. Wait 300 ms after typing. Abort the request before it. Ask `routes.predictive_search_url` for the section, with `resources[type]`, `resources[limit]` and `resources[limit_scope]=each`.
4. While the first answer is on its way, show and announce "Searching…".
5. Wire the field as a combobox (below). Focus stays in the field; arrows move the mark.
6. Close through one method. It aborts first, then checks if anything is open.
7. End the list with a link that runs the full search. Shopify gives no total here, so print no number.
8. Results page: products as cards, articles and pages as rows, in two groups.
9. Show filters only if `search.filters.size > 0`. Show sort only if `search.types contains 'product'`. A chosen filter returns products only.
10. Nothing found: keep the field, say the term, and give ways on: popular searches, collections or a few products. Same before any search.

### Code
```liquid
<input type="search" role="combobox" aria-controls="{{ list_id }}"
  aria-expanded="false" aria-autocomplete="list" autocomplete="off">
<p role="status" data-predictive-status></p> {%- comment -%} outside the list {%- endcomment -%}
<div id="{{ list_id }}" role="listbox" data-predictive-list></div>
```
```js
option.setAttribute('aria-selected', 'true');
input.setAttribute('aria-activedescendant', option.id);
option.scrollIntoView({ block: 'nearest' });
```

### Settings
Theme: suggestions, vendor, price. Search page: products per page, columns, article date, filtering, filter layout, sorting, color schemes, paddings. Nothing found: popular searches, collections, a product row.

### States
- Empty field: no list. Suggestions off: only the form and Escape.
- No suggestions: one line plus the full search link.
- Kind with nothing, for example Pages: say so and link to all results.
- Filter left nothing: offer "Clear all filters".
- Many variants: "From" price.
- Slow: "Searching…" and `aria-busy`. Enter always sends the form.
- Fast typing: one request, and only the last answer shows.
- Phone: put products first in the **page**, not only on screen, so keys and screen readers follow what is seen.
- Keyboard: arrows go around the ends and skip hidden options. Enter opens the marked one, or sends the form. Escape closes the panel and keeps the term.

### Mistakes

| What broke | Why | Fix |
|---|---|---|
| Panel opened as a thin line on real Macs | Safari 26 and older | Height fix, first snippet of recipe 9 |
| Suggestions column always empty | That store's Shopify sent no `queries` | Build a few from product titles holding the term |
| Color pills showed every product | Filter address typed by hand | Read `param_name` and `value` from `collections.all.filters` |
| Articles search showed an empty filter drawer | Filters are for products only | Step 9 |
| Counts kept old numbers after a filter | Outside the redrawn part | Mark them `data-results-region` |
| Counts per kind wrong above ten results | Outside `paginate`, `search.results` gives ten at most | Count inside `paginate` |
| Bare page when nothing was found | A link with no kind reads as a products search | Test `results_count == 0` with no filter, whatever the kind |
| "end.Next" in a result row | `strip_html` joins paragraphs | Add a space before each closing block tag first |
| Results jumped sideways | Rising items gave the panel a scrollbar | `overflow-y: clip` on the list |

Still open in the four related themes: if the **first** request fails, "Searching…" stays. `close()` returns early because the list never counted as open. Hide the list in `catch` too. Seen and fixed on a small test page only.

### Checks
- [ ] Type five letters fast: one request, the count is read out.
- [ ] Type, press Escape before the answer, open again: no old results flash.
- [ ] Arrow down three times: `aria-activedescendant` names the marked option, and it is in view.
- [ ] Escape: panel closes, focus is on the search icon, the term stays.
- [ ] Make the request fail: no "Searching…" is left, and Enter still searches.
- [ ] Search nonsense (Shopify forgives typos): message and one way on.
- [ ] Articles kind: no filters, no price sort.
- [ ] Filter, then Back: every count is right.
- [ ] Type `a & "b"`: the field and every link keep the term whole.
- [ ] Open the panel on Safari 26 or older: it has its full height.
- [ ] Scripts off: the icon leads to the page and the form works.

### When the theme is not built on Base
Check that suggestions have a script at all: we found one store with the results section and no script asking for it. Give the panel a real `<dialog>`. Use `url_encode` for the term in links, not `escape`.

### Proof
5 themes. The live store has a search page only. **Better than Base:** the Safari height fix (2 themes, seen on real devices), counts inside the redraw, title suggestions (1 theme each). **Not proven:** search run by an app; more than ten results per kind in the panel.

## 9. Popups and drawers

### Use when
popup, modal, drawer, overlay, dialog, lightbox, quick add, quick view, "choose options", added-to-cart notice, size guide, newsletter pop-up.

### Parts
- `component-overlay-dialog.js` and `.css`: `<overlay-dialog>`, one shell around one native `<dialog>`. CSS variants: `--modal`, `--drawer` (end side), `--drawer-start`, `--top`, `--fullscreen`.
- `data-dialog-open="#Id"` on a button or link opens it. `data-dialog-close` or a backdrop click closes it.
- Cart drawer, media viewer and quick add `extend OverlayDialog`.
- `component-cart-notification`: a `popover`, for a notice that must not block the page.

### Steps
1. Use `showModal()`. The browser does the focus trap, Escape and the inert page. The top layer beats any `z-index` or `transform`.
2. Give the `<dialog>` a name: `aria-labelledby`, or `aria-label`.
3. Put title and close button in a head bar; the body under it scrolls. A floating close button covered content.
4. Never put `display` on the `<dialog>`: a closed one shows. Lay out an inner panel.
5. Save the opener. On close, focus it if it is still in the page.
6. Start each fetch with a signal that close aborts, or a slow answer repaints a closed dialog.
7. Lock the page in CSS: `html:has(dialog[scroll-lock][open]) { overflow: hidden }`.
8. Put status lines (`role="status"`) outside the part that is redrawn.
9. Openers are real links where a page exists. They work with scripts off.

**Quick add**
1. Render one dialog per page, outside any drawer or list. Later copies remove themselves.
2. Fetch the product page, take its product element, open when it is ready.
3. Remove `<noscript>` (or the first variant is added, recipe 2), the media viewer and recommendations.
4. Make its section id unique, and stop it changing the address.
5. `import()` its module scripts. Scripts that arrive as HTML never run.
6. On any failure, go to the product page.
7. Fetch early, on `pointerover`, `pointerdown`, `focusin`.

### Code
```css
/* Safari 26 and older: height: 100% of a dialog with no set height is 0. */
.overlay-dialog__panel { min-height: 100%; }
.overlay-dialog__dialog--modal > .overlay-dialog__panel,
.overlay-dialog__dialog--top > .overlay-dialog__panel { height: auto; }

/* Before 17.4 a backdrop gets no custom properties. Plain color first. */
.overlay-dialog__dialog::backdrop { background: rgb(0 0 0 / 62%); }
@supports (color: color-mix(in srgb, red, blue)) {
  .overlay-dialog__dialog::backdrop {
    background: color-mix(in srgb, var(--color-text, black) 62%, transparent);
  }
}
```
```js
// Before showModal(). CSS: html:has(dialog[scroll-lock][open]) body
// { padding-inline-end: var(--scrollbar-room, 0px); }
if (!document.querySelector('dialog[scroll-lock][open]')) {
  const root = document.documentElement;
  root.style.setProperty('--scrollbar-room', `${innerWidth - root.clientWidth}px`);
}
```

### Settings
The shell has none. Colors come from the section. Quick add: a switch on the product card. Cart notice: a choice in the cart type setting.

### States
- Slow quick add: button `aria-busy` and `aria-disabled`, status says loading. A tap on a second card cancels the first.
- One variant: add at once, no dialog. Subscription only: open the dialog. Sold out: a disabled button.
- After an add: quick add closes, then the drawer opens. Remember the add button, so focus can return to it.
- Phone and desktop: same dialog. Reduced motion: no slide.
- Escape in a search field only empties the field. Close the dialog yourself.

### Mistakes

| What broke | Why | Fix |
|---|---|---|
| Search and quick add opened as a thin line on a real iPhone | `height: 100%` in a dialog sized by its content | First snippet. Automated tests missed it |
| Page jumped 7px on open | The scrollbar went | `--scrollbar-room`. Not `scrollbar-gutter`: it changes `100vw` |
| Dialog in the top left corner | A `margin: 0` reset | `margin: auto` |
| Quick add from the cart drawer failed | It was inside the element the drawer controls | Render outside; after closing, focus the new line |
| Focus ring stayed after a mouse close | The browser adds it | Pointer close only: `blur()`, then `focus({ focusVisible: false })` |
| Close button hidden behind the header | A `position: fixed` modal | `showModal()` |
| Dialog missing after a section redraw in the editor: `close` is not a function | The element was not ready yet | `if (drawer?.isOpen) drawer.close()` |
| Two pop-ups shared one id | Two sections, one product | Section id in the id |

### Checks
- [ ] Open each dialog on a real iPhone: full panel, page dimmed.
- [ ] Tab 20 times: never on the page behind. Escape: focus is on the opener.
- [ ] Visible scrollbars on: nothing moves sideways.
- [ ] Open quick add on two cards within a second: the second product shows.
- [ ] Choose the last variant in quick add: the cart has that one.
- [ ] Quick add from inside the cart drawer: the new line shows.
- [ ] Block the quick add request: the product page opens.
- [ ] 320 px, long content: head stays, body scrolls.

### When the theme is not built on Base
Do not repair an old `<div>` modal with more `z-index`; move its content into a `<dialog>`. A chat bubble can cover a fixed drawer: hide it while open.

### Proof
5 themes. The live store has hand-written modals; it gave the header and shared id mistakes.
**Better than Base:** height fix (2 themes); backdrop, scrollbar room, pointer focus, early fetch, quick add outside the drawer (1 theme each). Base still has the height fault.
**Not proven:**
- Size guide pop-up: only on the live store. One theme links to a page.
- Newsletter pop-up: only on the live store, switched off. By reading: its delay setting does nothing, and it has no dialog role, Escape or focus move. Do not copy.
- Screen readers.

## 10. Home page sections: hero, video, tabs, FAQ, reviews

### Use when
hero, banner, video, film, YouTube, tabs, FAQ, accordion, testimonials, reviews, logos, press, "new store looks empty".

### Parts
- Hero: `sections/image-banner.liquid`, with text in theme blocks.
- Video: `sections/video.liquid`, `assets/section-video.js` (`<video-banner>`).
- FAQ: `sections/faq.liquid`, `blocks/_faq-topic.liquid`, `blocks/collapsible-row.liquid`.
- Quotes: `sections/testimonials.liquid`. It accepts `@app` for a real review app.
- Blog posts row: recipe 16. Slides: recipe 5.
- Tabs: no Base file. Write a custom element.

### Steps
1. Put each repeated item in its own theme block file. With no blocks the storefront gets nothing and the editor a hint.
2. Hero first on the page (`section.index == 1`): image `eager` and `fetchpriority="high"`. Everywhere else lazy.
3. Match `sizes` to the picture as drawn. A wide photo cropped in a tall frame is drawn wider than the frame.
4. Uploaded video: muted, looping, `preload="none"`. Play at 25% in view, pause at 0%. After a customer's pause, scrolling never restarts it.
5. YouTube or Vimeo: keep the iframe in a `<template>` until Play. Then move focus to it and bring it on screen.
6. FAQ: native `<details>` with one shared `name` per topic. One opens at a time, no script.
7. Tabs: arrows, Home and End move. One tab stop. With scripts off, every panel shows.
8. Never let a merchant type a star rating. Stars come only from a review app.

### Code
```js
new IntersectionObserver(this.onIntersect, { threshold: [0, 0.25] });

onIntersect = (entries) => {
  if (this.userPaused) return;
  const { intersectionRatio } = entries[entries.length - 1];
  if (intersectionRatio >= 0.25) this.play();
  else if (intersectionRatio === 0) this.video.pause();
};
```
```js
// Waiting panels stay findable with the browser's page search.
panel.setAttribute('role', 'tabpanel');
panel.setAttribute('aria-labelledby', tab.id);
if (!panel.hasAttribute('data-active')) panel.setAttribute('hidden', 'until-found');
// On 'beforematch', show that panel's tab.
```

### Settings
All: color scheme, four paddings. Hero: image, text position. Video: file, link, cover, play automatically. Name a block's main text `heading`, `title` or `text`. The editor's list shows it. Otherwise every row reads "Slide".

### States
- Empty: no lone heading, no padding.
- Fresh store: draw Shopify's placeholder where a photo is missing, but not behind large words.
- Browser refuses Play: catch the error, show the Play button.
- Reduced motion: no autoplay.
- Fast taps on tabs: end the running animation first.
- Phone: text sits on a solid box, not on the photo.
- Keyboard and screen reader: tabs use `tablist`, `tab`, `tabpanel` and `aria-selected`. The video button's name follows its state.

### Mistakes

| What broke | Why | Fix |
|---|---|---|
| Film kept playing out of view | Play pressed with under 25% showing, so 25% was never crossed | Add 0 to `threshold` |
| Film heard, not seen | The player opened above the screen | `focus({ preventScroll: true })`, then scroll it to the center |
| Hero grew without end in the editor | `100svh` in a very tall preview | `max(88rem, min(100svh, 75vw))` |
| Photo soft | `sizes` named the frame | Step 3 |
| Pressed question jumped off screen | The open one above it closed | Hold its place for 600 ms, unless the customer scrolls |
| Wrong FAQ topic marked after a jump | The observer missed topics passed at once | Mark the last topic past 30% of the screen. Mark a clicked one at once |
| Flip card words mirrored in Safari | It painted the hidden back | Also `opacity: 0` |
| Page slid sideways at 390 px | One long word at display size | `overflow-wrap: anywhere`. `break-word` fails in a grid |

### Checks
- [ ] Add every section to a store with no blog and no photos: no Liquid error, no empty band.
- [ ] First hero image: not lazy, high priority.
- [ ] Press Play with a strip of video showing, scroll away: it stops.
- [ ] Pause, scroll away and back: still paused.
- [ ] Linked video on a phone: the player is whole on screen. iPhone may need a second tap.
- [ ] Open FAQ 1, then 2: 1 closes, 2 stays in view.
- [ ] Tabs: arrows, Home and End work. Scripts off: all text shows.
- [ ] Drag each section first, second and last: nothing hides under the header.
- [ ] 390, 768, 1024, 1440 px and 200% text: no sideways scroll.
- [ ] Editor: select a block in a closed tab or question. It opens.

### When the theme is not built on Base
Leave app-owned review sections alone. A hidden review widget needs `inert`, or its links take focus. A video popup needs Escape, focus back, and a pause on close. A slide heading must not be an `<h1>`.

### Proof
5 themes. Tabs: 2 sections of 1 theme, 3 places in the live store, none in Base. **Better than Base:** video threshold, player brought on screen, one open question, high priority hero, block names (1 theme), topic mark (another theme). **Not proven:** a general Tabs section with merchant content. Known gap: uploaded video cannot play with scripts off.

## 11. Footer and forms

### Use when
footer, accordion links, payment icons, policies, country or language picker, newsletter, signup, contact or comment form, gift card recipient, "no message after sending".

### Parts
- `sections/footer.liquid` in a footer group: named blocks (signup, brand, menu, social links, custom Liquid, `@app`) over a fixed bar and the legal lines.
- `blocks/menu.liquid` with `<menu-fold>`: a list that folds on a phone only.
- `component-localization-form`: country and language. The options are submit buttons in a `<details>`.
- `component-field`: label, input and error, with ids tied together.
- `<form-outcome>`: takes focus when the page comes back.

### Steps
1. Name the footer's blocks. With `@theme` a merchant can add any block.
2. Give each form its own `id`. Without one, every country and language form prints `localization_form`.
3. Draw fields with `component-field`: `required`, the right `type` and `autocomplete`, `aria-invalid`, `aria-describedby`.
4. When a form comes back, list what to fix, in the fields' order, each line a link to its field. Repeat it under the field. Keep what was typed.
5. Handle the silent refusal (first snippet).
6. Put focus on the result with `<form-outcome>`, not `autofocus`.
7. Render the menu list open. The script closes it below 750px and holds it open above.
8. Payment icons: `shop.enabled_payment_types` with `payment_type_svg_tag`. Policies: loop `shop.policies`. Type neither by hand.

### Code
```liquid
# In the signup. Contact and signup share field names, so both see the other's
# values. Only the contact form sends a message (form.body).
# For an address such as "a@b" Shopify sends the form back with NO error.
if form.body == blank
  if form.errors
    assign returned = true
  elsif form.email != blank
    assign returned = true
    assign rejected = true
  endif
endif
```
```js
// <form-outcome>: Shopify returns to the form's #id, which cancels autofocus.
connectedCallback() {
  if (document.readyState === 'complete') this.takeFocus();
  else window.addEventListener('load', this.takeFocus, { once: true });
}
takeFocus = () => requestAnimationFrame(() => this.focus());
```
```css
/* iPhone draws a date field half as high and wider than its column. */
@supports (-webkit-touch-callout: none) {
  .field__input[type='date'] {
    display: block;
    min-inline-size: 0;
    max-inline-size: 100%;
    block-size: var(--control-height);
    line-height: calc(var(--control-height) - 2 * var(--rule-control));
    appearance: none;
  }
}
```

### Settings
Footer: blocks, menu and heading per column, "Collapse on mobile"; switches for country, language, Follow on Shop, payment icons and policies; disclaimer, color scheme, four paddings. Signup: heading, text. Contact: heading, show phone.

### States
- Empty: no menu, no social link, one country, no policy or no payment type: that part prints nothing.
- Sent: the message replaces the signup field. The contact form shows a line and empty fields.
- Spam check: Shopify may show a challenge. Do not add your own.
- Already signed up: **not proven**, never tried.
- Two signup forms on one page: both may say "thanks" and pull focus. Read in code, **not proven**. Prefer one.
- Fast taps: a form sent by `fetch` disables its button until the answer. Normal forms: **not proven**.
- Keyboard: Escape in a picker inside a drawer closes the picker only (recipe 4, step 7).
- Scripts off: all works.

### Mistakes

| What broke | Why | Fix |
|---|---|---|
| "a@b" came back with no message | Shopify gives no error | First snippet |
| Contact and signup showed each other's error | Same kind of form, same names | React only to your own |
| Nothing was read out after a send | `autofocus` is skipped when the address has a `#` | `<form-outcome>` |
| Page did not move to the "thanks" | The form's `#id` was also on a hidden second footer | One id per page |
| The field to fix had no label in view | It stopped right under the sticky header | `scroll-margin-block-start` as tall as label and gap |
| On an iPhone the refused field stayed above the screen | Safari focuses it but does not scroll | On `invalid` (capture phase), scroll the first refused field to the center |
| Typed message lost after an error | The field's name was a translated word, so `form.body` was empty | Name it `contact[body]` |
| "[object Object]" on a gift card | Shopify answers with errors per field | Join the messages, mark and focus the field |
| White scrollbar in a dark country list | Windows draws its own | `scrollbar-color` |
| Policy link led to a page, not the store's policy | Typed by hand | `shop.policies` |

### Checks
- [ ] Send each form empty: it stays, the first bad field and its label are in view, phone and desktop.
- [ ] Open `?contact[email]=a@b&contact[tags]=newsletter&form_type=customer#FORM_ID`: one error, at the signup only, with focus.
- [ ] Open `?customer_posted=true#FORM_ID`: "thanks" shows in one place, with focus.
- [ ] One real send per form, by a person: the spam check stops scripts.
- [ ] No id twice, footer and menu drawer included.
- [ ] Date field on a real iPhone: same height and width as its neighbours.
- [ ] 390 px: columns fold. 750 px: all open, headings are no tab stop.
- [ ] Change country: same page, new prices, cart kept.

### When the theme is not built on Base
Look for a second footer or signup hidden by CSS: it shares ids and results. Replace click-made accordions with `<details>`. Check that no input's `name` is translated.

### Proof
5 themes. The live store gave the hidden footer, lost message (read in code) and policy lessons. **Better than Base:** the iPhone date field (2 themes, real iPhones), the refused field in view (1 theme) and the scrollbar (1 theme). Base alone has login, register and address forms this way, with no test report. **Not proven:** a real send of "a@b" after the fix.

## 12. Comparison table

### Use when
"us vs them", "compare models", "compare plans", "why choose us", "what does the upgrade add", a grid of ticks and crosses.

### Parts
Names from Base.
- `sections/comparison-table.liquid`: heading, text, column names, the `<table>`.
- `blocks/_comparison-row.liquid`: one row, a private theme block. Label, then a value for each column.
- `assets/section-comparison-table.css`: the layout. No script.
- Four or more columns only: a scroll box, and a small script for its swipe hint.

### Steps
1. Decide where the values come from.
   - "Us vs others" is an opinion. The merchant types it, in rows.
   - Facts about real products (price, weight, size) are read from the product and its metafields. Never type a price.
2. Decide the width.
   - Two or three columns: fixed layout that fits a phone. No sideways scroll.
   - Four or more: scroll box with a sticky first column.
3. Write a real `<table>`: caption, `<th scope="col">` per column, `<th scope="row">` per row, `<td>` for the empty corner.
4. Offer yes, no or words for each value. Draw the mark as an SVG, and write the word next to it for screen readers.
5. Set `"tag": null` in the row's schema and put `{{ block.shopify_attributes }}` on the `<tr>`. A wrapper div cannot stand inside `<tbody>`.
6. Capture the rows first. With no rows, draw nothing on the store and a hint in the theme editor.
7. One table for phone and desktop. Never a second copy as slides.

### Code
```liquid
{%- capture rows_markup -%}{% content_for 'blocks' %}{%- endcapture -%}
{%- assign rows_check = rows_markup | strip -%}
{%- if rows_check != blank or request.design_mode -%}
```
```liquid
<svg aria-hidden="true" focusable="false">…</svg>
<span class="visually-hidden">{{ 'comparison.yes' | t }}</span>
```
```css
/* Four or more columns */
.compare__scroller {
  position: relative; /* holds the visually hidden words; without it they widen the page */
  overflow-x: auto;
}
.compare__table { table-layout: fixed; border-collapse: separate; border-spacing: 0; }
.compare__feature {
  position: sticky; inset-inline-start: 0; z-index: 2;
  background: var(--color-surface);
}
```

### Settings
- Section: heading, text, column names (the third is optional), color scheme, four paddings.
- Row: label, and for each column yes, no or text. `visible_if` shows the text field only for "text".
- Give the row's label the setting id `heading`. The theme editor names a block by `heading`, then `title`, then `text`. **Better than Base:** Base uses `label`, so all rows look the same in the editor's list.

### States
- Empty: a row without a label is not drawn. A column without a name still gets a hidden one ("Column 1").
- Empty value: Base prints an empty cell for "text" with nothing typed. Print a hidden "No information". **Not proven.**
- Phone, three columns: label column about a third of the width. Long words break.
- Phone, scroll box: feature column 140px, others 100px each. The swipe hint shows only while the table really overflows.
- Keyboard: the scroll box has `tabindex="0"`, `role="region"` and a name, so arrow keys can scroll it.

### Mistakes

| What broke | Why | Fix |
|---|---|---|
| Whole phone page scrolled sideways | Hidden words are absolutely positioned and escaped the scroll box | `position: relative` on the scroll box |
| Accessibility test: empty table header | A column had no name | Hidden "Column N" |
| Table can lose its meaning for a screen reader | CSS `display: grid` or `contents` on table parts | Add `role="table"`, `row`, `columnheader`, `rowheader`, `cell` |
| No round corners | Collapsed borders cannot take them | `separate`, `border-spacing: 0` |
| "Compare" link stopped under the fixed header | No room was kept for it | `scroll-margin-block-start`, larger where a sticky bar also shows |
| All rows named "Row" in the editor | Setting id was `label` | Use `heading`. Renaming it later loses saved text unless the templates change in the same push |
| Values stood under the wrong product | `value_2` means "second column", so moving a column block does not move its values | Fixed column settings, not column blocks. Found by reading the code |
| A new product needed a developer | Specs lived in a script file, keyed by handle | Metafields |
| "No" was an empty cell | Nothing was printed for no | A mark and a word |

### Checks
- [ ] At 320, 390 and 1440 px the page itself never scrolls sideways. Up to three columns all fit.
- [ ] Four or more: swipe to the end. The first column stays, and nothing shows through it.
- [ ] Four or more: Tab reaches the scroll box, and the arrow keys move it.
- [ ] Every tick and cross has a word in the accessibility tree.
- [ ] Clear one column name: an accessibility test finds no empty header.
- [ ] Remove all rows: nothing on the store, a hint in the editor.
- [ ] Editor: each row shows its own label in the list.
- [ ] Follow a "compare" link: the heading is not covered.
- [ ] A very long word in a cell at 390 px is not cut.

### When the theme is not built on Base
Rows may have to be section blocks. The markup stays the same. If the theme fills the table from a script file, move the data to metafields before you restyle it. If phone and desktop have separate tables, keep one.

### Proof
5 themes. The 4 related ones share one table; one of them redrew it and passed on real phones, tablets and computers. The live store gave the scroll box, and two bad tables to learn from. **Not proven:** a table filled only from metafields, and listening to any of these with a real screen reader. They were checked in the page, not heard.

## 13. Guided finder and compatibility checker

### Use when
"which one fits my model", "compatibility checker", "help me choose", "size finder", "quiz", "calculator".

### Parts
- One data snippet: prints the catalog as JSON. Every finder renders it.
- One match function: the only rule.
- The finder: a theme block with one custom element. Questions and result.
- The product form: Base's `sections/product.liquid`. It stays the only owner of the variant.
- A small calculator: a block, its CSS, a small script.

### Steps
1. Put the catalog in a metafield or metaobject. Each model has a label, group, capacity and the option value that fits it. A known but unsupported model has an empty value.
2. Print the catalog in `<script type="application/json">` with `| json`. Words come from translation keys, with placeholders such as `[model]`.
3. Find the option by name, never by position.
4. Ask one question at a time. A new early answer redraws the later ones and keeps those still valid.
5. Match: a pair fits only when a real variant has both values.
6. Fits: check the theme's own option inputs, then send one `change`. The picker does the rest.
7. No fit: say why. "This model is not supported" is not "this brand does not fit this model".
8. Announce the result and move focus to it.
9. Links from other pages carry the variant id. The product page opens on its result.

### Code
```js
// Ignore case and double spaces.
const norm = (v) => String(v || '').replace(/\s+/g, ' ').trim().toLowerCase();
const match = variants.find(
  (v) => norm(v.size) === norm(model.size) && norm(v.compat) === norm(brand.compatValue)
) || null;
```
```js
this.dispatching = true; // so our own change does not lock the form again
try {
  for (const input of inputs) input.checked = true;
  inputs.at(-1).dispatchEvent(new Event('change', { bubbles: true }));
} finally {
  this.dispatching = false;
}
```
```js
// Many product lists: two requests at a time.
async requestSlot() {
  if (this.active >= 2) await new Promise((resolve) => this.queue.push(resolve));
  this.active += 1;
  return () => { this.active -= 1; this.queue.shift()?.(); };
}
```

### Settings
Heading, help text and image ("where is my model number"), note, shop button, color scheme, paddings. Theme Store themes only: the metafield's namespace and key come from a setting, with a hint in the editor until filled.

### States
- No catalog: nothing on the store, a hint in the editor.
- Nothing chosen: keep Search active. It shows an error that is read out.
- Fits, sold out: remove the lock. The theme shows "Sold out" or "Notify me".
- Add button before a result: disabled, never removed.
- Quantity: `max` is the model's capacity. Correct typed numbers and say the limit in words.
- Slow: `aria-busy` on the list. One request per address. Drop answers older than the last choice.
- Failed request: say so and offer a retry. **Not proven:** the live store shows "nothing fits".
- Back keeps the answers. Reset clears them.
- Calculator: first result comes from Liquid. The controls are `hidden` until the script runs. Results are read out 600 ms after the slider rests.

### Mistakes

| What broke | Why | Fix |
|---|---|---|
| Two finders could disagree | Each had its own list and rule; one did not look at variants | One data snippet, one match function |
| "Notify me" never showed on a sold out fit | The lock from the question step stayed on | Unlock for sold out too |
| Link showed the wrong price | It used the lowest | The matched variant's price |
| A button inside the form did nothing | Another script stopped the click | Listen on the button |
| Failed request looked like "nothing fits" | The error was caught and an empty list returned | Show a failed state |
| Network fault on add showed nothing | Console only | Show a message |
| Link opened the wrong model name | Several models share one variant, and the first was taken | Put the model in the link too. **Not proven** |
| A number with its unit ("5 g") counted as 0 | The unit was in the field | Read the first word, turn a comma into a point |
| Calculator kept the first variant's numbers | It is outside the product section | Listen to `variant:change`; ignore other products' variants |
| Calculator empty on the product page | `closest.product` was blank | Fall back to `product` |

### Checks
- [ ] Same pair in every finder: same answer.
- [ ] Fit: price, photo, URL and cart item are the matched variant.
- [ ] No fit: a reason shows and nothing can be added.
- [ ] Sold out fit: the theme's sold out state shows.
- [ ] Type 99 in quantity: it drops to the limit.
- [ ] Change the first answer: no old result stays.
- [ ] Block the request: an error shows, not "nothing fits".
- [ ] Pick three groups fast: the last one's products show.
- [ ] Result link: the right model and variant show.
- [ ] Keyboard only: focus lands on the result and it is read out.

### When the theme is not built on Base
Find the script that owns the variant and use its event. When filtering, hide cards, never detach them: a review app's stars broke.

### Proof
2 themes. The live store built four finders. One related theme built the calculator. Base has neither. Failed request, network fault and wrong model were found by reading. **Not proven:** a finder built on Base, and the shared data snippet (the live store has two copies). The limit is on the page only: a second add can pass it. With scripts off a locked form cannot buy.

## 14. Page changes and motion

### Use when
"smooth transition between pages", "the photo grows into the product page", "app-like", "fade in on scroll", "menu slides open", "the page flashes".

### Parts
- `snippets/page-transition.liquid`: an inline script in the head. It prepares the page that opens.
- `assets/component-motion.js`: names the clicked photo, and runs motion on elements that ask for it with a data attribute.
- `assets/component-motion.css`: the look.
- A marker right after `</main>`: the first paint waits for it.

### Steps
1. Use the browser's own page transition. No library.
2. Turn it on only inside `prefers-reduced-motion: no-preference`.
3. Hold the first paint until the main content is read: 1.5 seconds, or 2.5 while the first section is missing. Never on a visitor's first page.
4. Name the header, so it stands still.
5. On a click, give the card's photo the same name as the product photo. Take the name off all others.
6. On Back, name the card of the product the customer came from, if it is in view.
7. Skip the transition in the theme editor, on a tap or key, and when the first section is not in yet.
8. Hide elements only under an attribute that a script sets. Take it off after 3 seconds, whatever happens.

### Code
```css
@media (prefers-reduced-motion: no-preference) {
  @view-transition { navigation: auto; }
  /* Not under an open dialog: a named element is drawn over it. */
  :root:not(:has(dialog[open])) [data-motion-grow-target] { view-transition-name: motion-grow; }
}
/* The old page stays whole, or the empty canvas flashes through. */
::view-transition-old(root) { animation: none; mix-blend-mode: normal; }
```
```liquid
<link rel="expect" href="#page-transition-end" blocking="render" id="page-transition-wait">
…
</main>
<script>document.documentElement.setAttribute('data-content-ready', '');</script>
<span id="page-transition-end" hidden></span>
```
```js
// letGo removes the link, or tries again every 50 ms until 2.5 seconds while
// firstSectionRead() is false: something stands after the first section, or
// data-content-ready is set.
const wait = document.getElementById('page-transition-wait');
if (window.navigation?.activation?.from) setTimeout(letGo, 1500);
else wait.remove();

window.addEventListener('pagereveal', (event) => {
  if (event.viewTransition && !firstSectionRead()) event.viewTransition.skipTransition();
});
```

### Settings
One switch: "Use motion". Only one of the two themes has it; build it. Reduced motion on the device always wins. Speeds and curves are the design, not settings.

### States
- Browser without page transitions: the page just opens.
- Scripts off or reduced motion: everything is in place from the start.
- Slow connection: after 2.5 seconds without the first section, the page opens plainly.
- Slow photo: show the card's loaded photo under the big one until it arrives.
- Opened from search or the cart: no card, so the photo fades in with its page.
- Fast taps: a second click on a moving row turns it around. A tap during the transition ends it.
- Failed add: a button that fills on add must empty again.
- Keyboard: a key press has no pointer position. Start from the middle of the control.

### Mistakes

| What broke | Why | Fix |
|---|---|---|
| Old page faded to an empty page | The browser drew the new one before its content was read | Wait for the marker |
| The wait ended too early | Chrome lets go at an element's opening tag | Empty marker after `</main>`, not `<main>` itself |
| Transition can be called off | Two elements have one name | One name, one element |
| Thin line under the announcement bar | The rising page's picture held the header's empty place | Cut it at the top of the content |
| Back sometimes did nothing | Likely: a timer on the kept page followed the link again | Clear it on `pagehide` |
| Heading word showed, vanished, then rose | The script runs after the first paint | Hide it in CSS, with a 3 second way out |
| Word cut at the screen's edge | The scroll motion moved it at rest. Reduced motion pictures did not show it | Start at zero |
| Focus outline lost its sides | The moving color clipped its area | Do not clip an area with fields |
| Slow phone page | Loops ran off the screen | Pause them with an IntersectionObserver: 98 ms of work a second became 45 |

Menu motion and header jumps: recipe 4.

### Checks
- [ ] Film collection, product, Back at 390 and 1440 px: no pale frame, the header does not blink, same place in the list.
- [ ] Delay one stylesheet by 3 seconds: no fade to an empty page.
- [ ] Press Back at once after each animated link: one press, one page.
- [ ] Reduced motion on: nothing moves, nothing is hidden.
- [ ] Motion on: look at every page once, with real scrollbars. Test browsers hide them.
- [ ] Block the motion script: all content shows within 3 seconds.
- [ ] Open the menu 5 times fast: one wave each, no jump.
- [ ] Theme editor: pages open plainly.
- [ ] Layout shift on load is under 0.1.

### When the theme is not built on Base
The CSS part works alone: add it first and look. Then the marker, then the photo. Remove any load animation the theme already has on the same parts.

### Proof
2 themes; the second copied the first. Filmed on real iPhones and Macs. On Android the photo sometimes fades instead of growing. Phone speed showed no clear loss: 66 with it, 69 without, and runs differ by 14. **Better than Base:** Base has no page change. **Not proven:** the advice for themes not built on Base.

## 15. The base of every section: settings, blocks, pictures, theme editor

### Use when
any new section or block, settings, spacing, color scheme, preset, image crop, "the face is cut off", "breaks in the editor", "page scrolls sideways", "Liquid error".

### Parts
- `sections/[name].liquid`: wrapper, settings, preset, allowed blocks. CSS and JS in `assets/`, only when needed.
- `blocks/[name].liquid`: each repeating thing. `_name` means one section owns it.
- `assets/critical.css`: `section-spacing`, `container`. `snippets/css-variables.liquid`: `palette-…`.
- `snippets/component-picture.liquid`: every picture.

### Steps
1. Write the wrapper below. Colors come from `palette-…`, never hex.
2. Add the five settings and a preset (none on a template's main section). Every word is a translation key.
3. List each block type by name. `@theme` is only for the one free-form section.
4. Capture the blocks. Print their wrapper only if something came out: `blocks.size` counts empty ones.
5. Empty: nothing in the store, a hint in the editor.
6. Send every picture through the picture snippet, with true `sizes`.
7. JS is one custom element. Start it in `connectedCallback`, stop it in `disconnectedCallback`.

### Code
```liquid
<div class="palette-{{ section.settings.color_scheme }} section-spacing"
  style="--section-padding-top: {{ section.settings.padding_top }}px;
    --section-padding-bottom: {{ section.settings.padding_bottom }}px;
    --section-padding-top-mobile: {{ section.settings.padding_top_mobile }}px;
    --section-padding-bottom-mobile: {{ section.settings.padding_bottom_mobile }}px;">
  <div class="container">…</div>
</div>
```
```liquid
{%- capture blocks_markup -%}{% content_for 'blocks' %}{%- endcapture -%}
{%- assign blocks_check = blocks_markup | strip -%}
{%- if blocks_check != blank -%}<div>{{ blocks_markup }}</div>{%- endif -%}
```
```liquid
{%- assign shared_modules = 'cart-view.js,theme.js' | split: ',' -%}
<script type="importmap">{ "imports": {
{%- for module in shared_modules -%}{%- assign module_url = module | asset_url -%}
{{ module_url | split: '?' | first | prepend: 'https:' | json }}: {{ module_url | prepend: 'https:' | json }}{% unless forloop.last %},{% endunless %}
{%- endfor -%} } }</script>
```

### Settings
Always: color scheme and four paddings: top, bottom, mobile top, mobile bottom (0 to 100, step 4). Then content, named layout choices, switches for optional parts. About 15 at most. Never a free color, font or gap.

### States
- Empty: a new block starts empty. It must leave no gap.
- Three or four items: no card alone on a tablet's second row.
- Slow: first screen pictures `eager`, others `lazy`.
- Phone: its own padding, never desktop times 0.75.
- Editor: selecting a block opens its row or slide; deselecting puts it back.
- Screen reader: a picture that repeats words beside it has an empty alt.

### Mistakes

| What broke | Why | Fix |
|---|---|---|
| Section CSS lost to the button's | Shared CSS is linked again lower down | Set a variable it reads, or double the class |
| Panel stayed visible | `display` in CSS beats `hidden` | `.x[hidden] { display: none; }` |
| Tick or state missing on iPhones before iOS 16.5 | Nested CSS is skipped there | Write rules a customer must see flat |
| Section reads block settings as empty | It cannot see a theme block's settings | Block prints a marker comment; split on it |
| Line above the first footer block | A `"tag": null` block put its `<link>` first | Put `<link>` inside the root |
| Boxes in `<details>` too wide | Content there is `content-box` | `details > * { box-sizing: border-box; }` |
| Head cut off | Tall photo cropped at the middle | Honor the focal point, else crop near the top |
| Blurred photo | `width: 32`, or wider than its file | `widths`, `sizes`; cap at file width |
| `&#39;` on the page | `t` is already escaped | No `escape` after `t` |
| Wrong branch, or raw value in a snippet | `A and B or C` reads right to left; `render` ignores filters | `assign` first |
| First picked product blank | `product_list` has no `[0]` or `.size` | Loop with `limit`; `.count` |
| All pages answer 500 | One rejected file: range under 3 steps, two `product` settings, unknown block | Read the upload log. Send block, section, then template |
| New setting ignored | Template arrived before the schema | Save the template again |
| Cart died after an update | Unversioned imports stay in the CDN | Import map in the head; list each imported module |
| iOS 15: page slid sideways, pictures empty | No `overflow: clip` there; a picture needs its width said | `overflow: hidden` on the line before; `inline-size: 100%` |
| New install unlike the demo | Only filled stores were tested | Push the zip to an empty theme |

### Checks
- [ ] Add, move, hide, remove it in the editor: no console error.
- [ ] Change every option: something changes.
- [ ] Leave each block empty: no gap.
- [ ] All paddings at 0: no margin leaks out.
- [ ] At 320, 390, 768, 1024, 1440: `scrollWidth` equals `clientWidth`.
- [ ] Focal point near a corner: the crop follows.
- [ ] Add it twice: both work.
- [ ] HTML has no "Liquid error", "Translation missing" or `&#39;`.
- [ ] iOS 15: pictures show, page stands still.
- [ ] Theme Store themes only: the zip on an empty theme matches the demo.

### When the theme is not built on Base
Use that theme's own spacing, color and container classes. Never add a second system. Still add mobile padding and a preset.

### Proof
5 themes. In the live store most sections lack padding settings. **Better than Base:** the import map and picture `fetchpriority` (1 theme); `details > *` (1 other). **Not proven** by script: dragging a section. Do it by hand.

## 16. Blog and article

### Use when
blog, news, journal, article, post, story, tags, categories, comments, "related articles", "shop this post", read time, "no page links on the blog", "Liquid error under the blog heading".

### Parts
- `sections/blog.liquid`: count, tag filters, grid, page links.
- `sections/article.liquid`: picture, text, tags, share, comments.
- `sections/blog-posts.liquid`: a row of posts for any page.
- `snippets/component-article-card.liquid`: one card, used by the blog and the row.
- `snippets/component-rich-text.liquid`: text a merchant wrote, with safe tables.
- `assets/component-form-outcome.js`: moves focus to the comment form's result.

### Steps
1. Tags are links: `{{ blog.url }}/tagged/{{ tag | handleize }}`, in a `<nav>` with a label. Mark the chosen one with `aria-current`. "All" goes to `blog.url`.
2. Page size is full rows, plus one when the first story is large. No ragged last row.
3. Card: the title link covers the whole card. Dates use `time_tag`, so they follow the language.
4. Print the text through the rich text snippet. Never restyle `p`, `ul` or `table` per section.
5. Show comments only when `blog.comments_enabled?`. Paginate them. Give each the bare `comment.id` as id: Shopify returns to it.
6. After sending, show the message and put focus on it with `<form-outcome>` (recipe 11).
7. Blog posts row: use the picked blog, else `blogs.news`. If no card came out, print nothing.

### Code
```liquid
{%- comment -%} With no such blog the count is an empty text, and comparing it prints "Liquid error: comparison of String with 0 failed". {%- endcomment -%}
{%- assign source_count = source.articles_count | plus: 0 -%}
```
```liquid
{%- liquid
  if article.image.alt == blank or article.image.alt == article.title
    assign picture_decorative = true
  endif
  assign card_text = article.excerpt_or_content | replace: '</p>', ' </p>' | replace: '</h', ' </h' | strip_html | strip
  if article.excerpt == blank
    assign card_text = card_text | truncatewords: 30
  endif
-%}
```
```liquid
{%- assign table_label = 'accessibility.table' | t -%}
{%- assign table_open = '<div class="rich-text__table" role="region" tabindex="0" aria-label="' | append: table_label | append: '"><table' -%}
{{ content | replace: '<table', table_open | replace: '</table>', '</table></div>' }}
```

### Settings
Blog: description, columns, large first story; show tags, picture, date, author, comment count. Article: picture shape; show date, author, tags. Row: blog, heading, number of posts. Theme Store themes only: cards must be able to show excerpt, author, date and comment count.

### States
- Empty blog: one sentence. The row shows nothing in the store, a hint in the editor.
- One story: a normal card, not a giant one.
- Sold-out product in a "shop the story" list: its box is disabled and says so.
- Refused comment: list each error with a link to its field. Keep the typed text.
- Moderated blog: tell the writer the comment waits, and show it to them only.
- Tag change in place, slow or failed: cancel the older request; on failure load the link normally.
- Phone: page links become Previous, "Page 1 of 3", Next.
- Keyboard: tags and page links are real links. After a swap, focus is on the chosen tag.

### Mistakes

| What broke | Why | Fix |
|---|---|---|
| Lone heading with no posts | Heading printed before the cards were counted | Capture cards, test, then print |
| "endStart" glued in the summary | `strip_html` leaves no space | Add spaces first |
| Title read twice | Picture alt equals the title | Empty alt |
| Last row half empty | Free page size setting | Size from columns |
| "Older" went to the newer story | `blog.previous_article` is the **older** one | Check on the store |
| First picture slow | It was lazy, or fought with the cards below | Eager and high for it, lazy for cards |
| Tall photo filled more than the screen, or blurred | Always full width | At most 85% of the window, never wider than its file |
| Row names lost in a wide table on a phone | They scrolled away | Keep the first column sticky |

### Checks
- [ ] Click each tag, "All", Back and Forward: list, count and chosen tag agree.
- [ ] Walk all pages: no story twice, every full page ends on a full row.
- [ ] Row section with no blog picked, on a store with no "News" blog: nothing shows, no error.
- [ ] Story with no excerpt, no picture, no tags: no gap, no HTML in the summary.
- [ ] Send an empty comment: focus is on the error list, each link reaches its field.
- [ ] Send a real comment by hand (Shopify's check stops scripts): message, then comment.
- [ ] A table of eight columns at 320 px: the table scrolls, the page does not.
- [ ] Open the newest and oldest story: older and newer links are right.

### When the theme is not built on Base
Keep its article template and add to it. Replace typed `/blogs/…` links, typed words and fixed date formats with `blog.url`, translations and `time_tag`. Check that a story with no excerpt has a summary. Check both comment states, `pending` and `unapproved`.

### Proof
5 themes. The live store had the typed links and dates. **Better than Base:** tags that swap in place (passed in three browser engines), comments as their own section, the photo cap and the sticky first column (all 1 theme); a "shop the story" list (1 other). **Not proven:** a moderated blog, the second page of comments, the "sent" message after a real comment, tags with accents or "&".

## 17. Small pages: 404, password, gift card, account

### Use when
404, page not found, password page, coming soon, opening soon, gift card page, "Send as a gift", QR code, Apple Wallet, log in, register, order history, addresses, reset password.

### Parts
- `sections/404.liquid`: what happened, search, links home and to all products.
- `layout/password.liquid`, `sections/password.liquid`: a thin layout, no header, footer or cart.
- `templates/gift_card.liquid`: a whole page with `{% layout none %}`. No section and no settings.
- `assets/component-gift-card.js`: copy and print. `assets/component-gift-card-qr.js`: the QR code.
- `sections/login.liquid`, `register`, `account`, `order`, `addresses`: the classic account.
- `assets/section-addresses.js`: `<province-picker>`.

### Steps
1. Password and gift card pages skip the normal layout. Load fonts, colors, base CSS, scripts and `content_for_header` yourself.
2. Gift card: first decide if it is usable. Show the code, balance and expiry always. Show copy, QR and wallet only when usable.
3. Load Shopify's own QR library before your module (`'vendor/qrcode.js' | shopify_asset_url`).
4. Keep copy and print `hidden` until the script connects.
5. Password page: store name or logo, heading, `shop.password_message`, signup (with the silent refusal fix of recipe 11), then the password form. Fold that form in `<details>`; open it when the password was wrong.
6. 404: words are translations. The band grows to the footer, or tall screens show a bare strip.
7. Account: new themes use `<shopify-account>` in the header. Classic pages are deprecated; build them only for a store that uses them.

### Code
```liquid
{%- liquid
  assign usable = true
  if gift_card.expired
    assign usable = false
    assign notice = 'gift_card.expired' | t
  elsif gift_card.enabled == false
    assign usable = false
    assign notice = 'gift_card.disabled' | t
  endif
-%}
```
```js
// Clipboard refused: select the code, so one key copies it.
try {
  await navigator.clipboard.writeText(this.code.textContent.trim());
} catch {
  window.getSelection()?.selectAllChildren(this.code);
}
```

### Settings
404: color scheme, paddings. Password: heading, show signup, color schemes, paddings, optional picture. Gift card: none; logo, colors and fonts come from theme settings. Login: show the Shop sign-in button.

### States
- Gift card partly spent: large first amount, balance on its own row.
- Expired and disabled: two different sentences. No QR, copy or wallet.
- No expiry or send date: no row.
- Copy pressed: the button says so for 4 seconds; a `role="status"` line is read out.
- Wrong password: form open, error read out, focus on it.
- No orders, no addresses: one sentence.
- Country with no provinces: hide the field and disable it.
- Phone: order tables become label and value pairs.
- Scripts off: code, balance and both password forms still work.

### Mistakes

| What broke | Why | Fix |
|---|---|---|
| Last digit of the amount was cut | Size guessed from the number of letters | Measure the text, then set the size |
| Page jumped when "Copied" showed | The longer word made the button wrap | Both words share one grid cell; hide one |
| Copy button jumped after load | It wrapped until the heading font came | The code takes the room the button leaves |
| Strip left the page's foot | Shopify adds an empty element at the end of `body`; `gap` counts it | Margins, not `gap` |
| Code in a tooltip | The QR library writes a `title` | Remove it after drawing |
| Expired card still offered copy and QR | Only the words were checked | One `usable` value for all parts |
| Password error was hidden | The form was in a closed `<details>` | Capture the form first, then print `open` |
| Words over the photo were 2.7:1 | No ground behind them | Page color behind the text |
| 404 padding settings did nothing | The band had a fixed height | Pass the paddings to the band |
| Title and button blank on the 404 | Settings with no default | Translated words, not settings |

### Checks
- [ ] Gift card preview (`/gift_cards/[shop id]/preview`) at 320, 390, 990 and 1440: every digit is whole.
- [ ] Try 5, 1,000 and 1,250.50: no cut, no wrap.
- [ ] Copy with the clipboard blocked: the code is selected.
- [ ] Print preview: amount, code and QR, no buttons.
- [ ] Force expired, then disabled, in a local copy: right sentence, no copy, no QR.
- [ ] Send "a@b" in the signup: an error shows.
- [ ] Wrong password: form is open, focus on the error.
- [ ] A false address: the search finds products, posts and pages.
- [ ] Orders at 390 px: each value has its label.

### When the theme is not built on Base
An older gift card page is often one file with inline scripts and a typed picture link. Move scripts to `assets/`. Split "expired" from "disabled". Skip account pages if the store uses new customer accounts.

An unpublished theme's password page has no preview. Put its section in a throwaway page template with `"layout": "password"`, open any page with `?view=`, then delete it. Lighthouse cannot score a 404.

### Proof
5 themes. Account pages: only Base and the live store. **Better than Base:** measured amount, steady copy button, folded password form (1 or 2 themes each). **Not proven:** a gift card a customer really got, a real expired card, account pages with a real customer, a real visitor on the password page.

---

## Never built

No theme has these, so there is no recipe. Where one was built outside Base only, it says so.

- "Buy 2, save" quantity cards.
- A general Tabs section for the home page. Tabs exist only inside other sections.
- A sticky add to cart bar on Base. Only the live store has one.
- A gift with purchase, a bundle, or a finder on Base. Only the live store has them.
- A gift given by an automatic discount alone, and a checkout rule that blocks gift-only orders.
- A comparison table filled only from metafields.
- A newsletter pop-up that works. The live store's is switched off and has faults.
- A size guide pop-up on Base. Only the live store has one.
- A menu that opens on hover and on click.
- An address that follows the pages loaded by "Show more".
- Search run by an app.
- A discount code field in a Theme Store theme. The Theme Store does not allow it.

## Decisions made when unsure

- **Names.** The themes are not named, not even under Sources. They are Base, Theme A, Theme B, Theme C and Live store. A path that would give a theme away is described in words.
- **Which themes.** Base, two paid themes and one client theme were picked for their QA and real phone tests. The live store was added because it is live and its code is separate.
- **Gift, bundle, finder and sticky bar** come from the live store alone, because nothing else built them. Property and class names in that code were made neutral.
- **Free shipping bar in Theme Store themes:** we say no. That is our reading of the rules, not an answer from Shopify.
- **Faults found by reading** the code, not by seeing them happen, say so.
- **The open faults** in recipes 3 and 8, and the two faults of Base's `<infinite-scroll>` in recipe 3, were seen on a small local test page, not on a store.
- **For this file** the code was read again. Nothing was run on a store.

## Sources

Paths are as they stand in each theme. The letters are the same in every recipe.

### 1. Cart drawer, cart page and add to cart

- **Base:** `assets/cart.js`, `assets/cart-view.js`, `assets/component-cart-drawer.js`, `assets/component-cart-page.js`, `assets/component-cart-notification.js`, `assets/component-cart-discount.js`, `snippets/component-cart-item.liquid`, `snippets/component-cart-drawer.liquid`, `snippets/component-cart-summary.liquid`, `snippets/component-cart-discount.liquid`, `sections/cart.liquid`, `sections/header.liquid`, `layout/theme.liquid`.
- **Theme A:** `assets/cart.js`, `assets/cart-view.js`, `assets/component-cart-drawer.js`, `sections/cart-upsell.liquid`, QA case list.
- **Theme B:** `assets/cart.js`, its list of lessons.
- **Theme C:** `assets/cart.js`, real device report.
- **Live store:** `assets/cart.js`, `assets/cart-drawer.js`, notes on the cart drawer.

### 2. Product page: gallery, option picker, price, sticky add to cart

- **Base:** `sections/product.liquid`, `snippets/component-product-info.liquid`, `snippets/component-product-media-gallery.liquid`, `snippets/component-product-price.liquid`, `blocks/_product-variant-picker.liquid`, `blocks/_product-buy-buttons.liquid`, `blocks/_product-price.liquid`, `assets/section-product.js`, `assets/section-product.css`, `assets/component-product-media-gallery.js`, `assets/component-product-media-modal.js`, `assets/component-pickup-availability.js`, `assets/component-quick-add.js`, `assets/money-format.js`.
- **Theme A:** `sections/product.liquid`, `snippets/component-product-info.liquid`, `snippets/component-product-media.liquid`, `assets/component-product-media-gallery.js`, `assets/component-quick-add.js`, QA case list.
- **Theme B:** `assets/section-product.js`, `blocks/_product-buy-buttons.liquid`, `snippets/component-product-price.liquid`, its list of lessons, its plan, audit report.
- **Theme C:** `assets/section-product.js`, `assets/section-product.css`, `snippets/component-product-media.liquid`, real device report.
- **Live store:** the sticky bar (script, styles), the sticky bar snippet, the phone buy box (bad example), the option picker snippet, notes on add to cart, notes on variant photos, notes on preorder and gifts.

### 3. Collection page: product card, filters, sorting, loading more

- **Base:** `sections/collection.liquid`, `assets/component-collection-info.js`, `assets/component-collection-info.css`, `assets/component-disclosure-group.js`, `assets/component-infinite-scroll.js`, `assets/component-quick-add.js`, `blocks/_product-card.liquid`, `snippets/component-product-card.liquid`, `snippets/component-filters.liquid`, `snippets/component-filters-sort.liquid`, `snippets/component-filters-drawer.liquid`, `snippets/component-active-filters.liquid`, `snippets/component-pagination.liquid`, `snippets/component-quick-add.liquid`, `.claude/rules/javascript-standards.md`, `docs/base-theme-standards.md`.
- **Theme A:** `sections/collection.liquid`, `assets/component-collection-info.js`, `assets/component-infinite-scroll.js`, `assets/component-product-card.js`, `assets/component-product-card.css`, `assets/component-quick-add.js`, QA case list.
- **Theme B:** `assets/component-collection-info.js`, `assets/component-infinite-scroll.js`, `assets/component-quick-add.js`, `snippets/component-product-card.liquid`, its list of lessons.
- **Theme C:** `assets/component-collection-info.js`, `snippets/component-filters.liquid`, `assets/component-product-card.css`, QA case list.
- **Live store:** `assets/facets.js`, a second collection grid script, the accessory finder.

### 4. Header, menu and announcement bar

- **Base:** `sections/header.liquid`, `sections/announcement-bar.liquid`, `assets/section-header.js`, `assets/section-header.css`, `assets/section-announcement-bar.js`, `assets/component-disclosure-group.js`, `assets/component-nav-megamenu.css`, `snippets/component-nav-megamenu.liquid`, `snippets/component-nav-dropdown.liquid`, `snippets/component-nav-drawer.liquid`, `snippets/component-nav-list.liquid`, `snippets/component-localization-form.liquid`.
- **Theme A:** `sections/header.liquid`, `assets/section-header.js`, `assets/section-header.css`, `assets/component-disclosure-group.js`, `assets/component-nav-megamenu.css`, `snippets/component-nav-list.liquid`, QA case list.
- **Theme B:** `assets/section-header.css`, its list of lessons, its plan.
- **Theme C:** `assets/section-header.js`, `assets/component-nav-megamenu.css`, `snippets/component-nav-list.liquid`, real device report.
- **Live store:** `assets/base.css`, `sections/announcement-bar.liquid`, `sections/countdown-banner.liquid`, notes on the header.

### 5. Carousel and slider

- **Base:** `assets/component-scroll-row.js`, `assets/component-scroll-row.css`, `snippets/component-scroll-row-buttons.liquid`, `sections/shop-the-look.liquid`, `sections/featured-collections.liquid`, `sections/slideshow.liquid`, `blocks/_slide.liquid`, `assets/section-slideshow.js`, `assets/section-slideshow.css`, `assets/component-product-media-gallery.js`, `assets/critical.css`, `.claude/references/scroll-carousel-pitfalls.md`, `.claude/rules/accessibility.md`, `.claude/rules/css-standards.md`.
- **Theme A:** `blocks/_slide.liquid`, the full-screen hero section, `assets/section-slideshow.js`.
- **Theme B:** `sections/slideshow.liquid`, `assets/section-slideshow.js`, its list of lessons, its plan.
- **Theme C:** `sections/slideshow.liquid`, `assets/section-slideshow.js`, `assets/critical.css`, its plan.
- **Live store:** `sections/landing-product-slider.liquid`, `sections/testimonial-slider.liquid`, `sections/press-reviews.liquid`, `sections/hero.liquid`, `assets/section-hero.css`, notes on the cart drawer, `layout/theme.liquid`.

### 6. Gift with purchase and free shipping bar

- **Theme A:** snippets/component-free-shipping.liquid (removed since, read from history), `assets/cart-view.js`, assets/component-free-shipping.css (removed since), its plan, QA case list.
- **Theme C:** `snippets/component-cart-free-delivery.liquid`, `snippets/component-cart-drawer.liquid`, `snippets/component-cart-summary.liquid`, `assets/component-cart.css`, `config/settings_schema.json`, `locales/en.default.schema.json`, its plan.
- **Live store:** `assets/free-gift-guard.js`, `assets/product-form.js`, `assets/global.js`, `assets/custom.js`, `assets/cart-drawer.js`, `assets/cart.js`, the spend ladder, `snippets/component-free-gift-info.liquid`, `snippets/cart-item.liquid`, the tier discount snippets, `sections/cart-drawer.liquid`, the main product section, notes on the cart drawer, notes on preorder and gifts, the offer settings guide.

### 7. Bundles, quantity breaks and subscriptions

- **Base:** `blocks/_product-subscriptions.liquid`, `assets/component-selling-plans.js`, `blocks/_product-buy-buttons.liquid`, `assets/section-product.js`, `snippets/component-product-card.liquid`, `snippets/component-product-row.liquid`.
- **Theme A:** `blocks/_product-subscriptions.liquid`, `assets/component-selling-plans.js`.
- **Theme B:** `blocks/_product-subscriptions.liquid`, `assets/component-selling-plans.js`, its list of lessons, its plan.
- **Theme C:** `blocks/_product-subscriptions.liquid`, `assets/component-selling-plans.js`, `blocks/_product-addons.liquid`, the add-ons script, `assets/critical.css`, `assets/section-product.css`.
- **Live store:** the bundle page script, `assets/global.js`, `assets/cart-drawer.js`, the tier discount snippets, `config/settings_schema.json`, the offer settings guide, notes on the bundle page, notes on the cart drawer, notes on discount badges, an old add-ons snippet (bad example).

### 8. Search and search suggestions

- **Base:** `assets/component-predictive-search.js`, `snippets/component-predictive-search.liquid`, `snippets/component-search-form.liquid`, `sections/predictive-results.liquid`, `sections/search.liquid`, `sections/header.liquid`, `sections/404.liquid`, `assets/component-overlay-dialog.css`, `config/settings_schema.json`, `.claude/rules/javascript-standards.md`, `.claude/rules/accessibility.md`.
- **Theme A:** `assets/component-predictive-search.js`, `assets/component-predictive-search.css`, `assets/component-overlay-dialog.css`, `sections/predictive-results.liquid`, `sections/search.liquid`, the color filter snippet, `snippets/component-search-kinds.liquid`, `snippets/component-search-ways.liquid`, its plan, QA case list.
- **Theme B:** `assets/component-predictive-search.js`, `sections/search.liquid`, `assets/component-overlay-dialog.css`, its list of lessons.
- **Theme C:** `assets/component-predictive-search.js`, `assets/component-overlay-dialog.css`, `sections/search.liquid`, real device report.
- **Live store:** `sections/predictive-search.liquid`, `sections/main-search.liquid`, `layout/theme.liquid`.

### 9. Popups and drawers

- **Base:** `assets/component-overlay-dialog.js`, `assets/component-overlay-dialog.css`, `assets/critical.css`, `assets/component-quick-add.js`, `snippets/component-quick-add.liquid`, `snippets/component-product-card.liquid`, `blocks/_product-card.liquid`, `assets/component-cart-drawer.js`, `assets/component-cart-notification.js`, `snippets/component-cart-notification.liquid`, `assets/component-predictive-search.js`, `assets/component-product-media-modal.js`, `config/settings_schema.json`, `.claude/references/layout-pitfalls.md`.
- **Theme A:** `assets/component-overlay-dialog.js`, `assets/component-overlay-dialog.css`, `assets/critical.css`, `assets/component-quick-add.js`, `assets/component-cart-drawer.js`, `snippets/component-cart-drawer.liquid`, `assets/component-collection-info.js`, `snippets/import-map.liquid`.
- **Theme B:** `assets/component-overlay-dialog.css`, its list of lessons, its plan.
- **Theme C:** `assets/component-overlay-dialog.css`, real device report.
- **Live store:** `sections/email-popup.liquid`, `config/settings_data.json`, `layout/theme.liquid`, `snippets/model-guide-modal.liquid`, `assets/component-quick-view.js`, the tier discount snippets, notes on the cart drawer.

### 10. Home page sections: hero, video, tabs, FAQ, reviews

- **Base:** `sections/image-banner.liquid`, `snippets/component-picture.liquid`, `sections/video.liquid`, `assets/section-video.js`, `sections/faq.liquid`, `blocks/_faq-topic.liquid`, `blocks/collapsible-row.liquid`, `assets/section-faq.js`, `assets/block-collapsible-row.js`, `sections/testimonials.liquid`, `blocks/_testimonial.liquid`, `sections/blog-posts.liquid`, `sections/press.liquid`, `sections/flip-cards.liquid`, `assets/section-flip-cards.css`, `assets/section-video.css`, `.claude/rules/liquid.md`.
- **Theme A:** the full-screen hero section, its stylesheet, `assets/section-video.js`, `sections/faq.liquid`, `blocks/_faq-topic.liquid`, `blocks/_faq-question.liquid`, `assets/section-faq.js`, `assets/section-faq.css`, `sections/press.liquid`, `blocks/_publication.liquid`, `assets/section-press.js`, `assets/section-press.css`, `assets/section-testimonials.css`, `sections/blog-posts.liquid`, QA case list, `.claude/rules/blocks.md`.
- **Theme B:** `assets/section-video.js`, `sections/blog-posts.liquid`, its list of lessons, its plan.
- **Theme C:** `assets/section-faq.js`, `sections/blog-posts.liquid`, its plan.
- **Live store:** the compatibility tabs, `assets/video-overlay.js`, `sections/hero.liquid`, `sections/faqs-section.liquid`, a second product card, an app review section.

### 11. Footer and forms

- **Base:** `sections/footer.liquid`, `blocks/menu.liquid`, `blocks/newsletter.liquid`, `blocks/contact-form.liquid`, `snippets/component-field.liquid`, `snippets/component-form-posted.liquid`, `snippets/component-localization-form.liquid`, `snippets/component-gift-card-recipient.liquid`, `snippets/component-account-errors.liquid`, `assets/block-menu.js`, `assets/block-menu.css`, `assets/section-footer.css`, `assets/component-form.css`, `assets/component-form-outcome.js`, `assets/component-gift-card-recipient.js`, `assets/component-disclosure-group.js`, `assets/section-header.css`, `assets/cart.js`, `sections/article.liquid`, `sections/login.liquid`, `.claude/rules/accessibility.md`, `.claude/rules/storefront-infrastructure.md`.
- **Theme A:** `sections/footer.liquid`, `sections/article-comments.liquid`, `assets/theme.js`, `assets/critical.css`, `assets/component-localization-form.css`, its plan, QA case list, QA notes.
- **Theme B:** `blocks/newsletter.liquid`, `blocks/contact-form.liquid`, its list of lessons, its plan.
- **Theme C:** `blocks/contact-form.liquid`, `sections/footer.liquid`, `assets/critical.css`, real device report.
- **Live store:** `sections/footer.liquid`, `snippets/footer-v2.liquid`, `sections/contact-form.liquid`, a back-in-stock form script.

### 12. Comparison table

- **Base:** `sections/comparison-table.liquid`, `blocks/_comparison-row.liquid`, `assets/section-comparison-table.css`, `docs/sections/comparison-table.md`, `.claude/rules/accessibility.md`.
- **Theme A:** `sections/comparison-table.liquid`, `blocks/_comparison-row.liquid`, `assets/section-comparison-table.css`, `.claude/rules/blocks.md`, its plan, QA case list.
- **Theme B:** `sections/comparison-table.liquid`, `blocks/_comparison-row.liquid`, audit report, page proposal.
- **Theme C:** `sections/comparison-table.liquid`, `blocks/_comparison-row.liquid`, `assets/section-comparison-table.css`.
- **Live store:** `sections/compare-models.liquid`, `assets/section-compare-models.css`, `assets/section-compare-models.js`, the upgrade table snippet, `sections/pdp-comparison.liquid`, `sections/comparison-table.liquid`, `assets/compare-table.js`, `assets/compare-table-products.js`.

### 13. Guided finder and compatibility checker

- **Base:** `sections/product.liquid`, `assets/section-product.js`, `.claude/rules/accessibility.md`.
- **Theme B:** the calculator block, the calculator script, `assets/section-product.js`, its plan, its list of lessons.
- **Live store:** the product page finder, notes on the finder, the checker page, the catalog snippet, the accessory finder, the bundle page script, notes on the bundle page.

### 14. Page changes and motion

- **Base:** `.claude/rules/accessibility.md`, `.claude/rules/css-standards.md`.
- **Theme A:** `snippets/page-transition.liquid`, `assets/component-motion.js`, `assets/component-motion.css`, `layout/theme.liquid`, `snippets/component-product-media-gallery.liquid`, `assets/component-nav-megamenu.css`, `assets/component-predictive-search.css`, its plan, QA case list.
- **Theme C:** `snippets/page-transition.liquid`, `assets/component-page-change.js`, `assets/component-page-change.css`, the script that rests moving parts, `layout/theme.liquid`, `config/settings_schema.json`, its plan, QA case list, real device report.

### 15. The base of every section: settings, blocks, pictures, theme editor

- **Base:** `.claude/rules/sections.md`, `.claude/rules/schemas.md`, `.claude/rules/blocks.md`, `.claude/rules/liquid.md`, `.claude/rules/settings-testing.md`, `.claude/rules/css-in-markup.md`, `.claude/rules/templates.md`, `.claude/references/shared-component-override-pitfalls.md`, `.claude/references/layout-pitfalls.md`, `.claude/references/hover-state-pitfalls.md`, `assets/critical.css`, `snippets/component-picture.liquid`, `snippets/css-variables.liquid`, `sections/blog.liquid`, `sections/blog-posts.liquid`, `sections/slideshow.liquid`, `sections/custom-section.liquid`, `assets/block-collapsible-row.js`, `assets/component-overlay-dialog.css`, `assets/component-cart-page.js`.
- **Theme A:** `snippets/import-map.liquid`, `layout/theme.liquid`, `snippets/component-picture.liquid`, `assets/component-overlay-dialog.css`, `assets/critical.css`, `assets/section-blog-posts.css`, `assets/component-article-card.css`, `sections/custom-section.liquid`, `sections/custom-liquid.liquid`, `.claude/rules/css-standards.md`, QA case list.
- **Theme B:** its list of lessons.
- **Theme C:** `assets/critical.css`, `assets/section-header.js`, an option picker block, `sections/article.liquid`, `assets/section-article.css`.
- **Live store:** `templates/gift_card.liquid`.

### 16. Blog and article

- **Base:** `sections/blog.liquid`, `sections/article.liquid`, `sections/blog-posts.liquid`, `snippets/component-article-card.liquid`, `snippets/component-rich-text.liquid`, `snippets/component-pagination.liquid`, `assets/component-pagination.css`, `snippets/component-form-posted.liquid`, `assets/component-form-outcome.js`, `assets/component-rich-text.css`, `.claude/rules/liquid.md`.
- **Theme A:** `sections/blog.liquid`, `assets/section-blog.js`, `sections/article-comments.liquid`, `sections/story-links.liquid`, `assets/section-article.css`, `assets/component-rich-text.css`, QA case list.
- **Theme B:** its list of lessons, its plan, `sections/blog.liquid`, `sections/article.liquid`.
- **Theme C:** `blocks/story-products.liquid`, `assets/block-story-products.js`, `snippets/component-read-time.liquid`.
- **Live store:** `sections/main-blog.liquid`, `sections/main-article.liquid`, `snippets/article-card.liquid`.

### 17. Small pages: 404, password, gift card, account

- **Base:** `sections/404.liquid`, `assets/section-404.css`, `snippets/component-intro-band.liquid`, `snippets/component-search-form.liquid`, `layout/password.liquid`, `sections/password.liquid`, `templates/gift_card.liquid`, `assets/component-gift-card.js`, `assets/component-gift-card-qr.js`, `assets/component-gift-card.css`, `sections/login.liquid`, `sections/register.liquid`, `sections/account.liquid`, `sections/order.liquid`, `sections/addresses.liquid`, `assets/section-addresses.js`, `assets/component-account.css`, `snippets/component-account-errors.liquid`, `snippets/component-address-fields.liquid`, `docs/base-theme-standards.md`.
- **Theme A:** `sections/password.liquid`, `assets/section-password.css`, `templates/gift_card.liquid`, `assets/component-gift-card.js`, `assets/component-gift-card.css`, the large amount snippet, `assets/critical.css`, QA case list.
- **Theme B:** `sections/404.liquid`, `templates/gift_card.liquid`, its list of lessons.
- **Theme C:** `sections/password.liquid`, `sections/404.liquid`.
- **Live store:** `templates/gift_card.liquid`, `sections/main-404.liquid`, `sections/main-password-header.liquid`.
