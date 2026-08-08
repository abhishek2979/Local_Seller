import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getShop } from '../api/shopAPI';
import { ProductCard } from '../components/Cards';
import { Loader, EmptyState } from '../components/UI';
import ReviewSection, { StarDisplay } from '../components/ReviewSection';
import { useCart } from '../context/CartContext';
import { getImageUrl, SHOP_CATEGORY_ICONS } from '../utils/helpers';
import toast from 'react-hot-toast';

export default function ShopDetails() {
  const { id }   = useParams();
  const navigate = useNavigate();
  const { cartCount, cartShop } = useCart();

  const [shop,      setShop]      = useState(null);
  const [products,  setProducts]  = useState([]);
  const [filtered,  setFiltered]  = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [search,    setSearch]    = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [showQR,    setShowQR]    = useState(false);
  const [shopImgErr, setShopImgErr] = useState(false);

  useEffect(() => {
    getShop(id)
      .then(r => {
        setShop(r.data.data.shop);
        setProducts(r.data.data.products);
        setFiltered(r.data.data.products);
      })
      .catch(() => toast.error('Shop not found'))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    let list = products;
    if (catFilter !== 'All') list = list.filter(p => p.category === catFilter);
    if (search.trim())       list = list.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));
    setFiltered(list);
  }, [search, catFilter, products]);

  if (loading) return <Loader />;
  if (!shop)   return (
    <EmptyState icon="🏪" title="Shop not found"
      action={<button onClick={() => navigate(-1)} className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm">Go back</button>}
    />
  );

  const categories = ['All', ...new Set(products.map(p => p.category).filter(Boolean))];
  const icon       = SHOP_CATEGORY_ICONS[shop.category] || '🏪';

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Shop header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-5">
          <div className="flex gap-4 items-start">
            {/* Shop image / icon */}
            <div className="w-16 h-16 rounded-lg bg-gray-100 overflow-hidden shrink-0 flex items-center justify-center">
              {shop.shopImage && !shopImgErr
  ? <img src={getImageUrl(shop.shopImage)} alt={shop.shopName} className="w-full h-full object-cover" onError={() => setShopImgErr(true)} />
  : <span className="text-3xl">{icon}</span>
}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-bold text-gray-900">{shop.shopName}</h1>
                <span className={`text-xs px-2 py-0.5 rounded font-medium ${shop.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                  {shop.isActive ? 'Open' : 'Closed'}
                </span>
              </div>

              <p className="text-sm text-gray-500 capitalize mt-0.5">{shop.category}</p>
              <p className="text-sm text-gray-500">{shop.location.address}{shop.location.city ? `, ${shop.location.city}` : ''}</p>

              {/* Rating summary */}
              {shop.rating > 0 && (
                <div className="flex items-center gap-1.5 mt-1">
                  <StarDisplay rating={Math.round(shop.rating)} />
                  <span className="text-sm font-semibold text-gray-700">{shop.rating.toFixed(1)}</span>
                  <span className="text-xs text-gray-400">({shop.totalRatings} review{shop.totalRatings !== 1 ? 's' : ''})</span>
                </div>
              )}

              <div className="flex gap-3 mt-2 text-sm flex-wrap">
                {shop.paymentMethods?.cashOnDelivery && (
                  <span className="text-gray-600">Cash on Delivery</span>
                )}
                {shop.paymentMethods?.qrCode && (
                  <button onClick={() => setShowQR(true)} className="text-blue-600 hover:underline">
                    View QR Code
                  </button>
                )}
                {shop.seller?.phone && (
                  <a href={`tel:${shop.seller.phone}`} className="text-blue-600 hover:underline">
                    {shop.seller.phone}
                  </a>
                )}
              </div>
            </div>

            {/* Go to cart */}
            {cartShop?._id === shop._id && cartCount > 0 && (
              <button onClick={() => navigate('/cart')}
                className="shrink-0 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors">
                Cart ({cartCount})
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">
        {!shop.isActive && (
          <div className="mb-4 bg-yellow-50 border border-yellow-200 text-yellow-800 text-sm px-4 py-2.5 rounded-md">
            This shop is currently closed. You can browse but cannot place orders.
          </div>
        )}

        {/* Product search + category filter */}
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder={`Search in ${shop.shopName}...`}
          className="w-full sm:max-w-sm px-3 py-2 border border-gray-300 rounded-md text-sm focus:border-blue-500 outline-none bg-white mb-4"
        />

        {categories.length > 1 && (
          <div className="flex gap-2 mb-4 flex-wrap">
            {categories.map(c => (
              <button key={c} onClick={() => setCatFilter(c)}
                className={`px-3 py-1 rounded-full text-xs border font-medium transition-colors ${catFilter === c ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-300 text-gray-600 hover:border-blue-400'}`}>
                {c}
              </button>
            ))}
          </div>
        )}

        {/* Products grid */}
        {filtered.length === 0
          ? <EmptyState icon="📦" title="No products found" subtitle="Try a different search or category" />
          : <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
              {filtered.map(p => <ProductCard key={p._id} product={p} shop={shop} />)}
            </div>
        }
        <ReviewSection shopId={shop._id} />
      </div>

      {/* QR Modal */}
      {showQR && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowQR(false)}>
          <div className="bg-white rounded-lg p-6 text-center max-w-xs w-full" onClick={e => e.stopPropagation()}>
            <h3 className="font-semibold text-gray-900 mb-1">Payment QR Code</h3>
            <p className="text-sm text-gray-500 mb-4">{shop.shopName}</p>
            <img src={getImageUrl(shop.paymentMethods.qrCode)} alt="QR Code" className="w-44 h-44 object-contain mx-auto border rounded-lg p-2" />
            <p className="text-xs text-gray-400 mt-3">Scan to pay via UPI</p>
            <button onClick={() => setShowQR(false)} className="mt-4 px-5 py-2 bg-gray-100 text-gray-700 text-sm rounded-md hover:bg-gray-200">
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
