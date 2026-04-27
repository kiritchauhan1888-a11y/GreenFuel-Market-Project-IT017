import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  // User role for authorization: buyer, seller, transport, admin
  role: {
    type: String,
    enum: ['buyer', 'seller', 'transport', 'admin'],
    default: 'buyer',
    required: true,
  },
}, {
  timestamps: true,
});

export default mongoose.model('User', UserSchema);
