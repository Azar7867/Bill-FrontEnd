import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import { LogOut, Package, Receipt, Plus, Trash2, Edit, X } from 'lucide-react';
import { motion } from 'framer-motion';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [products, setProducts] = useState([]);
  const [bills, setBills] = useState([]);
  
  // Product Form State
  const [showProductForm, setShowProductForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentProductId, setCurrentProductId] = useState(null);
  const [formData, setFormData] = useState({ name: '', price: '', stock: '', image: '' });
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const admin = localStorage.getItem('adminToken');
    if (!admin) {
      navigate('/admin');
    } else {
      fetchData();
    }
  }, [navigate]);

  const fetchData = async () => {
    try {
      const [prodRes, billRes] = await Promise.all([
        api.get('/products'),
        api.get('/bills')
      ]);
      setProducts(prodRes.data);
      setBills(billRes.data);
    } catch (error) {
      if(error.response?.status === 401) {
        localStorage.removeItem('adminToken');
        navigate('/admin');
      } else {
        toast.error('Failed to fetch data');
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/admin');
  };

  // Stats
  const totalRevenue = bills.reduce((acc, bill) => acc + bill.totalAmount, 0);
  const totalProductsSold = bills.reduce((acc, bill) => acc + bill.products.reduce((acc2, p) => acc2 + p.quantity, 0), 0);

  // File Upload Handler
  const uploadFileHandler = async (e) => {
    const file = e.target.files[0];
    const formData = new FormData();
    formData.append('image', file);
    setUploading(true);

    try {
      const config = { headers: { 'Content-Type': 'multipart/form-data' } };
      const { data } = await api.post('/upload', formData, config);
      setFormData({ ...formData, image: `https://bill-backend-8alq.onrender.com${data}` });
      setUploading(false);
    } catch (error) {
      toast.error('Image upload failed');
      setUploading(false);
    }
  };

  const submitProduct = async (e) => {
    e.preventDefault();
    try {
      if (editMode) {
        await api.put(`/products/${currentProductId}`, formData);
        toast.success('Product updated');
      } else {
        await api.post('/products', formData);
        toast.success('Product added');
      }
      setShowProductForm(false);
      setFormData({ name: '', price: '', stock: '', image: '' });
      setEditMode(false);
      fetchData();
    } catch (error) {
      toast.error('Operation failed');
    }
  };

  const deleteProduct = async (id) => {
    if (window.confirm('Delete this product?')) {
      try {
        await api.delete(`/products/${id}`);
        toast.success('Product deleted');
        fetchData();
      } catch (error) {
        toast.error('Delete failed');
      }
    }
  };

  const openEdit = (product) => {
    setFormData({ name: product.name, price: product.price, stock: product.stock, image: product.image });
    setCurrentProductId(product._id);
    setEditMode(true);
    setShowProductForm(true);
  };

  const deleteBill = async (id) => {
    if (window.confirm('Delete this bill?')) {
      try {
        await api.delete(`/bills/${id}`);
        toast.success('Bill deleted');
        fetchData();
      } catch (error) {
        toast.error('Delete failed');
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
        <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition">
          <LogOut size={18} /> Logout
        </button>
      </div>

      <div className="flex space-x-4 mb-8 border-b border-gray-200 dark:border-gray-700 pb-2">
        <button 
          onClick={() => setActiveTab('overview')} 
          className={`pb-2 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === 'overview' ? 'border-agri-green text-agri-green' : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'}`}
        >
          Overview
        </button>
        <button 
          onClick={() => setActiveTab('products')} 
          className={`pb-2 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === 'products' ? 'border-agri-green text-agri-green' : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'}`}
        >
          Manage Products
        </button>
        <button 
          onClick={() => setActiveTab('bills')} 
          className={`pb-2 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === 'bills' ? 'border-agri-green text-agri-green' : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'}`}
        >
          Billing Records
        </button>
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Stats Cards Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <motion.div whileHover={{ y: -5 }} className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-3xl shadow-lg text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm font-medium uppercase tracking-wider">Inventory</p>
                  <p className="text-3xl font-bold mt-1">{products.length}</p>
                  <p className="text-blue-100 text-xs mt-2">Active Products</p>
                </div>
                <div className="p-4 bg-white/20 rounded-2xl backdrop-blur-md">
                  <Package size={28}/>
                </div>
              </div>
            </motion.div>

            <motion.div whileHover={{ y: -5 }} className="bg-gradient-to-br from-agri-green to-emerald-600 p-6 rounded-3xl shadow-lg text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-emerald-100 text-sm font-medium uppercase tracking-wider">Revenue</p>
                  <p className="text-3xl font-bold mt-1">₹{totalRevenue.toLocaleString()}</p>
                  <p className="text-emerald-100 text-xs mt-2">Total Earnings</p>
                </div>
                <div className="p-4 bg-white/20 rounded-2xl backdrop-blur-md">
                  <span className="text-2xl font-bold">₹</span>
                </div>
              </div>
            </motion.div>

            <motion.div whileHover={{ y: -5 }} className="bg-gradient-to-br from-amber-500 to-orange-600 p-6 rounded-3xl shadow-lg text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-amber-100 text-sm font-medium uppercase tracking-wider">Invoices</p>
                  <p className="text-3xl font-bold mt-1">{bills.length}</p>
                  <p className="text-amber-100 text-xs mt-2">Completed Bills</p>
                </div>
                <div className="p-4 bg-white/20 rounded-2xl backdrop-blur-md">
                  <Receipt size={28}/>
                </div>
              </div>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Best Sellers Section */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Best Sellers</h3>
                <span className="text-xs font-semibold px-3 py-1 bg-agri-green/10 text-agri-green rounded-full">Top 4</span>
              </div>
              <div className="space-y-4">
                {products.slice(0, 4).map((product, idx) => (
                  <div key={idx} className="flex items-center justify-between group">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl border border-gray-100 dark:border-gray-700 overflow-hidden bg-gray-50">
                        {product.image && <img src={product.image} className="w-full h-full object-cover" alt=""/>}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-800 dark:text-gray-200">{product.name}</p>
                        <p className="text-xs text-gray-500">{product.stock} in stock</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-gray-900 dark:text-white">₹{product.price}</p>
                      <p className="text-[10px] text-agri-green font-bold uppercase">Popular</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Activity Feed */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Recent Transactions</h3>
                <button onClick={() => setActiveTab('bills')} className="text-xs text-blue-600 hover:underline">View All</button>
              </div>
              <div className="space-y-6">
                {bills.slice(0, 5).map((bill, idx) => (
                  <div key={idx} className="relative pl-6 border-l-2 border-gray-100 dark:border-gray-700 pb-1">
                    <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-agri-green border-4 border-white dark:border-gray-800"></div>
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-sm font-bold text-gray-800 dark:text-gray-200">{bill.buyerName}</p>
                        <p className="text-xs text-gray-500">{new Date(bill.date).toLocaleTimeString()}</p>
                      </div>
                      <span className="text-sm font-bold text-gray-900 dark:text-white">+₹{bill.totalAmount}</span>
                    </div>
                  </div>
                ))}
                {bills.length === 0 && <p className="text-sm text-gray-500 text-center py-4">No recent activity</p>}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'products' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Products Inventory</h2>
            <button 
              onClick={() => { setShowProductForm(true); setEditMode(false); setFormData({name:'', price:'', stock:'', image:''}); }}
              className="px-4 py-2 bg-agri-green text-white rounded-xl shadow hover:bg-agri-dark transition flex items-center gap-2"
            >
              <Plus size={18} /> Add Product
            </button>
          </div>

          {showProductForm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                onClick={() => setShowProductForm(false)}
                className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="relative w-full max-w-lg bg-white dark:bg-gray-800 rounded-[30px] md:rounded-[35px] shadow-2xl overflow-hidden border border-white/20 flex flex-col max-h-[90vh]"
              >
                <div className="p-5 md:p-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
                  <h2 className="text-lg md:text-xl font-black text-gray-900 dark:text-white uppercase tracking-tighter italic">
                    {editMode ? 'Edit Product' : 'Add New Product'}
                  </h2>
                  <button onClick={() => setShowProductForm(false)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition">
                    <X size={20} className="text-gray-400" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-5 md:p-6">
                  <form onSubmit={submitProduct} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2 flex justify-center mb-2">
                      <div className="w-20 h-20 md:w-24 md:h-24 rounded-[20px] border-2 border-dashed border-gray-200 dark:border-gray-700 overflow-hidden bg-gray-50 flex items-center justify-center relative">
                        {formData.image ? (
                          <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
                        ) : (
                          <Package size={24} className="text-gray-300" />
                        )}
                        {uploading && <div className="absolute inset-0 bg-black/40 flex items-center justify-center text-white text-[10px] font-bold">...</div>}
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                       <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Product Name</label>
                       <input type="text" required value={formData.name} onChange={e=>setFormData({...formData, name: e.target.value})} className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700/50 border-none rounded-xl dark:text-white focus:ring-2 focus:ring-agri-green transition shadow-inner" placeholder="E.g. Urea" />
                    </div>

                    <div>
                       <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Price (₹)</label>
                       <input type="number" required step="0.01" value={formData.price} onChange={e=>setFormData({...formData, price: e.target.value})} className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700/50 border-none rounded-xl dark:text-white focus:ring-2 focus:ring-agri-green transition shadow-inner" placeholder="0.00" />
                    </div>

                    <div>
                       <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Stock</label>
                       <input type="number" required value={formData.stock} onChange={e=>setFormData({...formData, stock: e.target.value})} className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700/50 border-none rounded-xl dark:text-white focus:ring-2 focus:ring-agri-green transition shadow-inner" placeholder="0" />
                    </div>

                    <div className="sm:col-span-2">
                       <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Product Image</label>
                       <div className="flex gap-3">
                         <input type="text" value={formData.image} onChange={e=>setFormData({...formData, image: e.target.value})} placeholder="Image URL..." className="flex-1 px-4 py-3 bg-gray-50 dark:bg-gray-700/50 border-none rounded-xl dark:text-white focus:ring-2 focus:ring-agri-green transition shadow-inner" />
                         <label className="cursor-pointer bg-agri-green text-white px-5 py-3 rounded-xl font-bold flex items-center justify-center hover:bg-agri-dark transition shadow-lg shadow-agri-green/20">
                            <Plus size={18} />
                            <input type="file" onChange={uploadFileHandler} className="hidden" />
                         </label>
                       </div>
                    </div>

                    <div className="sm:col-span-2 pt-2">
                       <button type="submit" className="w-full py-4 bg-gradient-to-r from-agri-green to-emerald-600 text-white font-black rounded-xl shadow-xl shadow-agri-green/20 hover:scale-[1.01] transition-all">
                          {editMode ? 'Update Details' : 'Save Product'}
                       </button>
                    </div>
                  </form>
                </div>
              </motion.div>
            </div>
          )}

          <div className="bg-white dark:bg-gray-800 shadow-sm rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
            {/* Mobile View: Cards */}
            <div className="md:hidden">
              {products.map((product) => (
                <div key={product._id} className="p-4 border-b border-gray-100 dark:border-gray-700 flex flex-col gap-3">
                  <div className="flex items-center gap-4">
                    <div className="h-16 w-16 rounded-lg overflow-hidden flex-shrink-0">
                      {product.image ? <img src={product.image} alt="" className="h-full w-full object-cover" /> : <div className="h-full w-full bg-gray-200"></div>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-gray-900 dark:text-white truncate">{product.name}</p>
                      <p className="text-sm text-agri-green font-semibold">₹{product.price.toFixed(2)}</p>
                      <span className={`px-2 mt-1 inline-flex text-xs leading-5 font-semibold rounded-full ${product.stock > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        Stock: {product.stock}
                      </span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center bg-gray-50 dark:bg-gray-700/30 p-2 rounded-xl">
                    <button onClick={() => openEdit(product)} className="flex-1 flex justify-center items-center gap-2 text-blue-600 font-medium text-sm py-2">
                      <Edit size={16}/> Edit
                    </button>
                    <div className="w-px h-4 bg-gray-200 dark:bg-gray-600"></div>
                    <button onClick={() => deleteProduct(product._id)} className="flex-1 flex justify-center items-center gap-2 text-red-600 font-medium text-sm py-2">
                      <Trash2 size={16}/> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop View: Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-900">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Image</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Price</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Stock</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {products.map((product) => (
                    <tr key={product._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="h-10 w-10 rounded overflow-hidden">
                          {product.image ? <img src={product.image} alt="" className="h-full w-full object-cover" /> : <div className="h-full w-full bg-gray-200"></div>}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{product.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">₹{product.price.toFixed(2)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${product.stock > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                          {product.stock}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button onClick={() => openEdit(product)} className="text-blue-600 hover:text-blue-900 mr-4"><Edit size={18}/></button>
                        <button onClick={() => deleteProduct(product._id)} className="text-red-600 hover:text-red-900"><Trash2 size={18}/></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'bills' && (
        <div className="bg-white dark:bg-gray-800 shadow-sm rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-900">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Buyer</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Items</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {bills.map((bill) => (
                <tr key={bill._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{new Date(bill.date).toLocaleString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                    {bill.buyerName} <br />
                    <span className="text-xs text-gray-400">{bill.phone}</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-300">
                    {bill.products.length} items
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900 dark:text-white">
                    ₹{bill.totalAmount.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button onClick={() => deleteBill(bill._id)} className="text-red-600 hover:text-red-900"><Trash2 size={18}/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      )}
    </div>
  );
};

export default AdminDashboard;
