# Base Theme

A developer-first Shopify theme that prioritizes clean code, maintainability, and straightforward customization. Built with the modern developer workflow in mind, this theme serves as an ideal starting point for your Shopify projects.

## Introduction

StarterTheme is crafted for developers who appreciate clean, well-structured code and minimal complexity. This theme strips away the bloat commonly found in marketplace themes to provide a solid foundation that you can build upon. All of its JavaScript is custom elements, providing a modern, encapsulated, and maintainable approach to component development.

🔗 **Demo Store**: [View the theme in action](https://blackmamba4.myshopify.com/)
🔗 **Password**: peeghi
🔗 **Docs**: [View the theme docs](https://ecomexperts-io.github.io/Base/)

### Developer Benefits

- **Clean Architecture**: Organized, logical file structure with clear separation of concerns
- **Minimal Dependencies**: Only essential libraries and tools included
- **Modern Development**: Built using Shopify CLI 3.0 and Online Store 2.0 features
- **Simplified Customization**: Well-documented sections and blocks for easy modifications
- **Performance First**: Lightweight base with no unnecessary JavaScript or CSS
- **Developer Experience**: Quick setup, clear naming conventions, and intuitive component structure
- **Zero Build Tools**: No complex build process or tooling required - just pure JavaScript and CSS

The theme follows KISS (Keep It Simple, Stupid) principles, making it an excellent choice for both rapid development and teaching/learning Shopify theme development.

### No third-party library

Since 3.0.0 the theme ships no library and no framework: no Alpine.js and no Swiper. Every interactive part is a custom element on top of native HTML (`<details>`, `<dialog>`, `popover`), and a row that moves sideways is CSS scroll snap with the shared `<scroll-row>` element.

Cart functionality is handled by a small native cart engine (`assets/cart.js`) built on Shopify's Cart AJAX API and Section Rendering API — no third-party cart library required. It exposes a `window.Cart` API, serializes all cart mutations, and broadcasts `cart:change` / `cart:error` events that the cart components react to.





