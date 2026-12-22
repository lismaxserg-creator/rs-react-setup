import { useEffect } from 'react';
import { Link, NavLink, Outlet } from 'react-router';
import { useAppDispatch } from '../app/hooks';
import { fetchProducts } from '../features/products/productsSlice';
import '../App.css';

export function AppLayout() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    void dispatch(fetchProducts());
  }, [dispatch]);

  return (
    <div className="app-shell">
      <header className="app-header">
        <Link className="app-brand" to="/products" aria-label="Mini-shop home">
          Mini-shop
        </Link>

        <nav aria-label="Main navigation" className="app-nav">
          <NavLink
            className={({ isActive }) => (isActive ? 'nav-link nav-link--active' : 'nav-link')}
            to="/products"
          >
            Products
          </NavLink>
          <NavLink
            className={({ isActive }) => (isActive ? 'nav-link nav-link--active' : 'nav-link')}
            to="/cart"
          >
            Cart
          </NavLink>
        </nav>
      </header>

      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
