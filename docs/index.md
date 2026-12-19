---
layout: home

hero:
  name: "Base Theme Documentation"
  text: "Developer guide and reference"
  tagline: "A developer-first Shopify theme prioritizing clean code and maintainability."
  actions:
    - theme: brand
      text: Sections
      link: /sections/product
    - theme: brand
      text: Snippets
      link: /snippets/component-product-card
    - theme: brand
      text: Assets
      link: /assets/cart
    - theme: alt
      text: AI Workflow
      link: /ai-workflow/README

features:
  - title: Clean Architecture
    details: Organized, logical file structure with clear separation of concerns.
  - title: Minimal Dependencies
    details: No third-party library. Interactive parts are custom elements on native HTML, and the cart is a native engine built on Shopify APIs.
  - title: Modern Development
    details: Built using Shopify CLI 3.0 and Online Store 2.0 features.

---

<br>
<br>
<br>

# Introduction

Base Theme is crafted for developers who appreciate clean, well-structured code and minimal complexity. It serves as a solid foundation that you can build upon, stripping away the bloat commonly found in marketplace themes.

## Developer Benefits

- **Clean Architecture**: Organized file structure with clear separation of concerns.
- **Minimal Dependencies**: Only essential libraries and tools included.
- **Modern Development**: Built using Shopify CLI 3.0 and Online Store 2.0 features.
- **Simplified Customization**: Well-documented sections and blocks.
- **Performance First**: Lightweight base with no unnecessary JavaScript or CSS.
- **Zero Build Tools**: Pure JavaScript and CSS - no complex build processes.

## No third-party library

Since 3.0.0 Base ships no library and no framework: no Alpine.js and no Swiper. Every interactive part is a custom element on top of native HTML (`<details>`, `<dialog>`, `popover`), and a row that moves sideways is CSS scroll snap with the shared `<scroll-row>` element.

Cart functionality is handled by a native cart engine (`assets/cart.js`) built on Shopify's Cart AJAX API and Section Rendering API. It exposes a `window.Cart` API and broadcasts `cart:change` / `cart:error` events that the cart components react to — no third-party cart library required.
