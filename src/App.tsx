import {useEffect, useRef, useState, useSyncExternalStore} from 'react';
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

const cartStorageKey = 'storefront-cart';

function readCart(): ReadonlyMap<string, number> {
  const quantities = new Map<string, number>();
  try {
    const saved = JSON.parse(
      window.sessionStorage.getItem(cartStorageKey) ?? '{}'
    ) as Record<string, unknown> | null;
    for (const {id} of products) {
      const quantity = saved?.[id];
      if (
        typeof quantity === 'number' &&
        Number.isInteger(quantity) &&
        quantity > 0
      ) {
        quantities.set(id, quantity);
      }
    }
  } catch {
    // Unavailable storage or malformed data leaves the in-memory cart usable.
  }
  return quantities;
}

function App() {
  const showCart = useSyncExternalStore(subscribeToHashChange, isCartPage);
  const [quantities, setQuantities] = useState(readCart);
  const heading = useRef<HTMLHeadingElement>(null);
  const previousView = useRef(showCart);

  useEffect(() => {
    if (previousView.current !== showCart) {
      previousView.current = showCart;
      heading.current?.focus();
    }
  }, [showCart]);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(
        cartStorageKey,
        JSON.stringify(Object.fromEntries(quantities))
      );
    } catch {
      // Keep using the in-memory cart if writing fails.
    }
  }, [quantities]);

  function addToCart(product: Product, quantity: number) {
    setQuantities(current => {
      const total = (current.get(product.id) ?? 0) + quantity;
      return new Map(current).set(product.id, total);
    });
  }

  function updateItem(id: string, quantity: number | null) {
    setQuantities(current => {
      const next = new Map(current);
      if (quantity === null) next.delete(id);
      else next.set(id, quantity);
      return next;
    });
  }

  let totalUnits = 0n;
  for (const quantity of quantities.values()) {
    totalUnits += BigInt(quantity);
  }
  const cartLinkText = totalUnits === 0n ? 'Cart' : `Cart (${totalUnits})`;

  return (
    <main className="storefront">
      <header className="page-header">
        <h1 ref={heading} tabIndex={-1}>
          {showCart ? 'Cart' : 'Storefront'}
        </h1>
        <a
          className="page-link button button--secondary"
          href={showCart ? '#/' : '#/cart'}
        >
          {showCart ? 'Back to storefront' : cartLinkText}
        </a>
      </header>
      {showCart ? (
        <Cart
          products={products}
          quantities={quantities}
          onUpdate={updateItem}
        />
      ) : (
        <ProductGrid products={products} onAddToCart={addToCart} />
      )}
    </main>
  );
}

export default App;
