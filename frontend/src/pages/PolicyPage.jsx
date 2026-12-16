import React from 'react';
import { Link } from 'react-router-dom';

const POLICY_CONTENT = {
  'size-guide': {
    eyebrow: 'Fit & Measurements',
    title: 'Size Guide',
    sections: [
      {
        heading: "Men's Kurta & Shalwar Kameez (Inches)",
        rows: [
          ['Size S', 'Chest: 38" · Shoulder: 17.5" · Kurta Length: 39"'],
          ['Size M', 'Chest: 40" · Shoulder: 18.5" · Kurta Length: 40"'],
          ['Size L', 'Chest: 42" · Shoulder: 19.5" · Kurta Length: 41.5"'],
          ['Size XL', 'Chest: 44" · Shoulder: 20.5" · Kurta Length: 43"'],
          ['Size XXL', 'Chest: 46" · Shoulder: 21.5" · Kurta Length: 44"'],
        ],
      },
      {
        heading: "Women's Pret & Stitched Suits (Inches)",
        rows: [
          ['Size S', 'Chest: 36" · Waist: 32" · Shirt Length: 38"'],
          ['Size M', 'Chest: 38" · Waist: 34" · Shirt Length: 39"'],
          ['Size L', 'Chest: 40" · Waist: 36" · Shirt Length: 40"'],
          ['Size XL', 'Chest: 43" · Waist: 39" · Shirt Length: 41"'],
        ],
      },
    ],
  },
  'fabric-guide': {
    eyebrow: 'Craftsmanship & Care',
    title: 'Fabric Guide',
    sections: [
      {
        heading: 'Our Signature Fabrics',
        rows: [
          ['Egyptian & Wash-n-Wear Cotton', 'Breathable, crisp drape ideal for Men\'s Kurtas and all-season wear.'],
          ['Swiss Voile & Premium Lawn', 'Lightweight, high-thread-count summer weaves with soft finish.'],
          ['Pure Chiffon & Organza', 'Hand-embellished festive & bridal fabrics; dry clean recommended.'],
          ['Karandi & Wool Blend', 'Warm, structured winter fabrics suitable for cool evenings.'],
        ],
      },
    ],
  },
  'shipping-policy': {
    eyebrow: 'Delivery Across Pakistan',
    title: 'Shipping Policy',
    sections: [
      {
        heading: 'Delivery Timelines & Charges',
        rows: [
          ['Standard Shipping', 'Rs. 250 flat rate nationwide; FREE on orders of Rs. 5,000 and above.'],
          ['Major Cities (Lahore, Karachi, Islamabad)', '2–3 working days via courier partner.'],
          ['Other Cities & Towns', '3–5 working days nationwide.'],
          ['Order Tracking', 'Track live order status anytime from My Orders in your profile.'],
        ],
      },
    ],
  },
  'return-policy': {
    eyebrow: 'Customer Assurance',
    title: 'Return & Exchange Policy',
    sections: [
      {
        heading: 'Easy 7-Day Exchange',
        rows: [
          ['Eligibility', 'Unused, unwashed items with original tags intact within 7 days of delivery.'],
          ['Size Exchange', 'Free size exchange on standard stitched items subject to stock availability.'],
          ['Defective / Wrong Item', 'Immediate replacement or full refund at zero additional shipping cost.'],
          ['How to Request', 'Contact us via WhatsApp (+92 300 1234567) or the Contact Us page with your Order ID.'],
        ],
      },
    ],
  },
  'privacy-policy': {
    eyebrow: 'Data Protection',
    title: 'Privacy Policy',
    sections: [
      {
        heading: 'How We Protect Your Information',
        rows: [
          ['Order & Account Data', 'Used strictly to process orders, arrange delivery, and provide customer support.'],
          ['Payment Security', 'Card payments are processed over encrypted gateways; we never store raw card numbers.'],
          ['No Third-Party Selling', 'Your phone number, email, and address are never sold or shared with marketers.'],
        ],
      },
    ],
  },
};

const PolicyPage = ({ type }) => {
  const content = POLICY_CONTENT[type] || POLICY_CONTENT['shipping-policy'];

  return (
    <div>
      <div style={{
        background: 'linear-gradient(135deg, var(--navy-dark), var(--navy))',
        padding: '100px 0 60px', textAlign: 'center', color: 'white',
      }}>
        <div className="container">
          <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: 4, color: '#bfdbfe', marginBottom: 12, textTransform: 'uppercase' }}>
            {content.eyebrow}
          </div>
          <h1 style={{ fontFamily: 'Playfair Display', fontSize: 'clamp(2.2rem, 5vw, 3.6rem)', color: '#ffffff' }}>{content.title}</h1>
        </div>
      </div>

      <section className="section">
        <div className="container" style={{ maxWidth: 860 }}>
          {content.sections.map((sec) => (
            <div key={sec.heading} style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-subtle)',
              boxShadow: 'var(--shadow-sm)',
              borderRadius: 16,
              padding: 28,
              marginBottom: 24,
            }}>
              <h2 style={{ fontFamily: 'Playfair Display', color: 'var(--text-heading)', fontSize: '1.4rem', marginBottom: 18 }}>
                {sec.heading}
              </h2>
              <div style={{ display: 'grid', gap: 14 }}>
                {sec.rows.map(([label, desc]) => (
                  <div key={label} style={{
                    display: 'flex', flexDirection: 'column', gap: 4,
                    paddingBottom: 12, borderBottom: '1px solid var(--border-light)',
                  }}>
                    <strong style={{ color: 'var(--text-heading)', fontSize: 15 }}>{label}</strong>
                    <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>{desc}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
          <div style={{ textAlign: 'center', marginTop: 32 }}>
            <Link to="/products" className="btn btn-primary btn-lg">Explore Collections</Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default PolicyPage;
