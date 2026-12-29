import express from 'express';
import asyncHandler from 'express-async-handler';
import Stripe from 'stripe';
import Order from '../models/orderModel.js';
import Product from '../models/productModel.js';
import { protect, admin } from '../middleware/authMiddleware.js';
import {
  checkWhatsAppAvailability,
  generateConfirmToken,
  normalizePhoneNumber,
  sendOrderConfirmationMessage,
  sendWhatsAppAutoReply,
} from '../utils/messagingService.js';

const router = express.Router();

const getClientBaseUrl = () =>
  (process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0].trim();

const applyCustomerConfirmationAction = async (order, action, replyText) => {
  const isConfirm = action === 'confirm';
  if (isConfirm) {
    if (order.status === 'Pending' || order.status === 'Confirmed') {
      order.status = 'Confirmed';
    }
    order.confirmation = {
      ...(order.confirmation?.toObject ? order.confirmation.toObject() : order.confirmation || {}),
      messageStatus: 'confirmed',
      respondedAt: new Date(),
      customerReply: replyText || 'Confirm my order',
    };
  } else {
    if (order.status !== 'Delivered' && order.status !== 'Shipped') {
      order.status = 'Cancelled';
    }
    order.confirmation = {
      ...(order.confirmation?.toObject ? order.confirmation.toObject() : order.confirmation || {}),
      messageStatus: 'cancelled',
      respondedAt: new Date(),
      customerReply: replyText || 'Cancel my order',
    };
  }
  return order.save();
};

const getStripeClient = () => {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key || key === 'sk_test_your_stripe_key_here') return null;
  return new Stripe(key);
};

const isOrderAuthorized = (order, user) => {
  const orderUserId = order.user?._id ? order.user._id.toString() : order.user.toString();
  return orderUserId === user._id.toString() || Boolean(user.isAdmin);
};

// @desc    Create new order (with server-side price & stock validation)
// @route   POST /api/orders
router.post(
  '/',
  protect,
  asyncHandler(async (req, res) => {
    const { orderItems, shippingAddress, paymentMethod, paymentResult } = req.body;

    if (!orderItems || !Array.isArray(orderItems) || orderItems.length === 0) {
      res.status(400).json({ message: 'No order items' });
      return;
    }

    if (!['COD', 'Card', 'EasyPaisa', 'JazzCash'].includes(paymentMethod)) {
      res.status(400).json({ message: 'Invalid payment method' });
      return;
    }

    if (
      !shippingAddress?.fullName?.trim() ||
      !shippingAddress?.phone?.trim() ||
      !shippingAddress?.address?.trim() ||
      !shippingAddress?.city?.trim()
    ) {
      res.status(400).json({ message: 'Please provide complete shipping address details' });
      return;
    }

    const productIds = orderItems.map((item) => item.product);
    const dbProducts = await Product.find({ _id: { $in: productIds } });
    const productMap = new Map(dbProducts.map((p) => [p._id.toString(), p]));

    const verifiedItems = [];
    let itemsPrice = 0;

    for (const item of orderItems) {
      const dbProduct = productMap.get(String(item.product));
      if (!dbProduct) {
        res.status(404).json({ message: `Product not found: ${item.name || item.product}` });
        return;
      }
      const qty = Math.max(1, Number(item.qty) || 1);
      if (dbProduct.countInStock < qty) {
        res.status(400).json({
          message: `Insufficient stock for ${dbProduct.name} (Available: ${dbProduct.countInStock})`,
        });
        return;
      }

      verifiedItems.push({
        name: dbProduct.name,
        qty,
        image: item.image || dbProduct.images?.[0] || 'placeholder',
        price: dbProduct.price,
        size: item.size || dbProduct.sizes?.[0] || 'M',
        color: item.color || dbProduct.colors?.[0] || '',
        product: dbProduct._id,
      });
      itemsPrice += dbProduct.price * qty;
    }

    const shippingPrice = itemsPrice >= 5000 ? 0 : 250;
    const totalPrice = itemsPrice + shippingPrice;

    // Deduct stock
    for (const item of verifiedItems) {
      await Product.findByIdAndUpdate(item.product, { $inc: { countInStock: -item.qty } });
    }

    const isWalletSubmission =
      (paymentMethod === 'EasyPaisa' || paymentMethod === 'JazzCash') &&
      paymentResult?.transactionId;

    const waCheck = await checkWhatsAppAvailability(shippingAddress.phone);
    const confirmToken = generateConfirmToken();

    const order = new Order({
      user: req.user._id,
      orderItems: verifiedItems,
      shippingAddress: {
        fullName: shippingAddress.fullName.trim(),
        phone: shippingAddress.phone.trim(),
        address: shippingAddress.address.trim(),
        city: shippingAddress.city.trim(),
        postalCode: shippingAddress.postalCode?.trim() || '',
        country: shippingAddress.country || 'Pakistan',
      },
      paymentMethod,
      paymentResult: isWalletSubmission
        ? {
            id: paymentResult.transactionId.trim(),
            transactionId: paymentResult.transactionId.trim(),
            walletNumber: paymentResult.walletNumber?.trim() || '',
            gateway: paymentMethod,
            status: 'Pending Verification',
            update_time: new Date().toISOString(),
          }
        : undefined,
      itemsPrice,
      shippingPrice,
      totalPrice,
      status: isWalletSubmission ? 'Processing' : 'Pending',
      confirmation: {
        phoneE164: waCheck.phoneE164,
        hasWhatsApp: waCheck.hasWhatsApp,
        whatsappChecked: waCheck.whatsappChecked,
        checkSource: waCheck.checkSource,
        channel: 'none',
        messageStatus: 'not_sent',
        confirmToken,
      },
    });

    const createdOrder = await order.save();
    res.status(201).json(createdOrder);
  })
);

