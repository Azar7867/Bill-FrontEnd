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
    const pageWidth = doc.internal.pageSize.getWidth();
    
    // Header - Brand Color
    doc.setFillColor(16, 185, 129); // Agri Green
    doc.rect(0, 0, pageWidth, 40, 'F');
    
    // Title
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('GROWBILL INVOICE', 14, 26);
    
    // Bill Metadata
    doc.setTextColor(50, 50, 50);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    
    // Right Align Data
    doc.text(`INV-ID: ${billData._id.toUpperCase()}`, pageWidth - 14, 50, { align: 'right' });
    doc.text(`DATE: ${new Date(billData.date).toLocaleDateString()}`, pageWidth - 14, 56, { align: 'right' });
    
    // Buyer Info Box
    doc.setDrawColor(230, 230, 230);
    doc.setFillColor(249, 250, 251);
    doc.roundedRect(14, 45, 80, 25, 3, 3, 'FD');
    
    doc.setFont('helvetica', 'bold');
    doc.text('BILLED TO:', 20, 52);
    doc.setFont('helvetica', 'normal');
    doc.text(billData.buyerName, 20, 58);
    if(billData.phone) doc.text(`Ph: ${billData.phone}`, 20, 64);

    const tableColumn = ["#", "Product Name", "Qty", "Unit Price", "Total"];
    const tableRows = [];

    billData.products.forEach((item, index) => {
      const rowData = [
        index + 1,
        item.name,
        item.quantity,
        `Rs. ${item.price.toFixed(2)}`,
        `Rs. ${(item.quantity * item.price).toFixed(2)}`
      ];
      tableRows.push(rowData);
    });

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 80,
      theme: 'striped',
      headStyles: { 
        fillColor: [16, 185, 129],
        textColor: [255, 255, 255],
        fontSize: 10,
        fontStyle: 'bold',
        halign: 'center'
      },
      columnStyles: {
        0: { halign: 'center', cellWidth: 10 },
        2: { halign: 'center', cellWidth: 20 },
        3: { halign: 'right' },
        4: { halign: 'right' }
      },
      styles: { fontSize: 9, cellPadding: 4 }
    });

    const finalY = (doc).lastAutoTable.finalY + 10;

    // Total Section
    doc.setDrawColor(16, 185, 129);
    doc.setLineWidth(0.5);
    doc.line(pageWidth - 80, finalY, pageWidth - 14, finalY);
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Grand Total:', pageWidth - 80, finalY + 10);
    doc.setTextColor(16, 185, 129);
    doc.text(`Rs. ${billData.totalAmount.toFixed(2)}`, pageWidth - 14, finalY + 10, { align: 'right' });
    
    // Footer
    doc.setFontSize(9);
    doc.setTextColor(150, 150, 150);
    doc.text('Thank you for your business!', pageWidth / 2, pageWidth === 210 ? 285 : 270, { align: 'center' });
    doc.text('Visit us again at GrowBill Shop', pageWidth / 2, pageWidth === 210 ? 290 : 275, { align: 'center' });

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
