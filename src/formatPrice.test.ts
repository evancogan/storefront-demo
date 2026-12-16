import {expect, test} from 'vitest';
import {formatPrice} from './formatPrice';

test('formats zero cents as $0.00', () => {
  expect(formatPrice(0)).toBe('$0.00');
});

test('formats cents as dollars and cents', () => {
  expect(formatPrice(1299)).toBe('$12.99');
});

test('adds a thousands separator', () => {
  expect(formatPrice(100000)).toBe('$1,000.00');
});

test.each([
  [0n, '$0.00'],
  [7n, '$0.07'],
  [-7n, '-$0.07'],
  [-1299n, '-$12.99'],
  [11700351831908547309n, '$117,003,518,319,085,473.09'],
])('formats exact integer cents %s without rounding', (cents, expected) => {
  expect(formatPrice(cents)).toBe(expected);
});