// @desc    WhatsApp Cloud API webhook verification
// @route   GET /api/orders/whatsapp-webhook
router.get('/whatsapp-webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];
  const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN || 'ronaq_e_pikar_verify';

  if (mode === 'subscribe' && token === verifyToken) {
    res.status(200).send(challenge);
    return;
  }
  res.sendStatus(403);
});

// @desc    Handle incoming WhatsApp / Twilio reply webhook (Confirm / Cancel order)
// @route   POST /api/orders/whatsapp-webhook
router.post(
  '/whatsapp-webhook',
  asyncHandler(async (req, res) => {
    let fromPhone = '';
    let replyId = '';
    let replyText = '';

    // Meta WhatsApp Cloud API format
    const metaMsg = req.body?.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
    if (metaMsg) {
      fromPhone = metaMsg.from || '';
      replyId = metaMsg.interactive?.button_reply?.id || '';
      replyText =
        metaMsg.interactive?.button_reply?.title || metaMsg.text?.body || '';
    } else if (req.body?.From) {
      // Twilio WhatsApp / SMS webhook format
      fromPhone = String(req.body.From).replace(/^whatsapp:/i, '');
      replyId = req.body.ButtonPayload || '';
      replyText = req.body.Body || req.body.ButtonText || '';
    }

    const normalizedText = String(replyText || '').trim().toLowerCase();
    const isConfirm =
      replyId.startsWith('confirm_') ||
      normalizedText.includes('confirm');
    const isCancel =
      replyId.startsWith('cancel_') ||
      normalizedText.includes('cancel');

    if (isConfirm || isCancel) {
      let targetOrder = null;
      const explicitIdMatch = replyId.match(/^(?:confirm|cancel)_([a-f0-9]{24})$/i);
      if (explicitIdMatch) {
        targetOrder = await Order.findById(explicitIdMatch[1]);
      }

      if (!targetOrder && fromPhone) {
        const parsed = normalizePhoneNumber(fromPhone);
        if (parsed.e164) {
          targetOrder = await Order.findOne({
            'confirmation.phoneE164': parsed.e164,
            status: { $in: ['Pending', 'Confirmed'] },
          }).sort({ createdAt: -1 });
        }
      }

      if (targetOrder) {
        await applyCustomerConfirmationAction(
          targetOrder,
          isConfirm ? 'confirm' : 'cancel',
          replyText || (isConfirm ? 'Confirm my order' : 'Cancel my order')
        );
      }
    } else if (metaMsg && fromPhone) {
      await sendWhatsAppAutoReply(fromPhone);
    }

    if (req.body?.From) {
      res.type('text/xml').send('<Response></Response>');
      return;
    }
    res.sendStatus(200);
  })
);

