# Traps

Each of these cost us time. Look here when something is odd.

In a store built on Base, more layout, hover and sliding-row traps are in `.claude/references/`.

## 1. Liquid and the schema

| What you see | Why | Do |
|---|---|---|
| A condition is true when it shouldn't be | `and` and `or` are read from **right to left**, and there are no brackets | Nested `if`s, or assign the answer first |
| A setting switched off acts as on | `false \| default: true` gives `true` | `default: true, allow_false: true` |
| A filter does nothing inside `render` | `render 'x', a: b \| upcase` ignores the filter | `assign` first, then pass it |
| A variable is always empty | It is named `empty`, `blank` or `nil` | Another name |
| `paginate` gives odd pages | It got a copy of the list | Give it the real thing: `collection.products` |
| "Liquid error" for a count | The blog or collection isn't set | `\| plus: 0`, and test the section with nothing picked |
| The page box shows a Liquid error, but the upload said "complete" | The upload's success line doesn't cover it | Read the page, search it for "Liquid error" |
| The upload is refused | A `range` whose default is off its step, or has under 3 steps; `t:` in a template's value; `<br>` in a text setting | Fix the value. The refused file is often **not** the one you edited |
| A new setting disappears from the template | The template arrived before the section that defines it | Order: locales, then sections and blocks, then templates |
| "Invalid request" on a section | Its translation keys aren't there yet | Same order |
| A new block type isn't known | Shopify needs about 25 seconds | Wait, push the template again |
| A template with a video is refused | The file isn't in the store's Files | Upload it, or pick it in the editor |
| A section can't read a block's settings | Theme blocks draw themselves | Put the setting on the section, or draw it in the block |
| All blocks have the same name in the editor's list | The editor takes the setting with id `heading`, then `title`, then `text` | Name the setting that tells them apart `heading` |

## 2. The store and its pages

| What you see | Why | Do |
|---|---|---|
| Search shows only products | No `type` in the address | Add `type=product,article,page` |
| "Older" and "newer" are swapped | `blog.previous_article` is the older one | Read it twice |
| The amount is refused, but the bag changed | Shopify answers 422 **and** changes the cart | Read `/cart.js` after every error |
| A count beside the bag is old | A form changed the cart without telling the page | Every cart change goes through one engine. An app's own form: refresh the engine afterwards |
| Old JavaScript after an upload | A module imported by a relative path has no `?v=`, and the CDN keeps it for a year | List it in an import map with `asset_url` |
| A deleted file is still on the store | `--nodelete` keeps it | Push that one file without `--nodelete` |
| "Update from Shopify" commits | The theme is linked to GitHub | Run `theme dev` on another theme |
| `?view=` does nothing | The password page and the 404 page don't take it | Look at them directly |
| Prices in the wrong currency | The store follows the visitor's country, and the cloud is in another one | Pick the country in the footer first |

Useful addresses: `/products.json`, `/collections/<handle>/products.json`, `/cart.js`, `?view=<template>`, `/gift_cards/<shop id>/preview`, `/sitemap.xml`. Any shopify.dev page reads as plain text with `.md` at the end. `theme dev` refuses `/products.json` and `/products/<handle>.js`: read those on the store's own address.

## 3. Safari and phones

Playwright's WebKit hides several of these.

| Safari | What you see | Do |
|---|---|---|
| 26 and older | A pop-up opens as a thin line | `height: auto` on the panel. `100%` inside a `<dialog>` as tall as its content is 0 |
| 17 | A `<legend>` shrinks to its longest word | `min-inline-size: max-content` |
| Before 17.4 | Nothing dims behind a pop-up | `::backdrop` can't read variables: a plain color on the line before |
| Before 16.5 | A tick or line is missing | Nested CSS is skipped. Write what a shopper must see un-nested |
| Before 16.2 | A border or background is missing | No `color-mix()`: a plain color on the line before |
| Before 16 | The page moves sideways | No `overflow: clip`: `overflow: hidden` on the line before |
| 15 | A picture doesn't fill its box | `inline-size: 100%` |
| iPhone | The date field is thin or out of its frame | `appearance: none`, its own height, `min-inline-size: 0` |
| iPhone | "Send" looks dead | Scroll the first refused field into view and focus it |
| iPhone | A YouTube film needs a second tap | Apple's rule. Not a fault |

