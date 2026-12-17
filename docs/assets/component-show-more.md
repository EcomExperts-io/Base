# Show more (`assets/component-show-more.js`)

`<show-more>` — a long list that starts short.

Items marked `data-show-more-item` are hidden until the element has the `expanded` attribute; the stylesheet does the hiding, this element only flips the attribute, keeps the button's label and `aria-expanded` in step, and remembers the choice for the visit.

Remembering matters because filter lists are re-rendered after every change: without it, a list the shopper expanded would snap shut each time they ticked a box.

```
<show-more data-key="colour" data-more-text="Show more" data-less-text="Show less">
  <label>…</label>
  <label data-show-more-item>…</label>
  <button type="button" data-show-more-toggle aria-expanded="false">
    <span data-show-more-label>Show more</span>
  </button>
</show-more>
```

@extends HTMLElement 

## Custom elements

- `<show-more>`

## Loaded by

- `sections/collection.liquid`
- `sections/search.liquid`
- `snippets/component-filters.liquid`
