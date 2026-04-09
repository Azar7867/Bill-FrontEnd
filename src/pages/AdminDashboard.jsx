import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import { LogOut, Package, Receipt, Plus, Trash2, Edit } from 'lucide-react';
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div whileHover={{ y: -5 }} className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 text-blue-600 rounded-xl"><Package size={24}/></div>
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Products</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{products.length}</p>
              </div>
            </div>
          </motion.div>
          <motion.div whileHover={{ y: -5 }} className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-agri-lime/20 text-agri-dark rounded-xl"><Receipt size={24}/></div>
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Bills Generates</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{bills.length}</p>
              </div>
            </div>
          </motion.div>
          <motion.div whileHover={{ y: -5 }} className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-agri-green/20 text-agri-green rounded-xl"><span className="text-2xl font-bold">₹</span></div>
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">₹{totalRevenue.toFixed(2)}</p>
              </div>
            </div>
          </motion.div>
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
            <motion.form 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              onSubmit={submitProduct} 
              className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm mb-6 border border-gray-100 dark:border-gray-700 grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Product Name</label>
                <input type="text" required value={formData.name} onChange={e=>setFormData({...formData, name: e.target.value})} className="mt-1 block w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white outline-none focus:border-agri-green" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Price (₹)</label>
                <input type="number" required step="0.01" value={formData.price} onChange={e=>setFormData({...formData, price: e.target.value})} className="mt-1 block w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white outline-none focus:border-agri-green" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Stock</label>
                <input type="number" required value={formData.stock} onChange={e=>setFormData({...formData, stock: e.target.value})} className="mt-1 block w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white outline-none focus:border-agri-green" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Image (Upload or URL)</label>
                <input type="text" value={formData.image} onChange={e=>setFormData({...formData, image: e.target.value})} placeholder="Image URL" className="mt-1 block w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white outline-none focus:border-agri-green mb-2" />
                <input type="file" onChange={uploadFileHandler} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-agri-green/10 file:text-agri-dark hover:file:bg-agri-green/20" />
                {uploading && <p className="text-xs text-gray-500 mt-1">Uploading...</p>}
              </div>
              <div className="md:col-span-2 flex justify-end gap-2 mt-4">
                <button type="button" onClick={() => setShowProductForm(false)} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-xl hover:bg-gray-300 transition">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-agri-green text-white rounded-xl hover:bg-agri-dark transition">{editMode ? 'Update' : 'Save'} Product</button>
              </div>
            </motion.form>
          )}

          <div className="bg-white dark:bg-gray-800 shadow-sm rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-700">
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
      )}

      {activeTab === 'bills' && (
        <div className="bg-white dark:bg-gray-800 shadow-sm rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-700">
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
      )}
    </div>
  );
};

export default AdminDashboard;
