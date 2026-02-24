import { createContext, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';

const CartContext = createContext(null);
const LS_CART = 'ls_cart';

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [cartShop,  setCartShop]  = useState(null);

  // load cart from localStorage on first render
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LS_CART);
      if (saved) {
        const { items, shop } = JSON.parse(saved);
        setCartItems(items || []);
        setCartShop(shop  || null);
      }
    } catch {
      localStorage.removeItem(LS_CART);
    }
  }, []);

  const persist = (items, shop) => {
    localStorage.setItem(LS_CART, JSON.stringify({ items, shop }));
  };

  const addToCart = (product, shop, quantity = 1) => {
    // enforce single-shop rule - can't mix items from different shops
    if (cartShop && cartShop._id !== shop._id && cartItems.length > 0) {
      toast.error('Your cart has items from another shop. Clear cart first.', { duration: 4000 });
      return false;
    }

    setCartItems(prev => {
      const existing = prev.find(i => i._id === product._id);
      let updated;
      if (existing) {
        updated = prev.map(i =>
          i._id === product._id ? { ...i, quantity: i.quantity + quantity } : i
        );
      } else {
        updated = [...prev, { ...product, quantity }];
      }
      persist(updated, shop);
      return updated;
    });

    if (!cartShop || cartShop._id !== shop._id) setCartShop(shop);
    toast.success(`${product.name} added to cart`);
    return true;
  };

  const removeFromCart = productId => {
    setCartItems(prev => {
      const updated = prev.filter(i => i._id !== productId);
      if (updated.length === 0) {
        setCartShop(null);
        persist([], null);
      } else {
        persist(updated, cartShop);
      }
      return updated;
    });
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity < 1) return removeFromCart(productId);
    setCartItems(prev => {
      const updated = prev.map(i => i._id === productId ? { ...i, quantity } : i);
      persist(updated, cartShop);
      return updated;
    });
  };

  const clearCart = () => {
    setCartItems([]);
    setCartShop(null);
    localStorage.removeItem(LS_CART);
  };

  const cartTotal = cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const cartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider value={{
      cartItems, cartShop, cartTotal, cartCount,
      addToCart, removeFromCart, updateQuantity, clearCart,
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
};
