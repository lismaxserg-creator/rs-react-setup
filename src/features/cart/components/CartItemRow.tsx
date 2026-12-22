import { memo, Profiler, type ComponentProps } from 'react';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { formatPrice } from '../../../utils/formatPrice';
import type { Product } from '../../products/products.types';
import { selectCartQuantityByProductId } from '../cartSelectors';
import { removeFromCart, updateQuantity } from '../cartSlice';

type ProfilerCallback = NonNullable<ComponentProps<typeof Profiler>['onRender']>;

interface CartItemRowProps {
  productId: number;
  onRender?: ProfilerCallback;
}

function useCartItem(productId: number) {
  const dispatch = useAppDispatch();
  const product = useAppSelector((state) =>
    state.products.items.find((item) => item.id === productId),
  );
  const productsStatus = useAppSelector((state) => state.products.status);
  const quantity = useAppSelector((state) => selectCartQuantityByProductId(state, productId));
  const productName = product?.title ?? `Product #${productId}`;
  const missingProductMessage = product
    ? null
    : productsStatus === 'succeeded'
      ? 'This product is no longer available.'
      : 'Product details are currently unavailable.';
  const handleDecrease = () => {
    if (quantity > 1) {
      dispatch(
        updateQuantity({
          productId,
          quantity: quantity - 1,
        }),
      );
    }
  };
  const handleIncrease = () => {
    dispatch(
      updateQuantity({
        productId,
        quantity: quantity + 1,
      }),
    );
  };
  const handleRemove = () => {
    dispatch(removeFromCart(productId));
  };

  return {
    product,
    productName,
    quantity,
    missingProductMessage,
    handleDecrease,
    handleIncrease,
    handleRemove,
  };
}

function ProductVisual({ product }: { product: Product | undefined }) {
  if (!product) {
    return (
      <div className="cart-item__image-placeholder" aria-hidden="true">
        Image unavailable
      </div>
    );
  }

  return (
    <img className="cart-item__image" src={product.image} alt={product.title} loading="lazy" />
  );
}

interface ProductDetailsProps {
  productId: number;
  product: Product | undefined;
  productName: string;
  quantity: number;
  missingProductMessage: string | null;
}

function ProductDetails({
  productId,
  product,
  productName,
  quantity,
  missingProductMessage,
}: ProductDetailsProps) {
  return (
    <div className="cart-item__details">
      <h2 id={`cart-product-${productId}`} className="cart-item__title">
        {productName}
      </h2>

      {missingProductMessage && <p className="cart-item__notice">{missingProductMessage}</p>}

      <p className="cart-item__price">
        Unit price: {product ? formatPrice(product.price) : 'Unavailable'}
      </p>

      <p className="cart-item__line-total">
        Item total: {product ? formatPrice(product.price * quantity) : 'Unavailable'}
      </p>
    </div>
  );
}

interface QuantityControlsProps {
  productName: string;
  quantity: number;
  onDecrease: () => void;
  onIncrease: () => void;
}

function QuantityControls({
  productName,
  quantity,
  onDecrease,
  onIncrease,
}: QuantityControlsProps) {
  return (
    <div className="cart-item__quantity" aria-label={`Quantity controls for ${productName}`}>
      <button
        type="button"
        aria-label={`Decrease quantity of ${productName}`}
        onClick={onDecrease}
        disabled={quantity <= 1}
      >
        −
      </button>

      <output aria-label={`Quantity for ${productName}`}>{quantity}</output>

      <button type="button" aria-label={`Increase quantity of ${productName}`} onClick={onIncrease}>
        +
      </button>
    </div>
  );
}

function CartItemRowComponent({ productId, onRender }: CartItemRowProps) {
  const {
    product,
    productName,
    quantity,
    missingProductMessage,
    handleDecrease,
    handleIncrease,
    handleRemove,
  } = useCartItem(productId);

  const content = (
    <article className="cart-item" aria-labelledby={`cart-product-${productId}`}>
      <ProductVisual product={product} />

      <ProductDetails
        productId={productId}
        product={product}
        productName={productName}
        quantity={quantity}
        missingProductMessage={missingProductMessage}
      />

      <QuantityControls
        productName={productName}
        quantity={quantity}
        onDecrease={handleDecrease}
        onIncrease={handleIncrease}
      />

      <button
        className="cart-item__remove"
        type="button"
        aria-label={`Remove ${productName} from cart`}
        onClick={handleRemove}
      >
        Remove
      </button>
    </article>
  );

  return onRender ? (
    <Profiler id={`cart-row-${productId}`} onRender={onRender}>
      {content}
    </Profiler>
  ) : (
    content
  );
}

export const CartItemRow = memo(CartItemRowComponent);