// @desc    Public order summary for one-tap WhatsApp / SMS confirmation link
// @route   GET /api/orders/public-confirm/:id
router.get(
  '/public-confirm/:id',
  asyncHandler(async (req, res) => {
    const token = String(req.query.token || '');
    const order = await Order.findById(req.params.id);
    if (!order || !token || order.confirmation?.confirmToken !== token) {
      res.status(404).json({ message: 'Invalid or expired confirmation link' });
      return;
    }

    res.json({
      _id: order._id,
      shortId: order._id.toString().slice(-6).toUpperCase(),
      customerName: order.shippingAddress?.fullName || 'Valued Customer',
      totalPrice: order.totalPrice,
      paymentMethod: order.paymentMethod,
      status: order.status,
      orderItems: order.orderItems.map((i) => ({
        name: i.name,
        qty: i.qty,
        size: i.size,
        price: i.price,
      })),
      confirmation: {
        messageStatus: order.confirmation?.messageStatus || 'not_sent',
        respondedAt: order.confirmation?.respondedAt || null,
        customerReply: order.confirmation?.customerReply || '',
      },
    });
  })
);

// @desc    Customer one-tap order confirmation or cancellation
// @route   POST /api/orders/public-confirm/:id
router.post(
  '/public-confirm/:id',
  asyncHandler(async (req, res) => {
    const { token, action } = req.body || {};
    if (!['confirm', 'cancel'].includes(action)) {
      res.status(400).json({ message: 'Action must be confirm or cancel' });
      return;
    }

    const order = await Order.findById(req.params.id);
    if (!order || !token || order.confirmation?.confirmToken !== token) {
      res.status(404).json({ message: 'Invalid or expired confirmation link' });
      return;
    }

    const updated = await applyCustomerConfirmationAction(
      order,
      action,
      action === 'confirm' ? 'Confirm my order' : 'Cancel my order'
    );

    res.json({
      _id: updated._id,
      status: updated.status,
      confirmation: {
        messageStatus: updated.confirmation?.messageStatus,
        respondedAt: updated.confirmation?.respondedAt,
        customerReply: updated.confirmation?.customerReply,
      },
    });
  })
);

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
router.get(
  '/myorders',
  protect,
  asyncHandler(async (req, res) => {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  })
);

// @desc    Get order by ID (owner or admin)
// @route   GET /api/orders/:id
router.get(
  '/:id',
  protect,
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id).populate('user', 'name email phone');
    if (!order) {
      res.status(404).json({ message: 'Order not found' });
      return;
    }
    if (!isOrderAuthorized(order, req.user)) {
      res.status(403).json({ message: 'Not authorized to view this order' });
      return;
    }
    res.json(order);
  })
);

// @desc    Create Stripe Checkout session for Card payment
// @route   POST /api/orders/:id/stripe-session
router.post(
  '/:id/stripe-session',
  protect,
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id);
    if (!order) {
      res.status(404).json({ message: 'Order not found' });
      return;
    }
    if (!isOrderAuthorized(order, req.user)) {
      res.status(403).json({ message: 'Not authorized' });
      return;
    }
    if (order.isPaid) {
      res.status(400).json({ message: 'Order is already paid' });
      return;
    }

    const stripe = getStripeClient();
    if (!stripe) {
      res.json({
        mode: 'demo',
        message: 'Stripe API key not configured; using sandbox card checkout.',
      });
      return;
    }

    const clientUrl = (process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0].trim();
    const lineItems = order.orderItems.map((item) => ({
      price_data: {
        currency: 'pkr',
        product_data: {
          name: item.name,
          description: [item.size && `Size: ${item.size}`, item.color && `Color: ${item.color}`]
            .filter(Boolean)
            .join(' · ') || undefined,
        },
        unit_amount: Math.round(item.price * 100),
      },
      quantity: item.qty,
    }));

    if (order.shippingPrice > 0) {
      lineItems.push({
        price_data: {
          currency: 'pkr',
          product_data: { name: 'Standard Shipping' },
          unit_amount: Math.round(order.shippingPrice * 100),
        },
        quantity: 1,
      });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      customer_email: req.user.email,
      line_items: lineItems,
      metadata: { orderId: order._id.toString() },
      success_url: `${clientUrl}/order/${order._id}?stripe_session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${clientUrl}/order/${order._id}?payment=cancelled`,
    });

    res.json({ mode: 'stripe', url: session.url, sessionId: session.id });
  })
);

