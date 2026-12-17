# Disclosure group (`assets/component-disclosure-group.js`)

`<disclosure-group>` — manners for a set of native `<details>`.

`<details>` already opens, closes and reports its state to assistive technology. What it does not do is behave like a menu: close when another one opens, or when the shopper clicks away or presses Escape. This element adds exactly that, and nothing else.

```
data-exclusive  opening one <details> closes the others beside it
                (a nested <details> does not close the one it sits in)
data-dismiss    a click outside, Escape, or focus moving out closes them
                all; for menus that float over the page. Leave it off for
                an accordion or a list inside a drawer.
data-keep-in-view  a panel that would run past the side of the screen is
                slid back in. The offset is handed to the stylesheet as
                `--disclosure-shift` on the <details>; the panel's own
                rule applies it: `translate: var(--disclosure-shift, 0)`.
```

```
<disclosure-group class="disclosure-group" data-exclusive data-dismiss>
  <details><summary>Shop</summary>…</details>
  <details><summary>About</summary>…</details>
</disclosure-group>
```

@extends HTMLElement 

## Custom elements

- `<disclosure-group>`

## Loaded by

- `layout/theme.liquid`
- `snippets/component-localization-form.liquid`
- `snippets/component-nav-dropdown.liquid`
- `snippets/component-nav-list.liquid`
- `snippets/component-nav-megamenu.liquid`
