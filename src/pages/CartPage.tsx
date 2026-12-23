import { Link } from 'react-router';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { CartItemRow } from '../features/cart/components/CartItemRow';
import {
  selectCartProductIds,
  selectCartTotalPrice,
  selectCartTotalQuantity,
} from '../features/cart/cartSelectors';
import { fetchProducts } from '../features/products/productsSlice';
import { formatPrice } from '../utils/formatPrice';
import './CartPage.css';

function EmptyCart() {
  return (
    <div className="cart-empty">
      <p>Your cart is empty.</p>
      <Link to="/products">Continue shopping</Link>
    </div>
  );
}

function CatalogStatus() {
  const dispatch = useAppDispatch();
  const status = useAppSelector((state) => state.products.status);
  const error = useAppSelector((state) =>
    state.products.status === 'failed' ? state.products.error : null,
  );

  if (status === 'idle' || status === 'loading') {
    return <output>Loading product details...</output>;
  }

  if (status !== 'failed') {
    return null;
  }

  return (
    <div className="cart-page__error" role="alert">
      <p>{error}</p>
      <button type="button" onClick={() => void dispatch(fetchProducts())}>
        Retry loading products
      </button>
    </div>
  );
}

function CartTotals() {
  const totalQuantity = useAppSelector(selectCartTotalQuantity);
  const totalPrice = useAppSelector(selectCartTotalPrice);
  const productsStatus = useAppSelector((state) => state.products.status);

  let totalNotice: string | null = null;

  if (totalPrice === null) {
    switch (productsStatus) {
      case 'idle':
      case 'loading':
        totalNotice = 'The total will be available after product details finish loading.';
        break;
      case 'failed':
        totalNotice =
          'The total is unavailable because the catalogue could not be loaded. You can retry or remove items.';
        break;
      case 'succeeded':
        totalNotice =
          'The total is unavailable because one or more products are no longer available. Remove unavailable items to calculate the total.';
        break;
    }
  }

  return (
    <section className="cart-totals" aria-label="Cart totals">
      <p>
        <span>Items:</span> <strong>{totalQuantity}</strong>
      </p>
      <p>
        <span>Total:</span>{' '}
        <strong>{totalPrice === null ? 'Unavailable' : formatPrice(totalPrice)}</strong>
      </p>
      {totalNotice && <p className="cart-totals__notice">{totalNotice}</p>}
    </section>
  );
}

function CartContents({ productIds }: { productIds: number[] }) {
  return (
    <>
      <CatalogStatus />
      <ul className="cart-list" aria-label="Items in cart">
        {productIds.map((productId) => (
          <li key={productId} className="cart-list__item">
            <CartItemRow productId={productId} />
          </li>
        ))}
      </ul>
      <CartTotals />
    </>
  );
}

export function CartPage() {
  const productIds = useAppSelector(selectCartProductIds);

  return (
    <section className="cart-page" aria-labelledby="cart-heading">
      <h1 id="cart-heading">Cart</h1>
      {productIds.length === 0 ? <EmptyCart /> : <CartContents productIds={productIds} />}
    </section>
  );
}
