import express from 'express';
import Feedback from '../models/Feedback.js';
import Order from '../models/Order.js';
import authMiddleware from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Get all feedbacks for admin
router.get('/admin', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    const feedbacks = await Feedback.find()
      .populate('buyerId', 'name email')
      .populate('orderId', 'invoiceNumber')
      .sort({ createdAt: -1 });
    
    res.json(feedbacks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Submit new feedback
router.post('/', authMiddleware, requireRole('buyer'), async (req, res) => {
  try {
    const { orderId, rating, comment } = req.body;
    
    // Check if order exists and belongs to the buyer
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    if (order.buyerId.toString() !== req.userId) {
      return res.status(403).json({ message: 'Unauthorized access to order' });
    }
    if (order.orderStatus !== 'delivered') {
      return res.status(400).json({ message: 'Can only review delivered orders' });
    }

    // Check if feedback already exists
    const existingFeedback = await Feedback.findOne({ orderId, buyerId: req.userId });
    if (existingFeedback) {
      return res.status(400).json({ message: 'Feedback already submitted for this order' });
    }

    const feedback = new Feedback({
      buyerId: req.userId,
      orderId,
      rating,
      comment
    });

    await feedback.save();
    res.status(201).json({ message: 'Feedback submitted successfully', feedback });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
