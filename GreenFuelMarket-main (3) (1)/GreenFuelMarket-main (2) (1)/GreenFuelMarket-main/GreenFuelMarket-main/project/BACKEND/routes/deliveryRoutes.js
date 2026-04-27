import express from 'express';
import Delivery from '../models/Delivery.js';
import Order from '../models/Order.js';
import authMiddleware from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Get all delivery requests (for transport)
router.get('/requests', authMiddleware, requireRole('transport'), async (req, res) => {
  try {
    const orders = await Order.find({ 
      deliveryStatus: { $in: ['pending', 'transport_offered'] },
      orderStatus: { $in: ['confirmed', 'processing'] },
      rejectedByTransport: { $ne: req.userId },
      transportOffers: { $ne: req.userId }
    })
      .populate('buyerId', 'name email')
      .populate('items.materialId')
      .sort({ createdAt: -1 });
    
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get accepted deliveries for transport
router.get('/transport', authMiddleware, requireRole('transport'), async (req, res) => {
  try {
    const deliveries = await Delivery.find({ transportId: req.userId })
      .populate('orderId')
      .populate({
        path: 'orderId',
        populate: { path: 'buyerId', select: 'name email' }
      })
      .sort({ createdAt: -1 });
    
    // Find orders that the transport user has offered to deliver but are not yet approved by seller
    const offeredOrders = await Order.find({ 
      transportOffers: req.userId, 
      deliveryStatus: 'transport_offered' 
    }).populate('buyerId', 'name email').sort({ createdAt: -1 });

    // Format offered orders as pseudo-deliveries for the frontend
    const pseudoDeliveries = offeredOrders.map(order => ({
      _id: `offer_${order._id}`,
      orderId: order, // Embedding the whole populated order to match Delivery schema
      transportId: req.userId,
      pickupAddress: {
        address: 'Seller Location',
        city: 'Seller City',
        state: 'Seller State',
        name: 'Seller'
      },
      deliveryAddress: {
        address: order.customerDetails?.address || 'N/A',
        city: order.customerDetails?.city || 'N/A',
        state: order.customerDetails?.state || 'N/A',
        pincode: order.customerDetails?.pincode || 'N/A',
        name: order.customerDetails?.name || 'N/A',
      },
      status: 'pending_seller_approval',
      transportFee: order.total * 0.05,
      createdAt: order.updatedAt || order.createdAt
    }));
    
    // Find orders where the seller rejected this transport user's offer
    const sellerRejectedOrders = await Order.find({ 
      sellerRejectedTransport: req.userId 
    }).populate('buyerId', 'name email').sort({ createdAt: -1 });

    const rejectedPseudoDeliveries = sellerRejectedOrders.map(order => ({
      _id: `rejected_${order._id}`,
      orderId: order,
      transportId: req.userId,
      pickupAddress: {
        address: 'Seller Location',
        city: 'Seller City',
        state: 'Seller State',
        name: 'Seller'
      },
      deliveryAddress: {
        address: order.customerDetails?.address || 'N/A',
        city: order.customerDetails?.city || 'N/A',
        state: order.customerDetails?.state || 'N/A',
        pincode: order.customerDetails?.pincode || 'N/A',
        name: order.customerDetails?.name || 'N/A',
      },
      status: 'rejected_by_seller',
      transportFee: order.total * 0.05,
      createdAt: order.updatedAt || order.createdAt
    }));
    
    const combined = [...pseudoDeliveries, ...rejectedPseudoDeliveries, ...deliveries];
    // Sort array in descending order based on createdAt (newest first)
    combined.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    res.json(combined);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Accept (Offer) delivery request
router.post('/:orderId/accept', authMiddleware, requireRole('transport'), async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId);
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    if (order.deliveryStatus !== 'pending' && order.deliveryStatus !== 'transport_offered') {
      return res.status(400).json({ message: 'Delivery offer no longer available or completely assigned.' });
    }
    
    if (!order.transportOffers) {
      order.transportOffers = [];
    }
    
    if (order.transportOffers.includes(req.userId)) {
      return res.status(400).json({ message: 'You have already offered to deliver this order.' });
    }
    
    // Update order to reflect the transport user's offer
    order.deliveryStatus = 'transport_offered';
    order.transportOffers.push(req.userId);
    await order.save();
    
    res.json({ message: 'Delivery offer sent to seller for approval', order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Reject delivery request
router.post('/:orderId/reject', authMiddleware, requireRole('transport'), async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId);
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    if (order.deliveryStatus !== 'pending') {
      return res.status(400).json({ message: 'Delivery no longer available' });
    }
    
    // Add transport user to rejected array
    if (!order.rejectedByTransport) {
      order.rejectedByTransport = [];
    }
    
    if (!order.rejectedByTransport.includes(req.userId)) {
      order.rejectedByTransport.push(req.userId);
      await order.save();
    }
    
    res.json({ message: 'Delivery rejected' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update delivery status
router.put('/:id/status', authMiddleware, requireRole('transport'), async (req, res) => {
  try {
    const { status } = req.body;
    const delivery = await Delivery.findById(req.params.id);
    
    if (!delivery) {
      return res.status(404).json({ message: 'Delivery not found' });
    }
    
    if (delivery.transportId.toString() !== req.userId) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    delivery.status = status;
    
    if (status === 'in_transit') {
      await Order.findByIdAndUpdate(delivery.orderId, {
        deliveryStatus: 'in_transit'
      });
    } else if (status === 'delivered') {
      delivery.actualDeliveryDate = new Date();
      // Update order status
      await Order.findByIdAndUpdate(delivery.orderId, {
        deliveryStatus: 'delivered',
        orderStatus: 'delivered'
      });
    }
    
    await delivery.save();
    res.json(delivery);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get deliveries for buyer
router.get('/buyer', authMiddleware, requireRole('buyer'), async (req, res) => {
  try {
    const orders = await Order.find({ buyerId: req.userId })
      .populate('transportId', 'name email')
      .sort({ createdAt: -1 });
    
    const deliveries = await Delivery.find({
      orderId: { $in: orders.map(o => o._id) }
    }).populate('transportId', 'name email');
    
    res.json(deliveries);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

