import { createContext, useContext, useEffect, useState } from 'react';
import { loginUser, loginSeller, registerUser, registerSeller } from '../api/authAPI';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);
const LS_TOKEN   = 'ls_token';
const LS_USER    = 'ls_user';

export const AuthProvider = ({ children }) => {
  const [user,    setUser]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token    = localStorage.getItem(LS_TOKEN);
    const userData = localStorage.getItem(LS_USER);
    if (token && userData) {
      try { setUser(JSON.parse(userData)); } catch { clearSession(); }
    }
    setLoading(false);
  }, []);

  const saveSession = (token, userObj) => {
    localStorage.setItem(LS_TOKEN, token);
    localStorage.setItem(LS_USER, JSON.stringify(userObj));
    setUser(userObj);
  };

  const clearSession = () => {
    localStorage.removeItem(LS_TOKEN);
    localStorage.removeItem(LS_USER);
    setUser(null);
  };

  // Keep localStorage in sync when setUser is called externally (e.g. profile update)
  const updateUser = (updater) => {
    setUser(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      localStorage.setItem(LS_USER, JSON.stringify(next));
      return next;
    });
  };

  const signUpUser = async (formData) => {
    const res = await registerUser(formData);
    saveSession(res.data.token, { ...res.data.user, role: 'user' });
    toast.success(`Welcome, ${res.data.user.name}!`);
    return res.data;
  };

  const signInUser = async (formData) => {
    const res = await loginUser(formData);
    saveSession(res.data.token, { ...res.data.user, role: 'user' });
    toast.success(`Welcome back, ${res.data.user.name}!`);
    return res.data;
  };

  const signUpSeller = async (formData) => {
    const res = await registerSeller(formData);
    saveSession(res.data.token, { ...res.data.seller, role: 'seller' });
    toast.success('Shop registered successfully!');
    return res.data;
  };

  const signInSeller = async (formData) => {
    const res = await loginSeller(formData);
    saveSession(res.data.token, { ...res.data.seller, role: 'seller' });
    toast.success(`Welcome back, ${res.data.seller.name}!`);
    return res.data;
  };

  const logout = () => {
    clearSession();
    toast.success('Logged out successfully');
  };

  const isLoggedIn = !!user;
  const isSeller   = user?.role === 'seller';
  const isUser     = user?.role === 'user';

  return (
    <AuthContext.Provider value={{
      user, loading,
      isLoggedIn, isSeller, isUser,
      signUpUser, signInUser,
      signUpSeller, signInSeller,
      logout,
      setUser: updateUser,   // exposed so Profile page can update name/address in navbar
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
