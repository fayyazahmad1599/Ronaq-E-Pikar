import React from 'react';
import { BrowserRouter as Router, Routes, Route, useSearchParams } from 'react-router-dom';
import { Provider } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import store from './store/store';
import ScrollToTop from './components/ScrollToTop';
import VisitorTracker from './components/VisitorTracker';

// Layout
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Pages
import HomePage from './pages/HomePage';
import MenPage from './pages/MenPage';
import CollectionPage from './pages/CollectionPage';
import ProductDetailPage from './pages/ProductDetailPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CheckoutPage from './pages/CheckoutPage';
import ProfilePage from './pages/ProfilePage';
import AdminPage from './pages/AdminPage';
import AboutPage, { ContactPage } from './pages/AboutPage';
import OrderDetailPage from './pages/OrderDetailPage';
import ConfirmOrderPage from './pages/ConfirmOrderPage';
import PolicyPage from './pages/PolicyPage';

// Layout wrapper
const MainLayout = ({ children }) => (
  <>
    <Navbar />
    <main style={{ minHeight: '60vh' }}>{children}</main>
    <Footer />
  </>
);

// All products page with search support
const AllProductsPage = () => {
  const [searchParams] = useSearchParams();
  const category = searchParams.get('category');
  return <CollectionPage category={category || 'All'} />;
};

const App = () => {
  return (
    <Provider store={store}>
      <Router>
        <ScrollToTop />
        <VisitorTracker />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: { fontFamily: 'Inter, sans-serif', fontSize: 14 },
          }}
        />
        <Routes>
          {/* Auth pages */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          {/* Admin panel */}
          <Route path="/admin" element={<AdminPage />} />
          {/* Main pages */}
          <Route path="/" element={<MainLayout><HomePage /></MainLayout>} />
          <Route path="/men" element={<MainLayout><MenPage /></MainLayout>} />
          <Route path="/women" element={<MainLayout><CollectionPage category="Women" /></MainLayout>} />
          <Route path="/luxury" element={<MainLayout><CollectionPage category="Luxury" /></MainLayout>} />
          <Route path="/wedding-edit" element={<MainLayout><CollectionPage category="Wedding Edit" /></MainLayout>} />
          <Route path="/products" element={<MainLayout><AllProductsPage /></MainLayout>} />
          <Route path="/product/:id" element={<MainLayout><ProductDetailPage /></MainLayout>} />
          <Route path="/checkout" element={<MainLayout><CheckoutPage /></MainLayout>} />
          <Route path="/order/:id" element={<MainLayout><OrderDetailPage /></MainLayout>} />
          <Route path="/confirm-order/:id" element={<MainLayout><ConfirmOrderPage /></MainLayout>} />
          <Route path="/profile" element={<MainLayout><ProfilePage /></MainLayout>} />
          <Route path="/orders" element={<MainLayout><ProfilePage initialTab="orders" /></MainLayout>} />
          <Route path="/wishlist" element={<MainLayout><ProfilePage initialTab="wishlist" /></MainLayout>} />
          <Route path="/about" element={<MainLayout><AboutPage /></MainLayout>} />
          <Route path="/contact" element={<MainLayout><ContactPage /></MainLayout>} />
          <Route path="/size-guide" element={<MainLayout><PolicyPage type="size-guide" /></MainLayout>} />
          <Route path="/fabric-guide" element={<MainLayout><PolicyPage type="fabric-guide" /></MainLayout>} />
          <Route path="/shipping-policy" element={<MainLayout><PolicyPage type="shipping-policy" /></MainLayout>} />
          <Route path="/return-policy" element={<MainLayout><PolicyPage type="return-policy" /></MainLayout>} />
          <Route path="/privacy-policy" element={<MainLayout><PolicyPage type="privacy-policy" /></MainLayout>} />
          {/* 404 */}
          <Route path="*" element={
            <MainLayout>
              <div style={{ textAlign: 'center', padding: '120px 24px' }}>
                <div style={{ fontFamily: 'Playfair Display, serif', fontSize: 100, color: 'var(--gold)', opacity: 0.25, lineHeight: 1 }}>404</div>
                <h2 style={{ fontFamily: 'Playfair Display, serif', color: '#ffffff', marginBottom: 16, fontSize: '2rem' }}>Page Not Found</h2>
                <p style={{ color: 'rgba(255, 255, 255, 0.65)', marginBottom: 32 }}>The page you're looking for doesn't exist.</p>
                <a href="/" className="btn btn-primary btn-lg">← Back to Home</a>
              </div>
            </MainLayout>
          } />
        </Routes>
      </Router>
    </Provider>
  );
};

export default App;
