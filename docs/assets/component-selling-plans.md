# Selling plans (`assets/component-selling-plans.js`)

`<selling-plans-widget>` — the purchase options of a product sold by subscription.

Each variant has its own group of radio buttons (one-time purchase and its selling plans); only the group of the selected variant is shown. The chosen plan's id is written to a hidden `selling_plan` field in every add to cart form, and the price in the buy box follows the chosen option.

Markup is the `subscription` block in sections/product.liquid.

@extends HTMLElement 

## Custom elements

- `<selling-plans-widget>`

## Loaded by

- `blocks/_product-subscriptions.liquid`
- `snippets/component-product-price.liquid`
