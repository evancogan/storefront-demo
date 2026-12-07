import {trackPointer} from './buttonEffects';
import {formatPrice} from './formatPrice';
import type {Product} from './products';

type ProductCardProps = {
  product: Product;
  onAddToCart?: (product: Product) => void;
};

function ProductCard({product, onAddToCart}: ProductCardProps) {
  return (
    <article className="product-card">
      <h2>{product.name}</h2>
      <p>{product.description}</p>
      <p className="product-price">{formatPrice(product.priceCents)}</p>
      {onAddToCart && (
        <button
          className="button button--primary button--glossy"
          type="button"
          aria-label={`Add to cart: ${product.name}`}
          onClick={() => onAddToCart(product)}
          onPointerMove={trackPointer}
        >
          Add to cart
        </button>
      )}
    </article>
  );
}

export default ProductCard;
