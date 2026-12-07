import type {Product} from './products';

type CartProps = {
  products: Product[];
};

function Cart({products}: CartProps) {
  return (
    <section aria-label="Cart items">
      {products.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <ul className="cart-list" role="list">
          {products.map(product => (
            <li key={product.id}>{product.name}</li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default Cart;
