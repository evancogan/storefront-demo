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

test('accumulates quantities independently and keeps one row per product across visits', async () => {
  render(<App />);
  const [first, second] = products;
  const addFirst = screen.getByRole('button', {
    name: `Add to cart: ${first.name}`,
  });
  fireEvent.click(addFirst);
  fireEvent.change(
    screen.getByRole('spinbutton', {name: `Quantity: ${first.name}`}),
    {target: {value: '100'}}
  );
  fireEvent.click(addFirst);
  fireEvent.click(
    screen.getByRole('button', {name: `Add to cart: ${second.name}`})
  );

  const cart = await openCart();
  expect(cart.getByRole('list')).toBeInTheDocument();
  expect(cart.getAllByRole('listitem')).toHaveLength(2);
  const [firstRow, secondRow] = cart.getAllByRole('listitem');
  expect(within(firstRow).getByText(first.name)).toBeInTheDocument();
  expect(within(firstRow).getByText('Quantity: 101')).toBeInTheDocument();
  expect(within(secondRow).getByText(second.name)).toBeInTheDocument();
  expect(within(secondRow).getByText('Quantity: 1')).toBeInTheDocument();
  expect(cart.queryByText('Your cart is empty.')).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole('link', {name: 'Back to storefront'}));
  await screen.findByRole('heading', {level: 1, name: 'Storefront'});
  expect(
    screen.getByRole('button', {name: `Add to cart: ${first.name}`})
  ).toBeInTheDocument();

  fireEvent.click(
    screen.getByRole('button', {name: `Add to cart: ${second.name}`})
  );
  const reopenedCart = await openCart();
  const rows = reopenedCart.getAllByRole('listitem');
  expect(rows).toHaveLength(2);
  expect(within(rows[0]).getByText('Quantity: 101')).toBeInTheDocument();
  expect(within(rows[1]).getByText('Quantity: 2')).toBeInTheDocument();
});

test('only shows products added to the cart', async () => {
  render(<App />);
  const [first, second] = products;
  fireEvent.click(
    screen.getByRole('button', {name: `Add to cart: ${second.name}`})
  );
  const cart = await openCart();
  expect(cart.getAllByRole('listitem')).toHaveLength(1);
  expect(cart.queryByText(first.name)).not.toBeInTheDocument();
  expect(cart.getByText(second.name)).toBeInTheDocument();
  expect(cart.getByText('Quantity: 1')).toBeInTheDocument();
});

test('hides the total for an empty cart', async () => {
  render(<App />);
  const cart = await openCart();
  expect(cart.queryByText(/total/i)).not.toBeInTheDocument();
});

test('totals mixed products and updates the total after another addition', async () => {
  render(<App />);
  const addMug = () =>
    fireEvent.click(
      screen.getByRole('button', {name: 'Add to cart: Ceramic Mug'})
    );

  addMug();
  addMug();
  fireEvent.click(
    screen.getByRole('button', {name: 'Add to cart: Canvas Tote Bag'})
  );
  const cart = await openCart();
  expect(cart.getByText('Total: $49.98')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('link', {name: 'Back to storefront'}));
  await screen.findByRole('heading', {level: 1, name: 'Storefront'});
  addMug();
  const reopenedCart = await openCart();
  expect(reopenedCart.getByText('Total: $62.97')).toBeInTheDocument();
});
