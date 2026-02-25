import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { placeOrder } from '../api/productAPI';
import { Spinner } from '../components/UI';
import { formatPrice, getImageUrl } from '../utils/helpers';
import toast from 'react-hot-toast';

export default function Checkout() {
  const { cartItems, cartShop, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [placed,  setPlaced]  = useState(false);
  const [orderId, setOrderId] = useState(null);

  const DELIVERY_FEE = cartTotal >= 299 ? 0 : 30;
  const grandTotal   = cartTotal + DELIVERY_FEE;

  const savedAddr = user?.address || {};
  const [address, setAddress] = useState({
    name:    user?.name    || '',
    phone:   user?.phone   || '',
    street:  savedAddr.street  || '',
    city:    savedAddr.city    || '',
    pincode: savedAddr.pincode || '',
  });
  const [paymentMethod, setPaymentMethod] = useState(cartShop?.paymentMethods?.cashOnDelivery ? 'cod' : 'qr');

  const ha = e => setAddress({ ...address, [e.target.name]: e.target.value });

  const submit = async e => {
    e.preventDefault();
    if (!address.street || !address.city || !address.pincode) { toast.error('Please fill all address fields'); return; }
    setLoading(true);
    try {
      const r = await placeOrder({
        shopId: cartShop._id,
        items:  cartItems.map(i => ({ productId: i._id, quantity: i.quantity })),
        paymentMethod, deliveryAddress: address,
      });
      setOrderId(r.data.data._id);
      clearCart();
      setPlaced(true);
    } catch (err) { toast.error(err.response?.data?.message || 'Order failed'); }
    finally { setLoading(false); }
  };

  if (placed) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white border border-gray-200 rounded-lg p-8 max-w-sm w-full text-center">
          <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">✓</span>
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-1">Order Placed!</h2>
          <p className="text-gray-500 text-sm mb-3">Your order has been sent to the seller.</p>
          <p className="text-xs text-gray-400 font-mono bg-gray-50 rounded px-3 py-2 mb-5">ID: {orderId?.slice(-12).toUpperCase()}</p>
          {paymentMethod === 'qr' && cartShop?.paymentMethods?.qrCode && (
            <div className="mb-5">
              <p className="text-sm font-medium text-gray-700 mb-2">Scan to Pay</p>
              <img src={getImageUrl(cartShop.paymentMethods.qrCode)} alt="QR" className="w-36 h-36 mx-auto object-contain border rounded-lg p-1" />
            </div>
          )}
          {paymentMethod === 'cod' && (
            <div className="bg-green-50 border border-green-200 rounded-md p-3 mb-5 text-sm text-green-800">
              Pay <span className="font-bold">{formatPrice(grandTotal)}</span> in cash on delivery
            </div>
          )}
          <div className="flex flex-col gap-2">
            <button onClick={() => navigate('/orders')} className="w-full py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-md hover:bg-blue-700">Track Order</button>
            <button onClick={() => navigate('/')} className="w-full py-2.5 border border-gray-300 text-gray-600 text-sm font-medium rounded-md hover:bg-gray-50">Continue Shopping</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-xl font-bold text-gray-900 mb-6">Checkout</h1>
        <form onSubmit={submit}>
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Left */}
            <div className="flex-1 space-y-4">
              {/* Address */}
              <div className="bg-white border border-gray-200 rounded-lg p-5">
                <h3 className="font-semibold text-gray-900 text-sm mb-4">Delivery Address</h3>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <FInput label="Full Name *"   name="name"  value={address.name}  onChange={ha} required />
                    <FInput label="Phone *"        name="phone" value={address.phone} onChange={ha} required type="tel" />
                  </div>
                  <FInput label="Street / Area *" name="street"  value={address.street}  onChange={ha} required placeholder="House no, street, area" />
                  <div className="grid grid-cols-2 gap-3">
                    <FInput label="City *"    name="city"    value={address.city}    onChange={ha} required />
                    <FInput label="Pincode *" name="pincode" value={address.pincode} onChange={ha} required />
                  </div>
                </div>
              </div>

              {/* Payment */}
              <div className="bg-white border border-gray-200 rounded-lg p-5">
                <h3 className="font-semibold text-gray-900 text-sm mb-3">Payment Method</h3>
                <div className="space-y-2">
                  {cartShop?.paymentMethods?.cashOnDelivery && (
                    <label className={`flex items-center gap-3 p-3 border rounded-md cursor-pointer transition-colors ${paymentMethod === 'cod' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}>
                      <input type="radio" name="pay" value="cod" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} className="accent-blue-600" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">Cash on Delivery</p>
                        <p className="text-xs text-gray-500">Pay when your order arrives</p>
                      </div>
                    </label>
                  )}
                  {cartShop?.paymentMethods?.qrCode && (
                    <label className={`flex items-center gap-3 p-3 border rounded-md cursor-pointer transition-colors ${paymentMethod === 'qr' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}>
                      <input type="radio" name="pay" value="qr" checked={paymentMethod === 'qr'} onChange={() => setPaymentMethod('qr')} className="accent-blue-600" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">QR Code Payment</p>
                        <p className="text-xs text-gray-500">Scan the seller's QR code to pay</p>
                      </div>
                    </label>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Summary */}
            <div className="lg:w-64 shrink-0">
              <div className="bg-white border border-gray-200 rounded-lg p-5 sticky top-24">
                <h3 className="font-semibold text-gray-900 text-sm mb-3">Order from <span className="text-blue-600">{cartShop?.shopName}</span></h3>
                <div className="space-y-2 mb-3">
                  {cartItems.map(item => (
                    <div key={item._id} className="flex items-center gap-2 text-xs">
                      <div className="w-7 h-7 rounded bg-gray-100 overflow-hidden shrink-0 flex items-center justify-center">
                        {item.image ? <img src={getImageUrl(item.image)} alt="" className="w-full h-full object-cover" /> : '📦'}
                      </div>
                      <span className="flex-1 text-gray-700 truncate">{item.name} ×{item.quantity}</span>
                      <span className="font-medium shrink-0">{formatPrice(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t pt-2 space-y-1.5 text-sm mb-4">
                  <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>{formatPrice(cartTotal)}</span></div>
                  <div className="flex justify-between text-gray-600">
                    <span>Delivery</span>
                    <span className={DELIVERY_FEE === 0 ? 'text-green-600 font-medium' : ''}>{DELIVERY_FEE === 0 ? 'Free' : formatPrice(DELIVERY_FEE)}</span>
                  </div>
                  <div className="flex justify-between font-bold border-t pt-1">
                    <span>Total</span><span className="text-blue-600">{formatPrice(grandTotal)}</span>
                  </div>
                </div>
                <button type="submit" disabled={loading}
                  className="w-full py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-md hover:bg-blue-700 disabled:opacity-60 flex items-center justify-center gap-2 transition-colors">
                  {loading ? <Spinner /> : `Place Order · ${formatPrice(grandTotal)}`}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

function FInput({ label, ...props }) {
  return (
    <div>
      <label className="text-xs font-medium text-gray-600 block mb-1">{label}</label>
      <input {...props} className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:border-blue-500 outline-none" />
    </div>
  );
}
