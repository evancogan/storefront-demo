import ProductCard from './ProductCard';
import type {Product} from './products';

type ProductGridProps = {
  products: Product[];
};

function ProductGrid({products}: ProductGridProps) {
  return (
    <ul>
      {products.map(product => (
        <li key={product.id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}

export default ProductGrid;
