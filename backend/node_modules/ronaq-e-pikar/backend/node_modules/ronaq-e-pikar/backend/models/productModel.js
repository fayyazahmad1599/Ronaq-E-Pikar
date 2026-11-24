import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
    name: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true },
  },
  { timestamps: true }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, default: 0 },
    originalPrice: { type: Number },
    images: [{ type: String }],
    category: {
      type: String,
      required: true,
      enum: ['Men', 'Women', 'Accessories'],
    },
    subCategory: {
      type: String,
      enum: [
        'Kurta', 'Shalwar Kameez', 'Waistcoat', 'Suit', 'Casual Wear',
        'Lawn Suit', 'Chiffon', 'Formal', 'Stitched', 'Unstitched',
        'Winter Collection', 'New Arrivals', 'Accessories', 'Sale',
      ],
    },
    sizes: [{ type: String }],
    colors: [{ type: String }],
    fabric: { type: String },
    countInStock: { type: Number, required: true, default: 0 },
    reviews: [reviewSchema],
    rating: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    isSale: { type: Boolean, default: false },
    discount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const Product = mongoose.model('Product', productSchema);
export default Product;
