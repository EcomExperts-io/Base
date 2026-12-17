# Css variables (`snippets/css-variables.liquid`)

Theme tokens that come from settings. Declares the three font families (body, heading, label), sets the type and layout tokens on :root, and writes one palette class per colour scheme. Every colour token holds a real colour, so it is used bare: `color: var(--color-text)`. Muted text, the two line greys and the tint are mixed from the scheme's text and background, so every scheme gets its own. Muted text keeps 4.5:1 and the strong line (a field's, a pill's border) 3:1 on the default schemes; the plain line is a divider and carries no meaning.

The tokens that never change with a setting (rule weights, type sizes, control heights) are at the top of `assets/critical.css`.

## Example

```liquid
{% render 'css-variables' %}
```
