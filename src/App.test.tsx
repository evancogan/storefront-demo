import {cleanup, render, screen} from '@testing-library/react';
import {afterEach, expect, test} from 'vitest';
import App from './App';
import {products} from './products';

afterEach(cleanup);

test('renders the Storefront heading', () => {
  render(<App />);
  expect(
    screen.getByRole('heading', {level: 1, name: 'Storefront'})
  ).toBeInTheDocument();
});

test('shows every product name', () => {
  render(<App />);
  for (const product of products) {
    expect(screen.getByText(product.name)).toBeInTheDocument();
  }
});
