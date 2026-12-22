import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
    orderItems: [
      {
        name: { type: String, required: true },
        qty: { type: Number, required: true },
        image: { type: String, required: true },
        price: { type: Number, required: true },
        size: { type: String },
        color: { type: String },
        product: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'Product' },
      },
    ],
    shippingAddress: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      address: { type: String, required: true },
      city: { type: String, required: true },
      postalCode: { type: String },
      country: { type: String, required: true, default: 'Pakistan' },
    },
    paymentMethod: {
      type: String,
      required: true,
      enum: ['COD', 'Card', 'EasyPaisa', 'JazzCash'],
    },
    paymentResult: {
      id: String,
      status: String,
      update_time: String,
      email_address: String,
      walletNumber: String,
      transactionId: String,
      gateway: String,
    },
    itemsPrice: { type: Number, required: true, default: 0.0 },
    shippingPrice: { type: Number, required: true, default: 0.0 },
    totalPrice: { type: Number, required: true, default: 0.0 },
    isPaid: { type: Boolean, required: true, default: false },
    paidAt: { type: Date },
    isDelivered: { type: Boolean, required: true, default: false },
    deliveredAt: { type: Date },
    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'],
      default: 'Pending',
    },
    confirmation: {
      phoneE164: { type: String },
      hasWhatsApp: { type: Boolean, default: false },
      whatsappChecked: { type: Boolean, default: false },
      checkSource: { type: String, default: 'number-format' },
      channel: { type: String, enum: ['none', 'whatsapp', 'sms'], default: 'none' },
      messageStatus: {
        type: String,
        enum: ['not_sent', 'sent', 'delivered', 'confirmed', 'cancelled', 'failed'],
        default: 'not_sent',
      },
      sentAt: { type: Date },
      respondedAt: { type: Date },
      customerReply: { type: String },
      confirmToken: { type: String },
      providerMessageId: { type: String },
      lastMessagePreview: { type: String },
      errorMessage: { type: String },
    },
  },
  { timestamps: true }
);

const Order = mongoose.model('Order', orderSchema);
export default Order;
