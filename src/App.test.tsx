import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import {afterEach, expect, test, vi} from 'vitest';
import App from './App';
import {products} from './products';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  window.sessionStorage.clear();
  window.history.replaceState(null, '', window.location.pathname);
});

async function openCart() {
  fireEvent.click(screen.getByRole('link', {name: /^Cart(?: \(\d+\))?$/}));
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

test('shows the total cart units on the storefront and restores the count', async () => {
  const firstVisit = render(<App />);
  expect(screen.getByRole('link', {name: 'Cart'})).toHaveAttribute(
    'href',
    '#/cart'
  );
  fireEvent.change(
    screen.getByRole('spinbutton', {name: 'Quantity: Ceramic Mug'}),
    {
      target: {value: '2'},
    }
  );
  for (const name of ['Ceramic Mug', 'Canvas Tote Bag']) {
    fireEvent.click(screen.getByRole('button', {name: `Add to cart: ${name}`}));
  }
  expect(screen.getByRole('link', {name: 'Cart (3)'})).toHaveTextContent(
    'Cart (3)'
  );

  async function returnToStore() {
    fireEvent.click(screen.getByRole('link', {name: 'Back to storefront'}));
    await screen.findByRole('heading', {name: 'Storefront'});
  }

  const cart = await openCart();
  fireEvent.change(
    cart.getByRole('spinbutton', {name: 'Quantity: Ceramic Mug'}),
    {
      target: {value: '4'},
    }
  );
  await returnToStore();
  expect(screen.getByRole('link', {name: 'Cart (5)'})).toBeInTheDocument();

  await openCart();
  fireEvent.click(
    screen.getByRole('button', {name: 'Remove Ceramic Mug from cart'})
  );
  await returnToStore();
  expect(screen.getByRole('link', {name: 'Cart (1)'})).toBeInTheDocument();

  firstVisit.unmount();
  render(<App />);
  expect(screen.getByRole('link', {name: 'Cart (1)'})).toBeInTheDocument();

  await openCart();
  fireEvent.click(
    screen.getByRole('button', {name: 'Remove Canvas Tote Bag from cart'})
  );
  await returnToStore();
  expect(screen.getByRole('link', {name: 'Cart'})).toBeInTheDocument();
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
  expect(within(firstRow).getByRole('spinbutton')).toHaveValue(101);
  expect(within(secondRow).getByText(second.name)).toBeInTheDocument();
  expect(within(secondRow).getByRole('spinbutton')).toHaveValue(1);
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
  expect(within(rows[0]).getByRole('spinbutton')).toHaveValue(101);
  expect(within(rows[1]).getByRole('spinbutton')).toHaveValue(2);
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
  expect(cart.getByRole('spinbutton')).toHaveValue(1);
});

test('keeps the cart total in a polite status until the last item is removed', async () => {
  render(<App />);
  const mug = 'Ceramic Mug';
  const tote = 'Canvas Tote Bag';
  for (const name of [mug, tote]) {
    fireEvent.click(screen.getByRole('button', {name: `Add to cart: ${name}`}));
  }
  const cart = await openCart();
  const status = cart.getByText('Total: $36.99').parentElement;
  expect(status).toHaveAttribute('role', 'status');
  expect(status).toHaveAttribute('aria-atomic', 'true');

  const input = cart.getByRole('spinbutton', {name: `Quantity: ${mug}`});
  input.focus();
  fireEvent.change(input, {target: {value: '2'}});
  expect(status).toHaveTextContent('Total: $49.98');
  expect(input).toHaveFocus();
  fireEvent.change(input, {target: {value: '0'}});
  expect(status).toHaveTextContent('Total: $49.98');

  const remove = (name: string) =>
    fireEvent.click(
      cart.getByRole('button', {name: `Remove ${name} from cart`})
    );
  remove(tote);
  expect(status).toHaveTextContent('Total: $25.98');
  remove(mug);
  expect(status).not.toBeInTheDocument();
  expect(cart.getByText('Your cart is empty.')).toBeInTheDocument();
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

test('explains rejected cart edits on blur and clears the feedback after a valid edit', async () => {
  const mug = 'Ceramic Mug';
  const tote = 'Canvas Tote Bag';
  render(<App />);
  for (const name of [mug, tote]) {
    fireEvent.click(screen.getByRole('button', {name: `Add to cart: ${name}`}));
  }
  const cart = await openCart();
  const input = cart.getByRole('spinbutton', {name: `Quantity: ${mug}`});
  const other = cart.getByRole('spinbutton', {name: `Quantity: ${tote}`});
  const message =
    'Quantity must be a positive whole number. It was not changed.';
  for (const value of ['', '0', '-1', '1.5']) {
    fireEvent.change(input, {target: {value}});
    fireEvent.blur(input);
    expect(input).toHaveValue(1);
    expect(input).toHaveAccessibleDescription(message);
    expect(other).not.toHaveAccessibleDescription();
    expect(cart.getByText(message)).toHaveAttribute('role', 'status');
    expect(cart.getByText('Total: $36.99')).toBeInTheDocument();
  }
  fireEvent.change(input, {target: {value: '2'}});
  expect(input).not.toHaveAccessibleDescription();
  expect(cart.queryByText(message)).not.toBeInTheDocument();
  expect(cart.getByText('Total: $49.98')).toBeInTheDocument();
});

test('edits quantities and removes whole stacks across cart visits', async () => {
  render(<App />);
  const mug = 'Ceramic Mug';
  const tote = 'Canvas Tote Bag';
  for (const name of [mug, tote]) {
    fireEvent.click(screen.getByRole('button', {name: `Add to cart: ${name}`}));
  }
  const cart = await openCart();
  const input = cart.getByRole('spinbutton', {name: `Quantity: ${mug}`});
  fireEvent.change(input, {target: {value: '3'}});
  expect(cart.getByText('Total: $62.97')).toBeInTheDocument();
  for (const value of ['', '0', '-1', '1.5']) {
    fireEvent.change(input, {target: {value}});
    expect(cart.getByText('Total: $62.97')).toBeInTheDocument();
    fireEvent.blur(input);
    expect(input).toHaveValue(3);
  }

  function remove(name: string) {
    fireEvent.click(
      screen.getByRole('button', {name: `Remove ${name} from cart`})
    );
  }
  remove(mug);
  expect(cart.queryByText(mug)).not.toBeInTheDocument();
  expect(cart.getByText('Total: $24.00')).toBeInTheDocument();
  fireEvent.change(cart.getByRole('spinbutton'), {target: {value: '102'}});
  fireEvent.click(screen.getByRole('link', {name: 'Back to storefront'}));
  await screen.findByRole('heading', {name: 'Storefront'});
  const reopened = await openCart();
  expect(reopened.getByRole('spinbutton')).toHaveValue(102);
  remove(tote);
  expect(reopened.getByText('Your cart is empty.')).toBeInTheDocument();
  expect(reopened.queryByText(/total/i)).not.toBeInTheDocument();
});

test('restores cart quantities, totals and removals after remounting', async () => {
  const mug = 'Ceramic Mug';
  const tote = 'Canvas Tote Bag';
  const {unmount} = render(<App />);
  for (const name of [mug, mug, tote]) {
    fireEvent.click(screen.getByRole('button', {name: `Add to cart: ${name}`}));
  }
  await openCart();
  unmount();

  const cart = () => within(screen.getByRole('region', {name: 'Cart items'}));
  const qty = (name: string) =>
    cart().getByRole('spinbutton', {name: `Quantity: ${name}`});
  const remove = (name: string) =>
    fireEvent.click(
      cart().getByRole('button', {name: `Remove ${name} from cart`})
    );
  const first = render(<App />);
  expect(qty(mug)).toHaveValue(2);
  expect(qty(tote)).toHaveValue(1);
  expect(cart().getByText('Total: $49.98')).toBeInTheDocument();

  fireEvent.change(qty(mug), {target: {value: '3'}});
  remove(tote);
  first.unmount();

  const second = render(<App />);
  expect(cart().queryByText(tote)).not.toBeInTheDocument();
  expect(qty(mug)).toHaveValue(3);
  expect(cart().getByText('Total: $38.97')).toBeInTheDocument();
  remove(mug);
  second.unmount();

  render(<App />);
  expect(cart().getByText('Your cart is empty.')).toBeInTheDocument();
});

test.each([
  '{invalid',
  '{"mug":0,"tote":-1,"notebook":1.5,"bottle":"2"}',
  null,
])('keeps the cart usable with invalid or blocked storage: %s', async saved => {
  if (saved !== null) window.sessionStorage.setItem('storefront-cart', saved);
  else
    vi.spyOn(window, 'sessionStorage', 'get').mockImplementation(() => {
      throw new DOMException('Storage blocked', 'SecurityError');
    });
  render(<App />);
  fireEvent.click(
    screen.getByRole('button', {name: 'Add to cart: Ceramic Mug'})
  );
  expect((await openCart()).getByText('Total: $12.99')).toBeInTheDocument();
});

test('focuses the destination heading when navigating between cart and storefront', async () => {
  render(<App />);
  const storefrontHeading = screen.getByRole('heading', {
    level: 1,
    name: 'Storefront',
  });
  expect(storefrontHeading).not.toHaveFocus();
  expect(storefrontHeading).toHaveAttribute('tabindex', '-1');

  fireEvent.click(
    screen.getByRole('button', {name: 'Add to cart: Ceramic Mug'})
  );
  const cartLink = screen.getByRole('link', {name: 'Cart (1)'});
  cartLink.focus();
  const cart = await openCart();
  const cartHeading = screen.getByRole('heading', {level: 1, name: 'Cart'});
  expect(cartHeading).toHaveFocus();

  const quantity = cart.getByRole('spinbutton');
  quantity.focus();
  fireEvent.change(quantity, {target: {value: '2'}});
  expect(quantity).toHaveFocus();

  const backLink = screen.getByRole('link', {name: 'Back to storefront'});
  backLink.focus();
  fireEvent.click(backLink);
  expect(
    await screen.findByRole('heading', {level: 1, name: 'Storefront'})
  ).toHaveFocus();

  backLink.focus();
  window.history.back();
  expect(
    await screen.findByRole('heading', {level: 1, name: 'Cart'})
  ).toHaveFocus();
  window.history.forward();
  expect(
    await screen.findByRole('heading', {level: 1, name: 'Storefront'})
  ).toHaveFocus();
});
