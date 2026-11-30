import ProductGrid from './ProductGrid';
import {products} from './products';

function App() {
  return (
    <main>
      <h1>Storefront</h1>
      <ProductGrid products={products} />
    </main>
  );
}

export default App;
