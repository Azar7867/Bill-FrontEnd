import { useStateContext } from '../context/AppContext';
import { Plus } from 'lucide-react';
import { motion } from 'framer-motion';

const ProductCard = ({ product }) => {
  const { addToCart } = useStateContext();
  const inStock = product.stock > 0;

  return (
    <motion.div 
      whileHover={{ y: -5, scale: 1.02 }}
      className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 dark:border-gray-700"
    >
      <div className="h-48 bg-gray-100 dark:bg-gray-700 relative overflow-hidden">
        {product.image ? (
          <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
        )}
        <div className="absolute top-2 right-2">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${inStock ? 'bg-agri-lime/20 text-agri-dark' : 'bg-red-100 text-red-800'}`}>
            {inStock ? `In Stock (${product.stock})` : 'Out of Stock'}
          </span>
        </div>
      </div>
      <div className="p-5">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white truncate">{product.name}</h3>
        <div className="flex justify-between items-center mt-4">
          <span className="text-xl font-bold text-agri-green">₹{product.price.toFixed(2)}</span>
          <button 
            disabled={!inStock}
            onClick={() => addToCart(product)}
            className={`flex items-center gap-1 px-4 py-2 rounded-xl text-white font-medium transition ${inStock ? 'bg-agri-green hover:bg-agri-dark' : 'bg-gray-400 cursor-not-allowed'}`}
          >
            <Plus size={18} /> Add
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;
