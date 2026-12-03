import {formatPrice} from './formatPrice';
import type {Product} from './products';

type ProductCardProps = {
  product: Product;
  onAddToCart?: (product: Product) => void;
};

function ProductCard({product, onAddToCart}: ProductCardProps) {
  return (
    <article>
      <h2>{product.name}</h2>
      <p>{product.description}</p>
      <p>{formatPrice(product.priceCents)}</p>
      {onAddToCart && (
        <button
          type="button"
          aria-label={`Add to cart: ${product.name}`}
          onClick={() => onAddToCart(product)}
        >
          Add to cart
        </button>
      )}
    </article>
  );
}

export default ProductCard;
