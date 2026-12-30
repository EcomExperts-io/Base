# Build Shopify stores with Claude: start here

This pack holds what we learned building and testing several Shopify themes with Claude in December 2026. It is for one developer who runs a whole store build with Claude, from a laptop, in the cloud.

**What makes it fast is not better prompts.** It is five habits:

1. Claude runs the store itself, in the cloud, and looks at its own work.
2. Claude measures its page against the reference and fixes it in a loop. You don't compare by eye and prompt each mismatch.
3. You run it alone, with up to six Claude threads at once. Each has its own pages and a written brief.
4. The testing is written down, so nobody has to remember it.
5. Decisions are handed over in writing before you sleep. Work goes on, and one report waits in the morning.

## The files

| File | What it is | Who reads it |
|---|---|---|
| `00-start-here.md` | This page: setup in order, the texts to paste | You |
| `01-cloud-setup.md` | The cloud machine, passwords, the always-on laptop | You, once. Then Claude, when something breaks |
| `02-running-the-work.md` | Threads, briefs, overnight work, shared files, estimates | You |
| `03-building.md` | How a page or section is built, in order | Claude, before building |
| `04-testing.md` | **The whole test**: what, how, in which order, what counts | Claude, before testing. You, to know what to ask for |
| `05-traps.md` | What goes wrong in Shopify, CSS, Safari and our tools, with the fix | Claude, when something is odd |
| `06-recipes.md` | 17 parts of a store (cart, product page, header, search...), each with steps and mistakes | Claude, before that part |
| `scripts/` | 19 test tools that run on any Shopify store. `scripts/README.md` lists them | Claude |

## Setup, about 45 minutes

**Is the store made from Base?** Newer copies of Base carry this pack in `.claude/handover/`. Then skip step 3, and in the texts below write `.claude/handover/` for `/mnt/project-files/handover/`.

1. **Make your own project** in Claude: one project per store. A project belongs to one person and can't be shared.
2. **Do steps 1 to 9 of `01-cloud-setup.md`.** Claude can walk you through it.
3. **Upload the zip of this pack** to the project's **Context** tab.
4. **Paste the project instructions** below into **Project settings > General > Project instructions**. Fill in the brackets.
5. **Send the first message** below.
6. **Optional, worth it:** the always-on laptop, part 3 of `01-cloud-setup.md`. It gives Claude the real theme editor and real phones.

### The first message

```text
The zip in this project's files is our handover pack. Unzip it into /mnt/project-files/handover/ and read 00-start-here.md.
Then test the setup in a new thread:
1. List the themes on the store.
2. Run the theme with "shopify theme dev" and send me pictures of the home page in Chrome, Firefox and WebKit.
3. Run handover/scripts/selftest/run.js, then discover.js on the store, and tell me which kinds of product the store does not have.
4. Check that you can open the live site from here. If a host is blocked, name it.
Tell me what doesn't work and what I must do. Never ask me for a password in chat.
```

### The project instructions

```text
This project [moves STORE to Base with the same look as live / builds THEME from the designs in FOLDER].
Repository: [OWNER/REPO], branch [BRANCH].
I run this build alone, with several threads. Each thread's brief says which files it owns.
My unpublished theme: [THEME ID]. The live theme [LIVE ID] is read only.

READ FIRST, in every thread
- The repository's CLAUDE.md, then the .claude/rules/ file for each type of file you touch. In the cloud those do not load by themselves.
- /mnt/project-files/handover/: 03-building.md before building, 04-testing.md before testing, 06-recipes.md for the part you build, 05-traps.md when something is odd.

HOW TO WORK
- Run the store yourself and look at your own work. Never ask me to compare two pages.
- Measure against the reference, fix, measure again, until it is 0% or each difference left is named with its reason.
- Say how long a step will take. Show a short table about every 10 minutes: done, checked, still to do, minutes left.
- Never wait in silence. If you are blocked, say so and do other work. When a pass ends, start the next one.
- Decide small things yourself and write them down. Ask me only what changes what a customer sees or what costs money: one question, named options, yours first.
- Commit small and often. The cloud machine is temporary. Pull before every push and before every theme upload.
- Hooks do not run in the cloud: run the gate by hand before you call work done.

TESTING
- A clean script run is not proof. Open every picture and read it. Open every hidden part. Press things like a customer.
- Every fault I report becomes a case in [reports/feedback-cases.md], and passes only when its exact steps are done again.
- Report three lists: checked, not checked, can't check from here. Never "all passed".

NEVER WITHOUT MY YES
- Publish, touch the live theme, change the store's admin, send anything to a customer, spend money, install on my computer.
- Never print, store or ask for a password. They are environment variables. Stop at a captcha or a bot check.
```

## The first two days

| When | What | Who |
|---|---|---|
| Hour 1 | Setup and its test | You |
| Hours 2 to 4 | Recon: what the store has, what the live site uses, which apps, which templates are really in use. No building | One thread |
| Rest of day 1 | Fonts, colors, buttons, header, footer, cart, product card | One or two threads |
| Night 1 | The hardest page (usually the main product page) as a **timed trial** | One thread, on a written brief |
| Morning 2 | Read the report. Now you know what a page really costs. Give dates after this, not before | You |
| Day 2 | The rest, split by group of pages | Up to six threads |

## What we have never done

Don't assume these work. Nobody has tried them with this method.

- A full test round on an **open store with real customers**.
- Marketing popups, review widgets and other apps.
- Logged-in customer accounts.
- A real screen reader. We read the names by script.
- A payment by Claude. A person placed the test order.
