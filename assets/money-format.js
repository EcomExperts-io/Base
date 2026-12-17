/**
 * A price in the shop's own money format.
 *
 * Liquid hands the format over as it is set in the store
 * ("${{amount}}", "{{amount_with_comma_separator}} €"); the placeholder's
 * name says how many decimals and which separators to use.
 *
 * @param {number} cents - The price in the currency's smallest unit.
 * @param {string} format - `shop.money_format` or `shop.money_with_currency_format`.
 * @returns {string} The formatted price, or an empty string when there is no format or no price.
 */
export function formatMoney(cents, format) {
  const placeholder = (format || '').match(/\{\{\s*(\w+)\s*\}\}/);
  if (!placeholder || typeof cents !== 'number' || Number.isNaN(cents)) return '';

  const styles = {
    amount: [2, ',', '.'],
    amount_no_decimals: [0, ',', '.'],
    amount_with_comma_separator: [2, '.', ','],
    amount_no_decimals_with_comma_separator: [0, '.', ','],
    amount_with_apostrophe_separator: [2, "'", '.'],
    amount_no_decimals_with_space_separator: [0, ' ', ','],
    amount_with_space_separator: [2, ' ', ','],
    amount_with_period_and_space_separator: [2, ' ', '.'],
  };
  const [decimals, thousands, point] = styles[placeholder[1]] || styles.amount;
  const [whole, fraction] = (cents / 100).toFixed(decimals).split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, thousands);

  return format.replace(placeholder[0], fraction ? `${grouped}${point}${fraction}` : grouped);
}