## 4. Layout

| What you see | Why | Do |
|---|---|---|
| The page scrolls sideways, and no picture shows why | Hidden text inside a sliding row | `position: relative` on the row. Check `scrollWidth` at 390 and 320 |
| A photo box grows taller than its shape | A flex or grid child is never smaller than its content | `min-block-size: 0`, even with `overflow: clip` |
| A section has no background and no padding | A custom element is `inline` by default | Give it a `display` |
| `hidden` doesn't hide | Your own `display` wins | `[hidden] { display: none }` for that class |
| The page jumps when a pop-up opens | The scrollbar disappears | Pad the page by the scrollbar's width |
| A page's title is cut on small phones only | One long word at the largest size | Try titles at 320, 360 and 375, not only 390 |
| A band is 24px too close to the next | Nobody measured the gap | Measure from one piece to the next |
| An empty block leaves a gap | Its wrapper still has spacing | Draw nothing when it is empty |
| The bold looks thin | The font's bold was never loaded, and the browser fakes it | Look in `document.fonts` |

## 5. Things that move, and things that answer late

| What you see | Why | Do |
|---|---|---|
| One of two filters is lost | The first answer comes back after the second press and overwrites it | Build the address from the form as it is **now**, drop late answers |
| The old size goes in the bag | The new size's data failed to load, and the button still held the old one | Block the button until the data is there. On failure say so |
| "Something went wrong", but it was added | The connection broke after the add | Read the cart again before showing an error |
| A menu's word does nothing when pressed | The list closed when the focus left, before the click arrived | Close on a press outside, not on losing focus |
| The panel opens twice | Two scripts, or a link and a script | Count what fires |
| A flash in the first second | CSS or script arrives late | `record.js --slow=900` shows it. Put the first state in the HTML |
| It looks fine with reduced motion and cut without | The movement starts from outside its box | Look once with motion on |
| Buttons without scripts do nothing | Only JavaScript was built | Plus, minus and remove are real links or forms first |

## 6. The tools

| What you see | Do |
|---|---|
| You test, and nothing you changed shows | The upload was refused, or the page is a minute old. Search the page for a word you just added |
| Pages fail in the middle of a run | `theme dev` reloads open pages when a file changes. Don't edit during a test run |
| Firefox can't open the preview | `theme dev`, not the store's address |
| "Everything is 401" | Restart `theme dev` |
| A saved copy of a page passes, the real one fails | The copy is old. Save it again after any markup change |
| Theme Check finds new errors in old files | A newer Shopify CLI has new checks. Compare with the list from before your change |
| A test passes on your store, and the client's breaks | Your test products have short names and perfect photos. Test with theirs |
| The laptop says a browser action worked, and nothing happened | Take a picture after every action |

## 7. Working habits that failed

| What happened | What we do now |
|---|---|
| "Done" was said after the scripts passed. The owner found faults in minutes | Pictures read and everything pressed before the word "done" |
| A preview link led to unfinished pages | Open every page the menu reaches first |
| One very long thread got worse and worse | A fresh thread per group of pages |
| Silence for 40 minutes: "are you still there?" | A small table every 10 minutes |
| A thread finished its list at night and stopped | "When done, test it all again" is in every brief |
| A thread waited an hour for a bot check | Do work that needs no store |
| `theme dev` on the shared theme wiped the home page's photos | Each thread has its own hidden theme |
| Feedback was lost between threads | One cases file in the repository |
| A script was believed: the check only looked at the color | For every pass, ask what the check did **not** look at |
| A file was sent out without opening it | Open what you send, as the person who gets it |
