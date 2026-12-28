import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import Header from './components/Header.jsx';
import Message from './components/Message.jsx';
import CartPage from './pages/CartPage.jsx';
import CatalogPage from './pages/CatalogPage.jsx';
import OrderPage from './pages/OrderPage.jsx';
import { ShopProvider } from './ShopContext.jsx';

export default function App() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <ShopProvider>
      <Header />
      <main className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <Routes>
          <Route index element={<CatalogPage />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="orders/:id" element={<OrderPage />} />
          <Route path="*" element={<Message title="Page not found" linkToShop />} />
        </Routes>
      </main>
    </ShopProvider>
  );
}
