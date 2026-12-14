import type {Product} from './products';

type CartProps = {
  products: Product[];
  quantities: ReadonlyMap<string, number>;
};

function Cart({products, quantities}: CartProps) {
  return (
    <section aria-label="Cart items">
      {quantities.size === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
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
      )}
    </section>
  );
}

export default Cart;
