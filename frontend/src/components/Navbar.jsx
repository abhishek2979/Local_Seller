import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const [open, setOpen]  = useState(false);
  const { user, isLoggedIn, isSeller, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/'); setOpen(false); };
  const close = () => setOpen(false);

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 flex items-center justify-between h-14">

        <Link to="/" className="text-lg font-bold text-blue-600 tracking-tight shrink-0">
          LocalSeller
        </Link>

        {/* Desktop search */}
        <form
          onSubmit={e => { e.preventDefault(); const q = e.target.q.value.trim(); if (q) navigate(`/search?q=${q}`); }}
          className="hidden md:flex items-center border border-gray-300 rounded-md overflow-hidden w-72 mx-4"
        >
          <input name="q" placeholder="Search products or shops..." className="px-3 py-1.5 text-sm flex-1 focus:outline-none" />
          <button type="submit" className="px-3 py-1.5 bg-blue-600 text-white text-sm hover:bg-blue-700">Search</button>
        </form>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-1 text-sm">
          <NavLink to="/nearby">Nearby</NavLink>

          {!isLoggedIn && (
            <>
              <NavLink to="/login">Login</NavLink>
              <Link to="/seller/register" className="ml-1 px-3 py-1.5 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 transition-colors">
                Sell Here
              </Link>
            </>
          )}

          {isLoggedIn && !isSeller && (
            <>
              <NavLink to="/orders">Orders</NavLink>
              <Link to="/cart" className="relative px-3 py-1.5 text-gray-600 hover:text-blue-600 rounded-md transition-colors">
                Cart
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center font-bold">
                    {cartCount}
                  </span>
                )}
              </Link>
              {/* Profile dropdown */}
              <ProfileMenu name={user?.name} onLogout={handleLogout} />
            </>
          )}

          {isLoggedIn && isSeller && (
            <>
              <NavLink to="/seller/dashboard">Dashboard</NavLink>
              <ProfileMenu name={user?.name} onLogout={handleLogout} />
            </>
          )}
        </div>

        {/* Mobile: cart + hamburger */}
        <div className="flex items-center gap-2 md:hidden">
          {isLoggedIn && !isSeller && (
            <Link to="/cart" className="relative p-1">
              <span className="text-gray-700 text-lg">🛒</span>
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[9px] rounded-full w-4 h-4 flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </Link>
          )}
          <button onClick={() => setOpen(!open)} className="p-1 text-gray-700 text-xl">☰</button>
        </div>
      </div>

      {/* Mobile search */}
      <div className="md:hidden px-4 pb-2">
        <form onSubmit={e => { e.preventDefault(); const q = e.target.q.value.trim(); if (q) { navigate(`/search?q=${q}`); close(); }}}
          className="flex border border-gray-300 rounded overflow-hidden">
          <input name="q" placeholder="Search..." className="px-3 py-2 text-sm flex-1 focus:outline-none" />
          <button type="submit" className="px-3 bg-blue-600 text-white text-sm">Go</button>
        </form>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-white border-t border-gray-100 px-4 py-2 space-y-1 text-sm">
          <MobileLink to="/nearby"  onClick={close}>Nearby Shops</MobileLink>

          {!isLoggedIn && (
            <>
              <MobileLink to="/login"           onClick={close}>Login</MobileLink>
              <MobileLink to="/register"        onClick={close}>Register</MobileLink>
              <MobileLink to="/seller/register" onClick={close}>Sell Here</MobileLink>
            </>
          )}

          {isLoggedIn && !isSeller && (
            <>
              <MobileLink to="/orders"  onClick={close}>My Orders</MobileLink>
              <MobileLink to="/profile" onClick={close}>My Profile</MobileLink>
              <button onClick={handleLogout} className="block w-full text-left px-2 py-2 text-red-500 hover:bg-red-50 rounded-md">
                Logout
              </button>
            </>
          )}

          {isLoggedIn && isSeller && (
            <>
              <MobileLink to="/seller/dashboard" onClick={close}>Dashboard</MobileLink>
              <MobileLink to="/profile"          onClick={close}>My Profile</MobileLink>
              <button onClick={handleLogout} className="block w-full text-left px-2 py-2 text-red-500 hover:bg-red-50 rounded-md">
                Logout
              </button>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
function NavLink({ to, children }) {
  return (
    <Link to={to} className="px-3 py-1.5 text-gray-600 hover:text-blue-600 rounded-md transition-colors text-sm">
      {children}
    </Link>
  );
}
function MobileLink({ to, onClick, children }) {
  return (
    <Link to={to} onClick={onClick} className="block px-2 py-2 text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-md">
      {children}
    </Link>
  );
}
function ProfileMenu({ name, onLogout }) {
  const [open, setOpen] = useState(false);
  const initial = name?.charAt(0).toUpperCase() || 'U';

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-1.5 px-2 py-1.5 rounded-md hover:bg-gray-100 transition-colors"
      >
        <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center">
          {initial}
        </div>
        <span className="text-sm text-gray-700 max-w-[80px] truncate">{name}</span>
        <span className="text-gray-400 text-xs">▾</span>
      </button>

      {open && (
        <>
          {/* Backdrop */}
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-1 w-44 bg-white border border-gray-200 rounded-lg shadow-lg z-20 py-1 text-sm">
            <Link to="/profile" onClick={() => setOpen(false)}
              className="block px-4 py-2 text-gray-700 hover:bg-gray-50">
              My Profile
            </Link>
            <div className="border-t border-gray-100 my-1" />
            <button onClick={onLogout}
              className="block w-full text-left px-4 py-2 text-red-600 hover:bg-red-50">
              Logout
            </button>
          </div>
        </>
      )}
    </div>
  );
}
