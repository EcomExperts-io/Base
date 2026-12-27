---
description: Writing CSS in a .css file — specificity, variables, nesting, media queries, logical properties, layout, performance
paths:
  - "**/*.css"
---

# CSS Standards

Class naming, custom-property namespacing and settings passed through a `style`
attribute are in `css-in-markup.md`. New CSS goes in a `.css` file loaded with
`stylesheet_tag`, never in the Liquid.

## Specificity Rules

- **Never** use IDs as selectors; **avoid** elements as selectors.
- **Avoid** `!important`; if you must, comment why on the same or previous line.
- Aim for `0 1 0` — a single `.class`. Keep parent/child selectors to `0 4 0`
  at most (`.parent:hover .child` is sometimes the only way).
- A selector should be readable at a glance; go easy on `:has`, `:where`, `:nth-child`.

## CSS Variables

- A hardcoded value is set on a variable first, then used: `--touch-target-size: 44px;`.
- **Never** hardcode colours; use the palette's colour tokens.

Global variables are defined in two places, and this is the complete list;
no other global token exists:

| Where | Variables |
|---|---|
| `:root`, from settings (`snippets/css-variables.liquid`) | `--container-max-width`, `--container-gutter`, `--type-body-family`, `--type-body-style`, `--type-body-weight`, `--type-body-weight-bold`, `--type-heading-family`, `--type-heading-style`, `--type-heading-weight`, `--type-label-family`, `--type-label-style`, `--type-label-weight` |
| each `.palette-<scheme>` class; the first palette also on `:root` | `--color-text`, `--color-surface`, `--color-surface-fill`, `--color-primary`, `--color-on-primary`, `--color-secondary`, `--color-on-secondary`, `--color-link`, `--color-shadow` |
| `:root`, fixed by the design (top of `assets/critical.css`) | `--rule-thin` (1px, between rows), `--rule-control` (3px, buttons and inputs), `--rule-frame` (4px, cards, panels, bands), `--rule-heavy` (8px, header, footer, card title), `--focus-offset`, `--control-height`, `--control-height-small`, `--type-size-display`, `--type-size-statement`, `--type-size-title`, `--type-size-title-small`, `--type-size-panel`, `--type-size-band`, `--type-size-card`, `--type-size-subtitle`, `--type-size-lead`, `--type-size-body`, `--type-size-small`, `--type-size-note`, `--type-tracking-tight`, `--type-tracking-snug` |

A border is one of the four `--rule-*` weights and a font size is one of the
`--type-size-*` steps (the system board, `designs/Base-system.dc.html`); a component that needs
another value is the exception and says why. There is no global spacing or
opacity token. A `var(--name)` that is not in the table must be declared in
the same component.

| Token | Holds |
|---|---|
| `--color-text` / `--color-surface` | the palette's text colour and the solid colour behind it |
| `--color-surface-fill` | a `background` value: the palette's gradient, or its solid colour when it has none |
| `--color-primary` / `--color-on-primary` | the primary button's fill and the label on it |
| `--color-secondary` / `--color-on-secondary` | the secondary button's fill and the label on it |
| `--color-link`, `--color-shadow` | links; shadows |

A badge, a divider or a contrast surface has no token of its own; build it
from `--color-text` and `--color-surface`.

