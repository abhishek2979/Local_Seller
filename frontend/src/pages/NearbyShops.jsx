import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getNearbyShops } from '../api/shopAPI';
import { ShopCard } from '../components/Cards';
import { Loader, EmptyState } from '../components/UI';
import { SHOP_CATEGORY_ICONS } from '../utils/helpers';
import useGeoLocation from '../hooks/useGeoLocation';
import toast from 'react-hot-toast';

export default function NearbyShops() {
  const [searchParams]          = useSearchParams();
  const [shops,    setShops]    = useState([]);
  const [loading,  setLoading]  = useState(false);
  const [radius,   setRadius]   = useState(5);
  const [category, setCategory] = useState('');
  const [coords,   setCoords]   = useState(null);
  const [error,    setError]    = useState('');

  const { location, error: geoErr, loading: geoLoading, getLocation } = useGeoLocation();

  // 1. On mount — read lat/lng from URL (passed from Home page)
  useEffect(() => {
    const lat = searchParams.get('lat');
    const lng = searchParams.get('lng');
    if (lat && lng) {
      setCoords({ lat: parseFloat(lat), lng: parseFloat(lng) });
    }
  }, []); // eslint-disable-line

  // 2. When browser geolocation resolves — update coords
  useEffect(() => {
    if (location) setCoords({ lat: location.lat, lng: location.lng });
  }, [location]);

  // 3. Fetch shops whenever coords / radius / category changes
  //    useCallback ensures fetchShops always reads the latest state values
  const fetchShops = useCallback(async (c, r, cat) => {
    if (!c) return;
    setLoading(true);
    setError('');
    try {
      const params = { lat: c.lat, lng: c.lng, radius: r };
      if (cat) params.category = cat;
      const res = await getNearbyShops(params);
      setShops(res.data.data);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to load nearby shops';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (coords) fetchShops(coords, radius, category);
  }, [coords, radius, category, fetchShops]);

  const handleUseLocation = () => {
    if (location) {
      setCoords({ lat: location.lat, lng: location.lng });
    } else {
      getLocation();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Controls bar */}
      <div className="bg-white border-b border-gray-200 sticky top-14 z-30 px-4 py-3">
        <div className="max-w-6xl mx-auto space-y-3">
          <div className="flex items-center justify-between">
            <h1 className="text-base font-bold text-gray-900">Shops Near You</h1>
            <button
              onClick={handleUseLocation}
              disabled={geoLoading}
              className="text-sm text-blue-600 hover:underline disabled:opacity-50"
            >
              {geoLoading
                ? 'Detecting location...'
                : coords
                ? 'Update my location'
                : 'Use my location'}
            </button>
          </div>

          {/* Radius selector */}
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-xs text-gray-500 font-medium">Radius:</span>
            {[1, 2, 5, 10, 20].map(r => (
              <button
                key={r}
                onClick={() => setRadius(r)}
                className={`px-3 py-1 rounded-full text-xs border font-medium transition-colors ${radius === r ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-300 text-gray-600 hover:border-blue-400'}`}
              >
                {r} km
              </button>
            ))}
          </div>

          {/* Category filter */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            <button
              onClick={() => setCategory('')}
              className={`px-3 py-1 rounded-full text-xs border whitespace-nowrap font-medium transition-colors ${category === '' ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-300 text-gray-600'}`}
            >
              All Categories
            </button>
            {Object.keys(SHOP_CATEGORY_ICONS).map(c => (
              <button
                key={c}
                onClick={() => setCategory(c === category ? '' : c)}
                className={`px-3 py-1 rounded-full text-xs border whitespace-nowrap font-medium transition-colors ${category === c ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-300 text-gray-600 hover:border-blue-400'}`}
              >
                {SHOP_CATEGORY_ICONS[c]} {c.split(' ')[0]}
              </button>
            ))}
          </div>

          {/* Status messages */}
          {geoErr && <p className="text-xs text-red-500">{geoErr}</p>}
          {error   && <p className="text-xs text-red-500">{error}</p>}
          {coords  && (
            <p className="text-xs text-gray-400">
              Searching near {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)} within {radius} km
            </p>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 py-6">
        {!coords ? (
          <div className="text-center py-20">
            <p className="text-5xl mb-4">📍</p>
            <h2 className="text-lg font-semibold text-gray-800 mb-1">Location not set</h2>
            <p className="text-sm text-gray-500 mb-6 max-w-xs mx-auto">
              Allow location access so we can find shops near you.
            </p>
            <button
              onClick={handleUseLocation}
              disabled={geoLoading}
              className="px-6 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 disabled:opacity-60 transition-colors"
            >
              {geoLoading ? 'Detecting...' : 'Allow Location Access'}
            </button>
            <p className="text-xs text-gray-400 mt-3">
              Or enter coordinates manually in the fields above.
            </p>
          </div>
        ) : loading ? (
          <Loader message="Finding shops near you..." />
        ) : shops.length === 0 ? (
          <EmptyState
            icon="🏪"
            title={`No shops found within ${radius} km`}
            subtitle="Try increasing the search radius or selecting a different category"
            action={
              <button
                onClick={() => setRadius(r => Math.min(r * 2, 20))}
                className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700"
              >
                Expand to {Math.min(radius * 2, 20)} km
              </button>
            }
          />
        ) : (
          <>
            <p className="text-sm text-gray-500 mb-4">
              Found <span className="font-semibold text-gray-800">{shops.length}</span> shop{shops.length !== 1 ? 's' : ''} within {radius} km
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {shops.map(shop => (
                <ShopCard key={shop._id} shop={shop} userLocation={coords} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
