import { Link } from 'react-router';
import { useAppSelector } from '../app/hooks';
import { selectCartTotalPrice, selectCartTotalQuantity } from '../features/cart/cartSelectors';
import { formatPrice } from '../utils/formatPrice';

export function CartSummary() {
  const totalQuantity = useAppSelector(selectCartTotalQuantity);
  const totalPrice = useAppSelector(selectCartTotalPrice);

  const itemLabel = totalQuantity === 1 ? '1 item' : `${totalQuantity} items`;
  const totalLabel = totalPrice === null ? 'total unavailable' : `total ${formatPrice(totalPrice)}`;

  return (
    <Link className="cart-summary" to="/cart" aria-label={`Cart: ${itemLabel}; ${totalLabel}`}>
      <span>Cart ({totalQuantity})</span>
      <span>{totalPrice === null ? 'Total unavailable' : formatPrice(totalPrice)}</span>
    </Link>
  );
}
