import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { getImageUrl, formatPrice } from '../utils/helpers';
import { EmptyState } from '../components/UI';

export default function Cart() {
  const { cartItems, cartShop, cartTotal, updateQuantity, removeFromCart, clearCart } = useCart();
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <EmptyState icon="🛒" title="Your cart is empty" subtitle="Browse shops and add items to get started"
          action={<Link to="/" className="px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700">Browse Shops</Link>} />
      </div>
    );
  }

  const DELIVERY_FEE = cartTotal >= 299 ? 0 : 30;
  const grandTotal   = cartTotal + DELIVERY_FEE;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-xl font-bold text-gray-900 mb-6">Your Cart</h1>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Items */}
          <div className="flex-1 space-y-3">
            {cartShop && (
              <Link to={`/shop/${cartShop._id}`} className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-4 py-2.5 text-sm hover:border-blue-300 transition-colors">
                <span className="text-gray-500">Ordering from:</span>
                <span className="font-semibold text-gray-900">{cartShop.shopName}</span>
                <span className="ml-auto text-blue-600 text-xs">View shop</span>
              </Link>
            )}

            {cartItems.map(item => (
              <div key={item._id} className="bg-white border border-gray-200 rounded-lg p-4 flex items-center gap-4">
                <div className="w-14 h-14 bg-gray-100 rounded-lg overflow-hidden shrink-0 flex items-center justify-center">
                  {item.image ? <img src={getImageUrl(item.image)} alt={item.name} className="w-full h-full object-cover" /> : <span className="text-xl">📦</span>}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 text-sm truncate">{item.name}</p>
                  <p className="text-blue-600 font-semibold text-sm">{formatPrice(item.price)}<span className="text-gray-400 text-xs">/{item.unit}</span></p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center border border-gray-300 rounded-md overflow-hidden">
                    <button onClick={() => updateQuantity(item._id, item.quantity - 1)} className="px-2.5 py-1 hover:bg-gray-100 text-gray-600 text-base">−</button>
                    <span className="px-3 py-1 text-sm font-medium border-x border-gray-300">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item._id, item.quantity + 1)} className="px-2.5 py-1 hover:bg-gray-100 text-gray-600 text-base">+</button>
                  </div>
                  <span className="text-sm font-semibold text-gray-900 w-16 text-right">{formatPrice(item.price * item.quantity)}</span>
                  <button onClick={() => removeFromCart(item._id)} className="text-red-400 hover:text-red-600 text-xs ml-1">Remove</button>
                </div>
              </div>
            ))}
            <button onClick={clearCart} className="text-xs text-red-500 hover:underline">Clear cart</button>
          </div>

          {/* Summary */}
          <div className="lg:w-64 shrink-0">
            <div className="bg-white border border-gray-200 rounded-lg p-5 sticky top-24">
              <h3 className="font-semibold text-gray-900 mb-3 text-sm">Order Summary</h3>
              <div className="space-y-2 text-sm mb-4">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span><span>{formatPrice(cartTotal)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Delivery</span>
                  <span className={DELIVERY_FEE === 0 ? 'text-green-600 font-medium' : ''}>{DELIVERY_FEE === 0 ? 'Free' : formatPrice(DELIVERY_FEE)}</span>
                </div>
                {DELIVERY_FEE > 0 && <p className="text-xs text-gray-400">Free delivery on orders above ₹299</p>}
                <div className="border-t pt-2 flex justify-between font-bold">
                  <span>Total</span><span className="text-blue-600">{formatPrice(grandTotal)}</span>
                </div>
              </div>
              <button onClick={() => isLoggedIn ? navigate('/checkout') : navigate('/login', { state: { from: { pathname: '/checkout' } } })}
                className="w-full py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-md hover:bg-blue-700 transition-colors">
                Proceed to Checkout
              </button>
              {!isLoggedIn && <p className="text-xs text-center text-gray-400 mt-2">Sign in required to checkout</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
