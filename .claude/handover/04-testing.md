# Testing a store with Claude

How to test a Shopify store the way a hard customer would. Claude reads this before every test round. Commands are in `scripts/README.md`.

## The one rule

**A clean script run proves nothing. Look, press, and try to break it.**

Where the faults of our five biggest rounds came from:

| Who found it | Faults |
|---|---|
| Claude opening the saved pictures and reading them | 43 |
| A script's pass or fail | 33 |
| The owner, opening the pages after we said "done" | 33 or more |
| Claude clicking live, 9 of them on real phones in 43 minutes, on pages that had passed that day | 14 |

On one store, 598 page views by script found nothing. Reading the same pictures found 6 faults.

---

## 1. The order of a full round

| # | Step | Tool | Time for about 20 kinds of page |
|---|---|---|---|
| 1 | Read the brief, the cases file and "Not tested yet" | | 5 min |
| 2 | Check you are on the right theme: `Shopify.theme.id` | | 1 min |
| 3 | List what the store has and lacks | `discover.js` | 2 min |
| 4 | Every page, every width, three engines | `look.js`, `scan.js` | 20 to 40 min |
| 5 | **Open every picture and read it** (part 2) | `sheet.py`, then the pictures one by one | 30 min |
| 6 | **Open every hidden part** | `panels.js`, then its pictures | 15 min |
| 7 | **Press like a customer** | `press.js`, `hover.js`, `back.js`, then by hand | 20 min |
| 8 | Try to break it | `badinput.js`, `race.js` | 10 min |
| 9 | No mouse, big text, no scripts | `keys.js`, `stress.js`, `noscript.js` | 15 min |
| 10 | Links, and what the theme editor does | `links.js`, `editor.js` | 10 min |
| 11 | Speed and accessibility scores | Lighthouse (part 6) | 10 min |
| 12 | **Real phones** | By hand (part 5) | 45 to 60 min |
| 13 | Fix, then repeat what failed **and what the fix could touch** | | |
| 14 | Somebody who didn't build it uses it for ten minutes | A person | 10 min |

`run-all.sh` does the script half in one go. **Plan 3 to 4 hours** with fixes and phones. Add an hour if a bot check comes.

**After a small change,** don't run all of it. Do the page you changed, on a phone and a computer, plus everything that shares the file: a change to the card is a change to home, collection, search and the cart.

**Build a round per section, not only per store.** Whoever builds a page runs steps 4 to 9 on it before saying "built". The full round then finds the few faults between pages.

---

## 2. Reading a picture

This finds the most, and it is the step that gets skipped. Open **each** picture at full size. A sheet with 30 thumbnails is only for spotting which page to open first.

For each picture, answer these:

1. **What is this page for, and can I see it in one second?**
2. **Is anything cut?** Heads, words, numbers, focus rings, the last card of a row.
3. **Is anything missing?** An empty band, a gap where a picture should be, a gray drawing.
4. **Does the picture show what the words say?** We found the wrong product under a heading, "long sleeves" on a sleeveless dress, and another product's text on the gift card.
5. **Is anything off center, uneven, touching or too close?** Compare the gaps above and below.
6. **Is a card alone on the last row?**
7. **Are the photos sharp?** Look at what the page loads, not at the file you uploaded.
8. **Does it look as good as the reference beside it?** Say it when it looks cheap. No script will.
9. **Is there text a shopper shouldn't see?** "Translation missing", "Heading", "Liquid error", lorem ipsum, a handle.

Take pictures with reduced motion on, or text that fades in is invisible. **Then look at each page once with motion on.** One word was cut only while it moved.

---

## 3. What to check on each kind of page

### Every page

- Nothing scrolls sideways, from 320 to 3840 wide.
- One main heading. Every link opens. No error from the theme's own code.
- Back goes one page back, and a list comes back at the same place.
- Tab reaches everything, with a ring, not under the sticky header.
- 200% text and wide letter spacing cut nothing.
- With reduced motion everything is instant and nothing stays hidden.
- The first second: record it with `record.js --slow=900`. We found a header laid out wrong for 0.3 seconds on pages that passed every other check.

### Header, menu, footer

- Open **every** menu link and look at the page. Not only its status code.
- The big menu opens once, with no sideways jump. The page behind doesn't move.
- 990 to 1200 wide: nothing touches. This is where headers break.
- On a phone: the last row of the menu opens in sight. After closing, the header has its right color again.
- The logo stays visible on hover, **with the real image logo**, not the text one.
- The count beside the bag is right, everywhere, after every change.
- The country list opens, scrolls and keeps the bag.

