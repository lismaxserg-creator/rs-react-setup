import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { addToCart } from '../../cart/cartSlice';
import { selectCartQuantityByProductId } from '../../cart/cartSelectors';
import { formatPrice } from '../../../utils/formatPrice';
import type { Product } from '../products.types';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const dispatch = useAppDispatch();

  const quantity = useAppSelector((state) => selectCartQuantityByProductId(state, product.id));

  const handleAddToCart = () => {
    dispatch(addToCart(product.id));
  };

  return (
    <article className="product-card" aria-labelledby={`product-${product.id}-title`}>
      <img className="product-card__image" src={product.image} alt={product.title} loading="lazy" />

      <h2 className="product-card__title" id={`product-${product.id}-title`}>
        {product.title}
      </h2>

      <p className="product-card__price">{formatPrice(product.price)}</p>

      <p>In cart: {quantity}</p>

      <button type="button" aria-label={`Add ${product.title} to cart`} onClick={handleAddToCart}>
        Add to cart
      </button>
    </article>
  );
}
