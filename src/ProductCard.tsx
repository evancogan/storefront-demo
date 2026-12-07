import type {PointerEvent} from 'react';
import {formatPrice} from './formatPrice';
import type {Product} from './products';

type ProductCardProps = {
  product: Product;
  onAddToCart?: (product: Product) => void;
};

function trackPointer(event: PointerEvent<HTMLButtonElement>) {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty(
    '--x',
    `${event.clientX - rect.left}px`
  );
  event.currentTarget.style.setProperty('--y', `${event.clientY - rect.top}px`);
}

function ProductCard({product, onAddToCart}: ProductCardProps) {
  return (
    <article className="product-card">
      <h2>{product.name}</h2>
      <p>{product.description}</p>
      <p className="product-price">{formatPrice(product.priceCents)}</p>
      {onAddToCart && (
        <button
          className="button button--primary"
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
