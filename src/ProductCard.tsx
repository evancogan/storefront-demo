import {useState} from 'react';
import {trackPointer} from './buttonEffects';
import {formatPrice} from './formatPrice';
import type {Product} from './products';

type ProductCardProps = {
  product: Product;
  onAddToCart?: (product: Product, quantity: number) => void;
};

function ProductCard({product, onAddToCart}: ProductCardProps) {
  const [added, setAdded] = useState<{
    quantity: number;
    sequence: number;
  } | null>(null);

  return (
    <article className="product-card">
      <h2>{product.name}</h2>
      <p>{product.description}</p>
      <p className="product-price">{formatPrice(product.priceCents)}</p>
      {onAddToCart && (
        <>
          <form
            className="product-actions"
            onSubmit={event => {
              event.preventDefault();
              const input = event.currentTarget.elements.namedItem(
                'quantity'
              ) as HTMLInputElement;
              const quantity = input.valueAsNumber;
              // Browsers can tolerate small fractions when checking the step.
              if (!Number.isInteger(quantity)) return;
              onAddToCart(product, quantity);
              setAdded(previous => ({
                quantity,
                sequence: (previous?.sequence ?? 0) + 1,
              }));
            }}
          >
            <input
              name="quantity"
              type="number"
              min="1"
              max="100"
              step="1"
              required
              defaultValue={1}
              aria-label={`Quantity: ${product.name}`}
              onChange={() => setAdded(null)}
            />
            <button
              className="button button--primary button--glossy"
              type="submit"
              aria-label={`Add to cart: ${product.name}`}
              onPointerMove={trackPointer}
            >
              Add to cart
            </button>
          </form>
          <p role="status" className="cart-confirmation">
            {added && (
              <span key={added.sequence}>
                Added {added.quantity} × {product.name} to your cart.
              </span>
            )}
          </p>
        </>
      )}
    </article>
  );
}

export default ProductCard;
