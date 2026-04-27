import mongoose from 'mongoose';
import Order from './models/Order.js';

const email = 'kirit1018@gmail.com';
const password = 'admin';

async function run() {
  try {
    await mongoose.connect('mongodb://localhost:27017/greenfuelmarket');

    const loginRes = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const loginData = await loginRes.json();
    const token = loginData.token;
    const userId = loginData.user.id;

    // Create a dummy order directly
    const order = new Order({
      buyerId: userId,
      items: [{
        materialId: new mongoose.Types.ObjectId(),
        name: 'Test',
        quantity: 1,
        price: 10,
        total: 10,
      }],
      customerDetails: {
        name: 'test', email: 'test@example.com', phone: '1234567890',
        address: 'test', city: 'test', state: 'test', pincode: 'test', country: 'test'
      },
      paymentDetails: { method: 'card', transactionId: '123', status: 'paid' },
      subtotal: 10, gst: 1.8, companyCharges: 0.3, total: 12.1,
      invoiceNumber: 'INV-12345',
      orderStatus: 'delivered',
      deliveryStatus: 'delivered'
    });
    await order.save();

    console.log('Created order:', order._id);

    // Submit feedback
    const res = await fetch('http://localhost:5000/api/feedbacks', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        orderId: order._id,
        rating: 5,
        comment: 'Test feedback!'
      })
    });
    const text = await res.text();
    console.log('STATUS:', res.status);
    console.log('RESPONSE:', text);
    
    await Order.findByIdAndDelete(order._id);
    mongoose.disconnect();
  } catch (err) {
    console.error('ERROR:', err);
    mongoose.disconnect();
  }
}
run();
