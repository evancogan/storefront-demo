import {useState, useSyncExternalStore} from 'react';
import Cart from './Cart';
import ProductGrid from './ProductGrid';
import {products, type Product} from './products';

function subscribeToHashChange(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

function isCartPage() {
  return window.location.hash === '#/cart';
}

function App() {
  const showCart = useSyncExternalStore(subscribeToHashChange, isCartPage);
  const [quantities, setQuantities] = useState<ReadonlyMap<string, number>>(
    new Map()
  );

  function addToCart(product: Product, quantity: number) {
    setQuantities(current => {
      const total = (current.get(product.id) ?? 0) + quantity;
      return new Map(current).set(product.id, total);
    });
  }

  return (
    <main className="storefront">
      <header className="page-header">
        <h1>{showCart ? 'Cart' : 'Storefront'}</h1>
        <a
          className="page-link button button--secondary"
          href={showCart ? '#/' : '#/cart'}
        >
          {showCart ? 'Back to storefront' : 'Cart'}
        </a>
      </header>
      {showCart ? (
        <Cart products={products} quantities={quantities} />
      ) : (
        <ProductGrid products={products} onAddToCart={addToCart} />
      )}
    </main>
  );
}

export default App;
