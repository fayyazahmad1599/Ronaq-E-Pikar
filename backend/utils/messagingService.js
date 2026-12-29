import crypto from 'crypto';
import twilio from 'twilio';

/**
 * Normalize Pakistani or international phone numbers into E.164 (+923001234567)
 * and WhatsApp digits-only format (923001234567).
 */
export const normalizePhoneNumber = (rawPhone = '') => {
  const trimmed = String(rawPhone || '').trim();
  if (!trimmed) {
    return { valid: false, e164: '', waDigits: '', isPakistaniMobile: false, isPakistaniLandline: false };
  }

  let digits = trimmed.replace(/[^\d+]/g, '');
  if (digits.startsWith('00')) {
    digits = `+${digits.slice(2)}`;
  }

  let e164 = '';
  if (digits.startsWith('+')) {
    e164 = `+${digits.slice(1).replace(/\D/g, '')}`;
  } else {
    const onlyDigits = digits.replace(/\D/g, '');
    if (onlyDigits.startsWith('92') && onlyDigits.length >= 11) {
      e164 = `+${onlyDigits}`;
    } else if (onlyDigits.startsWith('03') && onlyDigits.length === 11) {
      e164 = `+92${onlyDigits.slice(1)}`;
    } else if (onlyDigits.startsWith('3') && onlyDigits.length === 10) {
      e164 = `+92${onlyDigits}`;
    } else if (onlyDigits.startsWith('0') && onlyDigits.length >= 9 && onlyDigits.length <= 11) {
      e164 = `+92${onlyDigits.slice(1)}`;
    } else if (onlyDigits.length >= 10 && onlyDigits.length <= 15) {
      e164 = `+${onlyDigits}`;
    }
  }

  const waDigits = e164.replace(/^\+/, '');
  const isPakistaniMobile = /^\+923\d{9}$/.test(e164);
  const isPakistaniLandline = /^\+92(21|42|51|61|71|81|91|41|52|55|48)\d{6,8}$/.test(e164);
  const valid = /^\+[1-9]\d{8,14}$/.test(e164);

  return {
    valid,
    e164,
    waDigits,
    isPakistaniMobile,
    isPakistaniLandline,
  };
};

/**
 * Generate a secure one-time token for order confirmation links.
 */
export const generateConfirmToken = () => crypto.randomBytes(20).toString('hex');

/**
 * Check whether a phone number is registered on WhatsApp.
 * Uses UltraMsg / custom WhatsApp check API / Twilio Lookup v2 when configured,
 * and falls back cleanly to mobile vs landline number detection.
 */
export const checkWhatsAppAvailability = async (rawPhone) => {
  const parsed = normalizePhoneNumber(rawPhone);
  if (!parsed.valid) {
    return {
      phoneE164: parsed.e164 || String(rawPhone || '').trim(),
      waDigits: parsed.waDigits,
      hasWhatsApp: false,
      whatsappChecked: true,
      checkSource: 'invalid-number',
    };
  }

  // 1. Optional UltraMsg live WhatsApp check
  if (process.env.ULTRAMSG_INSTANCE_ID && process.env.ULTRAMSG_TOKEN) {
    try {
      const url = `https://api.ultramsg.com/${process.env.ULTRAMSG_INSTANCE_ID}/contacts/check?token=${encodeURIComponent(
        process.env.ULTRAMSG_TOKEN
      )}&chatId=${encodeURIComponent(`${parsed.waDigits}@c.us`)}`;
      const resp = await fetch(url);
      if (resp.ok) {
        const data = await resp.json();
        const exists = data?.status === 'valid' || data?.isRegistered === true || data?.exists === true;
        return {
          phoneE164: parsed.e164,
          waDigits: parsed.waDigits,
          hasWhatsApp: Boolean(exists),
          whatsappChecked: true,
          checkSource: 'ultramsg',
        };
      }
    } catch {
      // Fall through to secondary checks
    }
  }

  // 2. Optional Twilio Lookup v2 line-type check (landline vs mobile)
  if (
    process.env.TWILIO_ACCOUNT_SID &&
    process.env.TWILIO_AUTH_TOKEN &&
    process.env.TWILIO_LOOKUP_ENABLED === 'true'
  ) {
    try {
      const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
      const lookup = await client.lookups.v2.phoneNumbers(parsed.e164).fetch({
        fields: 'line_type_intelligence',
      });
      const lineType = lookup?.lineTypeIntelligence?.type;
      const isMobile = !lineType || !['landline', 'fixedVoip', 'tollFree'].includes(lineType);
      return {
        phoneE164: parsed.e164,
        waDigits: parsed.waDigits,
        hasWhatsApp: isMobile,
        whatsappChecked: true,
        checkSource: 'twilio-lookup',
      };
    } catch {
      // Fall through to format check
    }
  }

  // 3. Number format check: Pakistani mobile (+923xx...) or valid international mobile
  const isLikelyMobile =
    parsed.isPakistaniMobile || (!parsed.e164.startsWith('+92') && parsed.valid && !parsed.isPakistaniLandline);

  return {
    phoneE164: parsed.e164,
    waDigits: parsed.waDigits,
    hasWhatsApp: Boolean(isLikelyMobile),
    whatsappChecked: true,
    checkSource: 'number-format',
  };
};

