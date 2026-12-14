import {formatPrice} from './formatPrice';
import type {Product} from './products';

type CartProps = {
  products: Product[];
  quantities: ReadonlyMap<string, number>;
};

function Cart({products, quantities}: CartProps) {
  const totalCents = products.reduce(
    (sum, product) =>
      sum + product.priceCents * (quantities.get(product.id) ?? 0),
    0
  );

  return (
    <section aria-label="Cart items">
      {quantities.size === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <>
          <ul className="cart-list" role="list">
            {products.map(product => {
              const quantity = quantities.get(product.id);
              return quantity ? (
                <li key={product.id}>
                  <span>{product.name}</span>
                  <span>Quantity: {quantity}</span>
                </li>
              ) : null;
            })}
          </ul>
          <p>
            <strong>Total: {formatPrice(totalCents)}</strong>
          </p>
        </>
      )}
    </section>
  );
}

export default Cart;