// @desc    Verify Stripe Checkout session and mark order paid
// @route   POST /api/orders/:id/verify-stripe
router.post(
  '/:id/verify-stripe',
  protect,
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id);
    if (!order) {
      res.status(404).json({ message: 'Order not found' });
      return;
    }
    if (!isOrderAuthorized(order, req.user)) {
      res.status(403).json({ message: 'Not authorized' });
      return;
    }

    const { sessionId } = req.body;
    const stripe = getStripeClient();
    if (!stripe) {
      res.status(400).json({ message: 'Stripe is not configured on server' });
      return;
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.payment_status !== 'paid') {
      res.status(400).json({ message: 'Payment not completed yet' });
      return;
    }

    order.isPaid = true;
    order.paidAt = Date.now();
    order.status = 'Processing';
    order.paymentResult = {
      id: session.payment_intent || session.id,
      status: session.payment_status,
      gateway: 'Stripe',
      update_time: new Date().toISOString(),
      email_address: session.customer_details?.email || req.user.email,
    };

    const updatedOrder = await order.save();
    res.json(updatedOrder);
  })
);

// @desc    Update order to paid or submit wallet transaction details
// @route   PUT /api/orders/:id/pay
router.put(
  '/:id/pay',
  protect,
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id);
    if (!order) {
      res.status(404).json({ message: 'Order not found' });
      return;
    }
    if (!isOrderAuthorized(order, req.user)) {
      res.status(403).json({ message: 'Not authorized' });
      return;
    }

    const isWalletPending =
      !req.user.isAdmin &&
      (order.paymentMethod === 'EasyPaisa' || order.paymentMethod === 'JazzCash') &&
      req.body.transactionId;

    if (isWalletPending) {
      order.status = 'Processing';
      order.paymentResult = {
        id: req.body.transactionId.trim(),
        transactionId: req.body.transactionId.trim(),
        walletNumber: req.body.walletNumber?.trim() || '',
        gateway: order.paymentMethod,
        status: 'Pending Verification',
        update_time: new Date().toISOString(),
      };
    } else if (req.user.isAdmin || req.body.gateway === 'DemoCard') {
      order.isPaid = true;
      order.paidAt = Date.now();
      order.paymentResult = {
        id: req.body.id || `PAY-${Date.now()}`,
        status: req.body.status || 'Paid',
        gateway: req.body.gateway || order.paymentMethod,
        update_time: req.body.update_time || new Date().toISOString(),
        email_address: req.body.email_address || req.user.email,
        walletNumber: req.body.walletNumber || order.paymentResult?.walletNumber,
        transactionId: req.body.transactionId || order.paymentResult?.transactionId,
      };
      if (order.status === 'Pending') {
        order.status = 'Processing';
      }
    } else {
      res.status(403).json({ message: 'Admin verification or valid payment gateway required' });
      return;
    }

    const updatedOrder = await order.save();
    res.json(updatedOrder);
  })
);

// @desc    Get all orders (Admin) - ensures WhatsApp check info exists on legacy orders
// @route   GET /api/orders
router.get(
  '/',
  protect,
  admin,
  asyncHandler(async (_req, res) => {
    const orders = await Order.find({}).populate('user', 'id name email').sort({ createdAt: -1 });
    for (const order of orders) {
      if (!order.confirmation?.whatsappChecked || !order.confirmation?.confirmToken) {
        const waCheck = await checkWhatsAppAvailability(order.shippingAddress?.phone);
        order.confirmation = {
          ...(order.confirmation?.toObject ? order.confirmation.toObject() : order.confirmation || {}),
          phoneE164: order.confirmation?.phoneE164 || waCheck.phoneE164,
          hasWhatsApp: order.confirmation?.whatsappChecked
            ? order.confirmation.hasWhatsApp
            : waCheck.hasWhatsApp,
          whatsappChecked: true,
          checkSource: order.confirmation?.checkSource || waCheck.checkSource,
          confirmToken: order.confirmation?.confirmToken || generateConfirmToken(),
        };
        await order.save();
      }
    }
    res.json(orders);
  })
);

