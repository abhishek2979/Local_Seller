import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider }    from './context/AuthContext';
import { CartProvider }    from './context/CartContext';
import Navbar              from './components/Navbar';
import Footer              from './components/Footer';
import { ProtectedRoute }  from './components/UI';

import Home            from './pages/Home';
import { Login, Register }             from './pages/Auth';
import { SellerLogin, SellerRegister } from './pages/SellerAuth';
import SellerDashboard from './pages/SellerDashboard';
import ShopDetails     from './pages/ShopDetails';
import NearbyShops     from './pages/NearbyShops';
import SearchResults   from './pages/SearchResults';
import Cart            from './pages/Cart';
import Checkout        from './pages/Checkout';
import OrderHistory    from './pages/OrderHistory';
import Profile         from './pages/Profile';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <div className="flex flex-col min-h-screen font-sans">
            <Navbar />

            <main className="flex-1">
              <Routes>
                {/* Public */}
                <Route path="/"         element={<Home />} />
                <Route path="/search"   element={<SearchResults />} />
                <Route path="/nearby"   element={<NearbyShops />} />
                <Route path="/shop/:id" element={<ShopDetails />} />

                {/* Auth */}
                <Route path="/login"           element={<Login />} />
                <Route path="/register"        element={<Register />} />
                <Route path="/seller/login"    element={<SellerLogin />} />
                <Route path="/seller/register" element={<SellerRegister />} />

                {/* Protected — users only */}
                <Route path="/cart" element={
                  <ProtectedRoute userOnly><Cart /></ProtectedRoute>
                }/>
                <Route path="/checkout" element={
                  <ProtectedRoute userOnly><Checkout /></ProtectedRoute>
                }/>
                <Route path="/orders" element={
                  <ProtectedRoute userOnly><OrderHistory /></ProtectedRoute>
                }/>

                {/* Protected — sellers only */}
                <Route path="/seller/dashboard" element={
                  <ProtectedRoute sellerOnly><SellerDashboard /></ProtectedRoute>
                }/>

                {/* Protected — both roles */}
                <Route path="/profile" element={
                  <ProtectedRoute><Profile /></ProtectedRoute>
                }/>

                {/* 404 */}
                <Route path="*" element={
                  <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-center px-4">
                    <p className="text-5xl">404</p>
                    <h2 className="text-xl font-bold text-gray-800">Page not found</h2>
                    <a href="/" className="px-5 py-2.5 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700">
                      Go Home
                    </a>
                  </div>
                }/>
              </Routes>
            </main>

            <Footer />
          </div>

          <Toaster
            position="top-center"
            toastOptions={{
              duration: 3000,
              style: { borderRadius: '8px', fontFamily: 'Inter, sans-serif', fontSize: '14px' },
              success: { iconTheme: { primary: '#2563eb', secondary: '#fff' } },
            }}
          />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