### Home

- The banner shows the person whole, at every width.
- Color dots, arrows, tabs and slides really do something. Press each one.
- The film stops when it leaves the screen. Pause works.
- The signup refuses a wrong address.

### Collection

- Each filter works by pressing **the word**, the box, the swatch and the number. All four.
- Products, count, tags and address follow together.
- **Two filters pressed fast both count.**
- Sort, price from and to, show more, remove one, clear all.
- Nothing found is a finished page with a way out.
- No product shows twice across pages. Sold-out cards say so.

### Product

Test **each** kind, not one: plain, one variant, many variants, some sold out, all sold out, on sale, gift card, no picture, one picture, long title, subscription, bundle.

- Every option: photo, price, button and address follow.
- Sold out can't be bought, and "Buy it now" doesn't look live.
- **A size whose data fails to load must never put the old size in the bag.**
- The photo viewer opens on the pressed photo. Close returns to the same place.
- Amount: -3, 0, empty, 2.5, 9999, letters, Enter.
- At 1024 wide the photo is not squeezed to a stamp by the form.
- The bar that stays on screen appears after the button leaves, and adds the right variant.

### Cart page and drawer

- Add from the product, from a card, from quick add. The right thing lands, once.
- Change the amount, remove a line, write a note, leave, come back.
- **Enter in the amount field stays on the page.** One of ours went to checkout.
- -3 and an emptied field don't delete the line.
- More than the stock: the message is clear, **and read `/cart.js`**: Shopify changes the cart even when it answers with an error.
- Remove the last line: a finished empty bag.
- Prices are the same everywhere, with discounts shown.
- The drawer opens once. Focus goes in, stays, comes back. Escape and a press outside close it. The page behind is dimmed and still.
- Checkout opens. Look at it up to payment. Go back. **Never pay.**

### Search

- It opens fully. In Safari 26 and older, a pop-up can open as a thin line (part 5).
- Live results while you type. Enter opens the page. Escape closes.
- "zzzz" gives a finished page.
- After a filter, **every** number on the page is right.

### Forms

- Send it empty, then with a wrong address. It refuses, says why, and puts the focus on the field.
- **On a real phone the refused field comes onto the screen.**
- See the "sent" state without sending: add `?contact_posted=true` (contact) or `?customer_posted=true` (signup) to the address.
- Real sends are a person's job, once, on the hand list.

### The rest

| Page | Look for |
|---|---|
| Blog and article | Tags, page links, no story twice, the empty blog, older and newer the right way round |
| FAQ | A row opens smoothly and pushes the rest down |
| 404 and password | Finished, with a way out |
| Gift card, `/gift_cards/<shop id>/preview` | The amount is whole at 320, the code copies |
| Landing pages | The right choice goes in the bag |
| Apps (reviews, bundles, popups) | **We never tested any.** Check that each loads, can be closed, reached by keyboard, and doesn't push the page down while loading |

### The theme editor

The cloud can't sign in, so do it in two parts.

| Where | What |
|---|---|
| Cloud, `editor.js` | Throws each section away, puts a fresh one in and fires the editor's events. The section must work again |
| Cloud, by hand | Change the JSON the editor would save, on **your own** theme. Look. Put it back |
| Laptop | Add the section from the list and look at it **empty, before typing anything**. Click every block. Hide with the eye. Move it to first, second and last place. Change every setting. **Never press Save**, and check at the end that Save is grey |

For each section also try: a very long word, an empty block, each switch off with each layout, another color scheme, zero padding.

Dragging in the editor misses about half the time with our tools. Put it on a person's list.

---

## 4. Matching a page to its reference

The reference is the live site, a Figma frame or a design board.

1. Same width, same height, same scale, both with motion off.
2. Hide what the store supplies (names, prices, reviews), or you measure content.
3. Take the pixel difference. **It is a number to read, not a verdict.**
4. Then the box table: position, size, font, line height, color of each piece. That tells you **what** to fix.
5. Fix, measure again. Stop at 0%, or when each difference left is named: "off: content", "off: rule", "off: reference is wrong".
6. Do it at 1440 and 390. Then look at 990 to 1200 and 768, which no design shows.
7. **Compare one piece, not a whole page.** A 4px shift at the top makes everything below look wrong.
8. **Measure the gaps between pieces too.** Each piece matched, and they sat 24px too close on every page.
9. Compare the hidden parts and the states: open, empty, sold out, error.

