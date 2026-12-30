# Start a client store

From an empty client repository to a theme running on the client's store, with the gate wired. About 15 minutes. Then build your first section with [Your first build](/ai-workflow/first-build).

## 1. What you need

- Node 22 or newer, `python3`, Google Chrome, and [`gh`](https://cli.github.com/) signed in.
- The [Shopify CLI](https://shopify.dev/docs/api/shopify-cli): `npm install -g @shopify/cli`.
- Claude Code, signed in.
- A staff account on the client's store, and an empty repository for the client under EcomExperts-io.

## 2. Make the client repository from Base

Run this from a clone of Base. It copies Base into the new repository and keeps Base as a second remote, so Base's later fixes can come down:

```bash
git clone https://github.com/EcomExperts-io/Base.git && cd Base
sh .claude/scripts/new-client-theme.sh git@github.com:EcomExperts-io/<Client>.git ../<Client>
cd ../<Client>
```

The new repository has two remotes: `origin` (the client, day to day) and `base` (Base, read only). The link is made at the first commit or never: merging Base in later, without it, conflicts on almost every file.

## 3. Set it up

```bash
npm install
npm run setup
```

`setup` wires the commit gate and runs the doctor. Every doctor line should say `OK`; the fix for any other line is printed beside it.

Tell the dev server and the verifier which store to use:

```bash
echo '{"env":{"SHOPIFY_FLAG_STORE":"<store-handle>"}}' > .claude/settings.local.json
```

## 4. Run the theme

```bash
shopify theme dev --store <store-handle>
```

Open the preview link it prints. In Claude, `/run-theme` does the same and reuses a server that is already running.

## The gate

The same checks run on every file Claude writes, on every commit and on every pull request. Run them yourself before you call work done:

```bash
python3 .claude/scripts/test-checks.py
python3 .claude/scripts/check-conventions.py --all
python3 .claude/scripts/check-json.py --all
shopify theme check --config=.theme-check.yml
```

| Check | What it holds you to |
|---|---|
| `check-section-contract.py` | Every section has the four paddings, a colour scheme and a preset |
| `check-conventions.py` | Mobile-first queries, tokens not raw colours, no `DOMContentLoaded`, no jQuery, every string a translation key |
| `check-json.py` | Templates and section groups are valid, and no section has more blocks than its schema allows |
| Theme Check | Shopify's own linter |
| `test-checks.py` | One test for every promise a gate script makes |

`python3 .claude/scripts/report-compliance.py` gives the standing count for the whole theme.

## Base's fixes, both ways

- **Down, from Base to the client:** `git fetch base && git merge base/development`. For the AI setup alone, `python3 .claude/scripts/pull-base-tooling.py` brings Base's newer rules, skills and scripts and leaves the store's own files alone.
- **Up, from the client to Base:** nothing goes up from a store by itself. A learning every store would want is marked `scope: generic` by `/record-incident`; whoever looks after Base moves it in by hand.

A store's own rules live in `.claude/rules/this-store-*.md`, its own checks in `.claude/this-store/checks.json`, its own skills in `.claude/skills/this-store-*/`. Never edit a file Base ships: it stops getting Base's updates.

## The AI setup

Everything is in `.claude/`, and the hooks run on their own: the theme's state when a session starts, the checks after every file written, and a refusal to end a turn while a new file fails.

| Skill | Use it to |
|---|---|
| `/build-page-from-figma` | Build a page, section or overlay from a Figma frame |
| `/build-section-from-live` | Rebuild a section from the client's live store |
| `/figma-readiness` | Score a Figma frame before building from it |
| `/scaffold-section` | Start a new section that already passes the contract |
| `/run-theme` | Start or reuse the dev server |
| `/verify-against-reference` | Compare the page against the design or live, with a report |
| `/accessibility-review` | Check a section against the accessibility standard |
| `/recon-theme` | Measure a client theme when you arrive on it |
| `/store-recon` | See what the store has: products, collections, metafields |
| `/record-incident` | Turn a mistake into a rule or check |
| `/close-qa-loop` | Work through QA's bugs on a card |
| `/gitbot-preflight` | Settle GitBot's findings before a pull request |

Moving a store that is already live? Start from `.claude/workflows/shared-rebuild.md`: the split, the prompt to paste for each section, and the instructions to put in your Claude project.

New to running a store with Claude in the cloud? Read `.claude/handover/00-start-here.md` first: the setup, the messages to paste, and how to test.

More on how these fit together: [The AI workflow](/ai-workflow/README).

## Where things are

| Folder | What is in it |
|---|---|
| `sections/`, `blocks/`, `snippets/` | The theme. A section and its files share a name: `sections/x.liquid`, `assets/section-x.css`, `assets/section-x.js` |
| `assets/` | CSS and JS, flat, so every name is unique |
| `templates/` | JSON templates. `page.<section>.json` are the demo store's showcase pages |
| `designs/` | The look's boards (`Base-*.dc.html`). Reference only, never theme code |
| `docs/` | This site |
| `.claude/` | Rules, skills, hooks, scripts |
