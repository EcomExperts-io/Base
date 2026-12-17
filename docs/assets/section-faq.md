# Faq (`assets/section-faq.js`)

`<faq-topics>` — marks the topic being read in the FAQ section's list.

The list is plain links to the topics' headings and works with no script. This marks the link of the topic whose questions are in the reading part of the screen with aria-current, so the list says where the reader is. The groups are found inside this section only, by the headings the links point at.

@extends HTMLElement 

## Custom elements

- `<faq-topics>`

## Loaded by

- `sections/faq.liquid`
