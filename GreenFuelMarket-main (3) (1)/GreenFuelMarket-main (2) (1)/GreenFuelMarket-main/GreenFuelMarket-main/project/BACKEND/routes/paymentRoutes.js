import express from "express";
import Razorpay from "razorpay";
import crypto from "crypto";
import Bill from "../models/Bill.js";
import Material from "../models/Material.js";
import Order from "../models/Order.js";
import authMiddleware from "../middleware/authMiddleware.js";
import mongoose from "mongoose";

const router = express.Router();

/* ===============================
   SAFE Razorpay Initialization
   =============================== */
let razorpay = null;

if (
  process.env.RAZORPAY_KEY_ID &&
  process.env.RAZORPAY_KEY_SECRET
) {
  razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
} else {
  console.warn("⚠️ Razorpay keys missing. Payment routes disabled.");
}

/* ===============================
   Route 1: Create Order
   =============================== */
router.post("/create-order", async (req, res) => {
  if (!razorpay) {
    return res
      .status(503)
      .json({ error: "Payment service not configured" });
  }

  try {
    let { amount, currency } = req.body;

    amount = Math.round(amount);

    const options = {
      amount,
      currency,
      receipt: `order_rcptid_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* ===============================
   Route 2: Verify Payment
   =============================== */
router.post("/verify", authMiddleware, async (req, res) => {
  if (!razorpay) {
    return res
      .status(503)
      .json({ error: "Payment service not configured" });
  }

  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      customerDetails,
      paymentDetails,
      cartItems,
      subtotal,
      gst,
      companyCharges,
      total,
    } = req.body;

    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (generatedSignature !== razorpay_signature) {
      return res
        .status(400)
        .json({ success: false, message: "Payment verification failed" });
    }

    const newBill = new Bill({
      invoiceNumber: `INV-${Date.now()}`,
      customerDetails,
      paymentDetails,
      cartItems,
      subtotal,
      gst,
      companyCharges,
      total,
    });

    await newBill.save();

    // Update material quantities
    await Promise.all(
      cartItems.map(async (item) => {
        await Material.findByIdAndUpdate(
          item.id,
          { $inc: { quantity: -item.quantity } },
          { new: true }
        );
      })
    );

    // Create order from bill
    const order = new Order({
      buyerId: req.userId,
      items: cartItems.map(item => ({
        materialId: new mongoose.Types.ObjectId(item.id),
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        total: item.price * item.quantity,
      })),
      customerDetails,
      paymentDetails: {
        method: paymentDetails?.method || "Online Payment",
        status: 'paid',
        transactionId: razorpay_payment_id,
      },
      subtotal,
      gst,
      companyCharges,
      total,
      invoiceNumber: newBill.invoiceNumber,
      orderStatus: 'confirmed',
      deliveryStatus: 'unrequested',
    });

    await order.save();

    res.json({
      success: true,
      message: "Payment verified & bill saved successfully!",
      orderId: order._id,
    });
  } catch (error) {
    console.error("Payment verification error:", error);
    res.status(500).json({ error: error.message });
  }
});

/* ===============================
   Route 3: Create Direct Order (Bypass Razorpay)
   =============================== */
router.post("/direct-order", authMiddleware, async (req, res) => {
  try {
    const {
      customerDetails,
      paymentDetails,
      cartItems,
      subtotal,
      gst,
      companyCharges,
      total,
    } = req.body;

    const transactionId = paymentDetails?.method === 'cod' ? `COD-${Date.now()}` : `CARD-${Date.now()}`;
    
    // Add transactionId to paymentDetails if it's not present
    const updatedPaymentDetails = {
      ...paymentDetails,
      transactionId: transactionId,
      status: paymentDetails?.method === 'cod' ? 'pending' : 'paid'
    };

    const newBill = new Bill({
      invoiceNumber: `INV-${Date.now()}`,
      customerDetails,
      paymentDetails: updatedPaymentDetails,
      cartItems,
      subtotal,
      gst,
      companyCharges,
      total,
    });

    await newBill.save();

    // Update material quantities
    await Promise.all(
      cartItems.map(async (item) => {
        await Material.findByIdAndUpdate(
          item.id,
          { $inc: { quantity: -item.quantity } },
          { new: true }
        );
      })
    );

    // Create order from bill
    const order = new Order({
      buyerId: req.userId,
      items: cartItems.map((item) => ({
        materialId: new mongoose.Types.ObjectId(item.id),
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        total: item.price * item.quantity,
      })),
      customerDetails,
      paymentDetails: updatedPaymentDetails,
      subtotal,
      gst,
      companyCharges,
      total,
      invoiceNumber: newBill.invoiceNumber,
      orderStatus: "confirmed",
      deliveryStatus: "unrequested",
    });

    await order.save();

    res.json({
      success: true,
      message: "Order placed successfully!",
      order,
    });
  } catch (error) {
    console.error("Direct order error:", error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
