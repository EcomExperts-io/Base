# Social links (`snippets/component-social-links.liquid`)

Links to the store's social profiles, one icon in a square each, for every network that has a URL in the theme's Social media settings. Renders nothing when none is set.

Adding a network takes three things with the same handle: a `social_<handle>` theme setting, an `icon-<handle>.svg` asset and a `social.<handle>` translation.

## Example

```liquid
{% render 'component-social-links' %}
```
