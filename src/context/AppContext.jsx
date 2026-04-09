import { createContext, useState, useEffect, useContext } from 'react';
import toast from 'react-hot-toast';

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find(item => item._id === product._id);
      if (existing) {
        if(existing.quantity >= product.stock) {
            toast.error('Not enough stock available');
            return prev;
        }
        return prev.map(item => item._id === product._id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      if(product.stock <= 0) {
          toast.error('Out of stock');
          return prev;
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setCartOpen(true);
    toast.success(`${product.name} added to bill`);
  };

  const removeFromCart = (id) => {
    setCart((prev) => prev.filter(item => item._id !== id));
  };

  const updateQuantity = (id, amount, stock) => {
    setCart((prev) => {
      return prev.map(item => {
        if (item._id === id) {
          const newQty = item.quantity + amount;
          if (newQty < 1) return item;
          if (newQty > stock) {
              toast.error('Cannot exceed available stock');
              return item;
          }
          return { ...item, quantity: newQty };
        }
        return item;
      });
    });
  };
  
  const clearCart = () => setCart([]);

  return (
    <AppContext.Provider value={{
      cart, addToCart, removeFromCart, updateQuantity, clearCart,
      cartOpen, setCartOpen,
      darkMode, setDarkMode
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useStateContext = () => useContext(AppContext);
