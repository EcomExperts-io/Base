---
description: How a section's or block's settings are tested before it is called done
paths:
  - "sections/**/*.liquid"
  - "blocks/**/*.liquid"
  - "config/settings_schema.json"
---

# Testing settings

A setting is tested three times: on paper before it is written, by the
gate when the file is saved, and by hand in the theme editor before the
section is called done. `schemas.md` ("How much to expose") says what a
setting may be; this file says how that is proved.

## 1. On paper, before the schema is written

Every setting beyond the five standard ones gets one line in the
build's notes (the pull request, or the section's page under
`docs/sections/`), with the reason it passes each of the five
questions. A setting with no line is not written.

| Question | It passes when |
|---|---|
| Would most merchants change it? | You can name the ordinary store that needs each option |
| Does every option still look like this theme? | No option touches rule weights, corners, shadows, type weight or case |
| Can a wrong value break the layout? | It is a `select` of named options, or a `range` whose two ends were both looked at |
| Does Shopify already do it? | It is not custom CSS, an app's job, or something a connected field already gives |
| Is it a variation or a different thing? | Turning it changes how this section looks, not what the section is |

## 2. What the gate decides

`check-conventions.py` reports these on every file and blocks them in a
new one. Each has a fixture in `test-checks.py`.

| Rule | Reports |
|---|---|
| `schema-font-below-theme` | A `font_picker` in a section or block |
| `schema-free-colour` | A `color` or `color_background` setting in a section or block |
| `schema-design-setting` | A setting whose id names radius, corner, shadow, border width, letter spacing, font family or weight, text case; or a font size as a `range` |
| `schema-settings-count` | More than 15 settings in a section, or 6 in a block (a warning: a guide, not a limit) |
| `schema-section-block` | A block defined inside a section instead of a file in `blocks/` (`blocks.md`) |
| `schema-accepts-any-block` | A section that accepts every block with `@theme` (a warning; `blocks.md`) |
| `schema-setting-unused` | A setting no Liquid reads |
| `schema-range-steps` | A `range` with fewer than three steps |

The gate cannot judge the first, second or fifth question. A file that
passes the gate has not passed the test.

## 3. In the theme editor, before the section is done

Open the section in the editor on the dev store and go through **every
setting and every option of it**. Record the pass as a table in the
section's verify report, one row per option:

| Setting | Value | What changed on the page | 1440 | 390 | Result |
|---|---|---|---|---|---|

A row fails, and the section is not done, when any of these is true:

- Nothing changed on the page, or two options look the same.
- The preview did not update until the page was reloaded.
- The layout broke, text overflowed, or text became unreadable at either
  width.
- The result no longer looks like the theme (question 2, seen for real).
- A setting that does not apply was still shown (`visible_if` missing or
  wrong).
- The label did not say what happened.

**Three pages are reached their own way.** The password and 404 pages
take no `?view=`: an alternate template is never rendered for them, so a
throwaway `password.t1.json` proves nothing. Write each option into the
real template file, wait for the preview to show it, read the page, and
put the committed file back. The gift card page renders Shopify's sample
card at `/gift_cards/<shop id>/preview` on the local preview and in the
theme editor (the shop id is in any page's source); its other states
(spent, expired, disabled, a wallet pass) are set by assigns in a local
copy of the template that is not committed.

Then, once per section:

- **The fresh-store view.** Add the section from its preset on a
  template with no saved settings. What shows is the default; it must
  look intended and teach each setting, with no sample copy from the
  designs.
- **Empty values.** Clear each text, picture and resource setting in
  turn. The part disappears and the rest closes up; nothing renders
  empty or broken.
- **Long values.** A heading of twelve words, a product with a long
  name, a menu link of forty characters. It wraps; it is never cut.
- **Blocks.** Add **every block type the section lists**, one at a time
  and then all together, at both widths and on each colour scheme the
  section can take. Record it as a second table in the report, one row
  per block type: looks right alone, looks right beside the others, wraps
  with long content, disappears cleanly when empty. Then add the most the
  section allows, remove them all, reorder them, and check the section
  with none. A block that fails in a section comes off that section's
  list or is fixed; it is never left for the merchant to find.
- **Editor events.** After each change the section still works: it
  re-initialises on `shopify:section:load`, and selecting a block shows
  that block.

## When a setting fails

Fix it or delete it, with its value in every template and its key in the
locale file, in the same change. A setting that fails is never left in
"for later": a merchant finds it the way a reviewer would.
