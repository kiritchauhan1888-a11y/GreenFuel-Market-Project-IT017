import express from 'express';
import Order from '../models/Order.js';
import Material from '../models/Material.js';
import Bill from '../models/Bill.js';
import User from '../models/User.js';
import authMiddleware from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Get all orders for buyer
router.get('/buyer', authMiddleware, requireRole('buyer'), async (req, res) => {
  try {
    const orders = await Order.find({ buyerId: req.userId })
      .populate('items.materialId')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DEBUG: Get all raw orders to see structure
router.get('/debug/latest', async (req, res) => {
  try {
    const user = await User.findOne({name: 'manan'});
    if (!user) return res.json({ error: 'User manan not found' });
    
    const materials = await Material.find({ email: user.email }).lean();
    const materialIds = materials.map(m => m._id);
    
    const stringMaterialIds = materials.map(m => m._id.toString());
    
    const allOrders = await Order.find().sort({ createdAt: -1 }).limit(10).lean();
    
    const matchingOrdersObjectId = await Order.find({ 'items.materialId': { $in: materialIds } }).lean();
    const matchingOrdersStringId = await Order.find({ 'items.materialId': { $in: stringMaterialIds } }).lean();
    
    res.json({
      user: user,
      sellerEmail: user.email,
      totalMaterialsFound: materials.length,
      materialIds: materialIds,
      allOrdersCount: allOrders.length,
      sampleOrderMaterialIdType: allOrders.length > 0 ? typeof allOrders[0].items[0].materialId : null,
      sampleOrderMaterialId: allOrders.length > 0 ? allOrders[0].items[0].materialId : null,
      matchingOrdersObjectIdCount: matchingOrdersObjectId.length,
      matchingOrdersStringIdCount: matchingOrdersStringId.length
    });
  } catch (error) {
    res.status(500).json({ message: error.message, stack: error.stack });
  }
});

// Get all orders for seller
router.get('/seller', authMiddleware, requireRole('seller'), async (req, res) => {
  try {
    // Get user email from User model
    const user = await User.findById(req.userId).select('email');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Find ALL materials that belong to this seller's email
    // Make sure we just check the email field
    const materials = await Material.find({ email: user.email });
    
    if (!materials || materials.length === 0) {
      return res.json([]); // No materials means no orders
    }

    // Safely extract ObjectIDs
    const materialIds = materials.map(m => m._id);
    
    // Find Orders that contain ANY of these materialIds
    const orders = await Order.find({
      'items.materialId': { $in: materialIds }
    })
      .populate('items.materialId')
      .populate('buyerId', 'name email')
      .populate('transportId', 'name email phone')
      .populate('transportOffers', 'name email phone')
      .sort({ createdAt: -1 });
    
    console.log(`[SELLER ORDERS] Found ${orders.length} orders for seller ${user.email}`);

    res.json(orders);
  } catch (error) {
    console.error("Seller Orders Error:", error);
    res.status(500).json({ message: error.message });
  }
});

// Get order by ID
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('items.materialId')
      .populate('buyerId', 'name email')
      .populate('transportId', 'name email');
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    // Check if user has access to this order
    const buyerIdStr = order.buyerId._id ? order.buyerId._id.toString() : order.buyerId.toString();
    if (buyerIdStr !== req.userId && 
        req.userRole !== 'admin' && 
        req.userRole !== 'seller') {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update order status (seller/admin)
router.put('/:id/status', authMiddleware, requireRole('seller', 'admin'), async (req, res) => {
  try {
    const { orderStatus } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus },
      { new: true }
    );
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Request delivery partner (seller)
router.put('/:id/request-delivery', authMiddleware, requireRole('seller'), async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.deliveryStatus !== 'unrequested') {
      return res.status(400).json({ message: 'Delivery has already been requested or processed.' });
    }

    // Change status so transport partners can see it
    order.deliveryStatus = 'pending';
    await order.save();

    res.json({ message: 'Delivery requested successfully', order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Approve transport offer (seller)
router.post('/:id/approve-transport', authMiddleware, requireRole('seller'), async (req, res) => {
  try {
    const { transportWorkerId } = req.body;
    if (!transportWorkerId) {
      return res.status(400).json({ message: 'Missing transport worker ID' });
    }
    
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    if (order.deliveryStatus !== 'transport_offered' || !order.transportOffers || !order.transportOffers.includes(transportWorkerId)) {
      return res.status(400).json({ message: 'Invalid or missing transport offer' });
    }

    const mongoose = (await import('mongoose')).default;
    const Delivery = mongoose.model('Delivery');

    // Create the actual delivery assignment for the winner
    const delivery = new Delivery({
      orderId: order._id,
      transportId: transportWorkerId,
      pickupAddress: {
        address: 'Seller Location',
        city: 'Seller City',
        state: 'Seller State',
        pincode: '000000',
        phone: '0000000000',
        name: 'Seller',
      },
      deliveryAddress: {
        address: order.customerDetails?.address || 'N/A',
        city: order.customerDetails?.city || 'N/A',
        state: order.customerDetails?.state || 'N/A',
        pincode: order.customerDetails?.pincode || '000000',
        phone: order.customerDetails?.phone || '0000000000',
        name: order.customerDetails?.name || 'N/A',
      },
      status: 'accepted',
      transportFee: order.total * 0.05, // 5% transport fee
    });
    
    await delivery.save();

    // Reject everyone else
    const otherOffers = order.transportOffers.filter(id => id.toString() !== transportWorkerId.toString());
    
    if (!order.sellerRejectedTransport) {
      order.sellerRejectedTransport = [];
    }
    if (!order.rejectedByTransport) {
      order.rejectedByTransport = [];
    }
    
    otherOffers.forEach(losingId => {
      if (!order.sellerRejectedTransport.includes(losingId)) order.sellerRejectedTransport.push(losingId);
      if (!order.rejectedByTransport.includes(losingId)) order.rejectedByTransport.push(losingId);
    });

    // Finalize order status
    order.transportId = transportWorkerId;
    order.transportOffers = [];
    order.deliveryStatus = 'assigned';
    await order.save();

    res.json({ message: 'Transport offer approved and assigned successfully', order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Reject transport offer (seller)
router.post('/:id/reject-transport', authMiddleware, requireRole('seller'), async (req, res) => {
  try {
    const { transportWorkerId } = req.body;
    if (!transportWorkerId) {
      return res.status(400).json({ message: 'Missing transport worker ID' });
    }
    
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    if (order.deliveryStatus !== 'transport_offered' || !order.transportOffers || !order.transportOffers.includes(transportWorkerId)) {
      return res.status(400).json({ message: 'No valid transport offer found for this user' });
    }

    // Blacklist this transport user for this order so they don't see it again
    if (!order.rejectedByTransport) {
      order.rejectedByTransport = [];
    }
    if (!order.rejectedByTransport.includes(transportWorkerId)) {
      order.rejectedByTransport.push(transportWorkerId);
    }

    if (!order.sellerRejectedTransport) {
      order.sellerRejectedTransport = [];
    }
    if (!order.sellerRejectedTransport.includes(transportWorkerId)) {
      order.sellerRejectedTransport.push(transportWorkerId);
    }
    
    // Remove them from the offers array
    order.transportOffers = order.transportOffers.filter(id => id.toString() !== transportWorkerId.toString());
    
    // If no more offers are pending, revert status to pending
    if (order.transportOffers.length === 0) {
      order.deliveryStatus = 'pending'; // Put it back into the general pool completely empty
    }
    
    await order.save();

    res.json({ message: 'Transport offer rejected successfully', order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create order from bill (after payment)
router.post('/from-bill', authMiddleware, requireRole('buyer'), async (req, res) => {
  try {
    const { billId } = req.body;
    const bill = await Bill.findById(billId);
    
    if (!bill) {
      return res.status(404).json({ message: 'Bill not found' });
    }
    
    // Create order from bill
    const order = new Order({
      buyerId: req.userId,
      items: bill.cartItems.map(item => ({
        materialId: item.id || item.materialId,
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        total: item.total,
      })),
      customerDetails: bill.customerDetails,
      paymentDetails: bill.paymentDetails,
      subtotal: bill.subtotal,
      gst: bill.gst,
      companyCharges: bill.companyCharges,
      total: bill.total,
      invoiceNumber: bill.invoiceNumber,
    });
    
    await order.save();
    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

