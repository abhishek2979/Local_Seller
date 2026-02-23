import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-gray-800 text-gray-400 text-sm mt-auto">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
          <div>
            <p className="text-white font-semibold mb-2">LocalSeller</p>
            <p className="text-xs">Shop from local markets in your area.</p>
          </div>
          <div>
            <p className="text-white font-semibold mb-2">Shop</p>
            <div className="space-y-1">
              <Link to="/"        className="block hover:text-white transition-colors">Home</Link>
              <Link to="/nearby"  className="block hover:text-white transition-colors">Nearby</Link>
              <Link to="/search"  className="block hover:text-white transition-colors">Search</Link>
              <Link to="/orders"  className="block hover:text-white transition-colors">My Orders</Link>
            </div>
          </div>
          <div>
            <p className="text-white font-semibold mb-2">Sell</p>
            <div className="space-y-1">
              <Link to="/seller/register"  className="block hover:text-white transition-colors">Register Shop</Link>
              <Link to="/seller/login"     className="block hover:text-white transition-colors">Seller Login</Link>
              <Link to="/seller/dashboard" className="block hover:text-white transition-colors">Dashboard</Link>
            </div>
          </div>
          <div>
            <p className="text-white font-semibold mb-2">Account</p>
            <div className="space-y-1">
              <Link to="/login"    className="block hover:text-white transition-colors">Login</Link>
              <Link to="/register" className="block hover:text-white transition-colors">Register</Link>
              <Link to="/profile"  className="block hover:text-white transition-colors">My Profile</Link>
            </div>
          </div>
        </div>
        <div className="border-t border-gray-700 pt-4 text-xs text-center">
          &copy; {new Date().getFullYear()} LocalSeller &mdash; Designed & Developed by Abhishek
        </div>
      </div>
    </footer>
  );
}
