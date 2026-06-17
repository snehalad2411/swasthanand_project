import { useState, useEffect, Suspense, lazy } from 'react';
import { Navigate } from 'react-router-dom';
import Header from './components/common/Header';
import CartDrawer from './components/cart/CartDrawer';
import CheckoutModal from './components/checkout/CheckoutModal';
import LoginModal from './components/auth/LoginModal';
import TraceOriginModal from './components/traceability/TraceOriginModal';
import { useAuth } from './hooks/useAuth';
import { useProducts } from './context/ProductContext';
import { Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// ─── Lazy loaded public pages ─────────────────────────────────────────────────
const HomePage = lazy(() => import('./components/pages/HomePage'));
const ContactPage = lazy(() => import('./components/pages/ContactPage'));
const RecommendationPage = lazy(() => import('./components/pages/RecommendationPage'));
const TraceabilityPage = lazy(() => import('./components/pages/TraceabilityPage'));
const HowItWorksPage = lazy(() => import('./components/pages/HowItWorksPage'));
const NotFoundPage = lazy(() => import('./components/pages/NotFoundPage'));

// ─── Lazy loaded Admin portal ─────────────────────────────────────────────────
const AdminLayout = lazy(() => import('./components/admin/AdminLayout'));
const AdminOverview = lazy(() => import('./components/admin/AdminOverview'));
const AdminUsers = lazy(() => import('./components/admin/AdminUsers'));
const AdminOrders = lazy(() => import('./components/admin/AdminOrders'));
const AdminProducts = lazy(() => import('./components/admin/AdminProducts'));

// ─── Lazy loaded Dealer portal ────────────────────────────────────────────────
const DealerLayout = lazy(() => import('./components/dealer/DealerLayout'));
const DealerDashboard = lazy(() => import('./components/dealer/DealerDashboard'));
const DealerInventory = lazy(() => import('./components/dealer/DealerInventory'));
const DealerOrders = lazy(() => import('./components/dealer/DealerOrders'));
const DealerTrace = lazy(() => import('./components/dealer/DealerTrace'));

// ─── Page loading spinner (Suspense fallback) ─────────────────────────────────
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-slate-50">
    <div className="w-12 h-12 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
  </div>
);

function App() {
  const { isAuthenticated, user } = useAuth();
  const { products, categories } = useProducts();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [loginModalMode, setLoginModalMode] = useState<'login' | 'register' | 'dealer'>('login');
  const location = useLocation();

  const [traceData, setTraceData] = useState<{ isOpen: boolean; product: any | null }>({ isOpen: false, product: null });

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const isDealerRoute = location.pathname.startsWith('/dealer');
  const isAdminRoute = location.pathname.startsWith('/admin');

  // ── Synchronous role-based guards ──────────────────────────────────────────
  // Redirect Admin/Dealer users away from the public site immediately at render
  // time — not in a useEffect — so they never see a flash of the wrong UI.
  if (isAuthenticated && user?.role === 'ADMIN' && !isAdminRoute) {
    return <Navigate to="/admin" replace />;
  }
  if (isAuthenticated && user?.role === 'DEALER' && !isDealerRoute) {
    return <Navigate to="/dealer" replace />;
  }

  // ── Admin Portal — completely standalone (no public shell) ──────────────────
  if (isAdminRoute) {
    return (
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminOverview />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="inventory" element={<Navigate to="/admin/products" replace />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Route>
        </Routes>
      </Suspense>
    );
  }

  // ── Dealer Portal — completely standalone (no public shell) ─────────────────
  if (isDealerRoute) {
    return (
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/dealer" element={<DealerLayout />}>
            <Route index element={<DealerDashboard />} />
            <Route path="inventory" element={<DealerInventory />} />
            <Route path="orders" element={<DealerOrders />} />
            <Route path="trace" element={<DealerTrace />} />
            <Route path="*" element={<Navigate to="/dealer" replace />} />
          </Route>
        </Routes>
      </Suspense>
    );
  }

  const handleCheckoutToggle = () => {
    setIsCartOpen(false);
    if (isAuthenticated) {
      setIsCheckoutOpen(true);
    } else {
      setLoginModalMode('login');
      setIsLoginOpen(true);
    }
  };

  const handleTraceOpen = (product: any) => {
    setTraceData({ isOpen: true, product });
  };

  // ── Public Site Shell ───────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-50 selection:bg-emerald-100 selection:text-emerald-900">
      <Toaster position="top-center" toastOptions={{ duration: 4000, style: { fontWeight: 'bold' } }} />
      <Header
        onOpenCart={() => setIsCartOpen(true)}
        onOpenLogin={() => { setLoginModalMode('login'); setIsLoginOpen(true); }}
        onOpenRegister={() => { setLoginModalMode('register'); setIsLoginOpen(true); }}
        onOpenDealerLogin={() => { setLoginModalMode('dealer'); setIsLoginOpen(true); }}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onCheckout={handleCheckoutToggle}
      />
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
      />
      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        initialMode={loginModalMode}
      />
      <TraceOriginModal
        isOpen={traceData.isOpen}
        onClose={() => setTraceData({ ...traceData, isOpen: false })}
        product={traceData.product}
      />

      <main className="pt-20 pb-0">
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={
              <HomePage
                products={products}
                categories={categories}
                selectedCategory={selectedCategory}
                setSelectedCategory={setSelectedCategory}
                handleTraceOpen={handleTraceOpen}
              />
            } />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/recommend" element={<RecommendationPage />} />
            <Route path="/traceability" element={<TraceabilityPage />} />
            <Route path="/traceability/:batchId" element={<TraceabilityPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>

      <footer className="bg-slate-900 text-white py-24 px-6 border-t border-slate-800">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-16">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-8">
              <div className="w-14 h-14 bg-white/10 rounded-xl flex items-center justify-center p-2 mb-6">
                <img src="/logo.png" alt="Swasthanand" className="w-full h-full object-contain grayscale brightness-200" />
              </div>
              <span className="text-3xl font-black">Swasthanand</span>
            </div>
            <p className="text-slate-400 text-xl font-medium max-w-md leading-relaxed">
              Empowering farmers through technology and bringing pure, traceable food to your table.
            </p>
          </div>
          <div>
            <h4 className="text-emerald-500 font-bold uppercase tracking-wider mb-8">Quick Links</h4>
            <ul className="space-y-4 text-slate-400 font-bold">
              <li><a href="/" className="hover:text-white transition-colors">Our Farms</a></li>
              <li><a href="/traceability" className="hover:text-white transition-colors">Traceability Report</a></li>
              <li><a href="/contact" className="hover:text-white transition-colors">Become a Partner</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-emerald-500 font-bold uppercase tracking-wider mb-8">Support</h4>
            <ul className="space-y-4 text-slate-400 font-bold">
              <li><a href="/" className="hover:text-white transition-colors">Shipping Policy</a></li>
              <li><a href="/" className="hover:text-white transition-colors">Terms of Service</a></li>
              <li><a href="/contact" className="hover:text-white transition-colors">Contact Us</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-20 pt-10 border-t border-slate-800 text-slate-500 font-medium flex justify-between">
          <p>© 2024 Swasthanand. All rights reserved.</p>
          <p>Handcrafted with love for the Earth.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