Five pieces are styled in `assets/critical.css` because nearly every page
has them: `.button` (with `--secondary`, `--outline`, `--split`), `.spec-row`,
`.field`, and the two blocks of words a merchant places, `.heading-block`
(four sizes of the type scale) and `.text-block` (body, large, label). Use
the class; do not restyle a button, an input or a heading block per
component. A parent sizes a spec row through `--spec-row-size`,
`--spec-row-space` and `--spec-row-leading`, never by restyling it. A form
in a frame is built from `assets/component-form.css`: `.form-frame` (with
its title, a row of two fields and a note), `.form-errors` (what to fix, a
link per field) and `.form-posted` (the line that says it worked,
`snippets/component-form-posted.liquid`); the frame makes its fields white
on any light ground. A one-field form's button shares the input's row
through the field snippet's `action` (`.field__row`); a parent with
little room sets `--field-row-basis`, and a field that is in neither a
frame nor the intro band is made white by its own parent setting
`--field-fill` and `--field-ink` (the password page's two sides). The
store's mark on a page with no header is `snippets/component-wordmark.liquid`.
Reading text sits in `.text-column`
(`assets/component-rich-text.css`). A picture
(`snippets/component-picture.liquid`) carries its own palette class, from
the "Picture color scheme" theme setting, so its frame, ground and tag do
not follow the section it sits in.

### A colour token is a colour

Every `--color-*` token holds a real colour. Use it bare, and mix it with
`transparent` for alpha:

```css
.card {
  color: var(--color-text); /* solid */
  border: 1px solid color-mix(in srgb, var(--color-text) 20%, transparent); /* 20% alpha */
  background: var(--color-surface-fill); /* gradient or solid, whichever the palette has */
}
```

Never wrap a token in `rgb()` or `rgba()` (`rgb(var(--color-text))`,
`rgba(var(--color-text), 0.2)`): the value inside is already a colour, so the
declaration is invalid and nothing paints. `check-conventions.py` reports it
as `css-color-triplet`. `color-mix()` is the standard way to get alpha.

`--color-surface-fill` may be a gradient, so it goes on `background`, never on
`background-color`, `color` or `border-color`; use `--color-surface` there.

### Component variables

Anything not global is declared on its component, prefixed with the component
name, and may reference globals:

```css
.facets {
  --facets-padding: 2rem;
  --facets-open-z-index: 4;
  --facets-clear-shadow: 0 -4px 14px 0 color-mix(in srgb, var(--color-text) 10%, transparent);

  padding: var(--facets-padding);
}
```

### Redundancy

Vary the variable, not the declaration:

```css
/* Do this */
.button {
  --button-color: var(--color-primary);

  background: color-mix(in srgb, var(--button-color) 75%, transparent);
}

.button--secondary {
  --button-color: var(--color-secondary);
}

/* Not this */
.button {
  background: color-mix(in srgb, var(--color-primary) 75%, transparent);
}

.button--secondary {
  background: color-mix(in srgb, var(--color-secondary) 75%, transparent);
}
```

## Container queries — do not use them

The theme has no `container-type` or `@container`; use the `min-width` media
queries everything else uses. A component that must reflow to a slot of
varying width is raised, not quietly built on a second responsive system.

## CSS Functions

```css
.component {
  padding: clamp(1rem, 4vw, 3rem);
  width: min(100%, 800px);
}
```

## Media Queries

- Mobile first: `min-width` queries only.
- Use `screen` on every width query (`min-width`, `max-width`). Feature queries —
  `prefers-reduced-motion`, `hover`, `pointer` — need none.
- Breakpoint values: grep `assets/` and match what the theme settled on
  (`sections.md`); do not introduce a new scale.

## CSS Nesting Rules

- Never nest beyond the first level, except media queries and the modifier
  case below.
- `&` only for a direct relationship: states (`&:hover`, `&:focus-visible`)
  and modifiers that affect each other (`.button--integrated { &.button--text }`).

Nest media queries inside the rule, even when there is nothing to override yet:

```css
.header {
  width: 100%;

  @media screen and (min-width: 750px) {
    width: 100px;
  }
}
```

A parent modifier that changes several children may nest them, so the
if-like relationship reads in one place:

```css
.parent--full-screen {
  grid-columns: 1fr;

  .child {
    grid-column: 1;
  }
}
```

That is still one level of nesting.

## Logical Properties

Use logical properties for padding, margin, border, text-align and inset, so
RTL works by default.

✅ Do this:

```css
.element {
  padding-inline: 2rem;
  padding-block: 1rem;
  margin-inline: auto;
  border-inline-end: 1rem solid var(--color-surface);
  text-align: start;
  inset: 0;
}
```

❌ Not this:

```css
.element {
  padding: 1rem 2rem;
  margin: 0 auto;
  border-right: 1rem solid var(--color-surface);
  text-align: left;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
}
```

## Using `:is()`

Same styles on several selectors: a comma list, not `:is()`.

```css
/* Do this */
.facets__label,
.facets__clear-all,
.clear-filter {
  ...;
}

/* Not this */
:is(.facets__label, .facets__clear-all, .clear-filter) {
  ...;
}
```

`:is()` is for a shared parent or a shared child:

```css
/* Do this */
.parent:is(.child-1, .child-2) {
  ...;
}

:is(.parent, .parent-2) .child {
  ...;
}

/* Not this */
.parent .child-1,
.parent .child-2 {
  ...;
}
```

Keep every selector inside one `:is()` at the same specificity.

## Accessibility

Motion (position, size, rotation) is disabled under reduced motion; opacity
and colour transitions need no override (`accessibility.md`, section 9):

```css
@media (prefers-reduced-motion: reduce) {
  .product-card {
    transition: none;
  }
}
```

Every interactive element has a visible focus style, on `:focus-visible`:

```css
.button:focus-visible {
  outline: 2px solid var(--color-text);
  outline-offset: 2px;
}
```

Contrast and colour-as-the-only-cue are in `accessibility.md`, section 7.

## Performance

- Animate `transform` and `opacity`, never layout properties
  (`width`, `height`, `margin`, `padding`).
- `will-change` only while the animation runs; reset it after.

```css
.product-card {
  transition: transform 0.2s ease;
}

.product-card:hover {
  transform: translateY(-2px);
  will-change: transform;
}

.product-card:not(:hover) {
  will-change: auto;
}
```

## CSS Property Order

```css
.component {
  /* 0. Component variables */
  --component-padding: 2rem;

  /* 1. Layout & positioning */
  position: relative;
  display: flex;
  flex-direction: column;

  /* 2. Box model */
  width: 100%;
  margin: 0;
  padding: var(--component-padding);
  border: 1px solid color-mix(in srgb, var(--color-text) 20%, transparent);

  /* 3. Typography */
  font-family: var(--type-body-family);
  font-weight: var(--type-body-weight);

  /* 4. Visual */
  background: var(--color-surface);
  color: var(--color-text);

  /* 5. Animation & transforms */
  transition: transform 0.2s ease;
}
```

## Common Pitfalls

- `position: fixed` meets the mobile keyboard; test it there.
- Test at 200% zoom.
- No magic numbers: a variable or `calc()`.
- `vh` misbehaves on mobile; use `dvh`.
- A panel inside a `<dialog>` that is as tall as its content has
  `height: auto`, never `height: 100%`: Safari 26 and older take 100% of no
  height as nothing, and the dialog opens as a thin line. Playwright's WebKit
  does not show it; WebKitGTK 2.52 (`webkit2gtk-driver`) does.

### Defensive CSS

```css
.product-card {
  overflow-wrap: break-word;
  min-width: 0; /* lets a flex item shrink below its content size */
  aspect-ratio: 1 / 1; /* no layout shift while the image loads */
  background: color-mix(in srgb, var(--color-text) 4%, transparent); /* visible when the image is missing */
}
```

Product cards go in a `product-card-grid` or a `product-card-row`
(`assets/component-product-card.css`). From 750px both are the grid that
gives a row of cards its shared tracks. Below it the grid lays a card on its
side, one to a line (a collection, search results), and the row keeps cards
upright in one line that swipes sideways and snaps (a home page list,
related products). A section sets `--product-card-columns` on it, and
`--product-card-row-bleed` when the row should run to the screen's edges,
and nothing else.

Twelve more where every computed style reads correct and the page renders wrong
(symptom, cause and fix in `.claude/references/layout-pitfalls.md`):

- Inside a scrolling flex container every child that is not the scroll area
  needs `flex-shrink: 0` — an `aspect-ratio` box most of all.
- `aspect-ratio` on a flex item needs `min-block-size: 0` (`min-inline-size: 0`
  in a row), or the automatic minimum sizes it to the merchant's photo.
- A first or last child's block margin collapses out through a section wrapper
  whose padding setting can be 0. Space the child with padding, not margin.
- A component that sets its own `display` beats the UA's `[hidden]`; declare
  `.x[hidden] { display: none; }` beside it.
- A `font-weight` is only as real as the face `css-variables.liquid` loads;
  `font_modify` emits nothing for a weight the library lacks and the browser
  synthesises. Enumerate `[...document.fonts]` — `document.fonts.check()` lies.
- A span in a second font inside a fixed `line-height` grows the line; give it
  `line-height: 0` (`1` is not enough in desktop Chrome).
- A `subgrid` card takes its parent's row gap between its own parts. Give
  the card `row-gap: 0`.
- An item placed in shared `subgrid` row tracks that sets its own
  `min-block-size` sits in a wrapper: the wrapper takes the track, the item
  fills it. Bare, Firefox sizes the track as if the parent's row gap were
  still there (one sold-out card grew every card's bar from 56 to 64px).
- A piece that takes no focus may move with `grid-row` or `grid-column` to
  sit first at one width; never move anything focusable out of the DOM's
  order (`accessibility.md`).
- An `aspect-ratio` box stretched in a grid cell takes its width from the
  cell's height. Give it `align-self: start` and `inline-size: 100%`.
- A row that scrolls sideways does not clip `position: absolute` text
  (`.visually-hidden`) whose containing block is outside it, and the page
  then scrolls sideways too. Give the row `position: relative`.
- A grid row that is named takes its gap even when its item is not
  displayed, and two items on one grid row cannot wrap. Let a
  sometimes-empty item make its own row (`grid-column: 1 / -1`), and put
  parts that may need two lines in a flex row that wraps.

No duplicated rule blocks: an edit to the first copy is overridden by the
second. `check-conventions.py` warns on a run of 40+ lines that repeats.

## Commenting

```css
/* =============================================================================
   Component Name
   ============================================================================= */

/**
 * Brief component description
 */
.component {
}

/* Component modifiers
   ========================================================================== */
.component--modifier {
}
```

## Example Component Structure

The section loads its stylesheet with `stylesheet_tag` and passes merchant
settings in as custom properties on the wrapper (`css-in-markup.md`).
`--featured-collection-columns` is set by the `style` attribute below;
`--featured-collection-gap` is declared in the stylesheet:

```liquid
{{ 'section-featured-collection.css' | asset_url | stylesheet_tag }}

<div
  class="featured-collection palette-{{ section.settings.color_scheme }}"
  style="--featured-collection-columns: {{ section.settings.columns | default: 4 }};"
>
  <div class="featured-collection__grid">…</div>
</div>
```

```css
/* assets/section-featured-collection.css */
.featured-collection__grid {
  --featured-collection-gap: 2.4rem;

  display: grid;
  grid-template-columns: 1fr;
  gap: var(--featured-collection-gap);

  @media screen and (min-width: 750px) {
    grid-template-columns: repeat(var(--featured-collection-columns), 1fr);
  }
}
```
