import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { searchProducts, searchShops } from '../api/productAPI';
import { ShopCard } from '../components/Cards';
import { ProductCard } from '../components/Cards';
import { Loader, EmptyState } from '../components/UI';
import { SHOP_CATEGORY_ICONS } from '../utils/helpers';
import useGeoLocation from '../hooks/useGeoLocation';

export default function SearchResults() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const q        = searchParams.get('q')        || '';
  const catParam = searchParams.get('category') || '';
  const tabParam = searchParams.get('tab')      || 'products';

  const [query,    setQuery]    = useState(q);
  const [tab,      setTab]      = useState(tabParam);
  const [category, setCategory] = useState(catParam);
  const [products, setProducts] = useState([]);
  const [shops,    setShops]    = useState([]);
  const [loading,  setLoading]  = useState(false);
  const [nearby,   setNearby]   = useState(false);
  const { location, getLocation, loading: locLoading } = useGeoLocation();

  useEffect(() => { if (q || catParam) search(); }, [q, catParam, tab, nearby, location]);

  const search = async () => {
    setLoading(true);
    try {
      const p = {};
      if (q)        p.q        = q;
      if (catParam) p.category = catParam;
      if (nearby && location) { p.lat = location.lat; p.lng = location.lng; p.radius = 10; }

      if (tab === 'products') {
        const r = await searchProducts(p); setProducts(r.data.data);
      } else {
        const r = await searchShops(p); setShops(r.data.data);
      }
    } catch { } finally { setLoading(false); }
  };

  const handleSearch = e => {
    e.preventDefault();
    const newP = {};
    if (query.trim()) newP.q = query.trim();
    if (category)     newP.category = category;
    newP.tab = tab;
    setSearchParams(newP);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Search bar */}
      <div className="bg-white border-b border-gray-200 sticky top-14 z-30 px-4 py-3">
        <div className="max-w-6xl mx-auto space-y-3">
          <form onSubmit={handleSearch} className="flex gap-2">
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search products or shops..."
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:border-blue-500 outline-none" />
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700">Search</button>
          </form>

          <div className="flex items-center gap-4 flex-wrap">
            {/* Tab */}
            <div className="flex border border-gray-300 rounded-md overflow-hidden text-sm">
              {[['products','Products'],['shops','Shops']].map(([t, l]) => (
                <button key={t} onClick={() => { setTab(t); setSearchParams({ ...Object.fromEntries(searchParams), tab: t }); }}
                  className={`px-4 py-1.5 font-medium transition-colors ${tab === t ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
                  {l}
                </button>
              ))}
            </div>

            {/* Nearby toggle */}
            <button onClick={() => { if (!nearby && !location) getLocation(); setNearby(!nearby); }} disabled={locLoading}
              className={`px-3 py-1.5 text-xs border rounded-md font-medium transition-colors ${nearby ? 'bg-blue-50 border-blue-400 text-blue-700' : 'border-gray-300 text-gray-600 hover:border-blue-300'}`}>
              {locLoading ? 'Getting location...' : nearby ? 'Nearby: ON' : 'Nearby only'}
            </button>
          </div>

          {/* Category pills */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            <button onClick={() => setCategory('')}
              className={`px-2.5 py-1 rounded-full text-xs border whitespace-nowrap font-medium ${category === '' ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-300 text-gray-600'}`}>
              All
            </button>
            {Object.keys(SHOP_CATEGORY_ICONS).slice(0,8).map(c => (
              <button key={c} onClick={() => setCategory(c === category ? '' : c)}
                className={`px-2.5 py-1 rounded-full text-xs border whitespace-nowrap font-medium transition-colors ${category === c ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-300 text-gray-600 hover:border-blue-400'}`}>
                {c.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">
        {(q || catParam) && !loading && (
          <p className="text-sm text-gray-500 mb-4">
            {tab === 'products' ? products.length : shops.length} results for "{q || catParam}"
          </p>
        )}

        {loading ? <Loader />
        : !q && !catParam ? <EmptyState icon="🔍" title="Search for something" subtitle="Type a product name or shop name above" />
        : tab === 'products' && products.length === 0 ? <EmptyState icon="📦" title="No products found" subtitle={`No results for "${q}"`} />
        : tab === 'shops'    && shops.length    === 0 ? <EmptyState icon="🏪" title="No shops found"    subtitle={`No shops match "${q}"`} />
        : tab === 'products'
          ? <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
              {products.map(p => <ProductCard key={p._id} product={p} shop={p.shop} />)}
            </div>
          : <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {shops.map(s => <ShopCard key={s._id} shop={s} userLocation={location} />)}
            </div>
        }
      </div>
    </div>
  );
}
