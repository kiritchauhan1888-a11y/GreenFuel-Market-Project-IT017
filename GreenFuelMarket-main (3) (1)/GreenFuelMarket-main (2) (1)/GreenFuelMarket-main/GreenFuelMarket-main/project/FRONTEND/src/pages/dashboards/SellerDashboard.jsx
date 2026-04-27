import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  LogOut, User, Mail, Leaf, Home, Package, Plus, Edit, Trash2,
  TrendingUp, DollarSign, ShoppingBag, BarChart3, FileText, Download 
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { usePDF } from 'react-to-pdf';
import { filterByDateRange, getPresetDateRange } from '../../utils/dateFilter';

export default function SellerDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [reportFilter, setReportFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const { toPDF, targetRef } = usePDF({ filename: 'seller-report.pdf' });

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/');
      return;
    }
    fetchUserProfile();
  }, [navigate]);

  useEffect(() => {
    if (user) {
      fetchMaterials();
      fetchOrders();
    }
  }, [user]);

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

  const fetchMaterials = async () => {
    if (!user?.email) return;
    try {
      const token = localStorage.getItem('token');
      const base = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const res = await axios.get(`${base}/api/materials`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });
      // Filter materials by seller email
      const sellerMaterials = res.data.filter(m => m.email === user.email);
      setMaterials(sellerMaterials);
    } catch (err) {
      console.error('Error fetching materials:', err);
    }
  };

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      const base = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const res = await axios.get(`${base}/api/orders/seller`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });
      setOrders(res.data);
    } catch (err) {
      console.error('Error fetching orders:', err);
    }
  };

  const handleDeleteMaterial = async (id) => {
    if (!window.confirm('Are you sure you want to delete this material?')) return;
    
    try {
      const token = localStorage.getItem('token');
      const base = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      await axios.delete(`${base}/api/materials/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });
      toast.success('Material deleted successfully');
      fetchMaterials();
    } catch (err) {
      toast.error('Failed to delete material');
      console.error('Error deleting material:', err);
    }
  };

  const handleRequestDelivery = async (orderId) => {
    try {
      const token = localStorage.getItem('token');
      const base = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      await axios.put(`${base}/api/orders/${orderId}/request-delivery`, {}, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      toast.success('Delivery partner requested successfully!');
      fetchOrders(); // Refresh orders to get updated status
    } catch (err) {
      console.error('Error requesting delivery:', err);
      toast.error(err.response?.data?.message || 'Failed to request delivery');
    }
  };

  const handleUpdateOrderStatus = async (orderId, status) => {
    try {
      const token = localStorage.getItem('token');
      const base = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      await axios.put(`${base}/api/orders/${orderId}/status`, { orderStatus: status }, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      toast.success(status === 'confirmed' ? 'Order request accepted!' : 'Order request rejected.');
      fetchOrders();
    } catch (err) {
      console.error(`Error updating order to ${status}:`, err);
      toast.error(err.response?.data?.message || `Failed to update order request`);
    }
  };

  const handleApproveTransport = async (orderId, transportWorkerId) => {
    try {
      const token = localStorage.getItem('token');
      const base = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      await axios.post(`${base}/api/orders/${orderId}/approve-transport`, { transportWorkerId }, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      toast.success('Transport offer approved and delivery assigned!');
      fetchOrders();
    } catch (err) {
      console.error('Error approving transport:', err);
      toast.error(err.response?.data?.message || 'Failed to approve transport offer');
    }
  };

  const handleRejectTransport = async (orderId, transportWorkerId) => {
    try {
      if (!window.confirm('Are you sure you want to reject this transport offer?')) return;
      const token = localStorage.getItem('token');
      const base = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      await axios.post(`${base}/api/orders/${orderId}/reject-transport`, { transportWorkerId }, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      toast.success('Transport offer rejected.');
      fetchOrders();
    } catch (err) {
      console.error('Error rejecting transport:', err);
      toast.error(err.response?.data?.message || 'Failed to reject transport offer');
    }
  };

  const handleUpdateStock = async (materialId, newQuantity) => {
    try {
      const token = localStorage.getItem('token');
      const base = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      await axios.put(`${base}/api/materials/${materialId}/stock`, { quantity: Number(newQuantity) }, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      toast.success('Stock updated successfully!');
      fetchMaterials();
    } catch (err) {
      console.error('Error updating stock:', err);
      toast.error(err.response?.data?.message || 'Failed to update stock');
    }
  };

  const promptUpdateStock = (material) => {
    const qty = window.prompt(`Enter new stock quantity for ${material.name}:`, material.quantity || 0);
    if (qty !== null && !isNaN(qty) && Number(qty) >= 0) {
      handleUpdateStock(material._id, qty);
    } else if (qty !== null) {
      toast.error('Please enter a valid number');
    }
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

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    window.dispatchEvent(new Event('storage'));
    navigate('/');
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

  const totalRevenue = orders.reduce((sum, order) => sum + (order.total || 0), 0);
  const totalSales = orders.length;
  const totalListings = materials.length;
  const outOfStockItems = materials.filter(m => m.quantity === 0 || m.quantity == null);
  const lowStockItemsList = materials.filter(m => m.quantity > 0 && m.quantity <= 10);
  const lowStockItems = lowStockItemsList.length;

  const incomingRequests = orders.filter(o => o.deliveryStatus === 'unrequested' && o.orderStatus !== 'cancelled');
  const transportOffers = orders.filter(o => o.deliveryStatus === 'transport_offered');
  const confirmedOrders = orders.filter(o => (o.deliveryStatus !== 'unrequested' && o.deliveryStatus !== 'transport_offered') || o.orderStatus === 'cancelled');

  const reportOrders = filterByDateRange(orders, startDate, endDate, 'createdAt');
  const reportMaterials = filterByDateRange(materials, startDate, endDate, 'createdAt');
  const reportRevenue = reportOrders.reduce((sum, order) => sum + (order.total || 0), 0);
  const reportSales = reportOrders.length;
  const reportListings = reportMaterials.length;
  const reportLowStockItems = reportMaterials.filter(m => m.quantity > 0 && m.quantity <= 10).length;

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
              to="/marketplace/sell"
              className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>List New Material</span>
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
                Welcome, {user?.name || 'Seller'}!
              </h2>
              <p className="text-gray-600">Manage your listings and track your sales</p>
            </div>
            <div className="h-20 w-20 bg-green-100 rounded-full flex items-center justify-center">
              <User className="h-10 w-10 text-green-600" />
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Revenue</p>
                <p className="text-3xl font-bold text-gray-900">₹{totalRevenue.toFixed(2)}</p>
              </div>
              <DollarSign className="h-12 w-12 text-green-600 opacity-20" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Sales</p>
                <p className="text-3xl font-bold text-gray-900">{totalSales}</p>
              </div>
              <ShoppingBag className="h-12 w-12 text-blue-600 opacity-20" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Listings</p>
                <p className="text-3xl font-bold text-gray-900">{totalListings}</p>
              </div>
              <Package className="h-12 w-12 text-purple-600 opacity-20" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Low Stock Items</p>
                <p className="text-3xl font-bold text-gray-900">{lowStockItems}</p>
              </div>
              <TrendingUp className="h-12 w-12 text-orange-600 opacity-20" />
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
                onClick={() => setActiveTab('listings')}
                className={`px-6 py-3 text-sm font-medium border-b-2 ${
                  activeTab === 'listings'
                    ? 'border-green-600 text-green-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                My Listings ({materials.length})
              </button>
              <button
                onClick={() => setActiveTab('requests')}
                className={`px-6 py-3 text-sm font-medium border-b-2 ${
                  activeTab === 'requests'
                    ? 'border-green-600 text-green-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Incoming Requests ({incomingRequests.length})
              </button>
              <button
                onClick={() => setActiveTab('transport_offers')}
                className={`px-6 py-3 text-sm font-medium border-b-2 flex items-center ${
                  activeTab === 'transport_offers'
                    ? 'border-green-600 text-green-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Transport Offers 
                {transportOffers.length > 0 && (
                  <span className="ml-2 bg-yellow-100 text-yellow-800 py-0.5 px-2 rounded-full text-xs">
                    {transportOffers.length}
                  </span>
                )}
              </button>
              <button
                onClick={() => setActiveTab('orders')}
                className={`px-6 py-3 text-sm font-medium border-b-2 ${
                  activeTab === 'orders'
                    ? 'border-green-600 text-green-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Confirmed Orders ({confirmedOrders.length})
              </button>
              <button
                onClick={() => setActiveTab('inventory')}
                className={`px-6 py-3 text-sm font-medium border-b-2 flex items-center ${
                  activeTab === 'inventory'
                    ? 'border-green-600 text-green-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Inventory Alerts
                {(outOfStockItems.length > 0 || lowStockItemsList.length > 0) && (
                  <span className="ml-2 bg-red-100 text-red-800 py-0.5 px-2 rounded-full text-xs">
                    {outOfStockItems.length + lowStockItemsList.length}
                  </span>
                )}
              </button>
              <button
                onClick={() => setActiveTab('analytics')}
                className={`px-6 py-3 text-sm font-medium border-b-2 ${
                  activeTab === 'analytics'
                    ? 'border-green-600 text-green-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Analytics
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
                <h3 className="text-xl font-semibold mb-4">Recent Sales</h3>
                {orders.length === 0 ? (
                  <div className="text-center py-12">
                    <ShoppingBag className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 mb-4">No sales yet</p>
                    <Link
                      to="/marketplace/sell"
                      className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                    >
                      List Your First Material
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
                              {order.buyerId?.name || 'Customer'} • {new Date(order.createdAt).toLocaleDateString()}
                            </p>
                            <p className="text-sm text-gray-600 mt-1">
                              {order.items.length} item(s) • ₹{order.total?.toFixed(2)}
                            </p>
                          </div>
                          <div className="text-right">
                            <span className={`px-3 py-1 rounded-full text-sm ${
                              order.orderStatus === 'delivered' 
                                ? 'bg-green-100 text-green-800'
                                : order.orderStatus === 'cancelled'
                                ? 'bg-red-100 text-red-800'
                                : order.orderStatus === 'pending'
                                ? 'bg-orange-100 text-orange-800'
                                : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {order.orderStatus === 'pending' ? 'Request Pending' : order.orderStatus}
                            </span>
                            
                            <div className="mt-3 text-right">
                              {order.deliveryStatus === 'unrequested' ? (
                                <button
                                  onClick={() => handleRequestDelivery(order._id)}
                                  className="text-xs px-3 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                                >
                                  Send request to transport employee
                                </button>
                              ) : (
                                <span className="text-xs font-medium text-gray-500">
                                  Delivery: <span className="capitalize">{order.deliveryStatus.replace('_', ' ')}</span>
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'listings' && (
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-semibold">My Listings</h3>
                  <Link
                    to="/marketplace/sell"
                    className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add New Listing
                  </Link>
                </div>
                {materials.length === 0 ? (
                  <div className="text-center py-12">
                    <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 mb-4">No listings yet</p>
                    <Link
                      to="/marketplace/sell"
                      className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                    >
                      Create Your First Listing
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {materials.map((material) => (
                      <div key={material._id} className="border border-gray-200 rounded-lg overflow-hidden">
                        <img
                          src={material.image}
                          alt={material.name}
                          className="w-full h-48 object-cover"
                        />
                        <div className="p-4">
                          <h4 className="font-semibold text-lg mb-2">{material.name}</h4>
                          <p className="text-sm text-gray-600 mb-2">{material.category}</p>
                          <p className="text-lg font-bold text-green-600 mb-2">₹{material.price}/{material.unit}</p>
                          <p className="text-sm text-gray-600 mb-4">
                            Stock: {material.quantity} {material.unit}
                          </p>
                          <div className="flex space-x-2">
                            <button
                              onClick={() => promptUpdateStock(material)}
                              className="flex-1 px-3 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 flex items-center justify-center transition"
                            >
                              <Edit className="h-4 w-4 mr-1" />
                              Stock
                            </button>
                            <button
                              onClick={() => handleDeleteMaterial(material._id)}
                              className="flex-1 px-3 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 flex items-center justify-center transition"
                            >
                              <Trash2 className="h-4 w-4 mr-1" />
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'requests' && (
              <div>
                <h3 className="text-xl font-semibold mb-4">Incoming Order Requests</h3>
                {incomingRequests.length === 0 ? (
                  <div className="text-center py-12">
                    <ShoppingBag className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">No pending requests</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {incomingRequests.map((order) => (
                      <div key={order._id} className="border border-yellow-200 bg-yellow-50 rounded-lg p-6">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <p className="font-semibold text-lg">Request #{order.invoiceNumber}</p>
                            <p className="text-sm text-gray-600">
                              Buyer: {order.buyerId?.name || 'N/A'} ({order.buyerId?.email || 'N/A'})
                            </p>
                            <p className="text-sm text-gray-600">
                              Requested on {new Date(order.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="text-right">
                            <span className="px-3 py-1 rounded-full text-sm bg-yellow-100 text-yellow-800">
                              New Request
                            </span>
                            <p className="text-lg font-semibold mt-2">₹{order.total?.toFixed(2)}</p>
                            
                            <div className="mt-3 text-right">
                              <button
                                onClick={() => handleRequestDelivery(order._id)}
                                className="text-sm px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                              >
                                Send request to transport employee
                              </button>
                            </div>
                          </div>
                        </div>
                        <div className="border-t border-yellow-200 pt-4">
                          <p className="text-sm font-medium mb-2">Requested Items:</p>
                          <div className="space-y-2">
                            {order.items.map((item, idx) => (
                              <div key={idx} className="flex justify-between text-sm">
                                <span>{item.name} x {item.quantity}</span>
                                <span>₹{item.total?.toFixed(2)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'transport_offers' && (
              <div>
                <h3 className="text-xl font-semibold mb-4">Pending Transport Offers</h3>
                {transportOffers.length === 0 ? (
                  <div className="text-center py-12">
                    <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">No active transport offers to approve.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {transportOffers.map((order) => (
                      <div key={order._id} className="border border-blue-200 bg-blue-50 rounded-lg p-6 shadow-sm">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <p className="font-semibold text-lg">Order #{order.invoiceNumber}</p>
                            <p className="text-sm text-gray-600 mt-1">
                              Customer: {order.buyerId?.name || 'N/A'}
                            </p>
                          </div>
                          <div className="text-right">
                            <span className="px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800 font-medium">
                              {order.transportOffers?.length || 0} Offers Pending
                            </span>
                            <p className="text-lg font-semibold mt-2">Order Value: ₹{order.total?.toFixed(2)}</p>
                          </div>
                        </div>

                        {/* List out all transport partners who offered */}
                        <div className="space-y-3 mt-4">
                          <p className="text-sm font-semibold text-gray-700">Transport Partners offering to deliver:</p>
                          {order.transportOffers?.map((partner) => (
                            <div key={partner._id} className="bg-white border text-sm border-blue-100 rounded p-3 flex justify-between items-center shadow-sm">
                              <div>
                                <p className="font-medium text-blue-900">🚚 {partner.name || 'Transport User'}</p>
                                <p className="text-gray-500 mt-0.5">{partner.email || 'N/A'} • {partner.phone || 'N/A'}</p>
                              </div>
                              <div className="flex space-x-2">
                                <button
                                  onClick={() => handleApproveTransport(order._id, partner._id)}
                                  className="px-3 py-1.5 bg-green-600 text-white font-medium rounded hover:bg-green-700 transition"
                                >
                                  Approve
                                </button>
                                <button
                                  onClick={() => handleRejectTransport(order._id, partner._id)}
                                  className="px-3 py-1.5 bg-red-100 text-red-700 font-medium rounded hover:bg-red-200 transition"
                                >
                                  Reject
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'orders' && (
              <div>
                <h3 className="text-xl font-semibold mb-4">Confirmed Orders</h3>
                {confirmedOrders.length === 0 ? (
                  <div className="text-center py-12">
                    <ShoppingBag className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">No confirmed orders found</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {confirmedOrders.map((order) => (
                      <div key={order._id} className="border border-gray-200 rounded-lg p-6">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <p className="font-semibold text-lg">Order #{order.invoiceNumber}</p>
                            <p className="text-sm text-gray-600">
                              Buyer: {order.buyerId?.name || 'N/A'} ({order.buyerId?.email || 'N/A'})
                            </p>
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
                            
                            <div className="mt-3 text-right">
                              <span className="text-xs font-medium text-gray-500">
                                Delivery: <span className="capitalize">{order.deliveryStatus.replace('_', ' ')}</span>
                              </span>
                            </div>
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
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'inventory' && (
              <div>
                <h3 className="text-xl font-semibold mb-4">Inventory Alerts</h3>
                
                {outOfStockItems.length === 0 && lowStockItemsList.length === 0 ? (
                  <div className="text-center py-12 bg-gray-50 rounded-lg">
                    <Package className="h-16 w-16 text-green-400 mx-auto mb-4" />
                    <p className="text-gray-600 font-medium">All your stock is looking healthy!</p>
                  </div>
                ) : (
                  <div className="space-y-8">
                    {/* Out of Stock Section */}
                    {outOfStockItems.length > 0 && (
                      <div>
                        <h4 className="text-lg font-bold text-red-700 mb-3 flex items-center border-b border-red-200 pb-2">
                          <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full mr-2">Critical</span>
                          Out of Stock ({outOfStockItems.length})
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {outOfStockItems.map(m => (
                            <div key={m._id} className="border border-red-200 bg-red-50 rounded-lg p-4 flex flex-col justify-between">
                              <div>
                                <p className="font-semibold text-lg text-gray-900">{m.name}</p>
                                <p className="text-sm text-gray-600 mb-2">{m.category} • ₹{m.price}/{m.unit}</p>
                                <p className="text-red-600 font-bold mb-4">Stock: 0 {m.unit}</p>
                              </div>
                              <button
                                onClick={() => promptUpdateStock(m)}
                                className="w-full px-4 py-2 bg-red-600 text-white font-medium rounded hover:bg-red-700 transition flex items-center justify-center"
                              >
                                <Plus className="h-4 w-4 mr-2" />
                                Restock Item
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Low Stock Section */}
                    {lowStockItemsList.length > 0 && (
                      <div>
                        <h4 className="text-lg font-bold text-orange-700 mb-3 flex items-center border-b border-orange-200 pb-2">
                          <span className="bg-orange-100 text-orange-800 text-xs px-2 py-1 rounded-full mr-2">Warning</span>
                          Low Stock ({lowStockItemsList.length})
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {lowStockItemsList.map(m => (
                            <div key={m._id} className="border border-orange-200 bg-orange-50 rounded-lg p-4 flex flex-col justify-between">
                              <div>
                                <p className="font-semibold text-lg text-gray-900">{m.name}</p>
                                <p className="text-sm text-gray-600 mb-2">{m.category} • ₹{m.price}/{m.unit}</p>
                                <p className="text-orange-600 font-bold mb-4">Stock: {m.quantity} {m.unit} (Low)</p>
                              </div>
                              <button
                                onClick={() => promptUpdateStock(m)}
                                className="w-full px-4 py-2 bg-orange-600 text-white font-medium rounded hover:bg-orange-700 transition flex items-center justify-center"
                              >
                                <TrendingUp className="h-4 w-4 mr-2" />
                                Add Stock
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'analytics' && (
              <div>
                <h3 className="text-xl font-semibold mb-4">Sales Analytics</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h4 className="font-semibold mb-4">Revenue Overview</h4>
                    <p className="text-3xl font-bold text-green-600">₹{totalRevenue.toFixed(2)}</p>
                    <p className="text-sm text-gray-600 mt-2">Total revenue from {totalSales} sales</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h4 className="font-semibold mb-4">Inventory Status</h4>
                    <p className="text-3xl font-bold text-blue-600">{totalListings}</p>
                    <p className="text-sm text-gray-600 mt-2">Active listings</p>
                    {lowStockItems > 0 && (
                      <p className="text-sm text-orange-600 mt-2">{lowStockItems} items need restocking</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'reports' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h3 className="text-xl font-semibold mb-2">Seller Dashboard Report</h3>
                    <p className="text-gray-600">Preview and download your sales and inventory metrics in PDF format.</p>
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
                    <p className="text-gray-600 mt-1">Seller Performance Report</p>
                    <p className="text-gray-500 text-sm mt-1">Generated: {new Date().toLocaleDateString()} {new Date().toLocaleTimeString()}</p>
                    <p className="text-gray-500 text-sm mt-1 font-semibold">Seller: {user?.name} ({user?.email})</p>
                  </div>
                  
                  <div className="grid grid-cols-4 gap-4 mb-8">
                    <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                      <p className="text-sm font-medium text-green-800">Total Revenue</p>
                      <p className="text-2xl font-bold text-green-900">₹{reportRevenue.toFixed(2)}</p>
                    </div>
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                      <p className="text-sm font-medium text-blue-800">Total Sales</p>
                      <p className="text-2xl font-bold text-blue-900">{reportSales}</p>
                    </div>
                    <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
                      <p className="text-sm font-medium text-purple-800">Active Listings</p>
                      <p className="text-2xl font-bold text-purple-900">{reportListings}</p>
                    </div>
                    <div className="bg-orange-50 p-4 rounded-lg border border-orange-100">
                      <p className="text-sm font-medium text-orange-800">Low Stock Items</p>
                      <p className="text-2xl font-bold text-orange-900">{reportLowStockItems}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6 mb-6">
                    <div>
                      <h4 className="text-lg font-bold text-gray-800 mb-3 border-b pb-2">Recent Sales</h4>
                      <table className="min-w-full divide-y divide-gray-200 border border-gray-100">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Invoice</th>
                            <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Date</th>
                            <th className="px-4 py-2 text-right text-xs font-semibold text-gray-500 uppercase">Total</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {reportOrders.slice(0, 10).map((o) => (
                            <tr key={o._id} className="hover:bg-gray-50">
                              <td className="px-4 py-2 whitespace-nowrap text-sm font-medium text-gray-900">{o.invoiceNumber || 'N/A'}</td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">{new Date(o.createdAt).toLocaleDateString()}</td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900 font-medium text-right">₹{o.total?.toFixed(2) || '0.00'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {orders.length === 0 && (
                        <p className="text-sm text-gray-500 mt-4 text-center">No recent sales.</p>
                      )}
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-gray-800 mb-3 border-b pb-2">Inventory Status</h4>
                      <table className="min-w-full divide-y divide-gray-200 border border-gray-100">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Item</th>
                            <th className="px-4 py-2 text-right text-xs font-semibold text-gray-500 uppercase">Price</th>
                            <th className="px-4 py-2 text-right text-xs font-semibold text-gray-500 uppercase">Stock</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {reportMaterials.slice(0, 10).map((m) => (
                            <tr key={m._id} className="hover:bg-gray-50">
                              <td className="px-4 py-2 whitespace-nowrap text-sm font-medium text-gray-900">{m.name}</td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900 font-medium text-right">₹{m.price}</td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500 text-right">
                                <span className={m.quantity < 10 ? 'text-red-600 font-bold' : ''}>{m.quantity} {m.unit}</span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {materials.length === 0 && (
                        <p className="text-sm text-gray-500 mt-4 text-center">No active listings.</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="mt-8 pt-8 border-t border-gray-200 text-center text-sm text-gray-500">
                    <p>This is a computer-generated document. No signature is required.</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

