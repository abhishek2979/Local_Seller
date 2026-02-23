export const formatPrice    = p => `₹${Number(p).toLocaleString('en-IN')}`;
export const formatCurrency = a => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(a);

export const calculateDistance = (lat1, lng1, lat2, lng2) => {
  const R = 6371, dLat = (lat2-lat1)*Math.PI/180, dLng = (lng2-lng1)*Math.PI/180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLng/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
};

export const formatDistance = km => km < 1 ? `${Math.round(km*1000)} m` : `${km.toFixed(1)} km`;

export const getImageUrl = path => {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${path}`;
};

export const getInitials = (name='') => name.split(' ').slice(0,2).map(w=>w[0]?.toUpperCase()).join('');

export const ORDER_STATUS_LABEL = {
  pending:          { label: 'Pending',         color: 'bg-yellow-100 text-yellow-800' },
  confirmed:        { label: 'Confirmed',        color: 'bg-blue-100 text-blue-800'    },
  processing:       { label: 'Processing',       color: 'bg-indigo-100 text-indigo-800'},
  out_for_delivery: { label: 'Out for Delivery', color: 'bg-orange-100 text-orange-800'},
  delivered:        { label: 'Delivered',        color: 'bg-green-100 text-green-700'  },
  cancelled:        { label: 'Cancelled',        color: 'bg-red-100 text-red-700'      },
};

export const SHOP_CATEGORY_ICONS = {
  'grocery':             '🛒',
  'vegetables & fruits': '🥦',
  'dairy & bakery':      '🧀',
  'meat & poultry':      '🍖',
  'electronics':         '📱',
  'clothing & fashion':  '👗',
  'hardware & tools':    '🔧',
  'pharmacy & health':   '💊',
  'stationery & books':  '📚',
  'restaurant & food':   '🍽️',
  'beauty & cosmetics':  '💄',
  'other':               '🏪',
};
