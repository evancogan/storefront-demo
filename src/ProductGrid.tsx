import ProductCard from './ProductCard';
import type {Product} from './products';

type ProductGridProps = {
  products: Product[];
  onAddToCart?: (product: Product, quantity: number) => void;
};

function ProductGrid({products, onAddToCart}: ProductGridProps) {
  return (
    <ul className="product-list" role="list">
      {products.map(product => (
        <li key={product.id} className="product-list-item">
          <ProductCard product={product} onAddToCart={onAddToCart} />
        </li>
      ))}
    </ul>
  );
}

export default ProductGrid;
