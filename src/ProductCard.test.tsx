import {cleanup, fireEvent, render, screen} from '@testing-library/react';
import {afterEach, expect, test, vi} from 'vitest';
import ProductCard from './ProductCard';
import {products} from './products';

afterEach(cleanup);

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

test('adds the selected quantity and confirms every click in the status region', () => {
  const product = products[0];
  const add = vi.fn();
  const {getByRole} = render(
    <ProductCard product={product} onAddToCart={add} />
  );
  const input = getByRole('spinbutton', {name: `Quantity: ${product.name}`});
  const button = getByRole('button', {name: `Add to cart: ${product.name}`});
  const status = getByRole('status');
  expect(input).toHaveValue(1);
  expect(input).toHaveAttribute('min', '1');
  expect(input).toHaveAttribute('max', '100');
  expect(input).toHaveAttribute('step', '1');
  expect(status).toBeEmptyDOMElement();

  fireEvent.click(button);
  expect(add).toHaveBeenCalledWith(product, 1);
  expect(status).toHaveTextContent(`Added 1 × ${product.name} to your cart.`);
  fireEvent.change(input, {target: {value: '3'}});
  expect(status).toBeEmptyDOMElement();
  fireEvent.click(button);
  expect(add).toHaveBeenLastCalledWith(product, 3);
  expect(status).toHaveTextContent(`Added 3 × ${product.name} to your cart.`);
  const message = status.firstChild;
  fireEvent.click(button);
  expect(add).toHaveBeenCalledTimes(3);
  expect(status.firstChild).not.toBe(message);
  expect(status).toHaveTextContent(`Added 3 × ${product.name} to your cart.`);
});

test.each(['', '0', '-1', '1.5', '101'])(
  'rejects quantity "%s" and clears earlier feedback',
  value => {
    const product = products[0];
    const add = vi.fn();
    const {getByRole} = render(
      <ProductCard product={product} onAddToCart={add} />
    );
    const button = getByRole('button', {name: `Add to cart: ${product.name}`});
    fireEvent.click(button);
    fireEvent.change(getByRole('spinbutton'), {target: {value}});
    fireEvent.click(button);
    expect(add).toHaveBeenCalledTimes(1);
    expect(getByRole('status')).toBeEmptyDOMElement();
  }
);

test('rejects near-integers even when the browser allows submission', () => {
  const add = vi.fn();
  const {getByRole} = render(
    <ProductCard product={products[0]} onAddToCart={add} />
  );
  const input = getByRole('spinbutton');
  fireEvent.change(input, {target: {value: '2.000000001'}});
  fireEvent.submit(input.closest('form')!);
  expect(add).not.toHaveBeenCalled();
  expect(getByRole('status')).toBeEmptyDOMElement();
});
