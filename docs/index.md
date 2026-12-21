---
layout: home

hero:
  name: Base 3.0
  text: The theme every EcomExperts client store starts from
  tagline: Liquid, plain CSS and custom elements. No library, no framework, no build step. A plain look that each client's design replaces.
  actions:
    - theme: brand
      text: Start a client store
      link: /start
    - theme: alt
      text: Browse the sections
      link: /sections/
    - theme: alt
      text: See the demo store
      link: https://blackmamba4.myshopify.com/pages/sections

features:
  - title: 48 sections
    details: 26 for merchants to add to any page, each with its own page on the demo store, plus the header, footer, templates and classic account pages.
    link: /sections/
    linkText: All sections
  - title: Built from theme blocks
    details: Headings, text, buttons, pictures and rows are blocks a merchant arranges. Every section has a colour scheme and four paddings.
    link: /base-theme-standards
    linkText: The standards
  - title: A gate on every change
    details: The settings contract, the conventions and JSON validity run on every file Claude writes. Theme Check and the gate's self-tests join them on every commit and pull request.
    link: /start#the-gate
    linkText: Run the gate
  - title: Claude Code set up
    details: Rules, skills and hooks in .claude/ build from Figma or from a live store, verify against the design and learn from each mistake.
    link: /ai-workflow/README
    linkText: The AI workflow
---

## What Base is

Base is EcomExperts' Shopify theme for client stores. A client repository starts as a copy of Base, takes the client's design, and keeps a link back so Base's later fixes can come down.

- **No library.** No Alpine.js, no Swiper, no jQuery. Every interactive part is a custom element on native HTML (`<details>`, `<dialog>`, `popover`). A row that moves sideways is CSS scroll snap with the shared `<scroll-row>` element.
- **A native cart.** `assets/cart.js` runs on Shopify's Cart API and Section Rendering API, exposes `window.Cart`, and sends `cart:change` and `cart:error` events. See [Cart](/assets/cart).
- **Theme blocks.** Repeating content is a file in `blocks/`, never a block defined in a section's schema.
- **Every string a translation key**, aria labels and alt text included.
- **A plain look.** Inter, black on white, one type scale. The boards in `designs/` are the reference; a client's design replaces them.

## Where to go next

| You want to | Read |
|---|---|
| Set up a new client store | [Start a client store](/start) |
| Build your first section with Claude | [Your first build](/ai-workflow/first-build) |
| See what a section looks like and its settings | [Sections](/sections/) |
| Know how a shared component works | [Snippets](/snippets/component-product-card) and [Assets](/assets/cart) |
| Know the rules a pull request is held to | [Standards](/base-theme-standards) |
| Hand off a Figma file | [Figma handoff](/ai-workflow/figma-handoff) |

The demo store has a password. It is in the repository's README.
