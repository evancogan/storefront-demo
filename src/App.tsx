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
  const [cartIds, setCartIds] = useState<ReadonlySet<string>>(new Set());
  const cartProducts = products.filter(product => cartIds.has(product.id));

  function addToCart(product: Product) {
    setCartIds(current => new Set([...current, product.id]));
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
        <Cart products={cartProducts} />
      ) : (
        <ProductGrid products={products} onAddToCart={addToCart} />
      )}
    </main>
  );
}

export default App;