/**
 * Build the Ronaq-e-Pikar Clothing branded confirmation message (mirrors the interactive WhatsApp layout).
 */
export const buildBrandConfirmationMessage = (order, clientUrl) => {
  const shortId = order._id.toString().slice(-6).toUpperCase();
  const customerName = order.shippingAddress?.fullName || order.user?.name || 'Valued Customer';
  const paymentLabel =
    order.paymentMethod === 'COD' ? 'cash on delivery' : `${order.paymentMethod} payment`;
  const totalFormatted = Number(order.totalPrice || 0).toLocaleString('en-PK');
  const token = order.confirmation?.confirmToken || '';

  const baseUrl = (clientUrl || 'http://localhost:5173').replace(/\/+$/, '');
  const confirmUrl = `${baseUrl}/confirm-order/${order._id}?token=${encodeURIComponent(token)}&action=confirm`;
  const cancelUrl = `${baseUrl}/confirm-order/${order._id}?token=${encodeURIComponent(token)}&action=cancel`;

  const bodyText = [
    `Assalam o Alaikum ${customerName}!`,
    '',
    `We've received your order #${shortId} at Ronaq-e-Paikar Clothing.`,
    `Order Total: Rs. ${totalFormatted}`,
    '',
    `Please confirm so we can dispatch it — ${paymentLabel}.`,
  ].join('\n');

  const smsText = [
    `Assalam o Alaikum ${customerName}!`,
    `Ronaq-e-Pikar Clothing: We've received your order #${shortId} (Rs. ${totalFormatted}, ${paymentLabel}).`,
    `Confirm: ${confirmUrl}`,
    `Cancel: ${cancelUrl}`,
  ].join('\n');

  const parsed = normalizePhoneNumber(order.confirmation?.phoneE164 || order.shippingAddress?.phone);
  const waText = `${bodyText}\n\n✅ Confirm my order: ${confirmUrl}\n❌ Cancel my order: ${cancelUrl}`;
  const whatsappDeepLink = parsed.waDigits
    ? `https://wa.me/${parsed.waDigits}?text=${encodeURIComponent(waText)}`
    : '';

  return {
    brandName: 'Ronaq-e-Paikar Clothing',
    shortId,
    customerName,
    paymentLabel,
    totalFormatted,
    bodyText,
    smsText,
    confirmUrl,
    cancelUrl,
    whatsappDeepLink,
    interactiveButtons: [
      { id: `confirm_${order._id}`, title: 'Confirm my order' },
      { id: `cancel_${order._id}`, title: 'Cancel my order' },
    ],
  };
};

/**
 * Send a payload to Meta WhatsApp Cloud API.
 */
const postMetaWhatsAppMessage = async (body) => {
  if (!process.env.WHATSAPP_ACCESS_TOKEN || !process.env.WHATSAPP_PHONE_NUMBER_ID) {
    return { ok: false, error: 'Meta WhatsApp Cloud API is not configured' };
  }

  const endpoint = `https://graph.facebook.com/v21.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`;
  const resp = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      ...body,
    }),
  });

  const data = await resp.json().catch(() => ({}));
  if (resp.ok && data?.messages?.[0]?.id) {
    return { ok: true, messageId: data.messages[0].id };
  }

  return {
    ok: false,
    errorCode: data?.error?.code,
    error: data?.error?.message || 'WhatsApp Cloud API send failed',
  };
};

/**
 * Dispatch the confirmation message via Meta WhatsApp Cloud API, Twilio WhatsApp/SMS,
 * or return preview/link payload when external messaging credentials are not configured.
 */
