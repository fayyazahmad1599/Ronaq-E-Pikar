import Order from './models/orderModel.js';
import Product from './models/productModel.js';
import User from './models/userModel.js';
import connectDB from './config/db.js';
import dotenv from 'dotenv';

dotenv.config();

const users = [
  {
    name: 'Admin User',
    email: 'admin@ronaqepikar.com',
    password: 'admin123',
    isAdmin: true,
  },
  {
    name: 'Ali Hassan',
    email: 'ali@example.com',
    password: 'test123',
  },
];

const products = [
  // Men's Collection
  {
    name: 'Classic Kurta Shalwar',
    description: 'Elegant classic kurta shalwar crafted from premium fabric. Perfect for everyday wear and special occasions.',
    price: 4850,
    originalPrice: 5500,
    images: [
      'https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?w=800&q=80',
      'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&q=80',
    ],
    category: 'Men',
    subCategory: 'Shalwar Kameez',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Navy Blue', 'White', 'Beige'],
    fabric: 'Cotton Lawn',
    countInStock: 25,
    isFeatured: true,
    isNewArrival: false,
    rating: 4.5,
    numReviews: 12,
  },
  {
    name: 'Embroidered Kurta',
    description: 'Beautifully embroidered kurta with intricate detailing. A statement piece for formal gatherings.',
    price: 5950,
    originalPrice: 7000,
    images: [
      'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=800&q=80',
      'https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?w=800&q=80',
    ],
    category: 'Men',
    subCategory: 'Kurta',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Navy Blue', 'Black', 'Maroon'],
    fabric: 'Silk Blend',
    countInStock: 15,
    isFeatured: true,
    discount: 15,
    isSale: true,
    rating: 4.8,
    numReviews: 8,
  },
  {
    name: "Men's Waistcoat Set",
    description: 'Premium waistcoat set for a sophisticated look. Perfect for weddings and formal events.',
    price: 7450,
    images: [
      'https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?w=800&q=80',
      'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800&q=80',
    ],
    category: 'Men',
    subCategory: 'Waistcoat',
    sizes: ['M', 'L', 'XL', 'XXL'],
    colors: ['Olive', 'Dark Blue', 'Charcoal'],
    fabric: 'Wool Blend',
    countInStock: 10,
    isFeatured: false,
    isNewArrival: true,
    rating: 4.6,
    numReviews: 5,
  },
  {
    name: 'Lightweight Kurta',
    description: 'Breathable lightweight kurta perfect for summer. Comfortable and stylish for casual wear.',
    price: 3450,
    images: [
      'https://images.unsplash.com/photo-1605518216938-7c31b7b14ad0?w=800&q=80',
      'https://images.unsplash.com/photo-1516257984-b1b4d707412e?w=800&q=80',
    ],
    category: 'Men',
    subCategory: 'Kurta',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Sky Blue', 'White', 'Mint'],
    fabric: 'Cotton',
    countInStock: 30,
    isFeatured: false,
    isNewArrival: true,
    rating: 4.2,
    numReviews: 15,
  },
  {
    name: 'Premium Kurta',
    description: 'High-quality premium kurta with fine craftsmanship. Designed for the modern Pakistani man.',
    price: 4250,
    images: [
      'https://images.unsplash.com/photo-1614252369475-531eba835eb1?w=800&q=80',
      'https://images.unsplash.com/photo-1584273143981-41c073dfe8f8?w=800&q=80',
    ],
    category: 'Men',
    subCategory: 'Kurta',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Beige', 'Cream', 'Off White'],
    fabric: 'Organza',
    countInStock: 20,
    isFeatured: true,
    rating: 4.4,
    numReviews: 9,
  },
  {
    name: 'Royal Suit',
    description: 'Majestic royal suit for special occasions. Premium fabric with exquisite embellishments.',
    price: 8950,
    originalPrice: 11000,
    images: [
      'https://images.unsplash.com/photo-1607345366928-199ea26cfe3e?w=800&q=80',
      'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=800&q=80',
    ],
    category: 'Men',
    subCategory: 'Suit',
    sizes: ['M', 'L', 'XL'],
    colors: ['Navy Blue', 'Charcoal', 'Black'],
    fabric: 'Silk',
    countInStock: 8,
    isFeatured: true,
    isSale: true,
    discount: 18,
    rating: 4.9,
    numReviews: 6,
  },
  {
    name: 'Waistcoat Kurta',
    description: 'Classic waistcoat paired with matching kurta. A timeless ensemble for formal occasions.',
    price: 5650,
    images: [
      'https://images.unsplash.com/photo-1609357605129-26f69add5d6e?w=800&q=80',
      'https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?w=800&q=80',
    ],
    category: 'Men',
    subCategory: 'Waistcoat',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Dark Navy', 'Brown', 'Grey'],
    fabric: 'Karandi',
    countInStock: 12,
    isFeatured: false,
    rating: 4.3,
    numReviews: 7,
  },
  {
    name: 'Designer Kurta',
    description: 'Contemporary designer kurta with modern cuts and premium stitching.',
    price: 5750,
    images: [
      'https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=800&q=80',
      'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=800&q=80',
    ],
    category: 'Men',
    subCategory: 'Kurta',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Teal', 'Burgundy', 'Forest Green'],
    fabric: 'Linen',
    countInStock: 18,
    isNewArrival: true,
    rating: 4.5,
    numReviews: 11,
  },
  // Women's Collection
  {
    name: 'Embroidered Lawn Suit',
    description: 'Gorgeous embroidered lawn suit with intricate floral patterns. A masterpiece of traditional artistry.',
    price: 6999,
    originalPrice: 8500,
    images: [
      'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=800&q=80',
      'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=800&q=80',
    ],
    category: 'Women',
    subCategory: 'Lawn Suit',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Navy Blue', 'Pink', 'Lilac'],
    fabric: 'Lawn',
    countInStock: 20,
    isFeatured: true,
    isSale: true,
    discount: 18,
    rating: 4.8,
    numReviews: 23,
  },
  {
    name: 'Casual Lawn Suit',
    description: 'Comfortable casual lawn suit perfect for everyday wear. Lightweight and breathable.',
    price: 3950,
    images: [
      'https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?w=800&q=80',
      'https://images.unsplash.com/photo-1609357605129-26f69add5d6e?w=800&q=80',
    ],
    category: 'Women',
    subCategory: 'Lawn Suit',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Yellow Mustard', 'Coral', 'Powder Blue'],
    fabric: 'Cotton Lawn',
    countInStock: 35,
    isFeatured: false,
    isNewArrival: true,
    rating: 4.3,
    numReviews: 18,
  },
  {
    name: 'Chiffon Collection',
    description: 'Elegant chiffon 3-piece suit with delicate embroidery and matching dupatta.',
    price: 6950,
    images: [
      'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&q=80',
      'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=800&q=80',
    ],
    category: 'Women',
    subCategory: 'Chiffon',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Blush Pink', 'Mauve', 'Lilac'],
    fabric: 'Chiffon',
    countInStock: 15,
    isFeatured: true,
    rating: 4.7,
    numReviews: 14,
  },
  {
    name: 'Formal Collection',
    description: 'Sophisticated formal suit for special events. Crafted with premium fabric and fine embellishments.',
    price: 6990,
    images: [
      'https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?w=800&q=80',
      'https://images.unsplash.com/photo-1518049362265-d5b2a6467637?w=800&q=80',
    ],
    category: 'Women',
    subCategory: 'Formal',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Wine Red', 'Emerald', 'Royal Blue'],
    fabric: 'Khaddar',
    countInStock: 12,
    isFeatured: true,
    rating: 4.6,
    numReviews: 10,
  },
  {
    name: 'Printed Lawn Suit',
    description: 'Vibrant printed lawn suit with modern patterns. A fresh addition to your summer wardrobe.',
    price: 4800,
    originalPrice: 5500,
    images: [
      'https://images.unsplash.com/photo-1618244972963-dbee1a7edc95?w=800&q=80',
      'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800&q=80',
    ],
    category: 'Women',
    subCategory: 'Lawn Suit',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Multi-color', 'Blue Print', 'Pink Print'],
    fabric: 'Printed Lawn',
    countInStock: 28,
    isSale: true,
    discount: 13,
    rating: 4.4,
    numReviews: 20,
  },
  {
    name: 'Premium Collection',
    description: 'Ultra-premium collection with hand-crafted embroidery and luxury fabric.',
    price: 7450,
    images: [
      'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=800&q=80',
      'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=800&q=80',
    ],
    category: 'Women',
    subCategory: 'Stitched',
    sizes: ['S', 'M', 'L'],
    colors: ['Dusty Rose', 'Ivory', 'Sage Green'],
    fabric: 'Organza',
    countInStock: 8,
    isFeatured: true,
    isNewArrival: true,
    rating: 4.9,
    numReviews: 7,
  },
  {
    name: 'Festive Collection',
    description: 'Celebrate every festival in style with this exquisite festive collection.',
    price: 7450,
    images: [
      'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=800&q=80',
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=80',
    ],
    category: 'Women',
    subCategory: 'Stitched',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Gold', 'Maroon', 'Emerald'],
    fabric: 'Net',
    countInStock: 10,
    isFeatured: true,
    rating: 4.7,
    numReviews: 13,
  },
  {
    name: 'Digital Print Collection',
    description: 'Modern digital print collection with vibrant colors and contemporary designs.',
    price: 4450,
    images: [
      'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=800&q=80',
      'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=800&q=80',
    ],
    category: 'Women',
    subCategory: 'Unstitched',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Multi-color', 'Floral'],
    fabric: 'Cotton',
    countInStock: 22,
    isNewArrival: true,
    rating: 4.2,
    numReviews: 16,
  },
  {
    name: 'Winter Shawl Collection',
    description: 'Warm and elegant winter shawl collection. Perfect for cold weather without compromising style.',
    price: 5900,
    images: [
      'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=800&q=80',
      'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=800&q=80',
    ],
    category: 'Women',
    subCategory: 'Winter Collection',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Camel', 'Charcoal', 'Deep Red'],
    fabric: 'Pashmina',
    countInStock: 18,
    isFeatured: false,
    rating: 4.5,
    numReviews: 9,
  },
];

const importData = async () => {
  try {
    await connectDB();
    await Order.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();

    const createdUsers = await User.insertMany(users);
    const adminUser = createdUsers[0]._id;

    const sampleProducts = products.map((p) => ({ ...p, user: adminUser }));
    await Product.insertMany(sampleProducts);

    console.log('✅ Data Imported Successfully!');
    process.exit();
  } catch (error) {
    console.error(`❌ ${error}`);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await connectDB();
    await Order.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();
    console.log('✅ Data Destroyed!');
    process.exit();
  } catch (error) {
    console.error(`❌ ${error}`);
    process.exit(1);
  }
};

if (process.argv[2] === '-d') {
  destroyData();
} else {
  importData();
}
