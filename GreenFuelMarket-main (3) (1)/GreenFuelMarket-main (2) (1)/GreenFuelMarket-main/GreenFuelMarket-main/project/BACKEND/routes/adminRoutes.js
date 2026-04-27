import express from 'express';
import User from '../models/User.js';
import Material from '../models/Material.js';
import Order from '../models/Order.js';
import Bill from '../models/Bill.js';
import Delivery from '../models/Delivery.js';
import authMiddleware from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Get all users
router.get('/users', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user by ID
router.get('/users/:id', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update user role
router.put('/users/:id/role', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    const { role } = req.body;
    const allowedRoles = ['buyer', 'seller', 'transport', 'admin'];
    
    if (!allowedRoles.includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }
    
    const targetUser = await User.findById(req.params.id);
    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    if (targetUser.role === 'admin') {
      return res.status(403).json({ message: 'Cannot modify an admin user' });
    }
    
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select('-password');
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete user
router.delete('/users/:id', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    const targetUser = await User.findById(req.params.id);
    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    if (targetUser.role === 'admin') {
      return res.status(403).json({ message: 'Cannot delete an admin user' });
    }

    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all materials
router.get('/materials', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    const materials = await Material.find().sort({ createdAt: -1 });
    res.json(materials);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete material
router.delete('/materials/:id', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    const material = await Material.findByIdAndDelete(req.params.id);
    if (!material) {
      return res.status(404).json({ message: 'Material not found' });
    }
    res.json({ message: 'Material deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get dashboard stats
router.get('/stats', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    let dateFilter = {};
    
    if (startDate || endDate) {
      dateFilter.createdAt = {};
      if (startDate) {
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        dateFilter.createdAt.$gte = start;
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        dateFilter.createdAt.$lte = end;
      }
    }

    const totalUsers = await User.countDocuments(dateFilter);
    const totalBuyers = await User.countDocuments({ role: 'buyer', ...dateFilter });
    const totalSellers = await User.countDocuments({ role: 'seller', ...dateFilter });
    const totalTransport = await User.countDocuments({ role: 'transport', ...dateFilter });
    const totalMaterials = await Material.countDocuments(dateFilter);
    const totalOrders = await Order.countDocuments(dateFilter);
    
    const revenuePipeline = [];
    if (Object.keys(dateFilter).length > 0) {
      revenuePipeline.push({ $match: dateFilter });
    }
    revenuePipeline.push({ $group: { _id: null, total: { $sum: '$total' } } });
    
    const totalRevenue = await Order.aggregate(revenuePipeline);
    const totalDeliveries = await Delivery.countDocuments(dateFilter);
    
    res.json({
      users: {
        total: totalUsers,
        buyers: totalBuyers,
        sellers: totalSellers,
        transport: totalTransport,
      },
      materials: totalMaterials,
      orders: totalOrders,
      revenue: totalRevenue[0]?.total || 0,
      deliveries: totalDeliveries,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all orders
router.get('/orders', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('buyerId', 'name email')
      .populate('transportId', 'name email')
      .populate('items.materialId')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete order
router.delete('/orders/:id', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    // Also delete any associated bills or processing items if needed, 
    // but standard behavior is just deleting the order record
    
    res.json({ message: 'Order deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all deliveries
router.get('/deliveries', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    const deliveries = await Delivery.find()
      .populate('orderId')
      .populate('transportId', 'name email')
      .sort({ createdAt: -1 });
    res.json(deliveries);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