export const sendOrderConfirmationMessage = async ({ order, channel, clientUrl }) => {
  const parsed = normalizePhoneNumber(order.confirmation?.phoneE164 || order.shippingAddress?.phone);
  const payload = buildBrandConfirmationMessage(order, clientUrl);

  if (!parsed.valid) {
    return {
      ok: false,
      notOnWhatsApp: true,
      deliveryMode: 'failed',
      error: 'Invalid customer phone number format',
      payload,
    };
  }

  // 1. Meta WhatsApp Cloud API (true interactive quick-reply buttons!)
  if (
    channel === 'whatsapp' &&
    process.env.WHATSAPP_ACCESS_TOKEN &&
    process.env.WHATSAPP_PHONE_NUMBER_ID
  ) {
    const result = await postMetaWhatsAppMessage({
      to: parsed.waDigits,
      type: 'interactive',
      interactive: {
        type: 'button',
        header: { type: 'text', text: 'Ronaq-e-Paikar Clothing' },
        body: { text: payload.bodyText },
        footer: { text: 'Tap an option below to update your order' },
        action: {
          buttons: payload.interactiveButtons.map((b) => ({
            type: 'reply',
            reply: { id: b.id, title: b.title },
          })),
        },
      },
    });

    if (result.ok) {
      return {
        ok: true,
        deliveryMode: 'whatsapp-cloud-api',
        providerMessageId: result.messageId,
        payload,
      };
    }

    return {
      ok: false,
      notOnWhatsApp: result.errorCode === 131026 || result.errorCode === 131030,
      deliveryMode: 'failed',
      error: result.error,
      payload,
    };
  }

  // 2. Twilio WhatsApp / SMS
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
    const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

    if (channel === 'whatsapp' && process.env.TWILIO_WHATSAPP_FROM) {
      try {
        const from = process.env.TWILIO_WHATSAPP_FROM.startsWith('whatsapp:')
          ? process.env.TWILIO_WHATSAPP_FROM
          : `whatsapp:${process.env.TWILIO_WHATSAPP_FROM}`;
        const msgParams = process.env.TWILIO_CONTENT_SID
          ? {
              from,
              to: `whatsapp:${parsed.e164}`,
              contentSid: process.env.TWILIO_CONTENT_SID,
              contentVariables: JSON.stringify({
                1: payload.customerName,
                2: payload.shortId,
                3: payload.totalFormatted,
                4: payload.paymentLabel,
              }),
            }
          : {
              from,
              to: `whatsapp:${parsed.e164}`,
              body: `${payload.bodyText}\n\nConfirm my order: ${payload.confirmUrl}\nCancel my order: ${payload.cancelUrl}\n\nOr reply CONFIRM / CANCEL.`,
            };

        const msg = await client.messages.create(msgParams);
        return {
          ok: true,
          deliveryMode: 'twilio-whatsapp',
          providerMessageId: msg.sid,
          payload,
        };
      } catch (err) {
        return {
          ok: false,
          notOnWhatsApp: err?.code === 63003 || err?.code === 63016,
          deliveryMode: 'failed',
          error: err?.message || 'Twilio WhatsApp send failed',
          payload,
        };
      }
    }

    if (channel === 'sms' && process.env.TWILIO_SMS_FROM) {
      try {
        const msg = await client.messages.create({
          from: process.env.TWILIO_SMS_FROM,
          to: parsed.e164,
          body: payload.smsText,
        });
        return {
          ok: true,
          deliveryMode: 'twilio-sms',
          providerMessageId: msg.sid,
          payload,
        };
      } catch (err) {
        return {
          ok: false,
          deliveryMode: 'failed',
          error: err?.message || 'Twilio SMS send failed',
          payload,
        };
      }
    }
  }

  // 3. Local Preview / Deep-Link Mode (no external provider configured in .env)
  return {
    ok: true,
    deliveryMode: 'preview',
    providerMessageId: `preview-${Date.now()}`,
    payload,
  };
};

/**
 * Send an automated support redirect reply when a customer messages the automated WhatsApp number.
 */
export const sendWhatsAppAutoReply = async (toPhone) => {
  const digits = String(toPhone || '').replace(/\D/g, '');
  if (!digits) return { ok: false, error: 'Missing recipient phone' };

  const supportNumber = (process.env.SUPPORT_WHATSAPP_NUMBER || '').trim();
  const supportLine = supportNumber
    ? `Madad ya kisi bhi sawal ke liye hamare Support WhatsApp par rabta karein: ${supportNumber}`
    : 'Madad ya kisi bhi sawal ke liye hamari website ke Contact page par rabta karein.';

  const textBody = [
    'Assalam-o-Alaikum! Yeh Ronaq-e-Pikar Clothing ka automated order confirmation number hai.',
    '',
    supportLine,
  ].join('\n');

  try {
    return await postMetaWhatsAppMessage({
      to: digits,
      type: 'text',
      text: { body: textBody },
    });
  } catch (err) {
    return { ok: false, error: err?.message || 'Auto-reply failed' };
  }
};
