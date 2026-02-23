import { useState, useCallback } from 'react';

const useGeoLocation = () => {
  const [location, setLocation] = useState(null);
  const [error,    setError]    = useState(null);
  const [loading,  setLoading]  = useState(false);

  const getLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }

    setLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      pos => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLoading(false);
      },
      err => {
        let msg = 'Could not get your location.';
        if (err.code === 1) msg = 'Location access denied. Please allow it in browser settings.';
        if (err.code === 2) msg = 'Location unavailable. Check your GPS or network.';
        if (err.code === 3) msg = 'Location request timed out. Try again.';
        setError(msg);
        setLoading(false);
        // console.log('Geolocation error:', err.code, err.message);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }, []);

  const clearLocation = () => setLocation(null);

  return { location, error, loading, getLocation, clearLocation };
};

export default useGeoLocation;
