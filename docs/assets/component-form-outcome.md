# Form outcome (`assets/component-form-outcome.js`)

The result of a form the page was just reloaded for: "sent", or what was wrong. It takes focus once the page has loaded, so the result is the first thing a keyboard or screen reader user lands on.

The `autofocus` attribute cannot do this: Shopify sends the browser back to the form's own #id, and a browser skips autofocus when the address has a fragment. It also drops focus when it scrolls to that fragment, so the element waits for the load event instead of focusing as soon as it exists.

Markup `<form-outcome class="…" role="status" tabindex="-1">`…`</form-outcome>` 

## Custom elements

- `<form-outcome>`

## Loaded by

- `blocks/contact-form.liquid`
- `blocks/newsletter.liquid`
- `sections/activate-account.liquid`
- `sections/addresses.liquid`
- `sections/article.liquid`
- `sections/login.liquid`
- `sections/password.liquid`
- `sections/register.liquid`
- `sections/reset-password.liquid`
- `snippets/component-account-errors.liquid`
- `snippets/component-form-posted.liquid`
