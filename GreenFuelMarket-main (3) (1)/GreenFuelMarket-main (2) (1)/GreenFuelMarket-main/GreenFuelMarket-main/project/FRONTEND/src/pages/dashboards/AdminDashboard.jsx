import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  LogOut, User, Mail, Leaf, Home, Users, Package, Trash2,
  TrendingUp, DollarSign, IndianRupee, ShoppingBag, BarChart3, Settings,
  Shield, Edit, XCircle, CheckCircle, Star, MessageSquare, Download, FileText
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { usePDF } from 'react-to-pdf';
import { filterByDateRange, getPresetDateRange } from '../../utils/dateFilter';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [orders, setOrders] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [reportFilter, setReportFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reportStats, setReportStats] = useState(null);
  const { toPDF, targetRef } = usePDF({ filename: 'admin-system-report.pdf' });

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/');
      return;
    }
    fetchUserProfile();
    fetchStats();
    fetchUsers();
    fetchMaterials();
    fetchOrders();
    fetchFeedbacks();
  }, [navigate]);

  useEffect(() => {
    // Only fetch if a user is setting both or neither. If they select a start, we can still fetch.
    fetchReportStats(startDate, endDate);
  }, [startDate, endDate]);

  const fetchFeedbacks = async () => {
    try {
      const token = localStorage.getItem('token');
      const base = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const res = await axios.get(`${base}/api/feedbacks/admin`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });
      setFeedbacks(res.data);
    } catch (err) {
      console.error('Error fetching feedbacks:', err);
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
        if (userData.role !== 'admin') {
          navigate('/dashboard');
        }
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

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const base = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const res = await axios.get(`${base}/api/admin/stats`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });
      setStats(res.data);
      // Initialize reportStats with the same data on mount
      if (!reportStats) setReportStats(res.data);
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  const fetchReportStats = async (start, end) => {
    try {
      const token = localStorage.getItem('token');
      const base = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const params = new URLSearchParams();
      if (start) params.append('startDate', start);
      if (end) params.append('endDate', end);
      
      const res = await axios.get(`${base}/api/admin/stats?${params.toString()}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });
      setReportStats(res.data);
    } catch (err) {
      console.error('Error fetching report stats:', err);
    }
  };

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const base = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const res = await axios.get(`${base}/api/admin/users`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });
      setUsers(res.data);
    } catch (err) {
      console.error('Error fetching users:', err);
    }
  };

  const fetchMaterials = async () => {
    try {
      const token = localStorage.getItem('token');
      const base = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const res = await axios.get(`${base}/api/admin/materials`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });
      setMaterials(res.data);
    } catch (err) {
      console.error('Error fetching materials:', err);
    }
  };

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      const base = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const res = await axios.get(`${base}/api/admin/orders`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });
      setOrders(res.data);
    } catch (err) {
      console.error('Error fetching orders:', err);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    
    try {
      const token = localStorage.getItem('token');
      const base = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      await axios.delete(`${base}/api/admin/users/${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });
      toast.success('User deleted successfully');
      fetchUsers();
      fetchStats();
    } catch (err) {
      toast.error('Failed to delete user');
      console.error('Error deleting user:', err);
    }
  };

  const handleDeleteMaterial = async (materialId) => {
    if (!window.confirm('Are you sure you want to delete this material?')) return;
    
    try {
      const token = localStorage.getItem('token');
      const base = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      await axios.delete(`${base}/api/admin/materials/${materialId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });
      toast.success('Material deleted successfully');
      fetchMaterials();
      fetchStats();
    } catch (err) {
      toast.error('Failed to delete material');
      console.error('Error deleting material:', err);
    }
  };

  const handleDeleteOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to delete this order?')) return;
    
    try {
      const token = localStorage.getItem('token');
      const base = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      await axios.delete(`${base}/api/admin/orders/${orderId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });
      toast.success('Order deleted successfully');
      fetchOrders();
      fetchStats();
    } catch (err) {
      toast.error('Failed to delete order');
      console.error('Error deleting order:', err);
    }
  };

  const handleUpdateUserRole = async (userId, newRole) => {
    try {
      const token = localStorage.getItem('token');
      const base = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      await axios.put(`${base}/api/admin/users/${userId}/role`, { role: newRole }, {
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });
      toast.success('User role updated successfully');
      fetchUsers();
    } catch (err) {
      toast.error('Failed to update user role');
      console.error('Error updating user role:', err);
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
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-red-600 text-lg mb-4">Unable to load user profile</p>
          <button 
            onClick={() => navigate('/login')}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  if (user.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-red-600 text-lg mb-4">You do not have admin access</p>
          <button 
            onClick={() => navigate('/dashboard')}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const reportUsersList = filterByDateRange(users, startDate, endDate, 'createdAt');
  const reportMaterialsList = filterByDateRange(materials, startDate, endDate, 'createdAt');
  const reportOrdersList = filterByDateRange(orders, startDate, endDate, 'createdAt');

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
                Welcome, {user?.name || 'Admin'}!
              </h2>
              <p className="text-gray-600">Manage the platform and monitor system activity</p>
            </div>
            <div className="h-20 w-20 bg-red-100 rounded-full flex items-center justify-center">
              <Shield className="h-10 w-10 text-red-600" />
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Users</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.users?.total || 0}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {stats.users?.buyers || 0} buyers • {stats.users?.sellers || 0} sellers
                  </p>
                </div>
                <Users className="h-12 w-12 text-blue-600 opacity-20" />
              </div>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Revenue</p>
                  <p className="text-3xl font-bold text-gray-900">₹{stats.revenue?.toFixed(2) || '0.00'}</p>
                  <p className="text-xs text-gray-500 mt-1">{stats.orders || 0} orders</p>
                </div>
                <IndianRupee className="h-12 w-12 text-green-600 opacity-20" />
              </div>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Materials</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.materials || 0}</p>
                </div>
                <Package className="h-12 w-12 text-purple-600 opacity-20" />
              </div>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Deliveries</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.deliveries || 0}</p>
                </div>
                <ShoppingBag className="h-12 w-12 text-orange-600 opacity-20" />
              </div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px overflow-x-auto">
              <button
                onClick={() => setActiveTab('overview')}
                className={`px-6 py-3 text-sm font-medium border-b-2 whitespace-nowrap ${
                  activeTab === 'overview'
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab('users')}
                className={`px-6 py-3 text-sm font-medium border-b-2 whitespace-nowrap ${
                  activeTab === 'users'
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Users ({users.length})
              </button>
              <button
                onClick={() => setActiveTab('materials')}
                className={`px-6 py-3 text-sm font-medium border-b-2 whitespace-nowrap ${
                  activeTab === 'materials'
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Materials ({materials.length})
              </button>
              <button
                onClick={() => setActiveTab('orders')}
                className={`px-6 py-3 text-sm font-medium border-b-2 whitespace-nowrap ${
                  activeTab === 'orders'
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Orders ({orders.length})
              </button>
              <button
                onClick={() => setActiveTab('feedbacks')}
                className={`px-6 py-3 text-sm font-medium border-b-2 whitespace-nowrap flex items-center ${
                  activeTab === 'feedbacks'
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <MessageSquare className="h-4 w-4 mr-2" />
                Feedbacks ({feedbacks.length})
              </button>
              <button
                onClick={() => setActiveTab('reports')}
                className={`px-6 py-3 text-sm font-medium border-b-2 whitespace-nowrap flex items-center ${
                  activeTab === 'reports'
                    ? 'border-red-600 text-red-600'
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
                <h3 className="text-xl font-semibold mb-4">System Overview</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h4 className="font-semibold mb-4">User Statistics</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Total Users:</span>
                        <span className="font-semibold">{stats?.users?.total || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Buyers:</span>
                        <span className="font-semibold">{stats?.users?.buyers || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Sellers:</span>
                        <span className="font-semibold">{stats?.users?.sellers || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Transport:</span>
                        <span className="font-semibold">{stats?.users?.transport || 0}</span>
                      </div>
                    </div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h4 className="font-semibold mb-4">Platform Statistics</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Total Materials:</span>
                        <span className="font-semibold">{stats?.materials || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Total Orders:</span>
                        <span className="font-semibold">{stats?.orders || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Total Revenue:</span>
                        <span className="font-semibold">₹{stats?.revenue?.toFixed(2) || '0.00'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Total Deliveries:</span>
                        <span className="font-semibold">{stats?.deliveries || 0}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'users' && (
              <div>
                <h3 className="text-xl font-semibold mb-4">User Management</h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {users.map((u) => (
                        <tr key={u._id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{u.name}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{u.email}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 capitalize">
                            {u.role === 'admin' ? 'Admin' : `${u.role} User`}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            {u.role !== 'admin' && (
                              <button
                                onClick={() => handleDeleteUser(u._id)}
                                className="text-red-600 hover:text-red-900"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'materials' && (
              <div>
                <h3 className="text-xl font-semibold mb-4">Material Management</h3>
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
                        <button
                          onClick={() => handleDeleteMaterial(material._id)}
                          className="w-full px-3 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 flex items-center justify-center"
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'orders' && (
              <div>
                <h3 className="text-xl font-semibold mb-4">Order Management</h3>
                <div className="space-y-4">
                  {orders.slice(0, 10).map((order) => (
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
                        <div className="flex flex-col items-end">
                          <span className={`px-3 py-1 rounded-full text-sm mb-2 ${
                            order.orderStatus === 'delivered' 
                              ? 'bg-green-100 text-green-800'
                              : order.orderStatus === 'cancelled'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {order.orderStatus}
                          </span>
                          <button
                            onClick={() => handleDeleteOrder(order._id)}
                            className="text-red-600 hover:text-red-900 flex items-center mb-2"
                            title="Delete Order"
                          >
                            <Trash2 className="h-4 w-4 mr-1" />
                            Delete
                          </button>
                          <p className="text-lg font-semibold mt-2">₹{order.total?.toFixed(2)}</p>
                        </div>
                      </div>
                      <div className="border-t pt-4">
                        <p className="text-sm font-medium mb-2">Items:</p>
                        <div className="space-y-2">
                          {order.items?.map((item, idx) => (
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
              </div>
            )}
            {activeTab === 'feedbacks' && (
              <div>
                <h3 className="text-xl font-semibold mb-4">Buyer Feedback</h3>
                {feedbacks.length === 0 ? (
                  <div className="text-center py-12">
                    <MessageSquare className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">No feedback submitted yet</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {feedbacks.map((feedback) => (
                      <div key={feedback._id} className="border border-gray-200 rounded-lg p-6 bg-white shadow-sm">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <p className="font-semibold text-lg">{feedback.buyerId?.name || 'Unknown Buyer'}</p>
                            <p className="text-sm text-gray-500">
                              Order #{feedback.orderId?.invoiceNumber || 'N/A'}
                            </p>
                            <p className="text-xs text-gray-400 mt-1">
                              {new Date(feedback.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="flex">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`h-5 w-5 ${
                                  star <= feedback.rating 
                                    ? 'text-yellow-400 fill-current' 
                                    : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <div className="border-t pt-4">
                          <p className="text-gray-700 italic">"{feedback.comment}"</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'reports' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h3 className="text-xl font-semibold mb-2">Admin System Report</h3>
                    <p className="text-gray-600">Preview and download the complete system metrics in PDF format.</p>
                  </div>
                  <div className="flex items-center space-x-4">
                    <select
                      value={reportFilter}
                      onChange={handlePresetChange}
                      className="border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 sm:text-sm py-2 px-3"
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
                      className="flex items-center justify-center px-6 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 shadow-sm"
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
                    <p className="text-gray-600 mt-1">System Overview Report</p>
                    <p className="text-gray-500 text-sm mt-1">Generated: {new Date().toLocaleDateString()} {new Date().toLocaleTimeString()}</p>
                  </div>
                  
                  <div className="grid grid-cols-4 gap-4 mb-8">
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                      <p className="text-sm font-medium text-blue-800">Total Users</p>
                      <p className="text-2xl font-bold text-blue-900">{reportStats?.users?.total || 0}</p>
                      <p className="text-xs text-blue-600 mt-1">{reportStats?.users?.buyers || 0} buyers • {reportStats?.users?.sellers || 0} sellers</p>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                      <p className="text-sm font-medium text-green-800">Total Revenue</p>
                      <p className="text-2xl font-bold text-green-900">₹{reportStats?.revenue?.toFixed(2) || '0.00'}</p>
                      <p className="text-xs text-green-600 mt-1">{reportStats?.orders || 0} orders</p>
                    </div>
                    <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
                      <p className="text-sm font-medium text-purple-800">Total Materials</p>
                      <p className="text-2xl font-bold text-purple-900">{reportStats?.materials || 0}</p>
                    </div>
                    <div className="bg-orange-50 p-4 rounded-lg border border-orange-100">
                      <p className="text-sm font-medium text-orange-800">Total Deliveries</p>
                      <p className="text-2xl font-bold text-orange-900">{reportStats?.deliveries || 0}</p>
                    </div>
                  </div>

                  <div className="mb-6">
                    <h4 className="text-lg font-bold text-gray-800 mb-3 border-b pb-2">Recent Orders</h4>
                    <table className="min-w-full divide-y divide-gray-200 border border-gray-100">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Invoice</th>
                          <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Buyer</th>
                          <th className="px-4 py-2 text-right text-xs font-semibold text-gray-500 uppercase">Total</th>
                          <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {reportOrdersList.slice(0, 10).map((o) => (
                          <tr key={o._id}>
                            <td className="px-4 py-2 whitespace-nowrap text-sm font-medium text-gray-900">{o.invoiceNumber || 'N/A'}</td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">{o.buyerId?.name || 'N/A'}</td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900 font-medium text-right">₹{o.total?.toFixed(2) || '0.00'}</td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500 capitalize">{o.orderStatus}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <h4 className="text-lg font-bold text-gray-800 mb-3 border-b pb-2">Recent Users</h4>
                      <table className="min-w-full divide-y divide-gray-200 border border-gray-100">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Name</th>
                            <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Role</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {reportUsersList.slice(0, 5).map((u) => (
                            <tr key={u._id}>
                              <td className="px-4 py-2 whitespace-nowrap text-sm font-medium text-gray-900">{u.name}</td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500 capitalize">{u.role}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-gray-800 mb-3 border-b pb-2">Recent Materials</h4>
                      <table className="min-w-full divide-y divide-gray-200 border border-gray-100">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Name</th>
                            <th className="px-4 py-2 text-right text-xs font-semibold text-gray-500 uppercase">Price</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {reportMaterialsList.slice(0, 5).map((m) => (
                            <tr key={m._id}>
                              <td className="px-4 py-2 whitespace-nowrap text-sm font-medium text-gray-900">{m.name}</td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900 font-medium text-right">₹{m.price}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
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

