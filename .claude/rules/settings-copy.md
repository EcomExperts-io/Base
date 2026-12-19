---
description: Shopify's text style for every merchant-facing settings string
paths:
  - "sections/**/*.liquid"
  - "blocks/**/*.liquid"
  - "config/settings_schema.json"
  - "locales/*.schema.json"
---

# Settings copy

Shopify's own text style for the theme editor, from the Theme Store
requirements page ("Text style requirements",
<https://shopify.dev/docs/storefronts/themes/store/requirements>). Base is
not a Theme Store theme, but a merchant reads the same editor, so its
settings follow the same style.

Every label, info line, section name and preset name follows Shopify's text
style. The strings live in `locales/en.default.schema.json` (`schemas.md`).

- **Sentence case.** Only the first word and proper nouns are capitalised:
  "Featured collection", not "Featured Collection".
- American English, active voice, no ampersands, no question marks:
  "Use a custom logo", not "Use a custom logo?".
- Descriptive option names, never numbered ("Top left", not "Position 1"),
  except colours and colour palettes.
- **Use / show / enable**: "use" for an action with a next step, "show" for
  showing or hiding a basic element, "enable" for an app or plugin option or a
  large layout change.
- Shopify's vocabulary: "home page", "heading" (not title), "slideshow" (not
  slider), "signup", "cart type" (not Ajax). The full
  table is on the requirements page under "Text style requirements"; check a
  new term against it.
- Formats: `1600 x 900px (recommended)`, `16:9 aspect ratio (recommended)`,
  `20 words (max)`.
- **Defaults teach the setting.** No Lorem Ipsum and no demo-store copy as a
  default. Social link defaults are empty, and a social link setting has
  no `placeholder` either ("Social media placeholder text must be left
  empty").
- **The section's subject is said once.** In the Collection section it is
  "Show description", not "Show collection description".
- Shopify's words for people and devices: "customers", "image", "mobile"
  (not shoppers, picture, phone), "bottom bar" for the strip under the
  footer, "social media icons".
- Every setting has a label. No needlessly deep nesting of blocks or settings.
