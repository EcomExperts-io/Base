# Wordmark (`snippets/component-wordmark.liquid`)

The store's mark on a page that has no header (the password page, the gift card page): the logo from the theme settings at its set width, or the shop's name in the heading face when there is no logo. The caller wraps it (a link, a heading) and loads assets/component-wordmark.css.

## Example

```liquid
<a href="{{ routes.root_url }}">{% render 'component-wordmark' %}</a>
```