In a store built on Base, `/verify-against-reference` does this and writes the report.

**What wins when two references disagree:** the client's own words, then the approved design, then approved motion films, then the live store's data, then Shopify's rules, then what other good stores do, then your own judgment. Say when it is only your judgment.

---

## 5. Real phones and old Safari

**Playwright's WebKit is not an iPhone.** Real phones found these on pages that had passed:

| Fault | Where |
|---|---|
| Search and quick add open as a thin line | Safari 26 and older |
| "Send" looks dead: the refused field is above the screen | iPhone |
| The date field is too thin and out of its frame | iPhone |
| The film plays on after scrolling past it | iPhone |
| Nothing dims behind a pop-up | Safari before 17.4 |
| The last menu row opens out of sight | Every phone |

The fixes are in `05-traps.md`, part 3.

**The thin line in the cloud:** `python3 old-safari.py http://127.0.0.1:9292 <page> '<button that opens it>'` opens it in the same engine as Safari 26. Run it on every pop-up.

### By hand, on BrowserStack Live, 10 to 20 minutes a phone

One new iPhone, one old iPhone (iOS 15 or 16), one Samsung with Samsung Internet.

Walk it as a shopper, one tap at a time, and look after **each** tap: home, menu to the last row, search, filter, product, size, bag, amount, note, checkout up to payment, back, contact form sent empty, footer.

**Decide the next tap from what you see.** Order matters: two of our faults only showed after a menu had been opened and closed.

| Trap | Do |
|---|---|
| The phone opens the **last used address**. Once that was another client's checkout | Read the address before the first tap |
| Typing "/" jumps to the device search | Type the address without slashes |
| Samsung's keyboard turns "_" into "-" | Check it before Enter |
| The store asks for its password | A person types it. Plan them in |
| Your rows stay in the team's history | Delete your own, the same hour |

### By script, on BrowserStack Automate

Needs paid Automate minutes. `theme dev` on 9292, `relay.js` on 9293, then the BrowserStack Local tunnel. The devices open `http://bs-local.com:9293`: no password page. Five at once, about a minute each.

**The device script must open every hidden part.** One of our themes passed on 10 real devices with a script that only opened pages. Its search was broken on all the older ones.

Close a session as soon as it ends. Two forgotten ones ate 10 minutes.

---

## 6. Speed and accessibility scores

- Lighthouse, home, collection and product, phone and desktop. Our floor: **accessibility 90, performance 60**.
- Two or three runs each, and the lower number counts. The same page moved by up to 14 points.
- Phone speed only counts on the **real store address**, not on `theme dev`.
- Slow first load right after an upload is normal. Measure again.
- A layout shift can happen in 1 load of 10. Load ten times and read the worst.
- In the cloud: `CHROME_PATH` to the installed Chrome, `--chrome-flags="--headless=new --no-sandbox"`. For a store with a password, pass the cookie in a file with `--extra-headers`, then delete the file.

Accessibility by script finds under half. Also check by keyboard, read the names of every icon button, and see that a filter or cart change is announced. **We never used a real screen reader.**

---

## 7. The cases file

Every fault a person reports becomes a case, in one file in the repository. This is what stops the same complaint coming back.

```text
### 14. The filter's word does nothing when pressed

- Said by: [name], [date]: "[their exact words]"        or: Found by us: [how]
- Page: [address]
- Steps:
  1. [one action a person can do]
- Should happen: [what a customer must see]
- Cause: [once proved]
- State: open | fixed | checked [date] | accepted by [name]
- Last result: [date, browser, width, pass or FAILED first]
```

- One complaint, one case. Never delete or renumber one.
- **A case passes only when its exact steps are done again.** A picture never passes a case that says press, hover, swipe or Back.
- Check everything the customer sees, not only the thing named. A giant word vanished while its case "passed".
- "FAILED first" stays written.
- At the top, keep a table: changed the header, run cases 9, 12 and 53.
- What needs a person's hand goes in one list at the end: H1, H2...

---

## 8. Is it real?

Before you write a fault down:

1. Does it happen twice?
2. Am I on the right theme? One login remembers one previewed theme. Two tests in parallel overwrite each other.
3. Is the page new? After an upload the old page can show for a minute.
4. Would a customer see it, by hand?
5. Is it the theme, Shopify, an app, the store's data, or my tool?
6. Does it still happen when it runs alone?

