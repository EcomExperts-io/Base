# Running the work

One person runs the whole build. This is how you keep several Claude threads busy, day and night, without watching them.

## 1. Threads

- **One thread, one job.** One group of pages, or one test round, or one fix list.
- **Fresh threads beat long ones.** A long thread forgets, repeats itself and gets worse. When a job is done, close the thread and start the next with a brief.
- **About six at once is the limit.** Past that, shared files collide, the store refuses requests, and you become the wait.
- **The thread that builds is not the only one that tests.** A fresh thread, which did not build the page, tests it.
- **A thread's report is not proof.** Check `git log`, open the page.

### How to split a store

| Order | Work | Threads | Can start |
|---|---|---|---|
| 1 | Fonts, colors, buttons, header, footer, cart, product card | 1 or 2 | Now |
| 2 | The hardest page, as a timed trial | 1 | When 1 is merged |
| 3 | Shop: collection, search, other product pages. Home. Content pages. Landing pages | 1 each | When the trial passed |
| 4 | Everything tested as one store | 1 or 2 | When the pages are merged |

Building page by page in the order of the menu is slower: every page waits for the header, the card and the cart.

## 2. The brief

A thread knows only what its brief says. The better the brief, the fewer questions at 2 a.m. Every good one of ours had these parts:

```text
GOAL: [one line: the page, and what "done" is]
READ FIRST: CLAUDE.md, the rules for the files you touch, handover/03-building.md, handover/04-testing.md, [the design or live address]
YOU OWN: [files]. My other threads own: [files]. Don't touch: [the live theme, theme ID]
STATE: [what is built already, what is known to be wrong]
DECIDED: [choices already made, so you don't ask again]
DECIDE YOURSELF: [wording, spacing, settings]. Write each one down.
ASK ME ONLY: [what changes what a customer sees, or costs money]
DONE MEANS: measured against the reference at 1440 and 390; every hidden part opened; the gate passes; pictures sent; "not checked" list written.
REPORT: a table of what you did, the numbers, what you did not check, what you need from me.
```

**Name the known gaps.** "Search is missing its count, the drawer is 40px too narrow" saves an hour of finding them again.

**Don't pass on Claude's own ideas as if they were yours.** A feature Claude once proposed ended up in a brief, got built, and nobody had asked for it.

## 3. Working while you sleep

What a night run needs, from the nights that worked:

1. **Hand over the decisions in writing.** "I'm asleep. Decide the settings yourself, write down why. Don't stop to ask."
2. **Say what is still forbidden:** publish, the live theme, money, messages to people.
3. **Give more work than fits.** A list, in order. A thread that finishes its list at 2 a.m. does nothing until 9.
4. **Say what comes after the list:** "Then test everything you built, fix what fails, and test again."
5. **Ask for one report in the morning,** in this order: what is finished, what failed, choices you made for me, what only I can do.
6. **Commit after every step,** so a machine that stops loses minutes, not the night.

```text
Work through the night on this list, in order: [list].
Decide what the brief doesn't say and write each choice in [plan file]. Don't wait for me.
Still never: publish, touch theme [LIVE ID], spend money, send anything.
Commit and push after each step. If one job blocks, write down why and go to the next.
When the list is done, run handover/04-testing.md on everything you built, fix what fails, and run it again.
At the end, one report: finished, failed, choices you made, what only I can do.
```

## 4. Several threads on one store

Your threads share the repository and the store. These are the accidents we had.

| Accident | Rule |
|---|---|
| One thread's upload wiped another's pictures and texts | **Each thread runs `theme dev` without `--theme`.** It then gets a hidden theme of its own. One thread puts finished work on the theme the client sees |
| "Translation missing" on pages nobody touched | The last upload of a shared file wins. Pull before **every** theme upload, not only before a commit |
| Two threads wrote the same file for an hour | Shared files get one owner: the English locale files, the color and font variables, the global settings, the home template, the header |
| A fix broke three other pages | A change to a shared file is small, pushed right away, and its commit says which page it is for. Look at the other pages it reaches |
| A test section stayed on the store | Every test change is put back. Test templates carry a name such as `zz-test` and are deleted the same day |
| Work lost when a machine ended | Commit early. Uncommitted means it doesn't exist |

- Pull with `git pull --no-rebase`. Never force-push.
- Locale files collide in every merge. Give every section its own group of keys, and never reorder existing keys.
- Two branches can each merge into the trunk and still clash with each other. Ask first: `git merge-tree --write-tree branch-a branch-b | grep CONFLICT`.
- Merging puts nothing on a store unless the theme is linked to GitHub.

## 5. What to ask for while it runs

- **A time estimate at the start.** Then a small table about every ten minutes: done, checked, to do, minutes left. One-line notes read as silence.
- **Pictures and short films, page beside reference.** You can't see the cloud's browser.
- **One list of your hand tasks,** at the end, in the repository. Not one question at a time.
- **A list called "Not tested yet":** what, why not, when to test it. What isn't written there gets forgotten.
- **A preview link only after Claude opened every page the menu and footer reach.** We once shared a link whose menu led to empty pages.

When something is wrong, say what you saw and where. Then ask for the cause, not only the fix: "Why did your test miss this? Change the test too."

## 6. Where a lesson goes

| Lesson | Where |
|---|---|
| Every page of this kind should do it | The repository's rules (`.claude/rules/`) |
| A search in the code can catch it | A check script, with a test that proves it catches it |
| Something a person reported | A case in the cases file (`04-testing.md`, part 7) |
| A trap of the platform or a tool | A reference file in `.claude/references/`, or this pack's `05-traps.md` |
| How you like to work | The project's instructions |

**A project's memory stays in the project.** What the next developer or the client's team needs goes into the repository.

In a store built on Base, `/record-incident` writes the lesson down and waits for your yes.

## 7. Estimates

Hours from people's past projects are far too high for this way of working. Do this instead.

1. **Split the work in two.** What Claude speeds up: sections, templates, static pages, moving content by script, testing. What it can't: access from the client, their reviews, data imports, apps, trying things in a real place.
2. **The second list sets the date.** The first sets the cost.
3. **Count pages with logic apart from static pages.** 160 pages sounds huge. Most of them were the same template with other words.
4. **Look at which templates are really in use.** One live store had 284 templates; 96 were live.
5. **Time one hard page,** then multiply. Say what is measured and what is a guess.

Real times, to plan with:

| Job | Time |
|---|---|
| 10 rebuilt sections and 7 account pages, on a ready base | About 10 thread-hours |
| Every designed page beside its design, two widths, hidden parts, 49 pictures | About 15 minutes |
| Device test of a small store: 25 pages, 14 sizes, 23 real devices and browsers, 17 faults fixed | 75 minutes |
| Full round before a launch: 20 kinds of page, 3 engines, editor, bag, 3 real phones, with fixes | 3 to 4 hours |
| One real phone by hand, home to checkout | 10 to 20 minutes |

## 8. A live store that keeps changing

- **Agree a freeze** with the client. Without one, everything they ship is built twice.
- No freeze? One thread carries each live change across, and keeps the list in the repository.
- Ask which old campaign pages can go. Don't rebuild a dead sale.
- List the apps wired into the live theme and who connects each again. Apps are not copied, they are re-installed on the new theme.
