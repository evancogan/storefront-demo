import {fireEvent, render, screen} from '@testing-library/react';
import {expect, test, vi} from 'vitest';
import ProductCard from './ProductCard';
import {products} from './products';

test('shows the name, description and price of a product', () => {
  const mug = products.find(product => product.id === 'mug');
  if (!mug) {
    throw new Error('The mug product is missing from products.ts');
  }

  render(<ProductCard product={mug} />);

  expect(
    screen.getByRole('heading', {name: 'Ceramic Mug'})
  ).toBeInTheDocument();
  expect(screen.getByText('A 12 oz stoneware mug.')).toBeInTheDocument();
  expect(screen.getByText('$12.99')).toBeInTheDocument();
});

test('sets --x and --y on the button from the pointer position', () => {
  const mug = products.find(product => product.id === 'mug');
  if (!mug) {
    throw new Error('The mug product is missing from products.ts');
  }

  render(<ProductCard product={mug} onAddToCart={() => {}} />);
  const button = screen.getByRole('button', {name: 'Add to cart: Ceramic Mug'});
  vi.spyOn(button, 'getBoundingClientRect').mockReturnValue(
    new DOMRect(10, 20, 100, 44)
  );

  fireEvent.pointerMove(button, {clientX: 35, clientY: 50});

  expect(button.style.getPropertyValue('--x')).toBe('25px');
  expect(button.style.getPropertyValue('--y')).toBe('30px');
});