### False alarms we had

| Looks like | It is |
|---|---|
| Text missing in a full-page picture | It fades in on scroll. Reduced motion on |
| A section missing | It loads on scroll. Scroll first |
| The bag stays empty in WebKit on `theme dev` | Shopify's cookie is "secure" and the preview is not. `store.js` handles it |
| "Outside of the viewport" | The driver. Scroll, then tap by position |
| Focus rings after a click in Safari | The driver's clicks |
| Taps land beside the button with the keyboard open | The driver, on Android and sideways iPads |
| A copy button does nothing | The test browser has no clipboard permission |
| "Nothing found" shows products | The address had no `type`. Search from the page |
| No sideways jump when a panel opens | Headless Chrome hides scrollbars. Turn them on |
| The preview bar, tracking errors, hCaptcha links | Shopify's, not yours |
| Prices in another currency | The store follows the visitor's country |

### A bot check

"Just a moment...", "Verify you are human", a `/challenge` page, or many `429`.

1. **Stop every browser.** Never click it, never look for a way round.
2. Wait. It took 15 minutes to an hour.
3. Come back with **one** browser, one saved login, 5 to 40 seconds between pages.
4. Meanwhile do work that needs no store, or use the laptop's normal Chrome. If that is stopped too, stop there as well.
5. Write down which checks didn't run.

Several browsers at once caused most of ours. **Run on `theme dev` when you can,** one or two scripts at a time, and go slowly on any real address. Four at once got even `theme dev` refused. The cart then says "Something went wrong", which looks like a broken theme.

---

## 9. Never

| Never | Instead |
|---|---|
| Pay, or type in card fields | Stop at payment. A person places the test order |
| Type a password or a code into a page | A person does. Scripts read it from a variable |
| Answer a captcha | Stop |
| Send a real form, review or signup | Refused ones only |
| Press Save in the theme editor | Undo, leave, check Save is grey |
| Change settings, stock or pages on a shared or live theme | Your own unpublished theme |
| Publish or delete a theme | Ask |
| Touch a page you opened by accident | Close it, type nothing, say so |
| Leave traces | Empty the bag, delete test templates and device history |

---

## 10. A live store with real customers

**We have never done this. It is advice from the faults above.**

1. **Agree in writing** what may be sent, who pays the one test order, and who cancels it.
2. Read the live pages by eye, phone and desktop, before any script.
3. Test on an unpublished copy. The live theme is only looked at.
4. Buy by hand on one iPhone and one Android, up to the agreed point. Do this **first**, not last.
5. Scripts go slowly: one browser, a short page list. Fast loads get you blocked and end up in the client's visitor numbers.
6. Read all the pictures.
7. Open every hidden part in old Safari and Samsung Internet.
8. Test what our own stores never had: popups, cookie bar, review and bundle apps, logged-in accounts, subscriptions, other currencies, a screen reader.
9. Compare the numbers: product count per collection, prices, redirects of old addresses, page titles and descriptions for Google.
10. After going live: the buying path again, on a real phone, at once. Keep the old theme ready to publish back.

---

## 11. The report

**A fault:** the page and width, what a customer sees, the steps, what should happen and who says so, where it does not happen, the cause only if proved, a picture.

**A round:**

```text
CHECKED: [pages x widths x browsers, phones by name]
FAULTS: [table: page, what a customer sees, fixed or open]
NOT CHECKED: [what, why, when]
CAN'T CHECK FROM HERE: [what a person must do]
```

**Never write "all passed".** We did, and 13 more faults came the same night.

**When somebody finds a fault you missed:** fix it, look for the same fault on every other page, then change the test so it can't be missed again. Ask "why did my test not see this?" every time.

## 12. What we said that was wrong

Read this before trusting your own "pass".

| We said | True | Why |
|---|---|---|
| "No photo is soft" | Two were | We checked the files, not the smaller copies the page loads |
| "Color dots pass" | They were a drawing. Nothing happened | Judged from a picture |
| "Forms pass" | Dead on a real iPhone | The cloud's Safari is not an iPhone |
| "Header passes at 990 and 1020" | It broke at widths beside those | Too few widths |
| "Large text passes at 130%" | It was a different size in truth | The theme's base size is 62.5%, so 200% text means `html` at 125% |
| "The installed theme matches the demo" | Pages and sections were missing | Nobody had installed it on an empty store. Do that before any launch |
| "The help site is done" | Partly | "Done" was said before the list was read |
