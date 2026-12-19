# Money format (`assets/money-format.js`)

A price in the shop's own money format.

Liquid hands the format over as it is set in the store ("$<code v-pre>{{amount}}</code>", "<code v-pre>{{amount_with_comma_separator}}</code> €"); the placeholder's name says how many decimals and which separators to use.

@param {number} cents - The price in the currency's smallest unit. @param {string} format - `shop.money_format` or `shop.money_with_currency_format`. @returns {string} The formatted price, or an empty string when there is no format or no price.
