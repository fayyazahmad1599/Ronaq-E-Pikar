import express from 'express';
import asyncHandler from 'express-async-handler';
import Contact from '../models/contactModel.js';
import Newsletter from '../models/newsletterModel.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// @desc    Submit contact inquiry
// @route   POST /api/contact
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { name, phone, email, subject, message } = req.body;
    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      res.status(400).json({ message: 'Please provide name, email, and message' });
      return;
    }
    const entry = await Contact.create({ name, phone, email, subject, message });
    res.status(201).json({ message: 'Your message has been received. We will contact you shortly.', entry });
  })
);

// @desc    Get all contact inquiries (Admin)
// @route   GET /api/contact
router.get(
  '/',
  protect,
  admin,
  asyncHandler(async (_req, res) => {
    const messages = await Contact.find({}).sort({ createdAt: -1 });
    res.json(messages);
  })
);

// @desc    Update contact inquiry status (Admin)
// @route   PUT /api/contact/:id
router.put(
  '/:id',
  protect,
  admin,
  asyncHandler(async (req, res) => {
    const msg = await Contact.findById(req.params.id);
    if (!msg) {
      res.status(404).json({ message: 'Inquiry not found' });
      return;
    }
    msg.status = req.body.status || msg.status;
    const updated = await msg.save();
    res.json(updated);
  })
);

// @desc    Subscribe to newsletter
// @route   POST /api/newsletter
router.post(
  '/newsletter',
  asyncHandler(async (req, res) => {
    const { email } = req.body;
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      res.status(400).json({ message: 'Please enter a valid email address' });
      return;
    }
    const normalized = email.trim().toLowerCase();
    const existing = await Newsletter.findOne({ email: normalized });
    if (existing) {
      res.status(200).json({ message: 'You are already subscribed to our newsletter!' });
      return;
    }
    await Newsletter.create({ email: normalized });
    res.status(201).json({ message: 'Subscribed to Ronaq-e-Paikar newsletter!' });
  })
);

export default router;
