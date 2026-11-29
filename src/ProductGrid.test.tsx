import {cleanup, render, screen} from '@testing-library/react';
import {afterEach, expect, test} from 'vitest';
import ProductGrid from './ProductGrid';
import {products} from './products';

afterEach(cleanup);

test('renders one list item per product', () => {
  render(<ProductGrid products={products} />);
  expect(screen.getAllByRole('listitem')).toHaveLength(4);
});

test('shows every product name', () => {
  render(<ProductGrid products={products} />);
  for (const product of products) {
    expect(screen.getByText(product.name)).toBeInTheDocument();
  }
});
