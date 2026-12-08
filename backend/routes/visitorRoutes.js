import express from 'express';
import asyncHandler from 'express-async-handler';
import jwt from 'jsonwebtoken';
import Visitor from '../models/visitorModel.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

const parseUserAgent = (ua = '') => {
  const isMobile = /mobile|android|iphone|ipad|ipod/i.test(ua);
  let browser = 'Other';
  if (/edg/i.test(ua)) browser = 'Edge';
  else if (/chrome|crios/i.test(ua)) browser = 'Chrome';
  else if (/safari/i.test(ua)) browser = 'Safari';
  else if (/firefox|fxios/i.test(ua)) browser = 'Firefox';
  return { device: isMobile ? 'Mobile' : 'Desktop', browser };
};

const getOptionalUserId = (req) => {
  try {
    if (req.headers.authorization?.startsWith('Bearer')) {
      const token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      return decoded.id || null;
    }
  } catch {
    // Ignore invalid/expired token for anonymous tracking
  }
  return null;
};

// @desc    Track website visitor (guest or logged-in user)
// @route   POST /api/visitors/track
router.post(
  '/track',
  asyncHandler(async (req, res) => {
    const { visitorId, page = '/', referrer = '', isNewSession = false } = req.body;
    if (!visitorId || typeof visitorId !== 'string') {
      res.status(400).json({ message: 'visitorId is required' });
      return;
    }

    const ua = req.headers['user-agent'] || '';
    const { device, browser } = parseUserAgent(ua);
    const forwarded = req.headers['x-forwarded-for'];
    const ip = (Array.isArray(forwarded) ? forwarded[0] : forwarded?.split(',')[0]) || req.ip || '';
    const userId = getOptionalUserId(req);

    const existing = await Visitor.findOne({ visitorId });
    if (existing) {
      existing.lastPage = page;
      existing.lastVisitAt = new Date();
      existing.device = device;
      existing.browser = browser;
      existing.userAgent = ua;
      if (ip) existing.ip = ip;
      if (userId) existing.user = userId;
      if (referrer && !existing.referrer) existing.referrer = referrer;
      if (isNewSession) existing.visitCount += 1;
      if (!existing.pagesVisited.includes(page)) {
        existing.pagesVisited = [...existing.pagesVisited, page].slice(-20);
      }
      await existing.save();
    } else {
      await Visitor.create({
        visitorId,
        user: userId,
        ip,
        device,
        browser,
        userAgent: ua,
        lastPage: page,
        pagesVisited: [page],
        referrer,
        visitCount: 1,
        lastVisitAt: new Date(),
      });
    }

    res.status(200).json({ ok: true });
  })
);

// @desc    Get all visitors & summary stats (Admin)
// @route   GET /api/visitors
router.get(
  '/',
  protect,
  admin,
  asyncHandler(async (_req, res) => {
    const visitors = await Visitor.find({})
      .populate('user', 'name email phone isAdmin')
      .sort({ lastVisitAt: -1 })
      .limit(200);

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [totalVisitors, todayVisitors, registeredVisitors] = await Promise.all([
      Visitor.countDocuments({}),
      Visitor.countDocuments({ lastVisitAt: { $gte: startOfToday } }),
      Visitor.countDocuments({ user: { $ne: null } }),
    ]);

    const totalVisitsAgg = await Visitor.aggregate([
      { $group: { _id: null, totalVisits: { $sum: '$visitCount' } } },
    ]);

    res.json({
      stats: {
        totalVisitors,
        todayVisitors,
        registeredVisitors,
        guestVisitors: Math.max(0, totalVisitors - registeredVisitors),
        totalVisits: totalVisitsAgg[0]?.totalVisits || 0,
      },
      visitors,
    });
  })
);

export default router;
