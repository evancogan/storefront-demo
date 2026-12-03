import {useState} from 'react';
import Cart from './Cart';
import ProductGrid from './ProductGrid';
import {products, type Product} from './products';

function App() {
  const [cartIds, setCartIds] = useState<ReadonlySet<string>>(new Set());
  const cartProducts = products.filter(product => cartIds.has(product.id));

  function addToCart(product: Product) {
    setCartIds(current => new Set([...current, product.id]));
  }

  return (
    <main className="storefront">
      <h1>Storefront</h1>
      <ProductGrid products={products} onAddToCart={addToCart} />
      <Cart products={cartProducts} />
    </main>
  );
}

export default App;
