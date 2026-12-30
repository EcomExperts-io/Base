# Building pages and sections

How a page goes from a reference to finished. The reference is the live site, a Figma frame or a design board.

The repository's rules win over this file. In a cloud thread they don't load by themselves: **read `CLAUDE.md` and the `.claude/rules/` file for each type of file before you write one.**

## 1. Before anything is built

Two hours here save days.

1. **Read the code of what exists**, to learn what it does. Copy none of it. A section that looks like live and carries live's old code has failed.
2. **List the templates that live pages really use.** The rest is not rebuilt.
3. **List the apps** and which files they touch.
4. **Ask the store what it has:** products, collections, menus, metafields. `scripts/discover.js` says which kinds of product are missing.
5. **Make the missing ones on the test store:** one variant, many variants, some sold out, all sold out, on sale, gift card, no picture, a very long title, an empty collection. A page built on five perfect products breaks on the sixth.
6. **Try the risky thing first.** If the page depends on something Shopify may refuse, test that alone, on a spare template (`product.trial.json`, seen with `?view=trial`). Twenty minutes, before the page is built around it.
7. **Ask what the platform returns before you draw around it.** A design showed a count for each kind of search result. Shopify gives one total.

## 2. The order for a whole store

1. **Foundations:** fonts, type sizes, colors, buttons, fields, spacing. Get these exact. Every later page inherits a mistake here.
2. **Buying:** product card, cart engine, cart page, drawer, quick add.
3. **Frame:** header, menus, footer, search.
4. **Shared pieces:** pop-ups, the sliding row, accordions, tabs.
5. **Templates:** product, collection, search.
6. **Home and content pages.**
7. **The long tail:** blog, 404, password, gift card, account, landing pages.

**One workbench page** shows every shared piece in every state: all buttons, fields, cards, colors. Check it once, instead of on 20 pages.

## 3. One section, step by step

1. **Look at the reference** at 1440 and 390, closed and open, and in every state.
2. **Look for a section you already have.** Same thing with other content: use it. Nearly the same: give it a setting. Different: build new. Render the candidate beside the reference before deciding; a matching name proves nothing.
3. **Write the settings table first.** Each setting with a reason. No reason, no setting.
4. **Build it.** Values come from Shopify. A missing value draws nothing.
5. **Measure against the reference and fix, until it is 0% or each difference is named** (`04-testing.md`, part 4). Don't ask a person to compare.
6. **Look between the drawn widths:** 768, and 990 to 1200. No design shows them, and they break most.
7. **Try to break it:** the longest title, no picture, one item, 50 items, an empty block, each switch off with each layout.
8. **Put it first, second and last on a page,** and under a see-through header.
9. **Press everything**, by mouse, finger and keyboard.
10. **Run the gate by hand.** Hooks don't run in the cloud.
11. **Commit with the numbers.** Add what you didn't test to "Not tested yet".

### The settings every section has

`padding_top`, `padding_bottom`, `padding_top_mobile`, `padding_bottom_mobile`, `color_scheme`, and a preset. A design can't show these, so they get forgotten.

Other things a design never shows: every text is a translation key, names say what a section **is** (not which page it is on), and the hover, focus, loading, empty, error and sold-out states.

## 4. Habits that made it faster

- **Build hidden states before the page is "nice".** The drawer, the search and the errors are where the real work is.
- **Many options on one test page.** 25 copies of a section, one per option, in one page load. Not 25 uploads.
- **One browser for many pages.** 44 page loads in one Chrome took under two minutes.
- **Fill the test cart by script** at the start of every run. A new browser has an empty bag.
- **Wait for a marker after each upload,** and read the upload's errors. Shopify keeps serving the old file when it refuses the new one, so you test old code without knowing.
- **Print a thing once and move it.** A filter form drawn twice, for sidebar and drawer, gave us every filter bug we had.
- **Test a fix on the live page without uploading:** `page.route()` serves your local file in place of the store's.
- **Check a fix on the case it must leave alone.** A rule that hid one link on some products hid it on all.
- **Move content by script,** not by hand: read the old template's JSON, write the new one, then look at each page.
- **Shared text files get fragments.** Each section writes its own keys to its own file, and one script merges them (in Base: `merge-locale-fragments.py`).
- **A loop with an end:** "Fix the worst difference, measure, repeat. Stop at 0%, when each difference has a named reason, or after three rounds with no progress. Then say what blocks it."

## 5. Many sections at once

Good for a page with 5 or more sections that don't touch each other.

1. One thread builds the foundations and stops.
2. Each section gets its own thread and brief, with its own files only.
3. Nobody writes the locale files, the global settings or the template. They hand in fragments.
4. One thread puts the page together, runs the gate, and looks at the whole page. The gaps **between** sections are its job.

## 6. A prompt for one page

```text
Rebuild [PAGE] from [LIVE ADDRESS or FIGMA LINK or BOARD] in this theme: same look, same behaviour, our own code.
Read CLAUDE.md, the rules for the files you touch, handover/03-building.md, and the recipe for each part in handover/06-recipes.md.
You own: [FILES]. Don't touch: [FILES], theme [LIVE ID].
First show me one table: each section, reuse or new, its settings with a reason. Go on without waiting for me.
Build, measure at 1440 and 390, fix, measure again, without asking me to compare. Look at 768 and 990 to 1200 too.
Test it with handover/04-testing.md, steps 4 to 9.
Report: the numbers, faults found and fixed, what you did not check, what you need from me. With pictures beside the reference.
```

## 7. When a page is done

- [ ] The gate passes, with nothing new in its list.
- [ ] Measured at 1440 and 390. Each difference left has a name.
- [ ] Looked at from 320 to 1920, in three engines.
- [ ] Every hidden part opened, every control pressed, bad input tried.
- [ ] Keyboard, 200% text, reduced motion, scripts off.
- [ ] Every setting changed once. Each does what its label says.
- [ ] It works with the store's ugliest product, not only the best one.
- [ ] "Not tested yet" is written.
- [ ] Somebody who didn't build it used it.

**Two verdicts, never mixed:** the code follows the rules, and the page looks right. A page can match perfectly and be bad code, and the other way round.

## 8. When there is something to design

Short, because a rebuild has its design already.

- Ask for 3 to 5 sites the client loves, before drawing.
- One direction in depth beats ten fresh starts. Ten rounds of new ideas got us nothing; refining one got a yes.
- **Photos are most of the look.** One set that belongs together, no photo twice on a page.
- Show pictures, not code. One at 1440, one at 390.
- Avoid what makes a page look made by AI: `A · B · C` lines, small all-caps labels everywhere, an arrow on every link, one italic word in a serif heading, monospace labels.
- Read each text beside its photo. 10 of 24 product texts didn't fit theirs.
- After building, compare with the **approved** picture and film again. Builds drift from what was approved without a word.
