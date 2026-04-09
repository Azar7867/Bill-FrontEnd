import { useStateContext } from '../context/AppContext';
import { ShoppingCart, Leaf, Moon, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';

const Navbar = () => {
  const { cart, setCartOpen, darkMode, setDarkMode } = useStateContext();
  const cartItemCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <nav className="glassmorphism sticky top-0 z-40 bg-white/80 dark:bg-gray-900/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="flex items-center gap-2 text-agri-green">
            <Leaf size={32} />
            <span className="font-bold text-2xl tracking-tight text-agri-dark dark:text-white">Grow<span className="text-agri-green">Bill</span></span>
          </Link>
          <div className="flex items-center gap-4">
            <button onClick={() => setDarkMode(!darkMode)} className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition">
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button onClick={() => setCartOpen(true)} className="relative p-2 text-gray-600 dark:text-gray-300 hover:bg-agri-green/10 rounded-full transition">
              <ShoppingCart size={24} />
              {cartItemCount > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 bg-agri-lime rounded-full">
                  {cartItemCount}
                </span>
              )}
            </button>
            <Link to="/admin" className="text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-agri-green transition">
              Admin
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
