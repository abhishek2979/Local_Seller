import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMyOrders, cancelOrder } from '../api/productAPI';
import { Loader, EmptyState } from '../components/UI';
import { formatPrice, getImageUrl, ORDER_STATUS_LABEL } from '../utils/helpers';
import toast from 'react-hot-toast';

export default function OrderHistory() {
  const [orders,   setOrders]   = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [expanded, setExpanded] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    getMyOrders()
      .then(r => setOrders(r.data.data))
      .catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false));
  }, []);

  const handleCancel = async id => {
    if (!confirm('Cancel this order?')) return;
    try {
      const r = await cancelOrder(id, { reason: 'Cancelled by customer' });
      setOrders(p => p.map(o => o._id === id ? r.data.data : o));
      toast.success('Order cancelled');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  if (loading) return <Loader message="Loading orders..." />;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-xl font-bold text-gray-900 mb-6">My Orders</h1>

        {orders.length === 0 ? (
          <EmptyState icon="📦" title="No orders yet" subtitle="Your orders will appear here"
            action={<button onClick={() => navigate('/')} className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700">Start Shopping</button>} />
        ) : (
          <div className="space-y-3">
            {orders.map(order => {
              const si        = ORDER_STATUS_LABEL[order.orderStatus] || { label: order.orderStatus, color: 'bg-gray-100 text-gray-700' };
              const isOpen    = expanded === order._id;
              const canCancel = ['pending','confirmed'].includes(order.orderStatus);
              const STEPS     = ['pending','confirmed','processing','out_for_delivery','delivered'];
              const currIdx   = STEPS.indexOf(order.orderStatus);

              return (
                <div key={order._id} className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                  <button onClick={() => setExpanded(isOpen ? null : order._id)}
                    className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-gray-50 transition-colors text-left">
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-sm font-semibold text-gray-900">{order.shop?.shopName || 'Shop'}</span>
                        <span className={`text-xs font-medium px-2 py-0.5 rounded ${si.color}`}>{si.label}</span>
                      </div>
                      <p className="text-xs text-gray-500">
                        {new Date(order.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}
                        {' · '}{order.items.length} item{order.items.length > 1 ? 's' : ''}
                        {' · '}<span className="font-semibold text-gray-700">{formatPrice(order.totalAmount)}</span>
                      </p>
                    </div>
                    <span className="text-gray-400 text-sm">{isOpen ? '▲' : '▼'}</span>
                  </button>

                  {isOpen && (
                    <div className="border-t border-gray-100 px-4 pb-4 pt-3">
                      {/* Progress bar */}
                      {order.orderStatus !== 'cancelled' && (
                        <div className="mb-4">
                          <div className="flex items-center">
                            {STEPS.map((s, i) => (
                              <div key={s} className="flex items-center flex-1">
                                <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${currIdx >= i ? 'bg-blue-600' : 'bg-gray-200'}`} />
                                {i < STEPS.length - 1 && <div className={`h-0.5 flex-1 ${currIdx > i ? 'bg-blue-600' : 'bg-gray-200'}`} />}
                              </div>
                            ))}
                          </div>
                          <div className="flex justify-between text-[10px] text-gray-400 mt-1">
                            <span>Placed</span><span>Confirmed</span><span>Preparing</span><span>On way</span><span>Delivered</span>
                          </div>
                        </div>
                      )}

                      {/* Items */}
                      <div className="space-y-2 mb-3">
                        {order.items.map((item, i) => (
                          <div key={i} className="flex items-center gap-3 py-1.5 border-b border-gray-50 last:border-0">
                            <div className="w-9 h-9 bg-gray-100 rounded overflow-hidden shrink-0 flex items-center justify-center">
                              {item.image ? <img src={getImageUrl(item.image)} alt="" className="w-full h-full object-cover" /> : <span className="text-sm">📦</span>}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm text-gray-900 truncate">{item.name}</p>
                              <p className="text-xs text-gray-500">{formatPrice(item.price)} × {item.quantity} {item.unit}</p>
                            </div>
                            <p className="text-sm font-semibold">{formatPrice(item.price * item.quantity)}</p>
                          </div>
                        ))}
                      </div>

                      {/* Details */}
                      <div className="bg-gray-50 rounded-md p-3 text-sm mb-3 space-y-1">
                        <div className="flex justify-between font-semibold">
                          <span>Total</span><span className="text-blue-600">{formatPrice(order.totalAmount)}</span>
                        </div>
                        <div className="flex justify-between text-gray-600 text-xs">
                          <span>Payment</span><span>{order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'QR Payment'}</span>
                        </div>
                        <div className="flex justify-between text-gray-600 text-xs">
                          <span>Deliver to</span><span className="text-right">{order.deliveryAddress?.street}, {order.deliveryAddress?.city}</span>
                        </div>
                        <p className="text-[10px] text-gray-400 font-mono pt-1">Order ID: {order._id.slice(-12).toUpperCase()}</p>
                      </div>

                      {canCancel && (
                        <button onClick={() => handleCancel(order._id)}
                          className="w-full py-2 border border-red-300 text-red-600 text-sm font-medium rounded-md hover:bg-red-50 transition-colors">
                          Cancel Order
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
