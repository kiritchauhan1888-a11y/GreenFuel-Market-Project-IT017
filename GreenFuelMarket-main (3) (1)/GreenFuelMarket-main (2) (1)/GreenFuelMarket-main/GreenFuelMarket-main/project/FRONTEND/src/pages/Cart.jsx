import React, { useState, useRef, useEffect } from 'react';
import { Trash2, ShoppingBag, FileText, CreditCard, Download, Loader2, Smartphone, Wallet, Truck } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { usePDF } from 'react-to-pdf';
import axios from "axios";
import { useCart } from '../context/CartContext';

export default function Cart() {
  const { cartItems: contextCartItems, removeFromCart, updateQuantity, setCartItems } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const directBuyItem = location.state?.directBuyItem || null;
  const itemsToProcess = directBuyItem ? [directBuyItem] : contextCartItems;

  const [showCheckout, setShowCheckout] = useState(!!directBuyItem);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showBill, setShowBill] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentResponse, setPaymentResponse] = useState({});
  const { toPDF, targetRef } = usePDF({ filename: 'greenfuel-invoice.pdf' });
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [isConnecting, setIsConnecting] = useState(false);
  const [cardDetails, setCardDetails] = useState({
    cardNumber: '',
    expiry: '',
    cvv: '',
    nameOnCard: ''
  });
  const [upiId, setUpiId] = useState('');
  const [walletDetails, setWalletDetails] = useState({ provider: 'paytm', phone: '' });
  const [customerDetails, setCustomerDetails] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    country: ''
  }); 

  useEffect(() => {
    console.log("Cart Items:", contextCartItems);
    localStorage.setItem("cartItems", JSON.stringify(contextCartItems));
  }, [contextCartItems]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('checkout') === 'true' && itemsToProcess.length > 0) {
      setShowCheckout(true);
    }
    if (directBuyItem) {
      setShowCheckout(true);
    }
  }, [location.search, itemsToProcess.length, directBuyItem]);


  const subtotal = itemsToProcess.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const gst = subtotal * 0.18; // 18% GST
  const companyCharges = subtotal * 0.03; // 8% company charges
  const total = subtotal + gst + companyCharges;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCustomerDetails(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleProceedToPayment = () => {
    // Basic validation
    if (!customerDetails.name || !customerDetails.email || !customerDetails.phone || 
        !customerDetails.address || !customerDetails.city || !customerDetails.state || 
        !customerDetails.pincode || !customerDetails.country) {
      toast.error("Please fill in all delivery details");
      return;
    }
    setShowCheckout(false);
    setShowPaymentModal(true);
  };

  const handlePayment = async (e) => {
    e.preventDefault();

    // Basic Validation
    if (paymentMethod === 'card') {
      if (!cardDetails.cardNumber || !cardDetails.expiry || !cardDetails.cvv || !cardDetails.nameOnCard) {
        toast.error("Please fill in all card details");
        return;
      }
      
      // Validate Expiry Date
      const [expMonth, expYearStr] = cardDetails.expiry.split('/');
      if (!expMonth || !expYearStr || expMonth.length !== 2 || expYearStr.length !== 2) {
        toast.error("Please enter a valid expiry date (MM/YY)");
        return;
      }
      
      const month = parseInt(expMonth, 10);
      const year = parseInt(`20${expYearStr}`, 10);
      
      if (month < 1 || month > 12) {
        toast.error("Invalid month. Must be between 01 and 12.");
        return;
      }

      const currentDate = new Date();
      const currentYear = currentDate.getFullYear();
      const currentMonth = currentDate.getMonth() + 1;

      if (year < currentYear || (year === currentYear && month < currentMonth)) {
        toast.error("Your card has expired.");
        return;
      }
    } else if (paymentMethod === 'upi') {
      if (!upiId || !upiId.includes('@')) {
        toast.error("Please enter a valid UPI ID");
        return;
      }
    } else if (paymentMethod === 'wallet') {
      if (!walletDetails.phone || walletDetails.phone.length < 10) {
        toast.error("Please enter a valid phone number");
        return;
      }
    }

    setIsProcessing(true);

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error("Please log in to place an order.");
        setIsProcessing(false);
        return;
      }

      const base = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      
      const orderPayload = {
        customerDetails,
        paymentDetails: {
          method: paymentMethod,
        },
        cartItems: itemsToProcess,
        subtotal,
        gst,
        companyCharges,
        total,
      };

      const res = await axios.post(`${base}/api/payment/direct-order`, orderPayload, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (res.data.success) {
        setPaymentResponse({ 
          razorpay_payment_id: res.data.order.paymentDetails.transactionId, 
          method: paymentMethod 
        });

        setIsConnecting(true);
        await new Promise(resolve => setTimeout(resolve, 2500));
        setIsConnecting(false);

        toast.success("Order Placed Successfully!");
        setShowPaymentModal(false);
        setShowBill(true);
      } else {
        toast.error(res.data.message || "Something went wrong.");
      }
      
    } catch (error) {
      console.error("Payment Error:", error);
      const errorMessage = error.response?.data?.message || error.response?.data?.error || "Payment failed. Please try again.";
      toast.error(errorMessage);
      
      // If token is invalid or expired, clear it and redirect to login
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('userRole');
        setTimeout(() => {
          navigate('/login');
        }, 1500);
      }
    } finally {
      setIsProcessing(false);
    }
  };
  

  if (itemsToProcess.length === 0) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center bg-gray-50">
        <ShoppingBag className="h-16 w-16 text-gray-400 mb-4" />
        <h2 className="text-2xl font-semibold text-gray-600 mb-4">Your cart is empty</h2>
        <button
          onClick={() => navigate('/marketplace/buy')}
          className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors"
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  const handleCloseModal = () => {
    if (directBuyItem) {
      navigate('/marketplace/buy');
    } else {
      setShowCheckout(false);
      setShowPaymentModal(false);
    }
  };

  const handleCloseBill = () => {
    setShowBill(false);
    if (!directBuyItem) {
      setCartItems([]);
    }
    navigate('/marketplace/buy');
  };

  return (
    <div className={`min-h-[calc(100vh-4rem)] bg-gray-50 py-12 ${directBuyItem ? 'flex flex-col items-center' : ''}`}>
      <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full`}>
        {!directBuyItem && (
          <>
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Shopping Cart</h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Cart Items */}
              <div className="lg:col-span-2">
                <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                  <div className="p-6">
                    {itemsToProcess.map((item) => (
                  <div key={item.id} className="flex items-center py-6 border-b border-gray-200 last:border-0">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-24 h-24 object-cover rounded-lg"
                    />
                    <div className="flex-1 ml-6">
                      <h3 className="text-lg font-semibold text-gray-900">{item.name}</h3>
                      <p className="text-gray-600 mt-1">{item.category}</p>
                      <div className="flex items-center mt-2">
                        <span className="text-gray-600">Quantity:</span>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => {
                            const value = parseInt(e.target.value) || 1;
                            updateQuantity(item.id, Math.min(value, item.maxQuantity)); //  Prevent exceeding maxQuantity
                          }}
                          className="ml-2 w-16 px-2 py-1 border border-gray-300 rounded-md"
                        />

                      </div>
                    </div>
                    <div className="text-right ml-6">
                      <p className="text-lg font-semibold text-gray-900">
                      ₹{(item.price * item.quantity).toFixed(2)}
                      </p>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="mt-2 text-red-600 hover:text-red-700 flex items-center"
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold mb-4">Order Summary</h2>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span> ₹{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">GST (18%)</span>
                  <span> ₹{gst.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Company Charges (3%)</span>
                  <span> ₹{companyCharges.toFixed(2)}</span>
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between font-semibold">
                    <span>Total</span>
                    <span> ₹{total.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setShowCheckout(true)}
                className="w-full mt-6 bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center"
              >
                <CreditCard className="h-5 w-5 mr-2" />
                Proceed to Checkout
              </button>
            </div>
          </div>
        </div>
        </>
        )}

        {/* Checkout Modal / Form */}
        {showCheckout && (
          <div className={directBuyItem ? 'w-full max-w-3xl mx-auto' : 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50'}>
            <div className={`bg-white rounded-lg w-full ${directBuyItem ? 'shadow-sm border border-gray-100 p-2' : 'max-w-2xl max-h-[90vh] overflow-y-auto'}`}>
              <div className="p-6">
                <div className="flex justify-between items-start mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">{directBuyItem ? 'Direct Buy Checkout' : 'Delivery Details'}</h2>
                  <button
                    onClick={handleCloseModal}
                    className="text-gray-400 hover:text-gray-500 text-2xl font-bold"
                  >
                    ×
                  </button>
                </div>

                <form className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Full Name
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={customerDetails.name}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={customerDetails.email}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Phone
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={customerDetails.phone}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Address
                      </label>
                      <input
                        type="text"
                        name="address"
                        value={customerDetails.address}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        City
                      </label>
                      <input
                        type="text"
                        name="city"
                        value={customerDetails.city}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        State
                      </label>
                      <input
                        type="text"
                        name="state"
                        value={customerDetails.state}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        PIN Code
                      </label>
                      <input
                        type="text"
                        name="pincode"
                        value={customerDetails.pincode}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Country
                      </label>
                      <input
                        type="text"
                        name="country"
                        value={customerDetails.country}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                        required
                      />
                    </div>
                  </div>

                  <div className="pt-4">
                    <button
                      type="button"
                      onClick={handleProceedToPayment}
                      className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center"
                    >
                      Continue to Payment
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Payment Modal */}
        {showPaymentModal && (
          <div className={directBuyItem ? 'w-full max-w-3xl mx-auto' : 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50'}>
            {isConnecting ? (
              <div className={`bg-white rounded-xl ${directBuyItem ? 'shadow-sm border border-gray-100' : 'shadow-xl'} w-full max-w-sm mx-auto flex flex-col items-center justify-center p-8 text-center`}>
                 <Truck className="h-16 w-16 text-green-600 mb-4 animate-bounce" />
                 <h3 className="text-xl font-bold text-gray-900 mb-2">Connecting to Delivery Partner...</h3>
                 <p className="text-gray-600">Please wait while we assign a delivery partner to your order.</p>
                 <div className="mt-6 flex justify-center">
                   <Loader2 className="animate-spin h-8 w-8 text-green-600" />
                 </div>
              </div>
            ) : (
            <div className={`bg-white rounded-xl ${directBuyItem ? 'shadow-sm border border-gray-100' : 'shadow-xl'} w-full max-w-3xl overflow-hidden flex flex-col`}>
              <div className="bg-gray-50 p-6 border-b border-gray-100 flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-900 flex items-center">
                  <CreditCard className="h-6 w-6 mr-2 text-green-600" />
                  Select Payment Method
                </h2>
                <button
                  onClick={handleCloseModal}
                  className="text-gray-400 hover:text-gray-500 text-2xl font-bold"
                  disabled={isProcessing}
                >
                  ×
                </button>
              </div>

              <div className="p-0">
                <form onSubmit={handlePayment} className="flex flex-col md:flex-row h-full">
                  {/* Payment Methods Sidebar */}
                  <div className="md:w-1/3 bg-gray-50 border-r border-gray-100 p-4 space-y-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('card')}
                      className={`w-full flex items-center p-3 rounded-lg text-left transition-colors ${
                        paymentMethod === 'card' ? 'bg-green-100 text-green-700 border border-green-200' : 'hover:bg-gray-100 text-gray-700'
                      }`}
                    >
                      <CreditCard className="h-5 w-5 mr-3" />
                      <span className="font-medium text-sm">Credit/Debit Card</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('upi')}
                      className={`w-full flex items-center p-3 rounded-lg text-left transition-colors ${
                        paymentMethod === 'upi' ? 'bg-green-100 text-green-700 border border-green-200' : 'hover:bg-gray-100 text-gray-700'
                      }`}
                    >
                      <Smartphone className="h-5 w-5 mr-3" />
                      <span className="font-medium text-sm">UPI (GPay, PhonePe)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('wallet')}
                      className={`w-full flex items-center p-3 rounded-lg text-left transition-colors ${
                        paymentMethod === 'wallet' ? 'bg-green-100 text-green-700 border border-green-200' : 'hover:bg-gray-100 text-gray-700'
                      }`}
                    >
                      <Wallet className="h-5 w-5 mr-3" />
                      <span className="font-medium text-sm">Wallets</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('cod')}
                      className={`w-full flex items-center p-3 rounded-lg text-left transition-colors ${
                        paymentMethod === 'cod' ? 'bg-green-100 text-green-700 border border-green-200' : 'hover:bg-gray-100 text-gray-700'
                      }`}
                    >
                      <Truck className="h-5 w-5 mr-3" />
                      <span className="font-medium text-sm">Cash on Delivery</span>
                    </button>
                  </div>

                  {/* Payment Details Area */}
                  <div className="md:w-2/3 p-6 flex flex-col justify-between min-h-[350px]">
                    <div className="space-y-4">
                      {paymentMethod === 'card' && (
                        <>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Name on Card</label>
                            <input
                              type="text"
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                              placeholder="JOHN DOE"
                              value={cardDetails.nameOnCard}
                              onChange={(e) => setCardDetails({...cardDetails, nameOnCard: e.target.value})}
                              disabled={isProcessing}
                              required
                            />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Card Number</label>
                            <input
                              type="text"
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 font-mono"
                              placeholder="0000 0000 0000 0000"
                              maxLength="19"
                              value={cardDetails.cardNumber}
                              onChange={(e) => {
                                const val = e.target.value.replace(/\D/g, '');
                                const formatted = val.replace(/(.{4})/g, '$1 ').trim();
                                setCardDetails({...cardDetails, cardNumber: formatted});
                              }}
                              disabled={isProcessing}
                              required
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Expiry (MM/YY)</label>
                              <input
                                type="text"
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 font-mono"
                                placeholder="MM/YY"
                                maxLength="5"
                                value={cardDetails.expiry}
                                onChange={(e) => {
                                  let val = e.target.value.replace(/\D/g, '');
                                  if (val.length >= 2) {
                                    val = val.substring(0, 2) + '/' + val.substring(2, 4);
                                  }
                                  setCardDetails({...cardDetails, expiry: val});
                                }}
                                disabled={isProcessing}
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">CVV</label>
                              <input
                                type="password"
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 font-mono"
                                placeholder="***"
                                maxLength="4"
                                value={cardDetails.cvv}
                                onChange={(e) => setCardDetails({...cardDetails, cvv: e.target.value.replace(/\D/g, '')})}
                                disabled={isProcessing}
                                required
                              />
                            </div>
                          </div>
                        </>
                      )}

                      {paymentMethod === 'upi' && (
                        <div className="py-4">
                          <label className="block text-sm font-medium text-gray-700 mb-1">Enter your UPI ID</label>
                          <input
                            type="text"
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                            placeholder="username@bank"
                            value={upiId}
                            onChange={(e) => setUpiId(e.target.value)}
                            disabled={isProcessing}
                            required
                          />
                          <p className="text-xs text-gray-500 mt-2">A payment request will be sent to your UPI app. Open your app and approve the request.</p>
                        </div>
                      )}

                      {paymentMethod === 'wallet' && (
                        <div className="py-4 space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Select Wallet</label>
                            <select 
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 bg-white"
                              value={walletDetails.provider}
                              onChange={(e) => setWalletDetails({...walletDetails, provider: e.target.value})}
                              disabled={isProcessing}
                            >
                              <option value="paytm">Paytm</option>
                              <option value="phonepe">PhonePe</option>
                              <option value="amazon">Amazon Pay</option>
                              <option value="mobikwik">MobiKwik</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Linked Mobile Number</label>
                            <input
                              type="tel"
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                              placeholder="10-digit mobile number"
                              maxLength="10"
                              value={walletDetails.phone}
                              onChange={(e) => setWalletDetails({...walletDetails, phone: e.target.value.replace(/\D/g, '')})}
                              disabled={isProcessing}
                              required
                            />
                          </div>
                        </div>
                      )}

                      {paymentMethod === 'cod' && (
                        <div className="py-8 text-center px-4">
                          <Truck className="h-12 w-12 text-green-600 mx-auto mb-4" />
                          <h3 className="text-lg font-semibold text-gray-800 mb-2">Cash on Delivery</h3>
                          <p className="text-sm text-gray-600">
                            Pay securely with cash or UPI when your order is delivered.
                          </p>
                          <div className="bg-yellow-50 text-yellow-800 text-xs p-3 rounded-lg mt-4 border border-yellow-200">
                            Please keep exact change ready or use UPI via the delivery agent's scanner.
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="pt-6 mt-auto">
                      <div className="flex justify-between items-center mb-4 text-sm font-medium text-gray-700">
                        <span>Total Amount:</span>
                        <span className="text-xl text-gray-900">₹{total.toFixed(2)}</span>
                      </div>
                      <button
                        type="submit"
                        disabled={isProcessing}
                        className={`w-full text-white py-3 rounded-lg flex items-center justify-center font-medium transition-all ${
                          isProcessing ? 'bg-green-500 cursor-not-allowed opacity-90' : 'bg-green-600 hover:bg-green-700 shadow-md hover:shadow-lg'
                        }`}
                      >
                        {isProcessing ? (
                          <>
                            <Loader2 className="animate-spin h-5 w-5 mr-2" />
                            {isConnecting ? 'Connecting with Delivery Partner...' : (paymentMethod === 'cod' ? 'Placing Order...' : 'Processing Payment...')}
                          </>
                        ) : (
                          paymentMethod === 'cod' ? 'Place Order' : 'Pay Now'
                        )}
                      </button>
                      {paymentMethod !== 'cod' && (
                        <div className="text-center mt-3 text-xs text-gray-500 flex items-center justify-center">
                          <CreditCard className="h-4 w-4 mr-1 opacity-70" />
                          Payments are secure and encrypted
                        </div>
                      )}
                    </div>
                  </div>
                </form>
              </div>
            </div>
            )}
          </div>
        )}
        {showBill && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
            <div className="bg-white rounded-lg w-full max-w-4xl">
              <div className="p-6" ref={targetRef}>
                <div className="flex justify-between items-start mb-8">
                  <div className="flex-1">
                    <h2 className="text-2xl md:text-3xl font-bold text-gray-900">GreenFuel Market</h2>
                    <p className="text-gray-600">Invoice #{Date.now()}</p>
                    <p className="text-gray-600">Date: {new Date().toLocaleDateString()}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => toPDF()}
                      className="bg-white border-2 border-green-600 text-green-600 px-6 py-2 rounded-lg hover:bg-green-50 transition-colors flex items-center"
                    >
                      <Download className="h-5 w-5 mr-2" />
                      Download Bill
                    </button>
                    <button
                      onClick={handleCloseBill}
                      className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center shadow-sm"
                    >
                      <ShoppingBag className="h-5 w-5 mr-2" />
                      Continue Shopping
                    </button>
                    <button
                      onClick={handleCloseBill}
                      className="text-gray-400 hover:text-gray-500 p-2 ml-2"
                    >
                      ×
                    </button>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-8 mb-8">
                  <div>
                    <h3 className="font-semibold mb-2">Delivery Details:</h3>
                    <div className="text-gray-600 space-y-1">
                      <p className="font-medium">{customerDetails.name}</p>
                      <p>{customerDetails.address}</p>
                      <p>{customerDetails.city}, {customerDetails.state} {customerDetails.pincode}</p>
                      <p>{customerDetails.country}</p>
                      <p>Phone: {customerDetails.phone}</p>
                      <p>Email: {customerDetails.email}</p>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">Payment Details:</h3>
                    <div className="text-gray-600 space-y-1">
                      <p>Payment Method: {
                        paymentResponse.method === 'upi' ? 'UPI' :
                        paymentResponse.method === 'wallet' ? 'Wallet' : 
                        paymentResponse.method === 'cod' ? 'Cash on Delivery' : 
                        'Credit/Debit Card'
                      }</p>
                      <p>Status: {paymentResponse.method === 'cod' ? 'Pending (Cash to Collect)' : 'Paid'}</p>
                      <p>Transaction ID: {paymentResponse.razorpay_payment_id}</p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-b border-gray-200 py-4 mb-4">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="text-left">
                          <th className="py-2 px-4 font-semibold">Item</th>
                          <th className="py-2 px-4 font-semibold">Quantity</th>
                          <th className="py-2 px-4 text-right font-semibold">Price</th>
                          <th className="py-2 px-4 text-right font-semibold">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {itemsToProcess.map((item) => (
                          <tr key={item.id} className="border-t border-gray-100">
                            <td className="py-2 px-4">{item.name}</td>
                            <td className="py-2 px-4">{item.quantity}</td>
                            <td className="py-2 px-4 text-right"> ₹{item.price.toFixed(2)}</td>
                            <td className="py-2 px-4 text-right"> ₹{(item.price * item.quantity).toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Subtotal:</span>
                      <span className="font-medium"> ₹{subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">GST (18%):</span>
                      <span className="font-medium"> ₹{gst.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Company Charges (3%):</span>
                      <span className="font-medium"> ₹{companyCharges.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold border-t border-gray-200 pt-2">
                      <span>Total:</span>
                      <span> ₹{total.toFixed(2)}</span>
                    </div>
                  </div>
                  <div className="space-y-4">
                    {paymentResponse.method === 'cod' ? (
                      <div className="bg-orange-50 p-4 rounded-lg">
                        <h4 className="font-semibold text-orange-800 mb-2">Payment Status</h4>
                        <p className="text-orange-600">⏳ Pending</p>
                        <p className="text-sm text-orange-600">Please pay ₹{total.toFixed(2)} upon delivery.</p>
                      </div>
                    ) : (
                      <div className="bg-green-50 p-4 rounded-lg">
                        <h4 className="font-semibold text-green-800 mb-2">Payment Status</h4>
                        <p className="text-green-600">✓ Payment Successful</p>
                        <p className="text-sm text-green-600">Your order has been confirmed</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-8 text-center text-gray-600">
                  <p className="text-sm">Thank you for shopping with GreenFuel Market!</p>
                  <p className="text-sm">For any queries, please contact support@greenfuelmarket.com</p>
                </div>

                <div className="mt-6 flex justify-center space-x-4">
                  {/* <button
                    onClick={() => toPDF()}
                    className="bg-white border-2 border-green-600 text-green-600 px-6 py-2 rounded-lg hover:bg-green-50 transition-colors flex items-center"
                  >
                    <Download className="h-5 w-5 mr-2" />
                    Download Bill
                  </button>
                  <button
                    onClick={() => {
                      setShowBill(false);
                      navigate('/marketplace');
                    }}
                    className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center"
                  >
                    <ShoppingBag className="h-5 w-5 mr-2" />
                    Continue Shopping
                  </button> */}
                  <button
                    onClick={() => {
                      setShowBill(false);
                      setCartItems([]); // Clear the cart
                      navigate('/marketplace');
                    }}
                    className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center"
                  >
                    <ShoppingBag className="h-5 w-5 mr-2" />
                    Continue Shopping
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}



