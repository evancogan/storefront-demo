import {useId, useState} from 'react';
import {formatPrice} from './formatPrice';
import type {Product} from './products';

type CartProps = {
  products: Product[];
  quantities: ReadonlyMap<string, number>;
  onUpdate: (id: string, quantity: number | null) => void;
};

function isValidQuantity(value: number) {
  return Number.isSafeInteger(value) && value > 0;
}

function Cart({products, quantities, onUpdate}: CartProps) {
  const feedbackPrefix = useId();
  const [rejected, setRejected] = useState<ReadonlySet<string>>(new Set());

  function setQuantityFeedback(id: string, show: boolean) {
    setRejected(current => {
      const next = new Set(current);
      if (show) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  const totalCents = products.reduce(
    (sum, product) =>
      sum +
      BigInt(product.priceCents) * BigInt(quantities.get(product.id) ?? 0),
    0n
  );

  return (
    <section aria-label="Cart items">
      {quantities.size === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <>
          <ul className="cart-list" role="list">
            {products.map(product => {
              const quantity = quantities.get(product.id);
              const feedbackId = `${feedbackPrefix}-${product.id}`;
              const showFeedback = rejected.has(product.id);
              return quantity ? (
                <li key={product.id}>
                  <span>{product.name}</span>
                  <div className="product-actions">
                    <input
                      type="number"
                      min="1"
                      step="1"
                      defaultValue={quantity}
                      aria-label={`Quantity: ${product.name}`}
                      aria-describedby={showFeedback ? feedbackId : undefined}
                      onChange={({currentTarget}) => {
                        const value = currentTarget.valueAsNumber;
                        if (isValidQuantity(value)) {
                          setQuantityFeedback(product.id, false);
                          onUpdate(product.id, value);
                        }
                      }}
                      onBlur={({currentTarget}) => {
                        if (!isValidQuantity(currentTarget.valueAsNumber)) {
                          setQuantityFeedback(product.id, true);
                        }
                        currentTarget.value = String(quantity);
                      }}
                    />
                    <button
                      type="button"
                      className="button button--ghost"
                      aria-label={`Remove ${product.name} from cart`}
                      onClick={() => {
                        setQuantityFeedback(product.id, false);
                        onUpdate(product.id, null);
                      }}
                    >
                      ×
                    </button>
                  </div>
                  <p
                    className="cart-quantity-feedback"
                    id={feedbackId}
                    role="status"
                  >
                    {showFeedback
                      ? 'Quantity must be a positive whole number. It was not changed.'
                      : ''}
                  </p>
                </li>
              ) : null;
            })}
          </ul>
          <p role="status" aria-atomic="true">
            <strong>Total: {formatPrice(totalCents)}</strong>
          </p>
        </>
      )}
    </section>
  );
}

export default Cart;