// @desc    Check or toggle WhatsApp availability on an order phone number (Admin)
// @route   POST /api/orders/:id/check-whatsapp
router.post(
  '/:id/check-whatsapp',
  protect,
  admin,
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id).populate('user', 'id name email');
    if (!order) {
      res.status(404).json({ message: 'Order not found' });
      return;
    }

    const waCheck = await checkWhatsAppAvailability(order.shippingAddress?.phone);
    const hasOverride = typeof req.body?.hasWhatsApp === 'boolean';
    order.confirmation = {
      ...(order.confirmation?.toObject ? order.confirmation.toObject() : order.confirmation || {}),
      phoneE164: waCheck.phoneE164,
      hasWhatsApp: hasOverride ? req.body.hasWhatsApp : waCheck.hasWhatsApp,
      whatsappChecked: true,
      checkSource: hasOverride ? 'manual' : waCheck.checkSource,
      confirmToken: order.confirmation?.confirmToken || generateConfirmToken(),
    };

    const updated = await order.save();
    res.json(updated);
  })
);

// @desc    Send Ronaq-e-Pikar WhatsApp or SMS order confirmation prompt (Admin)
// @route   POST /api/orders/:id/send-confirmation
router.post(
  '/:id/send-confirmation',
  protect,
  admin,
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id).populate('user', 'id name email');
    if (!order) {
      res.status(404).json({ message: 'Order not found' });
      return;
    }

    if (!order.confirmation?.whatsappChecked || !order.confirmation?.confirmToken) {
      const waCheck = await checkWhatsAppAvailability(order.shippingAddress?.phone);
      order.confirmation = {
        ...(order.confirmation?.toObject ? order.confirmation.toObject() : order.confirmation || {}),
        phoneE164: waCheck.phoneE164,
        hasWhatsApp: waCheck.hasWhatsApp,
        whatsappChecked: true,
        checkSource: waCheck.checkSource,
        confirmToken: generateConfirmToken(),
      };
    }

    const channel =
      req.body?.channel === 'sms' || req.body?.channel === 'whatsapp'
        ? req.body.channel
        : order.confirmation.hasWhatsApp
        ? 'whatsapp'
        : 'sms';

    const result = await sendOrderConfirmationMessage({
      order,
      channel,
      clientUrl: getClientBaseUrl(),
    });

    if (!result.ok) {
      order.confirmation = {
        ...(order.confirmation?.toObject ? order.confirmation.toObject() : order.confirmation || {}),
        hasWhatsApp: result.notOnWhatsApp ? false : order.confirmation.hasWhatsApp,
        channel,
        messageStatus: 'failed',
        errorMessage: result.error,
      };
      const saved = await order.save();
      res.status(400).json({
        message: result.error || 'Failed to send confirmation message',
        notOnWhatsApp: Boolean(result.notOnWhatsApp),
        order: saved,
      });
      return;
    }

    order.confirmation = {
      ...(order.confirmation?.toObject ? order.confirmation.toObject() : order.confirmation || {}),
      channel,
      messageStatus:
        order.confirmation?.messageStatus === 'confirmed' ? 'confirmed' : 'sent',
      sentAt: new Date(),
      providerMessageId: result.providerMessageId,
      lastMessagePreview: result.payload.bodyText,
      errorMessage: '',
    };

    const updatedOrder = await order.save();
    res.json({
      order: updatedOrder,
      deliveryMode: result.deliveryMode,
      preview: result.payload,
    });
  })
);

// @desc    Simulate customer interactive reply from Admin WhatsApp preview (Admin)
// @route   POST /api/orders/:id/simulate-reply
router.post(
  '/:id/simulate-reply',
  protect,
  admin,
  asyncHandler(async (req, res) => {
    const { action } = req.body || {};
    if (!['confirm', 'cancel'].includes(action)) {
      res.status(400).json({ message: 'Action must be confirm or cancel' });
      return;
    }

    const order = await Order.findById(req.params.id).populate('user', 'id name email');
    if (!order) {
      res.status(404).json({ message: 'Order not found' });
      return;
    }

    const updated = await applyCustomerConfirmationAction(
      order,
      action,
      action === 'confirm' ? 'Confirm my order' : 'Cancel my order'
    );
    res.json(updated);
  })
);

// @desc    Update order status (Admin)
// @route   PUT /api/orders/:id/status
router.put(
  '/:id/status',
  protect,
  admin,
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id);
    if (order) {
      order.status = req.body.status;
      if (req.body.status === 'Delivered') {
        order.isDelivered = true;
        order.deliveredAt = Date.now();
        if (order.paymentMethod === 'COD' && !order.isPaid) {
          order.isPaid = true;
          order.paidAt = Date.now();
        }
      }
      const updatedOrder = await order.save();
      res.json(updatedOrder);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  })
);

export default router;
