# Safari pitfalls

Faults that show only in Safari, most of them only on a real iPhone or Mac. Playwright's WebKit passes several of these pages, so a WebKit run is not a Safari test.

| Safari | Symptom | Cause | Fix |
|---|---|---|---|
| 26 and older | A dialog opens as a thin line | `height: 100%` on a panel inside a `<dialog>` that is as tall as its content | `height: auto` on the panel (`css-standards.md`, "Common Pitfalls") |
| 17 | A `<legend>` shrinks to its longest word after the page changes | Safari sizes it again | `min-inline-size: max-content` on the legend |
| before 17.4 | The page behind a dialog is not dimmed | `::backdrop` does not read custom properties | A plain colour on the line before the one with `var()` |
| before 16.5 | A tick, a line or an icon is missing | Nested CSS is skipped | Write what a customer must see un-nested |
| before 16.2 | A border or background is missing | No `color-mix()` | A plain colour on the line before |
| before 16 | A page moves sideways | No `overflow: clip` | `overflow: hidden` on the line before |
| iPhone, any | A date field is thin or runs out of its frame | The system draws it | `appearance: none`, its own height, `min-inline-size: 0` |
| iPhone, any | A refused form looks as if nothing happened | The field with the error is off the screen | Scroll the first invalid field into view and focus it |
| iPhone, any | A linked YouTube film needs a second tap | Sound cannot start inside a frame | Expected; do not report it |

## Testing it

- One current iPhone and one with the oldest iOS the client supports, by hand, with every hidden part opened (`browser-testing-pitfalls.md`, 2).
- A focus ring after a tap made by a testing tool, and a tap that lands beside its target with the keyboard open, are faults of the tool. Repeat them by finger first.
