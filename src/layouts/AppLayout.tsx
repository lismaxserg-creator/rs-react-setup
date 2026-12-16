import { Outlet } from 'react-router';
import { Header } from '../components/Header';
import { Navigation } from '../components/Navigation';
import { Footer } from '../components/Footer';

export function AppLayout() {
  return (
    <>
      <Header />
      <Navigation />

      <main>
        <Outlet />
      </main>

      <Footer />
    </>
  );
}
