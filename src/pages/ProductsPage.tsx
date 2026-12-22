import { useAppDispatch, useAppSelector } from '../app/hooks';
import { fetchProducts } from '../features/products/productsSlice';
import { selectProductsState } from '../features/products/productsSelectors';
import type { Product } from '../features/products/products.types';
import './ProductsPage.css';

const priceFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

function ProductsLoading() {
  return (
    <section aria-labelledby="products-heading" aria-busy="true">
      <h1 id="products-heading">Products</h1>
      <output>Loading products...</output>
    </section>
  );
}

type ProductsErrorProps = {
  error: string;
  onRetry: () => void;
};

function ProductsError({ error, onRetry }: ProductsErrorProps) {
  return (
    <section aria-labelledby="products-heading">
      <h1 id="products-heading">Products</h1>
      <p role="alert">{error}</p>
      <button type="button" onClick={onRetry}>
        Retry
      </button>
    </section>
  );
}

type ProductCardProps = {
  product: Product;
};

function ProductCard({ product }: ProductCardProps) {
  return (
    <article className="product-card" aria-labelledby={`product-${product.id}-title`}>
      <img className="product-card__image" src={product.image} alt={product.title} loading="lazy" />
      <h2 className="product-card__title" id={`product-${product.id}-title`}>
        {product.title}
      </h2>
      <p className="product-card__price">{priceFormatter.format(product.price)}</p>
    </article>
  );
}

type ProductsListProps = {
  products: Product[];
};

function ProductsList({ products }: ProductsListProps) {
  return (
    <section aria-labelledby="products-heading">
      <h1 id="products-heading">Products</h1>
      {products.length === 0 ? (
        <p>No products available.</p>
      ) : (
        <div className="products-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}

export function ProductsPage() {
  const dispatch = useAppDispatch();
  const productsState = useAppSelector(selectProductsState);

  const handleRetry = () => {
    void dispatch(fetchProducts());
  };

  if (productsState.status === 'idle' || productsState.status === 'loading') {
    return <ProductsLoading />;
  }

  if (productsState.status === 'failed') {
    return <ProductsError error={productsState.error} onRetry={handleRetry} />;
  }

  return <ProductsList products={productsState.items} />;
}
