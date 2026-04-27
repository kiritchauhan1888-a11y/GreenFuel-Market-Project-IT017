import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  LogOut, User, Mail, Leaf, Home, ShoppingBag, Package, 
  Truck, TrendingUp, Heart, FileText, IndianRupee, Clock, CheckCircle, Star, Download 
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { usePDF } from 'react-to-pdf';
import { filterByDateRange, getPresetDateRange } from '../../utils/dateFilter';

export default function BuyerDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [reportFilter, setReportFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const { toPDF, targetRef } = usePDF({ filename: 'buyer-report.pdf' });

  // Feedback State
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);
  const [userFeedbacks, setUserFeedbacks] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/');
      return;
    }
    fetchUserProfile();
    fetchOrders();
    fetchUserFeedbacks();
  }, [navigate]);

  const fetchUserFeedbacks = async () => {
    // Assuming admin GET returns all, we can derive user's if needed, 
    // or just rely on backend duplicate 400 rejection to keep it simple.
    // For now, we will just use it to track session feedbacks and keep it out.
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    setSubmittingFeedback(true);
    try {
      const token = localStorage.getItem('token');
      const base = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      await axios.post(`${base}/api/feedbacks`, {
        orderId: selectedOrder._id,
        rating: feedbackRating,
        comment: feedbackComment
      }, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      toast.success('Feedback submitted successfully!');
      
      // Keep track of locally submitted feedbacks so we don't show the button again
      setUserFeedbacks(prev => [...prev, selectedOrder._id]);

      setShowFeedbackModal(false);
      setSelectedOrder(null);
      setFeedbackRating(5);
      setFeedbackComment('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit feedback');
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const fetchUserProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const base = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const res = await fetch(`${base}/api/auth/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (res.ok) {
        const userData = await res.json();
        setUser(userData);
      } else {
        localStorage.removeItem('token');
        localStorage.removeItem('userRole');
        localStorage.removeItem('userName');
        navigate('/');
      }
    } catch (err) {
      console.error('Error fetching profile:', err);
      localStorage.removeItem('token');
      localStorage.removeItem('userRole');
      localStorage.removeItem('userName');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      const base = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const res = await axios.get(`${base}/api/orders/buyer`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });
      setOrders(res.data);
    } catch (err) {
      console.error('Error fetching orders:', err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    window.dispatchEvent(new Event('storage'));
    navigate('/');
  };

  const handlePresetChange = (e) => {
    const period = e.target.value;
    setReportFilter(period);
    if (period !== 'custom') {
      const { startDate: start, endDate: end } = getPresetDateRange(period);
      setStartDate(start);
      setEndDate(end);
    }
  };

  const handleCustomDateChange = (isStart, val) => {
    setReportFilter('custom');
    if (isStart) setStartDate(val);
    else setEndDate(val);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  const totalSpent = orders.reduce((sum, order) => sum + (order.total || 0), 0);
  const totalOrders = orders.length;
  const pendingOrders = orders.filter(o => o.orderStatus !== 'delivered').length;

  const reportOrders = filterByDateRange(orders, startDate, endDate, 'createdAt');
  const reportTotalSpent = reportOrders.reduce((sum, order) => sum + (order.total || 0), 0);
  const reportTotalOrders = reportOrders.length;
  const reportPendingOrders = reportOrders.filter(o => o.orderStatus !== 'delivered').length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <Link to="/" className="flex items-center space-x-2 hover:opacity-80 transition-opacity">
            <Leaf className="h-8 w-8 text-green-600" />
            <h1 className="text-2xl font-bold text-gray-900">GreenFuel Market</h1>
          </Link>
          <div className="flex items-center space-x-3">
            <Link
              to="/marketplace/buy"
              className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Browse Materials</span>
            </Link>
            <Link
              to="/"
              className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Home className="h-4 w-4" />
              <span>Homepage</span>
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                Welcome, {user?.name || 'Buyer'}!
              </h2>
              <p className="text-gray-600">Manage your purchases and track your orders</p>
            </div>
            <div className="h-20 w-20 bg-green-100 rounded-full flex items-center justify-center">
              <User className="h-10 w-10 text-green-600" />
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Orders</p>
                <p className="text-3xl font-bold text-gray-900">{totalOrders}</p>
              </div>
              <Package className="h-12 w-12 text-green-600 opacity-20" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Spent</p>
                <p className="text-3xl font-bold text-gray-900">₹{totalSpent.toFixed(2)}</p>
              </div>
              <TrendingUp className="h-12 w-12 text-green-600 opacity-20" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending Orders</p>
                <p className="text-3xl font-bold text-gray-900">{pendingOrders}</p>
              </div>
              <Clock className="h-12 w-12 text-orange-600 opacity-20" />
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('overview')}
                className={`px-6 py-3 text-sm font-medium border-b-2 ${
                  activeTab === 'overview'
                    ? 'border-green-600 text-green-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab('orders')}
                className={`px-6 py-3 text-sm font-medium border-b-2 ${
                  activeTab === 'orders'
                    ? 'border-green-600 text-green-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                My Orders ({orders.length})
              </button>
              <button
                onClick={() => setActiveTab('profile')}
                className={`px-6 py-3 text-sm font-medium border-b-2 ${
                  activeTab === 'profile'
                    ? 'border-green-600 text-green-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Profile
              </button>
              <button
                onClick={() => setActiveTab('reports')}
                className={`px-6 py-3 text-sm font-medium border-b-2 flex items-center ${
                  activeTab === 'reports'
                    ? 'border-green-600 text-green-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <FileText className="h-4 w-4 mr-2" />
                Reports
              </button>
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'overview' && (
              <div>
                <h3 className="text-xl font-semibold mb-4">Recent Orders</h3>
                {orders.length === 0 ? (
                  <div className="text-center py-12">
                    <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 mb-4">No orders yet</p>
                    <Link
                      to="/marketplace/buy"
                      className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                    >
                      Start Shopping
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.slice(0, 5).map((order) => (
                      <div key={order._id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-semibold">Order #{order.invoiceNumber}</p>
                            <p className="text-sm text-gray-600">
                              {new Date(order.createdAt).toLocaleDateString()}
                            </p>
                            <p className="text-sm text-gray-600 mt-1">
                              {order.items.length} item(s) • ₹{order.total?.toFixed(2)}
                            </p>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-sm ${
                            order.orderStatus === 'delivered' 
                              ? 'bg-green-100 text-green-800'
                              : order.orderStatus === 'cancelled'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {order.orderStatus}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'orders' && (
              <div>
                <h3 className="text-xl font-semibold mb-4">All Orders</h3>
                {orders.length === 0 ? (
                  <div className="text-center py-12">
                    <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">No orders found</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <div key={order._id} className="border border-gray-200 rounded-lg p-6">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <p className="font-semibold text-lg">Order #{order.invoiceNumber}</p>
                            <p className="text-sm text-gray-600">
                              Placed on {new Date(order.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="text-right">
                            <span className={`px-3 py-1 rounded-full text-sm ${
                              order.orderStatus === 'delivered' 
                                ? 'bg-green-100 text-green-800'
                                : order.orderStatus === 'cancelled'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {order.orderStatus}
                            </span>
                            <p className="text-lg font-semibold mt-2">₹{order.total?.toFixed(2)}</p>
                          </div>
                        </div>
                        <div className="border-t pt-4">
                          <p className="text-sm font-medium mb-2">Items:</p>
                          <div className="space-y-2">
                            {order.items.map((item, idx) => (
                              <div key={idx} className="flex justify-between text-sm">
                                <span>{item.name} x {item.quantity}</span>
                                <span>₹{item.total?.toFixed(2)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                        {order.deliveryStatus && (
                          <div className="mt-4 pt-4 border-t flex justify-between items-center">
                            <p className="text-sm text-gray-600">
                              Delivery Status: <span className="font-medium">{order.deliveryStatus}</span>
                            </p>
                            {order.orderStatus === 'delivered' && !userFeedbacks.includes(order._id) && (
                              <button
                                onClick={() => {
                                  setSelectedOrder(order);
                                  setShowFeedbackModal(true);
                                }}
                                className="px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 font-medium"
                              >
                                Leave Feedback
                              </button>
                            )}
                            {userFeedbacks.includes(order._id) && (
                              <span className="text-sm text-green-600 font-medium flex items-center">
                                <CheckCircle className="h-4 w-4 mr-1" />
                                Feedback Submitted
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'profile' && (
              <div>
                <h3 className="text-xl font-semibold mb-4">Profile Information</h3>
                <div className="max-w-md space-y-4">
                  <div className="flex items-center space-x-3">
                    <Mail className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Email</p>
                      <p className="text-base font-medium text-gray-900">{user?.email || 'N/A'}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <User className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Name</p>
                      <p className="text-base font-medium text-gray-900">{user?.name || 'N/A'}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <ShoppingBag className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Role</p>
                      <p className="text-base font-medium text-gray-900 capitalize">{user?.role || 'Buyer'}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'reports' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h3 className="text-xl font-semibold mb-2">Buyer Dashboard Report</h3>
                    <p className="text-gray-600">Preview and download your purchase metrics in PDF format.</p>
                  </div>
                  <div className="flex items-center space-x-4">
                    <select
                      value={reportFilter}
                      onChange={handlePresetChange}
                      className="border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500 sm:text-sm py-2 px-3"
                    >
                      <option value="all">Overall (All Time)</option>
                      <option value="today">Today</option>
                      <option value="week">This Week</option>
                      <option value="month">This Month</option>
                      <option value="year">This Year</option>
                      <option value="custom">Custom Date</option>
                    </select>
                    <div className="flex items-center space-x-2">
                      <label className="text-sm text-gray-600">From:</label>
                      <input 
                        type="date" 
                        value={startDate}
                        onChange={(e) => handleCustomDateChange(true, e.target.value)}
                        className="border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500 sm:text-sm py-2 px-3"
                      />
                    </div>
                    <div className="flex items-center space-x-2">
                      <label className="text-sm text-gray-600">To:</label>
                      <input 
                        type="date" 
                        value={endDate}
                        onChange={(e) => handleCustomDateChange(false, e.target.value)}
                        className="border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500 sm:text-sm py-2 px-3"
                      />
                    </div>
                    <button
                      onClick={() => toPDF()}
                      className="flex items-center justify-center px-6 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 shadow-sm"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download PDF
                    </button>
                  </div>
                </div>
                
                <div ref={targetRef} className="bg-white p-8 rounded-lg shadow-sm border border-gray-200" style={{ minWidth: '800px' }}>
                  <div className="mb-8 border-b pb-4">
                    <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                      <Leaf className="h-6 w-6 text-green-600 mr-2" />
                      GreenFuel Market
                    </h2>
                    <p className="text-gray-600 mt-1">Buyer Purchase Report</p>
                    <p className="text-gray-500 text-sm mt-1">Generated: {new Date().toLocaleDateString()} {new Date().toLocaleTimeString()}</p>
                    <p className="text-gray-500 text-sm mt-1 font-semibold">User: {user?.name} ({user?.email})</p>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4 mb-8">
                    <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                      <p className="text-sm font-medium text-green-800">Total Orders</p>
                      <p className="text-2xl font-bold text-green-900">{reportTotalOrders}</p>
                    </div>
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                      <p className="text-sm font-medium text-blue-800">Total Spent</p>
                      <p className="text-2xl font-bold text-blue-900">₹{reportTotalSpent.toFixed(2)}</p>
                    </div>
                    <div className="bg-orange-50 p-4 rounded-lg border border-orange-100">
                      <p className="text-sm font-medium text-orange-800">Pending Orders</p>
                      <p className="text-2xl font-bold text-orange-900">{reportPendingOrders}</p>
                    </div>
                  </div>

                  <div className="mb-6">
                    <h4 className="text-lg font-bold text-gray-800 mb-3 border-b pb-2">Order History</h4>
                    <table className="min-w-full divide-y divide-gray-200 border border-gray-100">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Order ID</th>
                          <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Date</th>
                          <th className="px-4 py-2 text-center text-xs font-semibold text-gray-500 uppercase">Items</th>
                          <th className="px-4 py-2 text-right text-xs font-semibold text-gray-500 uppercase">Total</th>
                          <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
                          <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Delivery</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {reportOrders.map((o) => (
                          <tr key={o._id} className="hover:bg-gray-50">
                            <td className="px-4 py-2 whitespace-nowrap text-sm font-medium text-gray-900">{o.invoiceNumber || 'N/A'}</td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">{new Date(o.createdAt).toLocaleDateString()}</td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500 text-center">{o.items?.length || 0}</td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900 font-medium text-right">₹{o.total?.toFixed(2) || '0.00'}</td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500 capitalize">
                              <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                o.orderStatus === 'delivered' ? 'bg-green-100 text-green-800' :
                                o.orderStatus === 'cancelled' ? 'bg-red-100 text-red-800' :
                                'bg-yellow-100 text-yellow-800'
                              }`}>
                                {o.orderStatus}
                              </span>
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500 capitalize">{o.deliveryStatus || 'N/A'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {reportOrders.length === 0 && (
                      <div className="text-center py-8">
                        <Package className="mx-auto h-12 w-12 text-gray-300" />
                        <h3 className="mt-2 text-sm font-medium text-gray-900">No orders</h3>
                        <p className="mt-1 text-sm text-gray-500">No order history available for this report.</p>
                      </div>
                    )}
                  </div>
                  
                  <div className="mt-8 pt-8 border-t border-gray-200 text-center text-sm text-gray-500">
                    <p>This is a computer-generated document. No signature is required.</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>


        {/* Feedback Modal */}
        {showFeedbackModal && selectedOrder && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex flex-col items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-2xl p-6 max-w-md w-full relative">
              <button
                onClick={() => {
                  setShowFeedbackModal(false);
                  setSelectedOrder(null);
                  setFeedbackRating(5);
                  setFeedbackComment('');
                }}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
              >
                ×
              </button>
              <h3 className="text-xl font-bold mb-2">Leave Feedback</h3>
              <p className="text-sm text-gray-500 mb-6">
                For Order #{selectedOrder.invoiceNumber}
              </p>
              
              <form onSubmit={handleFeedbackSubmit}>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Rating</label>
                  <div className="flex space-x-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setFeedbackRating(star)}
                        className={`p-1 rounded-full focus:outline-none transition-colors ${
                          star <= feedbackRating ? 'text-yellow-400' : 'text-gray-300 hover:text-yellow-200'
                        }`}
                      >
                        <Star className="w-8 h-8 fill-current" />
                      </button>
                    ))}
                  </div>
                </div>
                
                <div className="mb-6">
                  <label htmlFor="comment" className="block text-sm font-medium text-gray-700 mb-2">
                    Comments
                  </label>
                  <textarea
                    id="comment"
                    rows="4"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 outline-none resize-none"
                    placeholder="Tell us about your experience..."
                    value={feedbackComment}
                    onChange={(e) => setFeedbackComment(e.target.value)}
                    required
                  ></textarea>
                </div>
                
                <button
                  type="submit"
                  disabled={submittingFeedback}
                  className={`w-full py-2 px-4 rounded-lg text-white font-medium ${
                    submittingFeedback 
                      ? 'bg-gray-400 cursor-not-allowed' 
                      : 'bg-green-600 hover:bg-green-700'
                  }`}
                >
                  {submittingFeedback ? 'Submitting...' : 'Submit Feedback'}
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

