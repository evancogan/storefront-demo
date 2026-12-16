const formatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

export function formatPrice(cents: number | bigint): string {
  if (typeof cents === 'number') return formatter.format(cents / 100);

  const dollars = cents / 100n;
  const remainder = cents % 100n;
  const fraction = (remainder < 0n ? -remainder : remainder)
    .toString()
    .padStart(2, '0');

  // Keep the sign on negative amounts below one dollar as well.
  const whole = dollars === 0n && cents < 0n ? -0 : dollars;
  return formatter
    .formatToParts(whole)
    .map(part => (part.type === 'fraction' ? fraction : part.value))
    .join('');
}
