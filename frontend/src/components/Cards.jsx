import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { getImageUrl, formatPrice, calculateDistance, formatDistance, SHOP_CATEGORY_ICONS } from '../utils/helpers';

export function ShopCard({ shop, userLocation }) {
  const [imgError, setImgError] = useState(false);
  const icon = SHOP_CATEGORY_ICONS[shop.category] || '🏪';
  const img  = getImageUrl(shop.shopImage);
  const dist = userLocation
    ? calculateDistance(userLocation.lat, userLocation.lng, shop.location.coordinates[1], shop.location.coordinates[0])
    : null;

  return (
    <Link to={`/shop/${shop._id}`} className="block bg-white border border-gray-200 rounded-lg hover:border-blue-400 hover:shadow-md transition-all">
      <div className="h-36 bg-gray-100 rounded-t-lg overflow-hidden flex items-center justify-center">
       {img && !imgError
  ? <img
      src={img}
      alt={shop.shopName}
      className="w-full h-full object-cover"
      onError={() => setImgError(true)}
    />
  : <span className="text-4xl">{icon}</span>
}
      </div>
      <div className="p-3">
        <div className="flex items-start justify-between gap-1">
          <p className="font-semibold text-gray-900 text-sm leading-snug">{shop.shopName}</p>
          <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium shrink-0 ${shop.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
            {shop.isActive ? 'Open' : 'Closed'}
          </span>
        </div>
        <p className="text-xs text-blue-600 mt-0.5 capitalize">{shop.category}</p>
        <p className="text-xs text-gray-500 mt-0.5 truncate">{shop.location.address}</p>

        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-2">
            {/* Star rating */}
            {shop.rating > 0 && (
              <span className="text-xs text-gray-600 flex items-center gap-0.5">
                <span className="text-yellow-400">★</span>
                {shop.rating.toFixed(1)}
                <span className="text-gray-400">({shop.totalRatings})</span>
              </span>
            )}
            <div className="flex gap-1">
              {shop.paymentMethods?.cashOnDelivery && <span className="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">COD</span>}
              {shop.paymentMethods?.qrCode         && <span className="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">QR</span>}
            </div>
          </div>
          {dist !== null && <span className="text-[10px] text-gray-500">{formatDistance(dist)}</span>}
        </div>
      </div>
    </Link>
  );
}

export function ProductCard({ product, shop }) {
  const [imgError, setImgError] = useState(false);
  const { addToCart, cartItems, updateQuantity, removeFromCart } = useCart();
  const [added, setAdded] = useState(false);
  const img      = getImageUrl(product.image);
  const cartItem = cartItems.find(i => i._id === product._id);
  const qty      = cartItem?.quantity || 0;
  const discount = product.mrp > product.price
    ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
    : null;

  const handleAdd = () => {
    if (!shop) return;
    addToCart(product, shop);
    setAdded(true);
    setTimeout(() => setAdded(false), 1000);
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      <div className="relative h-32 bg-gray-50 flex items-center justify-center">
      {img && !imgError
  ? <img
      src={img}
      alt={product.name}
      className="w-full h-full object-cover"
      onError={() => setImgError(true)}
    />
  : <span className="text-3xl text-gray-300">📦</span>
}
        {discount && (
          <span className="absolute top-1.5 left-1.5 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
            {discount}% off
          </span>
        )}
        {!product.isAvailable && (
          <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
            <span className="text-xs text-gray-500 font-medium">Out of stock</span>
          </div>
        )}
      </div>
      <div className="p-3">
        <p className="text-sm font-medium text-gray-900 leading-snug line-clamp-2">{product.name}</p>
        {product.category && <p className="text-[11px] text-gray-400 mt-0.5">{product.category}</p>}
        <div className="flex items-baseline gap-1.5 mt-1">
          <span className="font-bold text-gray-900">{formatPrice(product.price)}</span>
          <span className="text-[11px] text-gray-400">/{product.unit}</span>
          {product.mrp > product.price && (
            <span className="text-[11px] text-gray-400 line-through ml-auto">{formatPrice(product.mrp)}</span>
          )}
        </div>

        {product.isAvailable ? (
          qty > 0 ? (
            <div className="flex items-center justify-between mt-2 border border-blue-200 rounded">
              <button
                onClick={() => qty === 1 ? removeFromCart(product._id) : updateQuantity(product._id, qty - 1)}
                className="px-3 py-1 text-blue-600 hover:bg-blue-50 font-bold text-base">−</button>
              <span className="text-sm font-semibold text-blue-700">{qty}</span>
              <button
                onClick={() => addToCart(product, shop)}
                className="px-3 py-1 text-blue-600 hover:bg-blue-50 font-bold text-base">+</button>
            </div>
          ) : (
            <button onClick={handleAdd}
              className="mt-2 w-full py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded transition-colors">
              {added ? 'Added!' : 'Add to Cart'}
            </button>
          )
        ) : (
          <button disabled className="mt-2 w-full py-1.5 bg-gray-100 text-gray-400 text-sm rounded cursor-not-allowed">
            Unavailable
          </button>
        )}
      </div>
    </div>
  );
}
