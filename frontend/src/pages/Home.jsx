import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllShops } from '../api/shopAPI';
import { ShopCard } from '../components/Cards';
import { Loader } from '../components/UI';
import useGeoLocation from '../hooks/useGeoLocation';

const CATEGORIES = ['grocery','vegetables & fruits','dairy & bakery','electronics','clothing & fashion','pharmacy & health','hardware & tools','restaurant & food'];

export default function Home() {
  const [shops,   setShops]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [query,   setQuery]   = useState('');
  const navigate  = useNavigate();
  const { location, getLocation, loading: locLoading } = useGeoLocation();

  useEffect(() => {
    getAllShops({ limit: 8 })
      .then(r => setShops(r.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (location) navigate(`/nearby?lat=${location.lat}&lng=${location.lng}`);
  }, [location]);

  const handleSearch = e => {
    e.preventDefault();
    if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Hero */}
      <div className="bg-blue-600 text-white py-14 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-3xl sm:text-4xl font-bold mb-2">Buy from local shops near you</h1>
          <p className="text-blue-100 mb-6 text-sm">Find grocery, vegetables, medicines and more from shops in your area.</p>
          <form onSubmit={handleSearch} className="flex max-w-lg mx-auto">
            <input
              value={query} onChange={e => setQuery(e.target.value)}
              placeholder="Search for rice, vegetables, medicine..."
              className="flex-1 px-4 py-2.5 text-gray-800 text-sm rounded-l-md focus:outline-none"
            />
            <button type="submit" className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold rounded-r-md transition-colors">
              Search
            </button>
          </form>
          <button
            onClick={getLocation} disabled={locLoading}
            className="mt-4 text-blue-200 hover:text-white text-sm underline underline-offset-2 disabled:opacity-60"
          >
            {locLoading ? 'Detecting location...' : 'Find shops near my location'}
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 space-y-10">

        {/* Categories */}
        <section>
          <h2 className="text-base font-semibold text-gray-800 mb-3">Browse by Category</h2>
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
            {CATEGORIES.map(cat => (
              <button key={cat} onClick={() => navigate(`/search?category=${encodeURIComponent(cat)}`)}
                className="flex flex-col items-center gap-1 py-3 px-1 bg-white border border-gray-200 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors text-center">
                <span className="text-xs text-gray-600 leading-tight capitalize">{cat.split(' ')[0]}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Shops */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-gray-800">Shops</h2>
            <button onClick={() => navigate('/search')} className="text-sm text-blue-600 hover:underline">View all</button>
          </div>
          {loading ? <Loader /> : shops.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <p className="text-4xl mb-2">🏪</p>
              <p className="text-sm">No shops yet. Be the first to register!</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {shops.map(shop => <ShopCard key={shop._id} shop={shop} />)}
            </div>
          )}
        </section>
      </div>

      {/* Seller CTA */}
      <div className="bg-gray-800 text-white py-10 px-4 text-center">
        <h2 className="text-xl font-bold mb-1">Own a local shop?</h2>
        <p className="text-gray-400 text-sm mb-4">Register your shop and start selling online for free.</p>
        <button onClick={() => navigate('/seller/register')}
          className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-md transition-colors">
          Register Your Shop
        </button>
      </div>
    </div>
  );
}
