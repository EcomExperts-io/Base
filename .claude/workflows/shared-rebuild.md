# Workflow — moving a live store to Base, shared by several people

Rebuild a store that is already live, with the same look, on Base, in days
rather than weeks, with more than one person working. A human starts this.
The order of work is `rebuild-playbook.md`; the brief for a design in Figma is
`multi-session-rebuild.md`. This file is how the work is split, built and
checked when **live is the reference**.

**The one idea.** Nobody spots mismatches by eye and prompts them away one by
one. The section is built, measured against live, fixed and measured again,
until what is left can be named. The person reads the result.

## 1. How several people share one build

A Claude project belongs to one person and cannot be shared. **The repository
is what everyone shares**, so anything the next person needs is committed:

| Shared through the repository | Not shared: do it once per person |
|---|---|
| `CLAUDE.md`, `.claude/rules/`, the skills | The project's instructions: paste Part 6 |
| `this-store-*.md` rules: what this store decided | The project's memory: write a lesson as a rule instead |
| `docs/ai-workflow/`: the state, the reference map, the cases | The cloud environment, unless an organisation owner makes a shared one |

- **One lead** owns the foundations, the merges and the shared files.
- **Up to six build threads in total**, across everyone. Past that the shared
  files collide, the store refuses requests and review becomes the wait.
- **One person per page group.** Others review, retest and re-connect apps.

**In a cloud session the hooks do not run** and path-scoped rules do not load
by themselves. Read the rule for each file type before writing it, and run the
gate by hand (Part 5). `/record-incident` waits for a yes the developer types
in a terminal of their own, on a local copy of the branch; until then the
lesson is recorded and not applied.

## 2. Before anyone builds

1. **Agree a freeze** on the live theme with the client. Without one, every
   change they ship is built twice. If they will not freeze, name one person
   who carries each live change across, and list them in the repository.
2. **Create the client's repository from Base** (`new-client-theme.sh`) and
   cut the integration branch. Never build in the live theme's repository.
3. **Check every machine can reach the store.** A cloud environment blocks
   hosts it was not given. Test the live address and Shopify's before planning
   any thread around them:

   ```bash
   curl -sI https://<live-domain>/ | head -1
   ```

4. **Protect the live theme:** its id goes in `.claude/protected-themes.txt`.
   Each person gets one unpublished theme of their own.
5. **Recon, once:** `/recon-theme --live-url` and `/store-recon`. From the
   sitemap, list the templates that published pages really use; the rest is
   not rebuilt. Ask which expired campaign pages can be dropped.
6. **List the apps** wired into the live theme's files, and who re-connects each.

## 3. The split

| Order | Work | Who | Starts when |
|---|---|---|---|
| 1 | Tokens, fonts, buttons, header, footer, cart, product card | The lead, two threads | Now |
| 2 | The main product page, as the timed trial | One person | Foundations are merged |
| 3 | Collection and search; other product templates; home and content; landing pages (`landing-batch.md`) | One person per group | The trial passed |
| 4 | Whole-site check, feedback, apps, launch | Everyone, on pages they did not build | Groups are merged |

**Time the trial.** It is the hardest page and it turns the estimate into a
number. Give the client a date after it, not before.

**One owner per shared file:** the two English locale files (others write
fragments, `merge-locale-fragments.py`), `css-variables.liquid`,
`settings_schema.json`, `settings_data.json` and `templates/index.json`.

## 4. The loop for one section

1. `/build-section-from-live <section> --live <url>`. Live's code is read to
   learn what the section does; none of it is copied, an old sale's code
   least of all.
2. Measure: `live-parity.py section` at 1440 and 393, then `states` and
   `hoverstyles` for what opens or moves.
3. Fix the worst band, measure again. **Stop at 0%, or when each remaining
   difference is named with its reason.** After three rounds with no
   progress, stop and say what blocks it.
4. Look once at the side-by-side, then open and press everything in the
   section (`browser-testing-pitfalls.md`, 2 to 5).
5. Commit, push, and record the numbers.

The brief to paste, one per section or page:

```
Rebuild {{SECTION OR PAGE}} from {{LIVE_URL}} on this theme, same look and
behaviour, following .claude/workflows/shared-rebuild.md Part 4.
Read CLAUDE.md and the rules for every file type you touch first.
You own only {{FILES}}. Work on branch {{BRANCH}}, cut from {{INTEGRATION_BRANCH}}.
Push only to theme {{MY_UNPUBLISHED_THEME_ID}}. Never touch the live theme.
Measure against live at 1440 and 393, fix, and measure again without asking me,
until it is 0% or each remaining difference is named with its reason.
Then press every control, and report: the numbers, what you checked,
what you did not check, and what you need from me.
```

## 5. Done, for a page

- The gate is run by hand and passes: `check-conventions.py --all`,
  `check-section-contract.py --files <the sections>`, `check-json.py --all`,
  `shopify theme check --config=.theme-check.yml`. Nothing new in the list.
- `/verify-against-reference` has a report on disk at every width.
- `commerce-check.py` is green if the page can add to the cart.
- Someone who did not build it used it for ten minutes, on a phone too.
- Every fault they or the client reported is a case, and passed again
  (`close-qa-loop`).
- `shopify-pr-reviewer` ran on the diff before a person reviewed it.

## 6. The instructions every person pastes into their project

```
This project moves {{STORE}} to the Base theme. Same look as live.
Repository: {{REPO}}, branch {{INTEGRATION_BRANCH}}.

Read CLAUDE.md and .claude/workflows/shared-rebuild.md first, in every thread.
I own: {{PAGE GROUP}}. Others own the rest: {{WHO OWNS WHAT}}.
My unpublished theme: {{THEME_ID}}. The live theme {{LIVE_ID}} is read only.

- Hooks do not run here: run the gate by hand before calling work done.
- Measure against live and fix until it matches. Do not ask me to compare.
- A lesson goes into the repository with /record-incident, not only into memory.
- Ask me before publishing, sending anything to customers, or spending money.
- Never print, store or ask for a password. Passwords are environment variables.
```
