import { useState } from 'react';
import { useStateContext } from '../context/AppContext';
import { X, Minus, Plus, Trash2 } from 'lucide-react';
import { Dialog, Transition } from '@headlessui/react';
import { Fragment } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const CartSidebar = () => {
  const { cart, cartOpen, setCartOpen, removeFromCart, updateQuantity, clearCart } = useStateContext();
  const [buyerName, setBuyerName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  const totalAmount = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  const generatePDF = (billData) => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text('GrowBill Invoice', 14, 22);
    
    doc.setFontSize(12);
    doc.text(`Bill ID: ${billData._id}`, 14, 32);
    doc.text(`Date: ${new Date(billData.date).toLocaleString()}`, 14, 40);
    doc.text(`Buyer: ${billData.buyerName}`, 14, 48);
    if(billData.phone) doc.text(`Phone: ${billData.phone}`, 14, 56);

    const tableColumn = ["Product", "Quantity", "Price", "Total"];
    const tableRows = [];

    billData.products.forEach(item => {
      const rowData = [
        item.name,
        item.quantity,
        `₹${item.price.toFixed(2)}`,
        `₹${(item.quantity * item.price).toFixed(2)}`
      ];
      tableRows.push(rowData);
    });

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 64,
      theme: 'grid',
      headStyles: { fillColor: [16, 185, 129] }
    });

    doc.setFontSize(14);
    // doc.lastAutoTable.finalY might be undefined depending on version, using simple fallback if needed
    const finalY = doc.previousAutoTable ? doc.previousAutoTable.finalY : 150;
    doc.text(`Grand Total: ₹${billData.totalAmount.toFixed(2)}`, 14, finalY + 10);
    doc.save(`Invoice_${billData._id}.pdf`);
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    if(cart.length === 0) return toast.error('Cart is empty');
    if(!buyerName) return toast.error('Buyer name is required');

    setLoading(true);
    try {
      const payload = {
        buyerName,
        phone,
        products: cart.map(item => ({
          productId: item._id,
          name: item.name,
          image: item.image,
          quantity: item.quantity,
          price: item.price
        })),
        totalAmount
      };
      
      const res = await api.post('/bills', payload);
      toast.success('Checkout Successful!');
      
      try {
        generatePDF(res.data);
      } catch (pdfError) {
        console.error('PDF Generation failed:', pdfError);
        toast.error('Bill saved, but PDF download failed. Check console.');
      }

      clearCart();
      setBuyerName('');
      setPhone('');
      setCartOpen(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Server connection error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Transition.Root show={cartOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={setCartOpen}>
        <Transition.Child
          as={Fragment}
          enter="ease-in-out duration-500"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in-out duration-500"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-gray-900/60 transition-opacity" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-hidden">
          <div className="absolute inset-0 overflow-hidden">
            <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
              <Transition.Child
                as={Fragment}
                enter="transform transition ease-in-out duration-500 sm:duration-700"
                enterFrom="translate-x-full"
                enterTo="translate-x-0"
                leave="transform transition ease-in-out duration-500 sm:duration-700"
                leaveFrom="translate-x-0"
                leaveTo="translate-x-full"
              >
                <Dialog.Panel className="pointer-events-auto w-screen max-w-md">
                  <div className="flex h-full flex-col bg-white dark:bg-gray-800 shadow-xl">
                    <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
                      <div className="flex items-start justify-between">
                        <Dialog.Title className="text-xl font-bold text-gray-900 dark:text-white">Current Bill</Dialog.Title>
                        <div className="ml-3 flex h-7 items-center">
                          <button
                            type="button"
                            className="relative -m-2 p-2 text-gray-400 hover:text-gray-500"
                            onClick={() => setCartOpen(false)}
                          >
                            <span className="absolute -inset-0.5" />
                            <span className="sr-only">Close panel</span>
                            <X className="h-6 w-6" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-8">
                        <div className="flow-root">
                          <ul role="list" className="-my-6 divide-y divide-gray-200 dark:divide-gray-700">
                            {cart.map((product) => (
                              <li key={product._id} className="flex py-6">
                                <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-md border border-gray-200 dark:border-gray-700">
                                  {product.image ? (
                                    <img
                                      src={product.image}
                                      alt={product.name}
                                      className="h-full w-full object-cover object-center"
                                    />
                                  ) : (
                                    <div className="h-full w-full bg-gray-100 flex items-center justify-center text-xs">No img</div>
                                  )}
                                </div>

                                <div className="ml-4 flex flex-1 flex-col">
                                  <div>
                                    <div className="flex justify-between text-base font-medium text-gray-900 dark:text-white">
                                      <h3>{product.name}</h3>
                                      <p className="ml-4">₹{(product.price * product.quantity).toFixed(2)}</p>
                                    </div>
                                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">₹{product.price.toFixed(2)}/each</p>
                                  </div>
                                  <div className="flex flex-1 items-end justify-between text-sm">
                                    <div className="flex items-center border border-gray-300 dark:border-gray-600 rounded-lg">
                                      <button onClick={() => updateQuantity(product._id, -1, product.stock)} className="px-2 py-1 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"><Minus size={14}/></button>
                                      <span className="px-2 py-1 font-medium dark:text-white">{product.quantity}</span>
                                      <button onClick={() => updateQuantity(product._id, 1, product.stock)} className="px-2 py-1 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"><Plus size={14}/></button>
                                    </div>
                                    <div className="flex">
                                      <button
                                        type="button"
                                        onClick={() => removeFromCart(product._id)}
                                        className="font-medium text-red-500 hover:text-red-400"
                                      >
                                        <Trash2 size={18} />
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </li>
                            ))}
                            {cart.length === 0 && (
                              <p className="text-gray-500 dark:text-gray-400 text-center py-6">Your bill is empty.</p>
                            )}
                          </ul>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-gray-200 dark:border-gray-700 px-4 py-6 sm:px-6">
                      <div className="flex justify-between text-lg font-bold text-gray-900 dark:text-white mb-4">
                        <p>Grand Total</p>
                        <p>₹{totalAmount.toFixed(2)}</p>
                      </div>
                      
                      <form onSubmit={handleCheckout} className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Buyer Name *</label>
                          <input 
                            type="text" 
                            required 
                            value={buyerName}
                            onChange={(e) => setBuyerName(e.target.value)}
                            className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-agri-green focus:ring-agri-green sm:text-sm p-2 bg-gray-50 outline-none border" 
                            placeholder="John Doe" 
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Phone Number (Optional)</label>
                          <input 
                            type="text" 
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-agri-green focus:ring-agri-green sm:text-sm p-2 bg-gray-50 outline-none border" 
                            placeholder="+1 234 567 8900" 
                          />
                        </div>
                        <div className="pt-2">
                          <button
                            type="submit"
                            disabled={loading || cart.length === 0}
                            className={`flex w-full items-center justify-center rounded-xl border border-transparent px-6 py-3 text-base font-medium text-white shadow-md ${loading || cart.length === 0 ? 'bg-gray-400 cursor-not-allowed' : 'bg-agri-green hover:bg-agri-dark transition'}`}
                          >
                            {loading ? 'Processing...' : 'Generate Bill & PDF'}
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
};

export default CartSidebar;
