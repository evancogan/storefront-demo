import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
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

test('shows an empty cart initially', () => {
  render(<App />);
  const cart = within(screen.getByRole('region', {name: 'Cart'}));
  expect(cart.getByText('Your cart is empty.')).toBeInTheDocument();
});

test('adds different products to the cart and lists each product once', () => {
  render(<App />);
  const [first, second] = products;
  const addFirst = screen.getByRole('button', {
    name: `Add to cart: ${first.name}`,
  });
  fireEvent.click(addFirst);
  fireEvent.click(addFirst);
  fireEvent.click(
    screen.getByRole('button', {name: `Add to cart: ${second.name}`})
  );

  const cart = within(screen.getByRole('region', {name: 'Cart'}));
  expect(cart.getByRole('list')).toBeInTheDocument();
  expect(cart.getAllByRole('listitem')).toHaveLength(2);
  expect(cart.getByText(first.name)).toBeInTheDocument();
  expect(cart.getByText(second.name)).toBeInTheDocument();
  expect(cart.queryByText('Your cart is empty.')).not.toBeInTheDocument();
});
