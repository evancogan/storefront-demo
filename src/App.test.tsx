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

afterEach(() => {
  cleanup();
  window.history.replaceState(null, '', window.location.pathname);
});

async function openCart() {
  fireEvent.click(screen.getByRole('link', {name: 'Cart'}));
  await screen.findByRole('heading', {level: 1, name: 'Cart'});
  return within(screen.getByRole('region', {name: 'Cart items'}));
}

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

test('opens a separate page for an empty cart', async () => {
  render(<App />);
  expect(
    screen.queryByRole('region', {name: 'Cart items'})
  ).not.toBeInTheDocument();
  const cart = await openCart();
  expect(window.location.hash).toBe('#/cart');
  expect(screen.queryByText(products[0].name)).not.toBeInTheDocument();
  expect(cart.getByText('Your cart is empty.')).toBeInTheDocument();
});

test('adds different products and retains one of each when returning to the cart', async () => {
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

  const cart = await openCart();
  expect(cart.getByRole('list')).toBeInTheDocument();
  expect(cart.getAllByRole('listitem')).toHaveLength(2);
  expect(cart.getByText(first.name)).toBeInTheDocument();
  expect(cart.getByText(second.name)).toBeInTheDocument();
  expect(cart.queryByText('Your cart is empty.')).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole('link', {name: 'Back to storefront'}));
  await screen.findByRole('heading', {level: 1, name: 'Storefront'});
  expect(
    screen.getByRole('button', {name: `Add to cart: ${first.name}`})
  ).toBeInTheDocument();

  const reopenedCart = await openCart();
  expect(
    reopenedCart.getAllByRole('listitem').map(item => item.textContent)
  ).toEqual([first.name, second.name]);
});
