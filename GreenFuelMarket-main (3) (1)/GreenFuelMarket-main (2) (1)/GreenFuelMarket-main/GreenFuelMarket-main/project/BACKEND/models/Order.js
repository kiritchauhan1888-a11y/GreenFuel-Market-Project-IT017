import mongoose from 'mongoose';

const OrderSchema = new mongoose.Schema({
  buyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  items: [{
    materialId: { type: mongoose.Schema.Types.ObjectId, ref: 'Material', required: true },
    name: { type: String, required: true },
    quantity: { type: Number, required: true },
    price: { type: Number, required: true },
    total: { type: Number, required: true },
  }],
  customerDetails: {
    name: String,
    address: String,
    city: String,
    state: String,
    pincode: String,
    country: String,
    phone: String,
    email: String,
  },
  paymentDetails: {
    method: { type: String, default: "Online Payment" },
    status: { type: String, enum: ['pending', 'paid', 'failed'], default: 'paid' },
    transactionId: String,
  },
  orderStatus: {
    type: String,
    enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'],
    default: 'confirmed'
  },
  deliveryStatus: {
    type: String,
    enum: ['unrequested', 'pending', 'transport_offered', 'assigned', 'in_transit', 'delivered', 'cancelled'],
    default: 'unrequested'
  },
  transportId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  transportOffers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  rejectedByTransport: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  sellerRejectedTransport: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  subtotal: Number,
  gst: Number,
  companyCharges: Number,
  total: Number,
  invoiceNumber: String,
}, {
  timestamps: true,
});

export default mongoose.model('Order', OrderSchema);

