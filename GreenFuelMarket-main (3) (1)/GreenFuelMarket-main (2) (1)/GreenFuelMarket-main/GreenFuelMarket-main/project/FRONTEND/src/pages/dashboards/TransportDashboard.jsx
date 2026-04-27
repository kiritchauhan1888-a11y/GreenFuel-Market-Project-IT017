import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  LogOut, User, Mail, Leaf, Home, Truck, Package, CheckCircle,
  Clock, MapPin, IndianRupee, TrendingUp, XCircle, FileText, Download
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { usePDF } from 'react-to-pdf';
import { filterByDateRange, getPresetDateRange } from '../../utils/dateFilter';

export default function TransportDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [deliveryRequests, setDeliveryRequests] = useState([]);
  const [myDeliveries, setMyDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('requests');
  const [actionStatus, setActionStatus] = useState({});
  const [reportFilter, setReportFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const { toPDF, targetRef } = usePDF({ filename: 'transport-report.pdf' });

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/');
      return;
    }
    fetchUserProfile();
    fetchDeliveryRequests();
    fetchMyDeliveries();
  }, [navigate]);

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

  const fetchDeliveryRequests = async () => {
    try {
      const token = localStorage.getItem('token');
      const base = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const res = await axios.get(`${base}/api/deliveries/requests`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });
      setDeliveryRequests(res.data);
    } catch (err) {
      console.error('Error fetching delivery requests:', err);
    }
  };

  const fetchMyDeliveries = async () => {
    try {
      const token = localStorage.getItem('token');
      const base = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const res = await axios.get(`${base}/api/deliveries/transport`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });
      setMyDeliveries(res.data);
    } catch (err) {
      console.error('Error fetching deliveries:', err);
    }
  };

  const handleAcceptDelivery = async (orderId) => {
    try {
      setActionStatus(prev => ({ ...prev, [orderId]: 'accepted' }));
      const token = localStorage.getItem('token');
      const base = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      await axios.post(`${base}/api/deliveries/${orderId}/accept`, {}, {
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });
      toast.success('Delivery offer sent to seller for approval');
      fetchDeliveryRequests();
      fetchMyDeliveries();
    } catch (err) {
      setActionStatus(prev => {
        const next = { ...prev };
        delete next[orderId];
        return next;
      });
      toast.error('Failed to accept delivery');
      console.error('Error accepting delivery:', err);
    }
  };

  const handleRejectDelivery = async (orderId) => {
    try {
      setActionStatus(prev => ({ ...prev, [orderId]: 'rejected' }));
      const token = localStorage.getItem('token');
      const base = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      await axios.post(`${base}/api/deliveries/${orderId}/reject`, {}, {
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });
      toast.success('Delivery request rejected');
      fetchDeliveryRequests(); // It will filter out the rejected ones now
    } catch (err) {
      setActionStatus(prev => {
        const next = { ...prev };
        delete next[orderId];
        return next;
      });
      toast.error('Failed to reject delivery');
      console.error('Error rejecting delivery:', err);
    }
  };

  const handleUpdateStatus = async (deliveryId, status) => {
    try {
      const token = localStorage.getItem('token');
      const base = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      await axios.put(`${base}/api/deliveries/${deliveryId}/status`, { status }, {
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });
      toast.success('Delivery status updated');
      fetchMyDeliveries();
    } catch (err) {
      toast.error('Failed to update status');
      console.error('Error updating status:', err);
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

  const totalDeliveries = myDeliveries.length;
  const activeDeliveries = myDeliveries.filter(d => 
    d.status === 'accepted' || d.status === 'in_transit'
  ).length;
  const completedDeliveries = myDeliveries.filter(d => d.status === 'delivered').length;
  const totalEarnings = myDeliveries
    .filter(d => d.status === 'delivered')
    .reduce((sum, d) => sum + (d.transportFee || 0), 0);

  const reportDeliveries = filterByDateRange(myDeliveries, startDate, endDate, 'createdAt');
  const reportTotalDeliveries = reportDeliveries.length;
  const reportActiveDeliveries = reportDeliveries.filter(d => 
    d.status === 'accepted' || d.status === 'in_transit'
  ).length;
  const reportCompletedDeliveries = reportDeliveries.filter(d => d.status === 'delivered').length;
  const reportTotalEarnings = reportDeliveries
    .filter(d => d.status === 'delivered')
    .reduce((sum, d) => sum + (d.transportFee || 0), 0);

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
                Welcome, {user?.name || 'Transport'}!
              </h2>
              <p className="text-gray-600">Manage deliveries and track your earnings</p>
            </div>
            <div className="h-20 w-20 bg-blue-100 rounded-full flex items-center justify-center">
              <Truck className="h-10 w-10 text-blue-600" />
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Deliveries</p>
                <p className="text-3xl font-bold text-gray-900">{totalDeliveries}</p>
              </div>
              <Truck className="h-12 w-12 text-blue-600 opacity-20" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Deliveries</p>
                <p className="text-3xl font-bold text-gray-900">{activeDeliveries}</p>
              </div>
              <Clock className="h-12 w-12 text-orange-600 opacity-20" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Completed</p>
                <p className="text-3xl font-bold text-gray-900">{completedDeliveries}</p>
              </div>
              <CheckCircle className="h-12 w-12 text-green-600 opacity-20" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Earnings</p>
                <p className="text-3xl font-bold text-gray-900">₹{totalEarnings.toFixed(2)}</p>
              </div>
              <IndianRupee className="h-12 w-12 text-green-600 opacity-20" />
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('requests')}
                className={`px-6 py-3 text-sm font-medium border-b-2 ${
                  activeTab === 'requests'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Delivery Requests ({deliveryRequests.length})
              </button>
              <button
                onClick={() => setActiveTab('my-deliveries')}
                className={`px-6 py-3 text-sm font-medium border-b-2 ${
                  activeTab === 'my-deliveries'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                My Deliveries ({myDeliveries.length})
              </button>
              <button
                onClick={() => setActiveTab('reports')}
                className={`px-6 py-3 text-sm font-medium border-b-2 flex items-center ${
                  activeTab === 'reports'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <FileText className="h-4 w-4 mr-2" />
                Reports
              </button>
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'requests' && (
              <div>
                <h3 className="text-xl font-semibold mb-4">Available Delivery Requests</h3>
                {deliveryRequests.length === 0 ? (
                  <div className="text-center py-12">
                    <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">No delivery requests available</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {deliveryRequests.map((order) => (
                      <div key={order._id} className="border border-gray-200 rounded-lg p-6">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <p className="font-semibold text-lg">Order #{order.invoiceNumber}</p>
                            <p className="text-sm text-gray-600">
                              Buyer: {order.buyerId?.name || 'N/A'}
                            </p>
                            <p className="text-sm text-gray-600">
                              Order Value: ₹{order.total?.toFixed(2)}
                            </p>
                            <p className="text-sm text-gray-600 mt-2">
                              <MapPin className="h-4 w-4 inline mr-1" />
                              {order.customerDetails?.city}, {order.customerDetails?.state}
                            </p>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-sm ${
                            order.deliveryStatus === 'pending' 
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {order.deliveryStatus}
                          </span>
                        </div>
                        <div className="border-t pt-4">
                          <p className="text-sm font-medium mb-2">Items to Deliver:</p>
                          <div className="space-y-1">
                            {order.items?.slice(0, 3).map((item, idx) => (
                              <div key={idx} className="text-sm text-gray-600">
                                {item.name} x {item.quantity}
                              </div>
                            ))}
                            {order.items?.length > 3 && (
                              <p className="text-sm text-gray-500">+{order.items.length - 3} more items</p>
                            )}
                          </div>
                        </div>
                        <div className="mt-4 flex space-x-3">
                          {actionStatus[order._id] === 'accepted' ? (
                            <span className="text-green-600 font-medium flex items-center px-2 py-2">
                              <CheckCircle className="h-5 w-5 mr-2" />
                              Accepted
                            </span>
                          ) : actionStatus[order._id] === 'rejected' ? (
                            <span className="text-red-500 font-medium flex items-center px-2 py-2">
                              <XCircle className="h-5 w-5 mr-2" />
                              Rejected
                            </span>
                          ) : (
                            <>
                              <button
                                onClick={() => handleAcceptDelivery(order._id)}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center transition"
                              >
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Accept Delivery
                              </button>
                              <button
                                onClick={() => handleRejectDelivery(order._id)}
                                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 flex items-center transition"
                              >
                                <XCircle className="h-4 w-4 mr-2" />
                                Reject
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'my-deliveries' && (
              <div>
                <h3 className="text-xl font-semibold mb-4">My Deliveries</h3>
                {myDeliveries.length === 0 ? (
                  <div className="text-center py-12">
                    <Truck className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">No deliveries assigned yet</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {myDeliveries.map((delivery) => (
                      <div key={delivery._id} className="border border-gray-200 rounded-lg p-6">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <p className="font-semibold text-lg">
                              Order #{delivery.orderId?.invoiceNumber || 'N/A'}
                            </p>
                            <p className="text-sm text-gray-600 mt-2">
                              <MapPin className="h-4 w-4 inline mr-1" />
                              From: {delivery.pickupAddress?.city || 'N/A'} → To: {delivery.deliveryAddress?.city || 'N/A'}
                            </p>
                            <p className="text-sm text-gray-600 mt-1">
                              Transport Fee: ₹{delivery.transportFee?.toFixed(2) || '0.00'}
                            </p>
                            <div className="mt-2 space-y-1">
                              <p className="text-sm text-gray-600">
                                Order Value: ₹{delivery.orderId?.total?.toFixed(2) || '0.00'}
                              </p>
                              <p className="text-sm font-medium">
                                Payment Method: {delivery.orderId?.paymentDetails?.method === 'cod' ? (
                                  <span className="text-orange-600">Cash on Delivery (To Collect: ₹{delivery.orderId?.total?.toFixed(2)})</span>
                                ) : (
                                  <span className="text-green-600">Paid Online</span>
                                )}
                              </p>
                            </div>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-sm capitalize ${
                            delivery.status === 'delivered' 
                              ? 'bg-green-100 text-green-800'
                              : delivery.status === 'in_transit'
                              ? 'bg-blue-100 text-blue-800'
                              : delivery.status === 'accepted'
                              ? 'bg-yellow-100 text-yellow-800'
                              : delivery.status === 'pending_seller_approval'
                              ? 'bg-orange-100 text-orange-800'
                              : delivery.status === 'rejected_by_seller'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {delivery.status.replace(/_/g, ' ')}
                          </span>
                        </div>
                        <div className="border-t pt-4 flex space-x-2">
                          {delivery.status === 'pending_seller_approval' && (
                            <p className="text-sm text-gray-500 italic px-2 py-1">Waiting for seller to approve your offer.</p>
                          )}
                          {delivery.status === 'rejected_by_seller' && (
                            <p className="text-sm text-red-600 italic px-2 py-1 font-medium">The seller rejected your offer to deliver this order.</p>
                          )}
                          {delivery.status === 'accepted' && (
                            <button
                              onClick={() => handleUpdateStatus(delivery._id, 'in_transit')}
                              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                            >
                              Mark as In Transit
                            </button>
                          )}
                          {delivery.status === 'in_transit' && (
                            <button
                              onClick={() => handleUpdateStatus(delivery._id, 'delivered')}
                              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                            >
                              Mark as Delivered
                            </button>
                          )}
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
                    <h3 className="text-xl font-semibold mb-2">Transport Dashboard Report</h3>
                    <p className="text-gray-600">Preview and download your delivery metrics in PDF format.</p>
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
                      className="flex items-center justify-center px-6 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 shadow-sm"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download PDF
                    </button>
                  </div>
                </div>
                
                <div ref={targetRef} className="bg-white p-8 rounded-lg shadow-sm border border-gray-200">
                  <div className="mb-8 border-b pb-4">
                    <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                      <Leaf className="h-6 w-6 text-green-600 mr-2" />
                      GreenFuel Market
                    </h2>
                    <p className="text-gray-600 mt-1">Transport Deliveries Report</p>
                    <p className="text-gray-500 text-sm mt-1">Generated: {new Date().toLocaleDateString()} {new Date().toLocaleTimeString()}</p>
                    <p className="text-gray-500 text-sm mt-1 font-semibold">User: {user?.name} ({user?.email})</p>
                  </div>
                  
                  <div className="grid grid-cols-4 gap-4 mb-8">
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                      <p className="text-sm font-medium text-blue-800">Total Deliveries</p>
                      <p className="text-2xl font-bold text-blue-900">{reportTotalDeliveries}</p>
                    </div>
                    <div className="bg-orange-50 p-4 rounded-lg border border-orange-100">
                      <p className="text-sm font-medium text-orange-800">Active</p>
                      <p className="text-2xl font-bold text-orange-900">{reportActiveDeliveries}</p>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                      <p className="text-sm font-medium text-green-800">Completed</p>
                      <p className="text-2xl font-bold text-green-900">{reportCompletedDeliveries}</p>
                    </div>
                    <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
                      <p className="text-sm font-medium text-purple-800">Total Earnings</p>
                      <p className="text-2xl font-bold text-purple-900">₹{reportTotalEarnings.toFixed(2)}</p>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Order ID</th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Route</th>
                          <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Order Value</th>
                          <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Transport Fee</th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {reportDeliveries.map((d) => (
                          <tr key={d._id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{d.orderId?.invoiceNumber || 'N/A'}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {d.pickupAddress?.city || 'N/A'} → {d.deliveryAddress?.city || 'N/A'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">₹{d.orderId?.total?.toFixed(2) || '0.00'}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium text-right">₹{d.transportFee?.toFixed(2) || '0.00'}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
                              <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                d.status === 'delivered' ? 'bg-green-100 text-green-800' :
                                d.status === 'in_transit' ? 'bg-blue-100 text-blue-800' :
                                d.status === 'pending_seller_approval' ? 'bg-orange-100 text-orange-800' :
                                d.status === 'rejected_by_seller' ? 'bg-red-100 text-red-800' :
                                'bg-yellow-100 text-yellow-800'
                              }`}>
                                {d.status.replace(/_/g, ' ')}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {reportDeliveries.length === 0 && (
                      <div className="text-center py-8">
                        <Truck className="mx-auto h-12 w-12 text-gray-300" />
                        <h3 className="mt-2 text-sm font-medium text-gray-900">No deliveries</h3>
                        <p className="mt-1 text-sm text-gray-500">No delivery data available for this report.</p>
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
      </main>
    </div>
  );
}

