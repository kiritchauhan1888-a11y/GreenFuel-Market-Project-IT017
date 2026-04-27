import mongoose from 'mongoose';

const DeliverySchema = new mongoose.Schema({
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  transportId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  pickupAddress: {
    address: String,
    city: String,
    state: String,
    pincode: String,
    phone: String,
    name: String,
  },
  deliveryAddress: {
    address: String,
    city: String,
    state: String,
    pincode: String,
    phone: String,
    name: String,
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'in_transit', 'delivered', 'cancelled'],
    default: 'pending'
  },
  estimatedDeliveryDate: Date,
  actualDeliveryDate: Date,
  transportFee: { type: Number, default: 0 },
  notes: String,
}, {
  timestamps: true,
});

export default mongoose.model('Delivery', DeliverySchema);

