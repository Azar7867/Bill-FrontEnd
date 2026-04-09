import { useStateContext } from '../context/AppContext';
import { Plus } from 'lucide-react';
import { motion } from 'framer-motion';

const ProductCard = ({ product }) => {
  const { addToCart } = useStateContext();
  const inStock = product.stock > 0;

  return (
    <motion.div 
      whileHover={{ y: -8, scale: 1.01 }}
      className="bg-white dark:bg-gray-800 rounded-[32px] shadow-sm hover:shadow-2xl hover:shadow-agri-green/10 transition-all duration-500 overflow-hidden border border-gray-100 dark:border-gray-700 group"
    >
      <div className="h-56 bg-gray-100 dark:bg-gray-700 relative overflow-hidden">
        {product.image ? (
          <img src={product.image} alt={product.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
        )}
        <div className="absolute top-4 right-4">
          <span className={`px-3 py-1.5 rounded-2xl text-[10px] font-bold uppercase tracking-widest backdrop-blur-md shadow-lg ${inStock ? 'bg-white/90 text-agri-green' : 'bg-red-500/90 text-white'}`}>
            {inStock ? 'In Stock' : 'Sold Out'}
          </span>
        </div>
      </div>
      <div className="p-6">
        <h3 className="text-lg font-bold text-gray-800 dark:text-white group-hover:text-agri-green transition-colors line-clamp-1">{product.name}</h3>
        <p className="text-xs text-gray-500 mt-1">{product.stock} available units</p>
        <div className="flex justify-between items-center mt-6">
          <div className="flex flex-col">
            <span className="text-[10px] text-gray-400 font-bold uppercase">Price</span>
            <span className="text-2xl font-black text-gray-900 dark:text-white">₹{product.price.toFixed(2)}</span>
          </div>
          <button 
            disabled={!inStock}
            onClick={() => addToCart(product)}
            className={`flex items-center justify-center w-12 h-12 rounded-2xl text-white shadow-lg transition-all transform active:scale-95 ${inStock ? 'bg-gradient-to-br from-agri-green to-emerald-600 hover:shadow-agri-green/30' : 'bg-gray-300 cursor-not-allowed shadow-none'}`}
          >
            <Plus size={24} />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;
